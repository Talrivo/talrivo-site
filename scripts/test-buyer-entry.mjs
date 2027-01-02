import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const category = readFileSync('gaming-headsets/index.html', 'utf8');
const privateLabel = readFileSync('private-label-audio-products/index.html', 'utf8');
assert.ok(privateLabel.includes('<title>Private Label Gaming Headsets &amp; Audio Products | TALRIVO</title>'),
  'Keep the existing private-label search title and canonical stable');
assert.ok(privateLabel.includes('<link rel="canonical" href="https://talrivo.com/private-label-audio-products/">'));
assert.match(privateLabel, /href="#headset-start">Compare Headset Options/);
assert.match(privateLabel, /id="headset-start" aria-labelledby="headset-start-title"/);
assert.match(privateLabel, /class="seo-page private-label-page"/);
assert.match(privateLabel, /href="entry.css\?v=20261026a"/);
assert.match(privateLabel, /We make gaming headsets in Huizhou, China/);
assert.match(privateLabel, /Changes to audio behavior, firmware, structure or electronics need a separate feasibility review/);
assert.match(privateLabel, /Confirm custom packaging quantities and costs separately/);
assert.match(privateLabel, /1,000-unit trial with your logo/);
for (const path of ['wired-gaming-headsets', 'private-label-audio-products']) {
  assert.ok(readFileSync('index.html', 'utf8').includes('href="' + path + '/"'));
}
assert.doesNotMatch(privateLabel, /guaranteed to increase clicks|guaranteed compatibility|MOQ[: ]+\d|lead time[: ]+\d/i);
const privateDescriptions = [...privateLabel.matchAll(/<meta (?:name="description"|property="og:description"|name="twitter:description") content="([^"]+)"/g)]
  .map(([, text]) => text);
assert.equal(privateDescriptions.length, 3);
assert.equal(new Set(privateDescriptions).size, 1, 'Private-label descriptions must agree across search and social');
const privateSchemas = [...privateLabel.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, json]) => JSON.parse(json));
assert.equal(privateSchemas.find(schema => schema['@type'] === 'CollectionPage').description, privateDescriptions[0]);
const privateFaqSection = privateLabel.match(/<section class="seo-section seo-faq">([\s\S]*?)<\/section>/)[1];
const privateVisibleFaq = [...privateFaqSection.matchAll(/<article><h3>([^<]+)<\/h3><p>([^<]+)<\/p><\/article>/g)]
  .map(([, question, answer]) => ({question, answer}));
assert.equal(privateVisibleFaq.length, 6);
assert.deepEqual(privateSchemas.find(schema => schema['@type'] === 'FAQPage').mainEntity
  .map(question => ({question: question.name, answer: question.acceptedAnswer.text})), privateVisibleFaq,
  'Private-label structured FAQ must match every visible question and answer');
for (const [file, product, inquiry, reference] of [
  ['private-label-audio-products/index.html', 'audio-products', 'oem-odm', 'private-label-range'],
  ['rfq-guide/index.html', 'gaming-headsets', 'rfq', 'rfq-template'],
  ['insights/compare-wired-wireless-gaming-headsets/index.html', 'gaming-headsets', 'compare'],
  ['insights/g941-color-options-wireless-gaming-headset/index.html', 'g941', 'oem-odm'],
  ['gaming-headsets/g938-wireless/index.html', 'g938', 'quick-question'],
]) {
  const content = readFileSync(file, 'utf8');
  const routes = [...content.matchAll(/href="([^"]*contact\/\?[^\"]+)"/g)]
    .map(([, href]) => new URL(href.replaceAll('&amp;', '&'), `https://talrivo.com/${file}`));
  assert.ok(routes.some(url => url.searchParams.get('product') === product
    && url.searchParams.get('inquiry') === inquiry && url.hash === '#inquiry-form'
    && (!reference || url.searchParams.get('reference') === reference)), `${file}: preserve buyer intent in the contact route`);
}
const g938 = readFileSync('gaming-headsets/g938-wireless/index.html', 'utf8');
assert.ok(g938.includes('<title>Tri-Mode Wireless Gaming Headset for PC and Phone | G938</title>'),
  'Identify the tri-mode headset and its PC and phone use cases');
