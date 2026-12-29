import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';

const root = process.cwd();
const output = resolve(root, 'public');

// Publish only visitor-facing pages. Source notes and CMS configuration remain
// in the repository but are intentionally absent from the public site bundle.
const excluded = new Set([
  '.DS_Store',
  '.git',
  '.github',
  '.gitignore',
  '.vercelignore',
  'README.md',
  'admin',
  'content',
  'marketing',
  'node_modules',
  'public',
  'scripts',
]);

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const entry of readdirSync(root)) {
  if (excluded.has(entry) || entry.startsWith('.')) continue;

  const source = join(root, entry);
  const destination = join(output, basename(entry));
  cpSync(source, destination, {
    recursive: true,
    // Retain original photography locally for archived models.
    filter: path => !/^assets\/(?:catalog|responsive\/model-pages)\/tws-(?:ows-035|tws0(?:16|17|19|56|58))(?:-|\/|$)/i.test(relative(root, path)),
  });
}

if (!existsSync(join(output, 'index.html'))) {
  throw new Error('Build output is missing index.html. Pages deployment stopped.');
}

// Leave catalog.js available for old URLs. Cards that open an inline dialog
// still need the full record. Linked cards only use the fields below.
const context = { window: {} };
runInNewContext(readFileSync(join(output, 'catalog.js'), 'utf8'), context);
const cards = context.window.talrivoHomeCatalog.map(product => {
  if (!product.page) return product;
  const { model, category, label, page, name, cardTitle, cardDetail, thumbnail, folder, images, video } = product;
  return {
    model, category, label, page, name: cardTitle || name, cardDetail,
    thumbnail: thumbnail || `assets/catalog/${folder}/${images[0]}`,
    video: Boolean(video)
  };
});
writeFileSync(join(output, 'home-catalog.js'), `window.talrivoHomeCatalog = ${JSON.stringify(cards)};\n`);

// Use one cache key per shared file across the site. Leave external URLs,
// non-version parameters, inline scripts and page links alone.
const versions = new Map();
for (const name of readdirSync(output)) {
  if (!/\.(css|js)$/.test(name)) continue;
  const hash = createHash('sha256').update(readFileSync(join(output, name))).digest('hex');
  versions.set(name, hash.slice(0, 12));
}

const home = join(output, 'index.html');
function versionAssets(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      versionAssets(file);
      continue;
    }
    if (!entry.name.endsWith('.html')) continue;
    const html = readFileSync(file, 'utf8');
    const page = new URL(relative(output, file).replaceAll('\\', '/'), 'https://talrivo.com/');
    const updated = html.replace(
      /(<(?:script|link)\b[^>]*?\s(?:src|href)=")((?:\.\.\/)*|\/)([\w-]+\.(?:js|css))\?v=[\w.-]+"/gi,
      (original, tag, prefix, name) => {
        if (file === home && name === 'catalog.js') name = 'home-catalog.js';
        if (!versions.has(name) || new URL(prefix + name, page).pathname !== '/' + name) return original;
        return `${tag}${prefix}${name}?v=${versions.get(name)}"`;
      }
    );
    if (updated !== html) writeFileSync(file, updated);
  }
}
versionAssets(output);
console.log(`Public Pages bundle created in ./public with ${cards.length} homepage cards`);
