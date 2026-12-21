// Checks queries.json for mistakes the templates would not catch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const queries = JSON.parse(readFileSync(new URL('../queries.json', import.meta.url), 'utf-8'));

test('every entry has exactly one kind', () => {
    for (const q of queries) {
        const kinds = ['enum', 'range', 'mediaType'].filter((k) => q[k]);
        assert.equal(kinds.length, 1, `${q.name}: ${kinds.join(', ') || 'no kind'}`);
    }
});

test('every entry has a name, an MDN link and a description', () => {
    for (const q of queries) {
        assert.equal(typeof q.name, 'string', JSON.stringify(q));
        assert.match(q.url, /^https:\/\/developer\.mozilla\.org\/en-US\/docs\/Web\/CSS\/Reference\/At-rules\/@media/, q.name);
        assert.ok(q.description && q.description === q.description.trim(), `${q.name}: description`);
    }
});

test('names are unique and sorted', () => {
    const names = queries.filter((q) => !q.mediaType).map((q) => q.name);
    assert.deepEqual(names, [...new Set(names)].sort());
    assert.ok(queries[0].mediaType, 'media types come first');
});

test('media feature names are valid CSS identifiers', () => {
    for (const q of queries.filter((q) => !q.mediaType)) {
        assert.match(q.name, /^-?[a-z][a-z0-9-]*$/, q.name);
    }
});

test('enum and media type entries list keyword values', () => {
    for (const q of queries.filter((q) => q.enum || q.mediaType)) {
        assert.ok(Array.isArray(q.values) && q.values.length > 0, q.name);
        assert.equal(new Set(q.values).size, q.values.length, `${q.name}: duplicate values`);

        for (const v of q.values) {
            assert.match(`${v}`, /^[a-z0-9-]+$/, `${q.name}: ${v}`);
        }
    }
});

test('range entries list units and decimals', () => {
    for (const q of queries.filter((q) => q.range)) {
        assert.ok(Array.isArray(q.units) && q.units.length > 0, q.name);
        assert.ok(Number.isInteger(q.decimals) && q.decimals >= 0 && q.decimals <= 10, `${q.name}: decimals`);
        assert.equal(q.values, undefined, `${q.name}: ranges have no values`);
    }
});

test('value descriptions describe listed values', () => {
    for (const q of queries.filter((q) => q.valueDescriptions)) {
        for (const d of q.valueDescriptions) {
            assert.ok(d.description, `${q.name}: ${d.value}`);

            if (!q.range) {
                assert.ok(q.values.includes(d.value), `${q.name}: ${d.value} is not in values`);
            }
        }
    }
});