const g938Description = 'See how this gaming headset connects via 2.4GHz, Bluetooth or a 3.5 mm cable. Watch the USB-C phone demo and request an OEM sample with 53mm drivers.';
for (const attribute of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
  assert.ok(g938.includes(`<meta ${attribute} content="${g938Description}">`));
}
const g938Page = [...g938.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, json]) => JSON.parse(json)).find(schema => schema['@type'] === 'WebPage');
assert.equal(g938Page.description, g938Description);
for (const evidence of ['53mm drivers', 'id="receiver-accessories"', 'id="hands-on-demo"']) {
  assert.ok(g938.includes(evidence), `G938 snippet must have visible support: ${evidence}`);
}
const copyPages = [
  ['gaming-headsets/g936-lightweight/index.html', 'WebPage',
    'Wireless Gaming Headset with Fabric Ear Cups | G936',
    'Wireless gaming headset with fabric ear cushions'],
  ['gaming-headsets/g938-wireless/index.html', 'WebPage',
    'Tri-Mode Wireless Gaming Headset for PC and Phone | G938',
    'Tri-mode wireless gaming headset with 53mm drivers'],
  ['gaming-headsets/g941-tri-mode-anc/index.html', 'WebPage',
    'Tri-Mode Wireless Gaming Headset with 50mm Drivers | G941',
    'Tri-mode wireless gaming headset'],
  ['wired-gaming-headsets/index.html', 'CollectionPage',
    'Wired Gaming Headset Manufacturer | RGB Models | TALRIVO',
    'Wired RGB gaming headsets for your brand'],
  ['oem-odm/index.html', 'Service',
    'Gaming Headset OEM/ODM Customization | Logo & Packaging',
    'Custom gaming headsets with your logo and packaging'],
];
const sitemap = readFileSync('sitemap.xml', 'utf8');
const llms = readFileSync('llms.txt', 'utf8');
for (const [file, schemaType, title, heading] of copyPages) {
  const html = readFileSync(file, 'utf8');
  const decode = value => value.replaceAll('&amp;', '&');
  assert.equal(decode(html.match(/<title>([^<]+)<\/title>/)[1]), title, `${file}: product-led title`);
  for (const attribute of ['property="og:title"', 'name="twitter:title"']) {
    assert.equal(decode(html.match(new RegExp(`<meta ${attribute} content="([^"]+)"`))[1]), title,
      `${file}: search and social titles must agree`);
  }
  const descriptions = [...html.matchAll(/<meta (?:name="description"|property="og:description"|name="twitter:description") content="([^"]+)"/g)]
    .map(([, text]) => text);
  assert.equal(descriptions.length, 3);
  assert.equal(new Set(descriptions).size, 1, `${file}: synchronized descriptions`);
  assert.match(descriptions[0], /gaming headset/i);
  assert.match(descriptions[0], /samples?/i);
  assert.doesNotMatch(descriptions[0], /RFQ|feasibility review|Wired Sourcing/);
  assert.ok(html.includes(`<h1>${heading}</h1>`), `${file}: visible product heading`);
  const url = `https://talrivo.com/${file.replace(/index\.html$/, '')}`;
  assert.ok(html.includes(`<link rel="canonical" href="${url}">`), `${file}: preserve canonical`);
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(([, json]) => JSON.parse(json));
  const main = schemas.find(schema => schema['@type'] === schemaType);
  assert.ok(main, `${file}: preserve ${schemaType} markup`);
  assert.equal(main.description, descriptions[0], `${file}: structured description matches search`);
  const expectedRevision = {
    'gaming-headsets/g936-lightweight/index.html': '2026-12-30',
    'gaming-headsets/g938-wireless/index.html': '2026-12-26',
    'gaming-headsets/g941-tri-mode-anc/index.html': '2026-11-10',
    'wired-gaming-headsets/index.html': '2026-12-20',
    'oem-odm/index.html': '2026-12-26',
  }[file] ?? '2026-10-29';
  if (schemaType !== 'Service') {
    assert.equal(main.name, title);
    assert.equal(main.dateModified, expectedRevision);
  }
  assert.ok(sitemap.includes(`<loc>${url}</loc>\n    <lastmod>${expectedRevision}</lastmod>`), `${file}: sitemap revision date`);
  assert.ok(llms.includes(`](${url}):`), `${file}: retain the model or category listing`);
}
const g936 = readFileSync('gaming-headsets/g936-lightweight/index.html', 'utf8');
for (const fact of ['40mm', '800mAh', '20ms listed 2.4G latency', 'approximately 40 hours with lighting off']) {
  assert.ok(g936.includes(fact), `Keep G936 specification and runtime conditions: ${fact}`);
}
assert.match(g936, /href="#sample-checklist">Sample Checklist/);
assert.match(g936, /href="\.\.\/\.\.\/contact\/\?product=g936&amp;inquiry=sample#inquiry-form">Ask About G936 Samples/);
assert.match(g938, /Completed Bluetooth pairing is not clearly visible/);
assert.match(g938, /approximately 50 hours with lighting off/);
assert.match(g938, /href="\.\.\/\.\.\/contact\/\?product=g938&amp;inquiry=sample#inquiry-form">Ask About G938 Samples/);
const oem = readFileSync('oem-odm/index.html', 'utf8');
assert.match(oem, /Available options depend on the selected model/);
assert.match(oem, /Functional or hardware changes need a separate feasibility review/);
assert.match(oem, /href="#customization-scope">See Customization Options/);
assert.match(oem, /class="seo-page customization-page"/);
assert.match(oem, /href="entry.css\?v=20261104a"/);
assert.ok(oem.indexOf('class="button primary" href="#customization-scope"') < oem.indexOf('<img src='));
assert.equal((oem.match(/reference=oem-customization#inquiry-form/g) || []).length, 6);
assert.equal((oem.match(/<tr role="row"><th scope="row"/g) || []).length, 6);
assert.equal((oem.match(/data-label="Review before confirmation"/g) || []).length, 6);
assert.equal((oem.match(/data-label="Record for approval"/g) || []).length, 6);
assert.match(oem, /id="customization-brief" aria-labelledby="customization-brief-title"/);
assert.match(oem, /href="\.\.\/assets\/downloads\/gaming-headset-customization-brief\.txt" download/);
assert.match(oem, /not an approved specification or quotation/);
assert.match(oem, /not a completed custom order/);
assert.match(oem, /Orders start at 1,000 units per model/);
assert.match(oem, /Finished artwork is not needed for a first question/);
const oemSchemas = [...oem.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, json]) => JSON.parse(json));
assert.deepEqual(oemSchemas.map(schema => schema['@type']), ['FAQPage', 'BreadcrumbList', 'Service']);
assert.equal(oemSchemas.find(schema => schema['@type'] === 'Service').dateModified, '2026-12-26');
const oemVisibleFaq = [...oem.match(/<section class="seo-section seo-faq">([\s\S]*?)<\/section>/)[1]
  .matchAll(/<article><h3>([^<]+)<\/h3><p>([^<]+)<\/p><\/article>/g)]
  .map(([, question, answer]) => ({question, answer}));
assert.equal(oemVisibleFaq.length, 5);
assert.deepEqual(oemSchemas.find(schema => schema['@type'] === 'FAQPage').mainEntity
  .map(item => ({question: item.name, answer: item.acceptedAnswer.text})), oemVisibleFaq);
const oemBrief = readFileSync('assets/downloads/gaming-headset-customization-brief.txt', 'utf8');
const visibleBrief = oem.match(/<pre class="customization-brief">([\s\S]*?)<\/pre>/)[1];
for (const line of visibleBrief.split('\n')) assert.ok(oemBrief.includes(line));
assert.equal(visibleBrief.split('\n').filter(line => line.endsWith(': Not confirmed')).length, 10);
assert.match(oemBrief, /Not an approved specification, quotation or completed test/);
assert.match(oemBrief, /Engineering changes require a separate feasibility review and written scope/);
const oemCss = readFileSync('oem-odm/entry.css', 'utf8');
assert.match(oemCss, /\.customization-scope-table[\s\S]*?min-width: 0/);
assert.match(oemCss, /content: attr\(data-label\)/);
console.log('Customization entry checks passed: stable title, six responsive scope rows, matching FAQ, blank English brief and six source-preserving inquiry links.');
const wired = readFileSync('wired-gaming-headsets/index.html', 'utf8');
assert.match(wired, /a USB-audio headset/);
assert.match(wired, /separately purchased adapters/);
console.log('Product search-copy checks passed: five aligned entries, preserved facts, canonical URLs and contextual sample links.');
for (const [file, title] of [
  ['gaming-headsets/index.html', 'Gaming Headset Supplier &amp; OEM Manufacturer | TALRIVO'],
  ['wireless-gaming-headsets/index.html', 'Wireless Gaming Headsets | Request an OEM Quote | TALRIVO'],
]) {
  const html = readFileSync(file, 'utf8');
  assert.ok(html.includes(`<title>${title}</title>`), `${file}: preserve the procurement title`);
  const descriptions = [...html.matchAll(/<meta (?:name="description"|property="og:description"|name="twitter:description") content="([^"]+)"/g)]
    .map(([, description]) => description);
  assert.equal(descriptions.length, 3);
  assert.equal(new Set(descriptions).size, 1, `${file}: synchronize search and social descriptions`);
  const collection = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(([, json]) => JSON.parse(json)).find(schema => schema['@type'] === 'CollectionPage');
  assert.equal(collection.description, descriptions[0]);
  assert.match(descriptions[0], /our own manufacturing business in China/);
  assert.match(html, /TALRIVO represents our own audio manufacturing business in China/);
  assert.ok(html.includes('href="../oem-odm/#customization-scope"'));
  assert.ok(html.includes('href="../videos/gaming-headset-assembly/"'));
}
assert.ok(category.indexOf('id="headset-models"') < category.indexOf('aria-labelledby="dock-title"'),
  'Show model choices before the dock preview');
assert.ok(category.indexOf('id="headset-models"') < category.indexOf('Worked selection example'),
  'Show model choices before the illustrative selection process');
const g926 = readFileSync('gaming-headsets/g926-wireless/index.html', 'utf8');
const g926Title = '2.4GHz RGB Wireless Gaming Headset with Detachable Mic | G926';
const g926Description = 'Use the 2.4GHz USB receiver for PC chat and remove the boom mic for listening. Check the 50mm drivers and 1000mAh battery specs before requesting an OEM sample.';
for (const markup of [
  `<title>${g926Title}</title>`,
  `<meta property="og:title" content="${g926Title}">`,
  `<meta name="twitter:title" content="${g926Title}">`,
  '<h1>RGB wireless gaming headset with a detachable microphone</h1>',
  'class="seo-page g926-page buyer-product-page"',
  'href="../buyer-product.css?v=20261019a"',
]) assert.ok(g926.includes(markup), `G926 buyer entry is missing ${markup}`);
for (const attribute of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
  assert.ok(g926.includes(`<meta ${attribute} content="${g926Description}">`));
}
const g926Page = [...g926.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, json]) => JSON.parse(json)).find(schema => schema['@type'] === 'WebPage');
assert.equal(g926Page.name, g926Title);
assert.equal(g926Page.description, g926Description);
const g926Overview = 'https://talrivo.com/assets/catalog/g926-wireless/evidence/display/g926-product-overview-receiver.jpg';
assert.equal(g926Page.image[0], g926Overview);
for (const attribute of ['property="og:image"', 'name="twitter:image"']) {
  assert.ok(g926.includes(`<meta ${attribute} content="${g926Overview}">`));
}
for (const id of ['receiver-accessories', 'documented-specifications']) {
  assert.equal([...g926.matchAll(new RegExp(`id="${id}"`, 'g'))].length, 1);
  assert.ok(g926.includes(`href="#${id}"`));
}
const g926Hero = g926.match(/<section class="seo-hero product-detail">([\s\S]*?)<\/section>/)[1];
assert.match(g926Hero, /detail-g926-product-overview-receiver-960\.webp/);
assert.doesNotMatch(g926Hero, /g926-use-scenes\.jpg/);
assert.match(g926Hero, /width="1254" height="850" fetchpriority="high"/);
for (const fact of ['JL7018M', '1000mAh', '50mm', '20ms', 'approximately 50 hours with lighting off']) {
  assert.ok(g926.includes(fact), `Keep the G926 listed specification: ${fact}`);
}
assert.match(g926Hero, /Confirm runtime, receiver setup and both audio and microphone operation on your target devices/);
assert.ok(g926.includes('href="../../contact/?product=g926&amp;inquiry=sample#inquiry-form"'));
const wireless = readFileSync('wireless-gaming-headsets/index.html', 'utf8');
const wirelessModels = wireless.match(/<section[^>]*id="models"[\s\S]*?<\/section>/)[0];
const wirelessCards = [...wirelessModels.matchAll(/<article data-model="([^"]+)">([\s\S]*?)<\/article>/g)];
assert.deepEqual(wirelessCards.map(([, model]) => model), ['G946', 'G936', 'G938', 'G941', 'G935', 'G940', 'G926', 'G947', 'G927', 'G939', 'G920', 'G923', 'G942']);
const wirelessSchema = [...wireless.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, json]) => JSON.parse(json)).find(item => item['@type'] === 'CollectionPage');
assert.deepEqual(wirelessSchema.mainEntity.itemListElement.map(item => item.url),
  wirelessCards.map(([, , card]) => new URL(card.match(/<h3><a href="([^"]+)"/)[1], 'https://talrivo.com/wireless-gaming-headsets/').href));
assert.deepEqual(wirelessSchema.mainEntity.itemListElement.map(item => item.position), wirelessCards.map((_, i) => i + 1));
const wirelessCatalogue = [...readFileSync('products/index.html', 'utf8').matchAll(/data-kind="wireless"><a href="([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(wirelessCards.map(([, , card]) => card.match(/<h3><a href="([^"]+)"/)[1]).sort(), wirelessCatalogue.sort());
for (const [, model, card] of wirelessCards) {
  const product = ['G927', 'G939', 'G920', 'G923', 'G942'].includes(model) ? model.toLowerCase() + '-wireless' : model.toLowerCase();
  const options = model === 'G946' ? ['g946-wireless-charging-dock', 'g946-headset-only'] : [''];
  for (const option of options) {
    const reference = option ? '&amp;reference=' + option : '';
    assert.ok(card.includes(`href="../contact/?product=${product}&amp;inquiry=rfq${reference}#inquiry-form"`));
  }
  assert.ok(card.includes('<img ') && card.includes('alt="' + model));
  if (model === 'G946') {
    assert.match(card, /g946-wireless-charging-dock#inquiry-form">Quote dock bundle<\/a>/);
    assert.match(card, /g946-headset-only#inquiry-form">Quote headset only<\/a>/);
    assert.ok(category.includes('product=g946&amp;inquiry=rfq&amp;reference=g946-wireless-charging-dock#inquiry-form">Dock bundle quote</a>'));
  } else assert.ok(card.includes(`>Get a ${model} quote</a>`));
}
const dockOptions = wireless.match(/<section[^>]*id="dock-quotes"[\s\S]*?<\/section>/)[0];
for (const option of ['g946-headset-only','g946-wireless-charging-dock']) {
  assert.ok(dockOptions.includes(`product=g946&amp;inquiry=rfq&amp;reference=${option}#inquiry-form`));
}
assert.equal(wirelessSchema.dateModified, '2026-12-30');
for (const fact of ['charging-dock option', '50mm driver', 'detachable microphone',
  'the same G946 headset in both configurations', 'The optional RGB charging dock includes a USB 2.0 hub. Confirm the dock power input and included accessories', 'not an approved packing list',
  'href="../gaming-headsets/g946-rgb/#sample-configuration"',
  'href="../contact/?product=g946&amp;inquiry=quick-question#inquiry-form"']) {
  assert.ok((wirelessCards[0][2] + dockOptions).includes(fact), `Keep the G946 discovery boundary: ${fact}`);
}
assert.ok(wireless.includes('href="../gaming-headsets/g947-foldable/"'), 'Keep G947 discoverable');
assert.ok(readFileSync('sitemap.xml', 'utf8').includes('<loc>https://talrivo.com/wireless-gaming-headsets/</loc>\n    <lastmod>2026-12-30</lastmod>'));
assert.ok(wireless.includes('<h3><a href="../gaming-headsets/g926-wireless/">RGB wireless headset with 50mm drivers</a></h3>'));
assert.ok(readFileSync('sitemap.xml', 'utf8').includes('<loc>https://talrivo.com/gaming-headsets/g926-wireless/</loc>\n    <lastmod>2026-12-20</lastmod>'));
assert.ok(readFileSync('llms.txt', 'utf8').includes('[RGB Wireless Gaming Headset / G926]'));
const modelSection = category.match(/<section[^>]*id="headset-models"[\s\S]*?<\/section>/)[0];
const cards = [...modelSection.matchAll(/<article>[\s\S]*?<\/article>/g)].map(([card]) => card);
assert.equal(cards.length, 8, 'Retain the original seven choices and add G946');
assert.ok(cards[0].includes('href="g946-rgb/"'), 'Lead with the confirmed promotion priority');
assert.ok(category.indexOf('id="headset-models"') < category.indexOf('aria-labelledby="connection-range-title"'), 'Show product cards before long selection guidance');
assert.equal(cards.filter(card => card.includes('class="browse-details"')).length, 8, 'Every product has a direct details action');

assert.equal(cards.filter(card => card.includes('href="g946-rgb/"')).length, 1);
const schemas = [...category.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, json]) => JSON.parse(json));
const items = schemas.find(schema => schema['@type'] === 'CollectionPage').mainEntity.itemListElement;
assert.deepEqual(items.map(item => item.url), cards.map(card => {
  const href = card.match(/<h3><a[^>]*href="([^"]+)"/)[1];
  return new URL(href, 'https://talrivo.com/gaming-headsets/').href;
}), 'Structured list must match the visible model order');

const product = readFileSync('gaming-headsets/g946-rgb/index.html', 'utf8');
for (const id of ['style-video', 'documented-specifications', 'sample-configuration']) {
  assert.ok(product.includes(`id="${id}"`), `Missing G946 destination: ${id}`);
  assert.ok(product.includes(`href="#${id}"`), `Missing G946 navigation: ${id}`);
}
assert.match(product, /https:\/\/www.youtube.com\/shorts\/PGj_ESVdFgA/);
assert.match(product, /not real customer footage/);
assert.match(product, /not establish compatibility or included accessories/);
assert.match(product, /reference=g946-style/);
assert.equal((product.match(/https:\/\/youtu\.be\/sEeuIEnkcrQ/g)||[]).length,1);
const films = product.match(/<section[^>]*id="style-video"[\s\S]*?<\/section>/)[0];
assert.match(films,/creative visualizations/);
assert.match(films,/href="#sample-configuration"/);
assert.equal((films.match(/<article>/g)||[]).length,2);
assert.doesNotMatch(films,/<iframe|<video|youtube\.com\/embed|autoplay/);

const configurations = product.match(/<section[^>]*id="sample-configuration"[\s\S]*?<\/section>/)[0];
assert.equal([...product.matchAll(/id="sample-configuration"/g)].length, 1);
assert.ok(product.indexOf('id="sample-configuration"') < product.indexOf('id="style-video"'), 'Show configuration choices before the style concept');
assert.deepEqual([...configurations.matchAll(/data-configuration="([^"]+)"/g)].map(([, key]) => key),
  ['headset-only', 'wireless-charging-dock']);
assert.match(configurations, /headset itself is identical in both configurations/);
assert.match(configurations, /charging dock is not included/);
assert.match(configurations, /charges the headset wirelessly/);
for (const reference of ['g946-headset-only', 'g946-wireless-charging-dock']) {
  assert.ok(configurations.includes(`href="../../contact/?product=g946&amp;inquiry=sample&amp;reference=${reference}#inquiry-form"`));
}
assert.doesNotMatch(product, /\bQi\b|charging phones|universal charging|wireless fast charging/i, 'Do not infer a charging standard, third-party compatibility or speed');
const productFaq = [...product.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, json]) => JSON.parse(json)).find(item => item['@type'] === 'FAQPage').mainEntity;
const visibleProductFaq = [...product.match(/<section class="seo-section seo-faq">([\s\S]*?)<\/section>/)[1]
  .matchAll(/<article><h3>([^<]+)<\/h3><p>([^<]+)<\/p><\/article>/g)]
  .map(([, question, answer]) => ({ question, answer }));
