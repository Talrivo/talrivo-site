import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { gzipSync } from 'node:zlib';

function readCards(path) {
  const context = { window: {} };
  runInNewContext(readFileSync(path, 'utf8'), context);
  return structuredClone(context.window.talrivoHomeCatalog);
}

const html = readFileSync('public/index.html', 'utf8');
assert.match(html, /src="home-catalog\.js\?v=[\da-f]{12}" defer/);
assert.doesNotMatch(html, /src="catalog\.js/);
assert.match(readFileSync('public/script.js', 'utf8'), /window\.talrivoHomeCatalog/);
const source = readCards('catalog.js');
const built = readCards('public/home-catalog.js');
assert.equal(built.length, source.length);
for (const [index, product] of source.entries()) {
  const card = built[index];
  if (!product.page) {
    assert.deepEqual(card, product, 'Dialog cards need full details');
    continue;
  }
  for (const key of ['model', 'label', 'category', 'page', 'cardDetail']) {
    assert.equal(card[key], product[key], `${product.folder}: ${key}`);
  }
  assert.equal(card.name, product.cardTitle || product.name);
  assert.equal(card.thumbnail, product.thumbnail || `assets/catalog/${product.folder}/${product.images[0]}`);
  assert.equal(card.video, Boolean(product.video));
}
const sizes = ['catalog.js', 'home-catalog.js'].map(name => gzipSync(readFileSync('public/' + name)).length);
assert.ok(sizes[1] < sizes[0], 'The home catalogue should reduce transfer size');
console.log(`Checked ${built.length} home cards, catalogue gzip bytes ${sizes.join(' -> ')}`);
