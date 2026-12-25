import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const images = readdirSync(new URL('metro/out/', root)).map((f) => [f, read(`metro/out/${f}`)]);
const readme = read('README.md');
const data = JSON.parse(read('metro/data.json'));

test('images are self-contained: GitHub blocks scripts and outside requests', () => {
  for (const [name, body] of images) {
    const urls = body.replaceAll('http://www.w3.org/2000/svg', '');
    assert.doesNotMatch(urls, /https?:|<script|<foreignObject/i, name);
    assert.doesNotMatch(body, /NaN|undefined|Infinity/, name);
  }
});

test('every tag that opens also closes, since browsers reject a malformed SVG', () => {
  for (const [name, body] of images) {
    const open = [];
    for (const [, close, tag, self] of body.matchAll(/<(\/?)([\w]+)[^>]*?(\/?)>/g)) {
      if (close) assert.equal(open.pop(), tag, name);
      else if (!self) open.push(tag);
    }
    assert.deepEqual(open, [], name);
  }
});

test('README points only at images that exist, and uses all of them', () => {
  const used = new Set([...readme.matchAll(/metro\/out\/([\w-]+\.svg)/g)].map((m) => m[1]));
  for (const f of used) assert.ok(existsSync(new URL(`metro/out/${f}`, root)), f);
  assert.deepEqual([...used].sort(), images.map(([f]) => f).sort());
});

test('the headline number equals the sum of its own series', () => {
  assert.equal(data.contributions.days.reduce((a, b) => a + b, 0), data.contributions.total);
  const chart = read('metro/out/activity-wide-dark.svg');
  assert.ok(chart.includes(`>${data.contributions.total.toLocaleString('en-US')}<`));
});

test('markup survives the GitHub renderer', () => {
  // A linked <picture> falls apart unless an HTML block such as <p> holds it,
  // and whitespace inside the link shows up as a stray underline.
  for (const block of readme.split(/\n\n+/)) if (block.includes('<picture>')) assert.match(block, /^\s*<p align/);
  for (const [link] of readme.matchAll(/<a [^>]*><picture>.*?<\/a>/gs)) assert.doesNotMatch(link, />\s+</);
});

test('the same data gives the same bytes', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('build.mjs', import.meta.url))]);
  for (const [name, body] of images) assert.equal(read(`metro/out/${name}`), body, name);
  assert.equal(read('README.md'), readme);
});

test('no em or en dashes in anything a visitor reads', () => {
  for (const [name, body] of [...images, ['README.md', readme]]) assert.doesNotMatch(body, /[\u2013\u2014]/, name);
});