assert.equal(visibleProductFaq.length, 4);
assert.deepEqual(productFaq.map(item => ({ question: item.name, answer: item.acceptedAnswer.text })), visibleProductFaq);
assert.ok(cards.find(card => card.includes('href="g946-rgb/"')).includes('both use the same headset'));
assert.doesNotMatch(product, /<iframe/, 'The style link must not load third-party video before a user action');
assert.doesNotMatch(product, /"@type":"VideoObject"/, 'Do not invent video upload metadata');
console.log('Buyer entry checks passed: model prominence, eight matching structured choices, G946 anchors and style-video boundaries.');

const comparisonFiles = [
  ['product-comparison/index.html', [
    ['g938-wireless', ['2.4GHz / Bluetooth / wired', '53mm', '1000mAh', 'Approximately 50 hours', 'Detachable microphone, aluminum fork arm and each connection mode.']],
    ['g941-tri-mode-anc', ['2.4GHz / Bluetooth / wired', '50mm', '1000mAh', 'Approximately 50 hours', 'Receiver, detachable microphone and selected-version features in each mode.']],
    ['g936-lightweight', ['2.4GHz wireless; confirm supplied cable and receiver functions', '40mm', '800mAh', 'Approximately 40 hours', 'Fabric cushions, detachable microphone and target-device connection.']],
    ['g935-wireless', ['2.4GHz wireless', '40mm', '500mAh', 'Approximately 25 hours', 'Detachable microphone and supplied accessories. Distinguish from the wired G935 version.']],
  ]],
  ['wireless-gaming-headsets/index.html', [
    ['g936-lightweight', ['2.4GHz receiver', '40mm', '800mAh', 'About 40h', '3h', 'Detachable']],
    ['g938-wireless', ['2.4GHz / Bluetooth / wired', '53mm', '1000mAh', 'About 50h', '3-4h', 'Detachable']],
    ['g941-tri-mode-anc', ['2.4GHz / Bluetooth / wired', '50mm', '1000mAh', 'About 50h', '3-4h', 'Detachable']],
    ['g935-wireless', ['2.4GHz receiver', '40mm', '500mAh', 'About 25h', '2h', 'Detachable']],
  ]],
];
for (const [file, expectedRows] of comparisonFiles) {
  const html = readFileSync(file, 'utf8');
  assert.ok(html.includes(`href="../comparison.css?v=${file === 'product-comparison/index.html' ? '20261113shortlist' : '20261024'}"`));
  const tables = [...html.matchAll(/<table class="sample-check-table buyer-comparison-table" role="table"[\s\S]*?<\/table>/g)];
  assert.equal(tables.length, 1, `${file}: use one static source of comparison facts`);
  const table = tables[0][0];
  const headers = [...table.matchAll(/<th scope="col" role="columnheader">([^<]+)<\/th>/g)].map(([, name]) => name);
  const body = table.match(/<tbody role="rowgroup">([\s\S]*?)<\/tbody>/)[1];
  const rows = [...body.matchAll(/<tr role="row">([\s\S]*?)<\/tr>/g)];
  assert.equal(rows.length, expectedRows.length);
  rows.forEach(([, row], index) => {
    assert.match(row, /<th scope="row" role="rowheader">/);
    assert.ok(row.includes(`href="../gaming-headsets/${expectedRows[index][0]}/"`));
    const cells = [...row.matchAll(/<td role="cell"><span class="comparison-label" aria-hidden="true">([^<]+)<\/span>([^<]+)<\/td>/g)];
    assert.deepEqual(cells.map(([, label]) => label), headers.slice(1), `${file}: mobile labels must match the column headers`);
    assert.deepEqual(cells.map(([, , value]) => value), expectedRows[index][1], `${file}: preserve listed product facts`);
  });
}
const comparison = readFileSync('product-comparison/index.html', 'utf8');
assert.ok(comparison.includes('<title>Wireless Gaming Headset Comparison for OEM Buyers | TALRIVO</title>'));
assert.doesNotMatch(comparison, /Best first (?:review|stop)/);
assert.match(comparison, /Fabric ear cushions \/ G936/);
const comparisonFaq = [...comparison.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, json]) => JSON.parse(json)).find(schema => schema['@type'] === 'FAQPage');
const faqContent = comparison.match(/<section class="seo-section seo-faq">([\s\S]*?)<\/section>/)[1];
const visibleFaq = [...faqContent.matchAll(/<article><h3>([^<]+)<\/h3><p>([^<]+)<\/p><\/article>/g)]
  .map(([, question, answer]) => ({question, answer}));
