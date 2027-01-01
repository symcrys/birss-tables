// Release consistency: version, offline list, licence texts, and that the page loads nothing from elsewhere.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { VERSION } from '../src/version.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const walk = (dir: string): string[] => readdirSync(join(ROOT, dir)).flatMap((f) => {
  const p = join(dir, f);
  return statSync(join(ROOT, p)).isDirectory() ? walk(p) : [p];
});

test('version: semver, the same in src/version.ts, package.json, CHANGELOG.md and CITATION.cff; the service worker reads it', () => {
  assert.match(VERSION, /^\d+\.\d+\.\d+$/);
  assert.equal(JSON.parse(read('package.json')).version, VERSION);
  assert.match(read('CHANGELOG.md'), /^## \[Unreleased\]$/m);
  const date = read('CHANGELOG.md').match(new RegExp(`^## \\[${VERSION.replace(/\./g, '\\.')}\\] - (\\d{4}-\\d{2}-\\d{2})$`, 'm'))?.[1];
  assert.ok(date, 'CHANGELOG.md');
  const citation = read('CITATION.cff');
  assert.equal(citation.match(/^version: (.*)$/m)?.[1], VERSION, 'CITATION.cff: version');
  assert.equal(citation.match(/^date-released: (.*)$/m)?.[1], date, 'CITATION.cff: date-released as in CHANGELOG.md');
  assert.match(read('sw.ts'), /^import \{ VERSION \} from '\.\/src\/version\.ts';$/m);
});

test('service worker: the offline list covers every kind of file in public/', () => {
  const pattern = read('vite.config.ts').match(/globPatterns: \['\*\*\/\*\.\{([^}]+)\}'\]/);
  assert.ok(pattern, 'globPatterns in vite.config.ts');
  const extensions = (pattern[1] ?? '').split(',');
  for (const p of walk('public')) {
    if (/public[\\/](_headers|_redirects|licenses[\\/])/.test(p)) continue; // instructions to the host, licence texts
    assert.ok(extensions.includes(p.split('.').pop() ?? ''), `not offline: ${p}`);
  }
});

test('licences: the texts are those of the packages in use', () => {
  const fonts = new URL('./', import.meta.resolve('@symcrys/app-kit/fonts/fonts.css'));
  for (const f of readdirSync(fonts).filter((n) => n.startsWith('LICENSE'))) {
    assert.equal(read(`public/licenses/${f}`), readFileSync(new URL(f, fonts), 'utf8'), f);
  }
  assert.equal(read('public/licenses/katex.txt'), read('node_modules/katex/LICENSE'));
  assert.equal(read('public/licenses/app-kit.txt'), read('node_modules/@symcrys/app-kit/LICENSE'));
  assert.equal(read('public/licenses/app.txt'), read('LICENSE'));
});

test('the page loads no script, style or font from elsewhere', () => {
  for (const p of ['index.html', 'css/index.css', 'css/app.css']) {
    assert.doesNotMatch(read(p), /(src=|url\(|@import\s+)["']?(https?:)?\/\//, p);
    assert.doesNotMatch(read(p), /<link[^>]+href="(https?:)?\/\//, p);
  }
});

test('every style variable that is used is defined, here or in app-kit', () => {
  const shared = new URL('./', import.meta.resolve('@symcrys/app-kit/css/header.css'));
  const styles = [...walk('css').map(read), ...readdirSync(shared).filter((n) => n.endsWith('.css')).map((n) => readFileSync(new URL(n, shared), 'utf8'))];
  const defined = new Set(styles.concat(read('index.html')).flatMap((s) => [...s.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1])));
  for (const p of [...walk('css'), ...walk('src').filter((f) => f.endsWith('.ts')), 'index.html']) {
    // a name completed in code (var(--s${n})) is left out
    for (const [, name] of read(p).matchAll(/var\((--[a-z0-9-]+)(?=[),])/g)) assert.ok(defined.has(name), `${p}: ${name}`);
  }
});
