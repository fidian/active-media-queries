// Builds into a temporary copy and checks the output, so the test never
// changes the working tree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const queries = JSON.parse(readFileSync(join(root, 'queries.json'), 'utf-8'));

function build() {
    const dir = mkdtempSync(join(tmpdir(), 'amq-'));
    cpSync(root, dir, {
        recursive: true,
        filter: (src) => !/[\\/](node_modules|\.git)$/.test(src),
    });
    symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'));
    execFileSync(join(dir, 'build'), { cwd: dir });
    const result = {
        html: readFileSync(join(dir, 'index.html'), 'utf-8'),
        readme: readFileSync(join(dir, 'README.md'), 'utf-8'),
    };
    rmSync(dir, { recursive: true, force: true });
    return result;
}

const { html, readme } = build();

test('index.html is a standards-mode page that works on mobile', () => {
    assert.match(html, /^<!DOCTYPE html>/);
    assert.match(html, /<meta charset="utf-8">/);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
});

test('index.html includes Fudgel and the range finder', () => {
    assert.match(html, /Fudgel\.component\('range-finder'/);
    assert.ok(html.includes(readFileSync(join(root, 'node_modules/fudgel/dist/fudgel.umd.min.js'), 'utf-8')));
});

test('index.html has an entry for every query', () => {
    for (const q of queries) {
        if (q.enum) {
            for (const v of q.values) {
                assert.ok(html.includes(`@media (${q.name}: ${v}) {`), `${q.name}: ${v}`);
            }
        } else if (q.range) {
            for (const unit of q.units) {
                assert.ok(html.includes(`<range-finder query="${q.name}" decimals="${q.decimals}" unit="${unit}">`), `${q.name} ${unit}`);
            }
        } else {
            for (const v of q.values) {
                assert.ok(html.includes(`@media ${v} {`), v);
            }
        }
    }
});

test('README.md lists every query', () => {
    for (const q of queries) {
        assert.ok(readme.includes(`* [${q.name}](${q.url}) - `), q.name);
    }
});

test('committed index.html and README.md are up to date', () => {
    assert.equal(readFileSync(join(root, 'index.html'), 'utf-8'), html, 'run npm run build');
    assert.equal(readFileSync(join(root, 'README.md'), 'utf-8'), readme, 'run npm run build');
});