assert.deepEqual(comparisonFaq.mainEntity.map(q => ({question: q.name, answer: q.acceptedAnswer.text})), visibleFaq);
const comparisonCss = readFileSync('comparison.css', 'utf8');
assert.match(comparisonCss, /@media \(max-width: 820px\)/);
assert.match(comparisonCss, /\.buyer-comparison-table\s*\{[^}]*min-width: 0;/);
assert.match(comparisonCss, /\.buyer-comparison-table thead\s*\{[^}]*clip-path: inset\(50%\);/);
assert.match(comparisonCss, /min-height: 48px;/);
console.log('Comparison checks passed: identical listed facts, matching mobile labels, table semantics, larger model links, stable title and synchronized FAQ.');

// Nested VideoObject entries are validated by Google too, not only top-level scripts.
const g938WatchSchemas = [...readFileSync('videos/g938-phone-setup-controls/index.html', 'utf8')
  .matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, json]) => JSON.parse(json));
const g938Demo = g938WatchSchemas.find(schema => schema['@type'] === 'VideoObject');
for (const field of ['@id', 'name', 'thumbnailUrl', 'uploadDate', 'description', 'embedUrl', 'duration']) {
  assert.ok(g938Page.subjectOf[field], `G938 embedded video needs ${field}`);
  assert.deepEqual(g938Page.subjectOf[field], g938Demo[field],
    `G938 embedded video must match its existing watch-page ${field}`);
}

