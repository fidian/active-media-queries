// Runs range-finder.js under Node with a fake Fudgel and a fake
// window.matchMedia, so the search logic can be tested without a browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../range-finder.js', import.meta.url), 'utf-8');

// Fake media environment. "values" maps a feature to its current numeric
// value. "tolerance" lets exact queries match a range, as some browsers do.
function makeWindow(values, tolerance = 0) {
    const lists = new Set();

    function evaluate(query) {
        const m = query.match(/^\((min-|max-)?([a-z-]+): (-?[0-9.]+)([a-z/0-9]*)\)$/);
        assert.ok(m, `unexpected query: ${query}`);
        const [, prefix, feature, number] = m;
        const actual = values[feature];

        if (actual === undefined) {
            return false;
        }

        const wanted = +number;

        if (prefix === 'min-') {
            return actual >= wanted - tolerance;
        }

        if (prefix === 'max-') {
            return actual <= wanted + tolerance;
        }

        return Math.abs(actual - wanted) <= tolerance;
    }

    const window = {
        matchMedia(query) {
            const list = {
                media: query,
                listeners: new Set(),
                get matches() {
                    return evaluate(query);
                },
                addEventListener(type, fn) {
                    assert.equal(type, 'change');
                    this.listeners.add(fn);
                    lists.add(this);
                },
                removeEventListener(type, fn) {
                    this.listeners.delete(fn);
                },
            };

            return list;
        },
    };

    return {
        window,
        values,
        listenerCount() {
            let count = 0;

            for (const list of lists) {
                count += list.listeners.size;
            }

            return count;
        },
        // Change a value and fire "change" on every list whose result flipped.
        set(feature, value) {
            const before = new Map();

            for (const list of lists) {
                before.set(list, list.matches);
            }

            values[feature] = value;

            for (const [list, was] of before) {
                if (list.matches !== was) {
                    for (const fn of [...list.listeners]) {
                        fn();
                    }
                }
            }
        },
    };
}

function load(env) {
    let definition;
    const context = vm.createContext({
        window: env.window,
        Fudgel: {
            component(name, config, controller) {
                definition = { name, config, controller };
            },
        },
    });
    vm.runInContext(source, context);
    return definition;
}

function finder(env, query, decimals, unit) {
    const { controller } = load(env);
    const instance = new controller();
    instance.query = query;
    instance.decimals = `${decimals}`;
    instance.unit = unit;
    instance.onChange('unit');
    return instance;
}

test('registers the range-finder element with its attributes', () => {
    const definition = load(makeWindow({}));
    assert.equal(definition.name, 'range-finder');
    assert.deepEqual([...definition.config.attr], ['query', 'decimals', 'unit']);
});

test('finds an exact integer value', () => {
    const f = finder(makeWindow({ color: 8 }), 'color', 0, '');
    assert.equal(f.invalid, false);
    assert.equal(f.exact, true);
    assert.equal(f.between, false);
    assert.equal(f.min, '8');
});

test('finds zero', () => {
    const f = finder(makeWindow({ monochrome: 0 }), 'monochrome', 0, '');
    assert.equal(f.exact, true);
    assert.equal(f.min, '0');
});

test('finds large values', () => {
    const f = finder(makeWindow({ width: 123456 }), 'width', 0, 'px');
    assert.equal(f.exact, true);
    assert.equal(f.min, '123456');
});

test('finds an exact decimal value and trims trailing zeros', () => {
    const f = finder(makeWindow({ width: 1234.5 }), 'width', 5, 'px');
    assert.equal(f.exact, true);
    assert.equal(f.min, '1234.5');
});

test('reports a value between two steps with the correct lower bound', () => {
    // 16/9 = 1.777777..., which is not representable with 5 decimals.
    const f = finder(makeWindow({ 'aspect-ratio': 16 / 9 }), 'aspect-ratio', 5, '/1');
    assert.equal(f.exact, false);
    assert.equal(f.between, true);
    assert.equal(f.min, '1.77777');
    assert.equal(f.max, '1.77778');
});

test('reports a range when exact queries match several values', () => {
    const f = finder(makeWindow({ resolution: 2 }, 0.00002), 'resolution', 5, 'dppx');
    assert.equal(f.exact, false);
    assert.equal(f.between, false);
    assert.equal(f.min, '1.99998');
    assert.equal(f.max, '2.00002');
});

test('marks a feature invalid when min-X: 0 does not match', () => {
    const f = finder(makeWindow({}), 'color', 0, '');
    assert.match(f.invalid, /failed to match/);
});

test('marks a feature invalid when there is no upper bound', () => {
    const f = finder(makeWindow({ width: Infinity }), 'width', 0, 'px');
    assert.match(f.invalid, /appears infinite/);
});

test('ignores changes to unrelated properties and incomplete attributes', () => {
    const env = makeWindow({ color: 8 });
    const { controller } = load(env);
    const instance = new controller();
    instance.onChange('min');
    assert.equal(instance.exact, undefined);
    instance.query = 'color';
    instance.onChange('query');
    assert.equal(instance.exact, undefined);
});

test('updates when the value grows or shrinks', () => {
    const env = makeWindow({ width: 800 });
    const f = finder(env, 'width', 0, 'px');
    assert.equal(f.min, '800');
    env.set('width', 1024);
    assert.equal(f.min, '1024');
    env.set('width', 320);
    assert.equal(f.min, '320');
});

test('updates a value between steps when it moves away', () => {
    const env = makeWindow({ 'aspect-ratio': 16 / 9 });
    const f = finder(env, 'aspect-ratio', 5, '/1');
    env.set('aspect-ratio', 4 / 3);
    assert.equal(f.between, true);
    assert.equal(f.min, '1.33333');
    assert.equal(f.max, '1.33334');
    env.set('aspect-ratio', 2);
    assert.equal(f.exact, true);
    assert.equal(f.min, '2');
});

test('does not leak listeners across recalculations', () => {
    const env = makeWindow({ width: 800 });
    finder(env, 'width', 0, 'px');
    const count = env.listenerCount();

    for (let i = 0; i < 5; i += 1) {
        env.set('width', 900 + i);
    }

    assert.equal(env.listenerCount(), count);
});