// Keep the requirement shortlist navigable and its structured model order aligned.
const quickShortlist = comparison.match(/<section[^>]*id="quick-shortlist"[\s\S]*?<\/section>/)?.[0];
assert.ok(quickShortlist, 'Comparison deep link must resolve to the visible requirement shortlist');
const visibleModelUrls = [...quickShortlist.matchAll(/<a class="buyer-resource-link" href="([^"]+)"/g)]
  .map(([, href]) => new URL(href, 'https://talrivo.com/product-comparison/').href)
  .filter(href => href.includes('/gaming-headsets/'));
const modelList = [...comparison.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, json]) => JSON.parse(json)).find(item => item['@type'] === 'ItemList');
assert.equal(visibleModelUrls.length, 6);
assert.deepEqual(modelList.itemListElement.map(item => item.url), visibleModelUrls,
  'Structured model choices must match visible model links and order');
assert.deepEqual(modelList.itemListElement.map(item => item.position), [1, 2, 3, 4, 5, 6]);
const sampleGuide = readFileSync('insights/evaluate-gaming-headset-sample-before-bulk-order/index.html', 'utf8');
for (const href of ['../../gaming-headsets/g936-lightweight/', '../../gaming-headsets/g946-rgb/#sample-configuration', '../../product-comparison/#quick-shortlist']) {
  assert.ok(sampleGuide.includes(`href="${href}"`), `Sample guide: missing contextual path ${href}`);
}
assert.ok(g936.includes('href="../../product-comparison/#quick-shortlist"'),
  'G936 buyers need a return path to the requirement-led model shortlist');
assert.doesNotMatch(sampleGuide, /compares G935, G938, G940 and G941/,
  'Do not describe an absent G940 table row as a compared specification');
console.log('Sample discovery checks passed: six aligned model choices and contextual guide/product links.');

const sampleRequest = readFileSync('sample-request/index.html', 'utf8');
const sampleRouteNav = sampleRequest.match(/<nav class="link-list" aria-label="Sample product routes">([\s\S]*?)<\/nav>/)[1];
for (const target of ['headset-sample-shortlist', 'bluetooth-samples', 'tws-samples']) {
  assert.ok(sampleRouteNav.includes(`href="#${target}"`));
  assert.equal([...sampleRequest.matchAll(new RegExp(`id="${target}"`, 'g'))].length, 1);
}
const twsSampleSection = sampleRequest.match(/<section[^>]*id="tws-samples"[\s\S]*?<\/section>/)[0];
for (const model of ['tws044f', 'earclip09s']) {
  assert.ok(twsSampleSection.includes(`href="../tws-earbuds/${model}/"`));
  assert.ok(twsSampleSection.includes(`href="../contact/?product=${model}&amp;inquiry=sample#inquiry-form"`));
}
const categorySchemas = [...category.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json));
const categoryFaq = category.match(/<section class="seo-section seo-faq">([\s\S]*?)<\/section>/)[1];
const visibleCategoryFaq = [...categoryFaq.matchAll(/<article><h3>([^<]+)<\/h3><p>([^<]+)<\/p><\/article>/g)].map(([, question, answer]) => ({question,answer}));
assert.deepEqual(categorySchemas.find(s => s['@type'] === 'FAQPage').mainEntity.map(q => ({question:q.name,answer:q.acceptedAnswer.text})), visibleCategoryFaq);
const categoryRevision = categorySchemas.find(s => s['@type'] === 'CollectionPage').dateModified;
assert.ok(categoryRevision >= '2026-12-07');
assert.ok(readFileSync('sitemap.xml', 'utf8').includes(`<loc>https://talrivo.com/gaming-headsets/</loc>\n    <lastmod>${categoryRevision}</lastmod>`));
console.log('Buyer route checks passed: sample category anchors, exact TWS sample selections and synchronized gaming FAQ.');

assert.ok(wireless.includes('reference=g946-compare-packages#inquiry-form'));
assert.ok(wireless.includes('../audio-products-for-distributors/#assortment-checks'));
assert.ok(category.includes('../insights/gaming-headset-import-documents-checklist/#certificate-match'));

for (const file of ['index.html', 'private-label-audio-products/index.html']) {
  const source = readFileSync(file, 'utf8');
  const policy = 'The minimum order is 1,000 units per model. For TWS earbuds, that means 1,000 sets. You can place a 1,000-unit trial with your logo. Confirm custom packaging quantities and costs separately.';
  const faq = [...source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap(([, raw]) => { const data = JSON.parse(raw); return data['@graph'] ?? [data]; })
    .find(item => item['@type'] === 'FAQPage');
  assert.ok(faq.mainEntity.some(q => q.acceptedAnswer.text.startsWith(policy)), file);
  assert.ok(source.split('<body').pop().includes(policy), file);
}

assert.ok(wireless.includes("inquiry=sample&amp;reference=mic-comparison-guide#inquiry-form"));

// A split order is optional. The single-model quote must come first.
const singleTrial = category.indexOf('reference=single-trial#inquiry-form');
assert.ok(singleTrial > 0 && singleTrial < category.indexOf('reference=first-models#inquiry-form'));
assert.ok(category.includes('Minimum order: 1,000 headsets per model.'));
for (const path of ['gaming-headsets/g946-rgb/', 'gaming-headsets/', 'wireless-gaming-headsets/', 'wired-gaming-headsets/', 'bluetooth-headphones/', 'tws-earbuds/', 'private-label-audio-products/', 'contact/', '']) {
  const page = readFileSync(path + 'index.html', 'utf8');
  assert.match(page, /1,000 (units|sets|headsets)/, path);
  assert.doesNotMatch(page, /(?:MOQ|minimum of|orders start at|custom packaging from)[^.<]{0,18}[23],000|g946-oem\.webp/i, path);
}
