import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const analyticsCode = readFileSync(`${root}/analytics.js`, 'utf8');
const contactCode = readFileSync(`${root}/contact-form.js`, 'utf8');
const contactHtml = readFileSync(`${root}/contact/index.html`, 'utf8');
const productSelect = contactHtml.match(/<select name="product"[^>]*>([\s\S]*?)<\/select>/)[1];
const productOptions = [...productSelect.matchAll(/<option(?: value="([^"]*)")?>([^<]*)<\/option>/g)]
  .map((match) => (match[1] ?? match[2]).replaceAll('&amp;', '&'));

function storageWith(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
    value: (key) => values.get(key)
  };
}

function runAnalytics(url, consent = 'granted', existingSource = null, referrer = '') {
  const initial = { talrivoAnalyticsConsent: consent };
  if (existingSource) initial.talrivoInquirySource = JSON.stringify(existingSource);
  const storage = storageWith(initial);
  const document = {
    referrer,
    readyState: 'complete',
    head: { appendChild() {} },
    body: { appendChild() {} },
    addEventListener() {},
    querySelector: () => null,
    createElement: () => ({ addEventListener() {}, remove() {}, setAttribute() {} })
  };
  const window = { location: new URL(url), localStorage: storage };

  vm.runInNewContext(analyticsCode, { window, document, URL, URLSearchParams, Date });
  const source = storage.value('talrivoInquirySource');
  return source ? JSON.parse(source) : null;
}

function runContact(url, storedSource = null, consent = 'granted') {
  const nodes = new Map();
  const events = [];
  const storage = storageWith(storedSource ? { talrivoInquirySource: JSON.stringify(storedSource) } : {});
  if (consent) storage.setItem('talrivoAnalyticsConsent', consent);
  const makeNode = () => ({
    value: '',
    disabled: false,
    classList: { add() {}, remove() {} },
    handlers: {},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector: (selector) => querySelector(selector),
    reset() {}
  });
  const querySelector = (selector) => {
    if (!nodes.has(selector)) nodes.set(selector, makeNode());
    return nodes.get(selector);
  };
  const productNode = querySelector('select[name="product"]');
  let selectedProduct = '';
  // A real select clears its selection when assigned a value absent from its options.
  Object.defineProperty(productNode, 'value', {
    get: () => selectedProduct,
    set: (value) => { selectedProduct = productOptions.includes(value) ? value : ''; }
  });
  const document = { querySelector, title: 'Contact TALRIVO', referrer: '' };
  const window = {
    location: new URL(url),
    localStorage: storage,
    gtag: (...args) => events.push(args),
    dispatchEvent() {}
  };

  vm.runInNewContext(contactCode, {
    window,
    document,
    URLSearchParams,
    FormData: class { get() { return ''; } },
    CustomEvent: class {},
    fetch() { throw new Error('Network access is not allowed in this test'); }
  });
  return { nodes, events, storage };
}

const captured = runAnalytics('https://talrivo.com/gaming-headsets/g938-wireless/?utm_source=linkedin&utm_medium=social&utm_campaign=g938_device_video');
assert.equal(captured.utmSource, 'linkedin');
assert.equal(captured.utmMedium, 'social');
assert.equal(captured.utmCampaign, 'g938_device_video');
assert.match(captured.firstLandingPage, /g938-wireless/);

const rejected = runAnalytics('https://talrivo.com/', 'denied', captured);
assert.equal(rejected, null);

for (const consent of [null, 'denied']) {
  const fresh = runContact('https://talrivo.com/contact/', null, consent);
  assert.equal(fresh.storage.value('talrivoInquirySource'), undefined, 'form must not create attribution storage');
  const stale = runContact('https://talrivo.com/contact/', captured, consent);
  assert.equal(stale.nodes.get('#contact-utm-source').value, '', 'form must ignore unconsented stored attribution');
}
const partialCampaign = runContact('https://talrivo.com/contact/?utm_source=facebook', captured);
assert.equal(partialCampaign.nodes.get('#contact-utm-source').value, 'facebook');
assert.equal(partialCampaign.nodes.get('#contact-utm-medium').value, '');
assert.equal(partialCampaign.nodes.get('#contact-utm-campaign').value, '');
for (const source of [[], 'invalid', 42]) {
  const malformed = runContact('https://talrivo.com/contact/', source);
  assert.equal(malformed.nodes.get('#contact-utm-source').value, '');
}

const contact = runContact('https://talrivo.com/contact/?product=g938&inquiry=quick-question', captured);
assert.equal(contact.nodes.get('#contact-utm-source').value, 'linkedin');
assert.equal(contact.nodes.get('#contact-first-landing-page').value, captured.firstLandingPage);
assert.equal(contact.nodes.get('#contact-inquiry-type').value, 'Quick product question');

const successDisplay = runContact('https://talrivo.com/contact/?sent=1');
assert.equal(successDisplay.events.filter((event) => event[1] === 'generate_lead').length, 0);

const productRoutes = {
  "g942-wireless": "G942 2.4G Wireless Gaming Headset",
  "g923-wireless": "G923 Wireless Gaming Headset",
  "g920-wireless": "G920 Wireless Gaming Headset",
  "g939-wireless": "G939 Wireless Gaming Headset",
  "g927-wireless": "G927 Wireless Gaming Headset",
  "g921-wireless": "G921 Wireless Gaming Headset",
  "g919-wireless": "G919 Wireless Gaming Headset",
  "g942-wired": "G942 RGB Wired Gaming Headset",
  "g935-wired": "G935 RGB Wired Gaming Headset",
  "g936-wired": "G936 RGB Wired Gaming Headset",
  "g939-wired": "G939 RGB Wired Gaming Headset",
  "g923-wired": "G923 RGB Wired Gaming Headset",
  "g941-wired": "G941 Wired Gaming Visual Candidate",
  "g920-wired": "G920 Wired Gaming Headset",
  "g926-wired": "G926 Wired Gaming Headset",
  "g927-wired": "G927 Wired Gaming Headset",
  "g938-wired": "G938 Wired Gaming Headset",
  "g921-wired": "G921 Wired Gaming Headset",
  "g919-wired": "G919 Wired Gaming Headset",
  "g909-wired": "G909 Wired Gaming Headset",
  "tws-tws042s": "TWS042S ANC True Wireless Earbuds",
  "tws-tws057": "TWS057 ANC True Wireless Earbuds",
  "tws-tws029": "TWS029 True Wireless Earbuds",
  "tws-tws035": "TWS035 ANC True Wireless Earbuds",
  "tws-tws031": "TWS031 ANC True Wireless Earbuds",
  "tws-tws040": "TWS040 ANC True Wireless Earbuds",
  "tws-tws044": "TWS044 ANC True Wireless Earbuds",
  "tws-tws008": "TWS008 ANC True Wireless Earbuds",
  "tws-tws052": "TWS052 ANC True Wireless Earbuds",
  "tws-twsz10": "TWSZ10 ANC True Wireless Earbuds",
  "tws-tws059": "TWS059 ANC True Wireless Earbuds",
  "tws-tws007": "TWS007 True Wireless Earbuds",
  "tws-tws005": "TWS005 True Wireless Earbuds",
  "tws-tws002": "TWS002 True Wireless Earbuds",
  "tws-ows-103": "OWS103 Open-Ear Wireless Earbuds",
  "tws-tws012": "TWS012 True Wireless Earbuds",
  "tws-tws013": "TWS013 ANC / Basic True Wireless Earbuds",
  "tws-tws070": "TWS070 ANC True Wireless Earbuds",
  "tws-bch-002": "BCH002 Bone Conduction Headphones",
  'dock-headset': 'Magnetic Charging Dock Headset Preview',
  'identify-headset': 'Gaming Headset - Model Not Yet Identified',
  'gaming-headsets': 'Gaming Headset Collection',
  'wireless-gaming-headsets': 'Wireless Gaming Headset Series',
  'wired-gaming-headsets': 'Wired RGB Gaming Headset Series',
  'bluetooth-headphones': 'Bluetooth Headphones',
  'bluetooth-speakers': 'Bluetooth Speakers',
  bh101: 'BH-101 Portable Bluetooth Speaker',
  'type-c-earphones': 'Type-C Earphones',
  tc1: 'TC-1 Type-C Earphone',
  'custom-audio': 'Custom Audio Project',
  'tws-earbuds': 'TWS & Open-Ear Earbuds',
  g926: 'G926 Wireless Gaming Headset',
  g935: 'G935 Wireless Gaming Headset',
  'G942-wired': 'G942 RGB Wired Gaming Headset',
  'G935-wired': 'G935 RGB Wired Gaming Headset',
  g936: 'G936 Lightweight Gaming Headset',
  g938: 'G938 Wireless Gaming Headset',
  g940: 'G940 Low-Latency Wireless Gaming Headset',
  g941: 'G941 Tri-Mode ANC Gaming Headset',
  g946: 'G946 Tri-Mode RGB Gaming Headset',
  g947: 'G947 Tri-Mode Gaming Headset',
  ha01: 'HA01 Hybrid ANC Headphones with Removable Battery',
  bt03: 'BT03 Lightweight Bluetooth Headphones',
  kd001: 'KD001 Kids’ Foldable Bluetooth Headphones',
  t07: 'T07 Open-Ear Hook Earbuds',
  b7: 'B7 Bluetooth Over-Ear Headphone',
  b9: 'B9 Bluetooth Over-Ear Headphone',
  b10: 'B10 Bluetooth Over-Ear Headphone',
  tws044f: 'TWS044F Earbuds',
  earclip09s: 'Earclip09S Open-Ear TWS Earbuds',
  'g938-g941': 'G938 / G941 Gaming Headset Comparison',
  'audio-products': 'Custom Audio Project'
};
const sourceRoutes = vm.runInNewContext(`(${contactCode.match(/const productSelections = (\{[\s\S]*?\n  \});/)[1]})`);
assert.deepEqual(Object.keys(productRoutes).sort(), Object.keys(sourceRoutes).sort(), 'Test every supported product key, including legacy pages');
for (const [route, expected] of Object.entries(productRoutes)) {
  const inquiry = route === 'g938-g941' ? 'compare' : 'sample';
  const result = runContact(`https://talrivo.com/contact/?product=${route}&inquiry=${inquiry}`);
  assert.equal(result.nodes.get('select[name="product"]').value, expected, `${route} must select an existing product option`);
  assert.equal(result.nodes.get('#contact-inquiry-type').value, inquiry === 'compare' ? 'Model comparison' : 'Sample request');
  assert.ok(result.nodes.get('#contact-selected-from').value.includes(`Product: ${expected}`));
}
const g938VideoContact = runContact('https://talrivo.com/contact/?product=g938&inquiry=quick-question&reference=g938-phone-setup', captured);
assert.equal(g938VideoContact.nodes.get('select[name="product"]').value, 'G938 Wireless Gaming Headset');
assert.equal(g938VideoContact.nodes.get('#contact-inquiry-type').value, 'Quick product question');
assert.match(g938VideoContact.nodes.get('#contact-product-reference').value, /G938 phone setup and controls.*AKqT0fzuqW8/);
assert.equal(g938VideoContact.nodes.get('#contact-reference-note').hidden, false);
assert.equal(g938VideoContact.nodes.get('#contact-utm-source').value, 'linkedin');
assert.equal(g938VideoContact.events.length, 0, 'opening a video inquiry must not generate a lead');
const unknownProduct = runContact('https://talrivo.com/contact/?product=unknown-model');
for (const [route, expected] of [['model-code', 'Model comparison'], ['oem-odm', 'OEM / private-label project']]) {
  const legacy = runContact(`https://talrivo.com/contact/?product=gaming-headsets&inquiry=${route}`);
  assert.equal(legacy.nodes.get('#contact-inquiry-type').value, expected);
  assert.ok(legacy.nodes.get('#contact-selected-from').value.includes(`Inquiry: ${expected}`));
  assert.equal(legacy.events.length, 0, 'opening a legacy inquiry route must not generate a lead');
}
for (const inquiry of ['quick-question', 'sample']) {
  const guide = runContact(`https://talrivo.com/contact/?product=wired-gaming-headsets&inquiry=${inquiry}&reference=usb-connection-guide`, captured);
  assert.equal(guide.nodes.get('select[name="product"]').value, 'Wired RGB Gaming Headset Series');
  assert.equal(guide.nodes.get('#contact-inquiry-type').value, inquiry === 'sample' ? 'Sample request' : 'Quick product question');
  assert.match(guide.nodes.get('#contact-product-reference').value, /Gaming headset USB audio or lighting guide: https:\/\/talrivo.com\/insights\/gaming-headset-usb-audio-or-lighting\//);
  assert.equal(guide.nodes.get('#contact-reference-note').hidden, false);
  assert.match(guide.nodes.get('#contact-reference-note').textContent, /Guide reference:.*target device/);
  assert.doesNotMatch(guide.nodes.get('#contact-reference-note').textContent, /timestamp/);
  assert.equal(guide.nodes.get('#contact-utm-source').value, 'linkedin');
  assert.equal(guide.events.length, 0, 'opening a guide inquiry must not generate a lead');
}
const videoContact = runContact('https://talrivo.com/contact/?product=identify-headset&inquiry=quick-question&reference=hk-headsets-2026');
for (const [reference, title, prompt, inquiry = 'quick-question'] of [
  ['mic-comparison-guide', 'Gaming headset microphone sample comparison', /connection mode/],
  ['packing-checklist', 'Gaming headset packaging and accessories checklist', /which receiver/],
  ['import-documents-guide', 'Gaming headset import documents checklist', /destination market and document number/, 'documents']
]) {
  for (const consent of [null, 'denied', 'granted']) {
    const guide = runContact(`https://talrivo.com/contact/?product=gaming-headsets&inquiry=${inquiry}&reference=${reference}`, null, consent);
    assert.match(guide.nodes.get('#contact-product-reference').value, new RegExp(title));
    assert.equal(guide.nodes.get('#contact-reference-note').hidden, false);
    assert.match(guide.nodes.get('#contact-reference-note').textContent, prompt);
    assert.doesNotMatch(guide.nodes.get('#contact-reference-note').textContent, /timestamp|USB or 3.5mm/);
    assert.equal(guide.nodes.get('select[name="product"]').value, 'Gaming Headset Collection');
    assert.equal(guide.nodes.get('#contact-inquiry-type').value, inquiry === 'documents' ? 'Product document question' : 'Quick product question');
    assert.equal(guide.events.length, 0, 'opening an article question is not a lead');
    assert.equal(guide.storage.value('talrivoInquirySource'), undefined, 'explicit guide context needs no tracking storage');
  }
}
const assemblyContact = runContact('https://talrivo.com/contact/?product=gaming-headsets&inquiry=quick-question&reference=g935-assembly');
for (const [reference, product, inquiry, expectedProduct, expectedInquiry, prompt] of [
  ['private-label-range', 'audio-products', 'oem-odm', 'Custom Audio Project', 'OEM / private-label project', /Finished artwork is not needed/],
  ['rfq-template', 'gaming-headsets', 'rfq', 'Gaming Headset Collection', 'Quotation request', /Leave anything undecided as a question/],
  ['oem-supplier-checklist', 'gaming-headsets', 'quick-question', 'Gaming Headset Collection', 'Quick product question', /which supplier detail is missing/],
  ['oem-supplier-checklist', 'gaming-headsets', 'rfq', 'Gaming Headset Collection', 'Quotation request', /which supplier detail is missing/],
  ['oem-customization', 'gaming-headsets', 'oem-odm', 'Gaming Headset Collection', 'OEM / private-label project', /Finished artwork is not needed for a first question/],
]) {
  for (const consent of [null, 'denied', 'granted']) {
    const contact = runContact(`https://talrivo.com/contact/?product=${product}&inquiry=${inquiry}&reference=${reference}`, null, consent);
    assert.equal(contact.nodes.get('select[name="product"]').value, expectedProduct);
    assert.equal(contact.nodes.get('#contact-inquiry-type').value, expectedInquiry);
    assert.ok(contact.nodes.get('#contact-product-reference').value.includes('https://talrivo.com/'));
    assert.match(contact.nodes.get('#contact-reference-note').textContent, prompt);
    assert.doesNotMatch(contact.nodes.get('#contact-reference-note').textContent, /timestamp/);
    assert.equal(contact.storage.value('talrivoInquirySource'), undefined, 'Functional page context must not require tracking storage');
    assert.equal(contact.events.length, 0, 'Opening a buying-stage inquiry is not a lead');
  }
}
const g946StyleContact = runContact('https://talrivo.com/contact/?product=g946&inquiry=quick-question&reference=g946-style');
assert.equal(g946StyleContact.nodes.get('select[name="product"]').value, 'G946 Tri-Mode RGB Gaming Headset');
assert.match(g946StyleContact.nodes.get('#contact-product-reference').value, /G946 fashion-to-gaming style concept.*PGj_ESVdFgA/);
assert.equal(g946StyleContact.nodes.get('#contact-reference-note').hidden, false);
for (const [reference, label, detail] of [
  ['g946-headset-only', 'G946 Headset Only', 'Charging dock not included'],
  ['g946-wireless-charging-dock', 'G946 with Wireless Charging Dock', 'Same G946 headset plus a wireless charging dock']
]) {
  for (const consent of [null, 'denied', 'granted']) {
    const configuration = runContact(`https://talrivo.com/contact/?product=g946&inquiry=sample&reference=${reference}`, null, consent);
    assert.equal(configuration.nodes.get('select[name="product"]').value, 'G946 Tri-Mode RGB Gaming Headset');
    assert.equal(configuration.nodes.get('#contact-inquiry-type').value, 'Sample request');
    assert.equal(configuration.nodes.get('#contact-product-reference').value,
      `${label}: https://talrivo.com/gaming-headsets/g946-rgb/#sample-configuration`);
    const note = configuration.nodes.get('#contact-reference-note');
    assert.equal(note.hidden, false);
    assert.ok(note.textContent.startsWith(`Configuration: ${label}.`));
    assert.ok(note.textContent.includes(detail));
    assert.doesNotMatch(note.textContent, /Video reference|Guide reference|timestamp/);
    assert.equal(configuration.storage.value('talrivoInquirySource'), undefined, 'Configuration context must not create tracking storage');
    assert.equal(configuration.events.length, 0, 'Choosing a bundle is not a completed inquiry');
  }
}
assert.equal(assemblyContact.nodes.get('select[name="product"]').value, 'Gaming Headset Collection');
assert.equal(assemblyContact.nodes.get('#contact-inquiry-type').value, 'Quick product question');
assert.match(assemblyContact.nodes.get('#contact-product-reference').value, /G935 assembly and finishing process.*1KQfLCmMhE4/);
assert.equal(assemblyContact.nodes.get('#contact-reference-note').hidden, false);
assert.equal(assemblyContact.events.length, 0, 'opening the assembly-video inquiry must not generate a lead');
assert.ok(videoContact.nodes.get('#contact-product-reference').value.includes('https://youtu.be/SLcAr-jqdUs'));
assert.equal(videoContact.nodes.get('#contact-reference-note').hidden, false);
for (const reference of ['unknown', '__proto__', 'constructor', 'https://example.com/']) {
  const result = runContact(`https://talrivo.com/contact/?reference=${encodeURIComponent(reference)}`);
  assert.equal(result.nodes.get('#contact-product-reference').value, '');
}
assert.equal(unknownProduct.nodes.get('select[name="product"]').value, 'Custom Audio Project');
assert.match(unknownProduct.nodes.get('#contact-product-reference').value, /Unconfirmed product reference from link: unknown-model/);
assert.match(unknownProduct.nodes.get('#contact-reference-note').textContent, /model and availability have not been confirmed/);
for (const key of ['__proto__', 'constructor', 'toString']) {
  const invalid = runContact(`https://talrivo.com/contact/?product=${key}&inquiry=${key}`);
  assert.equal(invalid.nodes.get('select[name="product"]').value, '');
  assert.equal(invalid.nodes.get('#contact-inquiry-type').value, '');
  assert.equal(invalid.nodes.get('#contact-selected-from').value, 'Direct contact page');
}
for (const product of ['<img src=x onerror=alert(1)>', 'https://example.com/', 'G'.repeat(121), 'G935\nUnrelated note']) {
  const invalid = runContact(`https://talrivo.com/contact/?product=${encodeURIComponent(product)}`);
  assert.equal(invalid.nodes.get('select[name="product"]').value, '');
  assert.equal(invalid.nodes.get('#contact-product-reference').value, '');
}
const legacyWithGuide = runContact('https://talrivo.com/contact/?product=BH-207&reference=packing-checklist');
assert.match(legacyWithGuide.nodes.get('#contact-product-reference').value, /gaming-headset-packaging-accessories-checklist/);
assert.match(legacyWithGuide.nodes.get('#contact-product-reference').value, /Unconfirmed product reference from link: BH-207/);
assert.match(legacyWithGuide.nodes.get('#contact-reference-note').textContent, /Guide reference:.*Product reference from your link: BH-207/);
assert.equal(legacyWithGuide.events.length, 0, 'Retaining an unconfirmed reference must not generate a lead');

const excluded = new Set(['.git', '.github', 'admin', 'assets', 'content', 'marketing', 'node_modules', 'public', 'scripts']);
function* publicHtml(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || excluded.has(entry.name)) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) yield* publicHtml(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}
let contactLinksChecked = 0;
for (const file of publicHtml(root)) {
  const pageUrl = new URL(relative(root, file), 'https://talrivo.com/');
  for (const [, rawHref] of readFileSync(file, 'utf8').matchAll(/\bhref="([^"]+)"/g)) {
    const url = new URL(rawHref.replaceAll('&amp;', '&'), pageUrl);
    if (relative(root, file) !== 'index.html') {
      assert.ok(!(url.origin === 'https://talrivo.com' && url.pathname === '/' && url.hash === '#rfq'),
        `${file}: use a context-preserving contact route instead of the generic homepage form`);
    }
    if (url.origin !== 'https://talrivo.com' || url.pathname !== '/contact/') continue;
    const product = url.searchParams.get('product');
    const inquiry = url.searchParams.get('inquiry');
    if (product) {
      const result = runContact(url.href);
      assert.ok(result.nodes.get('select[name="product"]').value, `${file}: product route must not clear the select`);
      if (!Object.hasOwn(productRoutes, product)) {
        assert.equal(result.nodes.get('select[name="product"]').value, 'Custom Audio Project');
        assert.ok(result.nodes.get('#contact-product-reference').value.includes(product), `${file}: retain the unconfirmed legacy reference`);
      }
    }
    if (inquiry) {
      const result = runContact(url.href);
      assert.ok(result.nodes.get('#contact-inquiry-type').value, `${file}: unknown inquiry route ${inquiry}`);
    }
    const reference = url.searchParams.get('reference');
    if (reference) {
      const result = runContact(url.href);
      assert.ok(result.nodes.get('#contact-product-reference').value,
        `${file}: the published reference ${reference} must be recognized`);
    }
    contactLinksChecked++;
  }
}

for (const route of ['dock-headset', 'identify-headset']) {
  const result = runContact(`https://talrivo.com/contact/?product=${route}&inquiry=quick-question`);
  assert.equal(result.nodes.get('select[name="product"]').value, productRoutes[route]);
  assert.equal(result.nodes.get('#contact-inquiry-type').value, 'Quick product question');
}
for (const page of ['index.html', 'gaming-headsets/index.html']) {
  const html = readFileSync(`${root}/${page}`, 'utf8');
  const links = [...html.matchAll(/href="([^"]+)"/g)]
    .map(([, href]) => new URL(href.replaceAll('&amp;', '&'), `https://talrivo.com/${page}`));
  assert.ok(links.some(url => url.origin === 'https://talrivo.com'
    && url.pathname === '/contact/' && url.searchParams.get('product') === 'dock-headset'
    && url.searchParams.get('inquiry') === 'quick-question' && url.hash === '#inquiry-form'));
}
assert.ok(contactHtml.includes('id="model-reference-help"'));

console.log(`Contact flow checks passed: ${Object.keys(productRoutes).length} product routes, ${contactLinksChecked} published contact links, consented source retention and no sent=1 lead event.`);

for (const [reference, title, inquiry, expected] of [
  ['sample-evaluation-guide', 'Gaming headset sample evaluation checklist', 'sample', 'Sample request'],
  ['receiver-setup-guide', 'USB-A and USB-C gaming headset receiver guide', 'quick-question', 'Quick product question'],
  ['connection-comparison-guide', '2.4GHz versus Bluetooth gaming headset comparison', 'compare', 'Model comparison'],
  ['connection-comparison-guide', '2.4GHz versus Bluetooth gaming headset comparison', 'rfq', 'Quotation request']
]) {
  for (const consent of [null, 'denied', 'granted']) {
    const guide = runContact(`https://talrivo.com/contact/?product=wireless-gaming-headsets&inquiry=${inquiry}&reference=${reference}`, null, consent);
    assert.ok(guide.nodes.get('#contact-product-reference').value.startsWith(title + ': https://talrivo.com/insights/'));
    assert.equal(guide.nodes.get('#contact-reference-note').hidden, false);
    assert.ok(guide.nodes.get('#contact-reference-note').textContent.startsWith('Guide reference:'));
    assert.equal(guide.nodes.get('#contact-inquiry-type').value, expected);
    assert.equal(guide.events.length, 0);
    assert.equal(guide.storage.value('talrivoInquirySource'), undefined);
  }
}

for (const [model, expected] of [['g936','G936 Lightweight Gaming Headset'],['g938','G938 Wireless Gaming Headset'],
  ['g938-wired','G938 Wired Gaming Headset'],['g927-wired','G927 Wired Gaming Headset'],['g935-wired','G935 RGB Wired Gaming Headset']]) {
  for (const consent of [null,'denied','granted']) {
    const review = runContact(`https://talrivo.com/contact/?product=${model}&inquiry=quick-question&reference=sample-evaluation-guide`, null, consent);
    assert.equal(review.nodes.get('select[name="product"]').value,expected);
    assert.equal(review.nodes.get('#contact-inquiry-type').value,'Quick product question');
    assert.match(review.nodes.get('#contact-reference-note').textContent,/sample model, target device/);
    assert.equal(review.events.length,0,'Opening the review inquiry is not a lead');
  }
}
console.log('Sample review inquiry checks passed: G936/G938 model and guide context retained with every consent state, without a lead event.');

for (const reference of ['g946-headset-only', 'g946-wireless-charging-dock']) {
  const result = runContact(`https://talrivo.com/contact/?product=g946&inquiry=sample&reference=${reference}`);
  const product = result.nodes.get('select[name="product"]');
  const message = {value: 'Keep my sample request'};
  result.nodes.set('textarea[name="message"]', message);
  product.value = 'G938 Wireless Gaming Headset';
  product.handlers.change();
  assert.equal(result.nodes.get('#contact-product-reference').value, '', 'Do not attach a G946 configuration to G938');
  assert.equal(result.nodes.get('#contact-reference-note').hidden, true);
  assert.equal(result.nodes.get('#contact-reference-note').textContent, '');
  product.value = 'G946 Tri-Mode RGB Gaming Headset';
  product.handlers.change();
  assert.match(result.nodes.get('#contact-product-reference').value, /G946.*sample-configuration/);
  assert.equal(result.nodes.get('#contact-reference-note').hidden, false, 'Restore the originally chosen package when returning to G946');
  assert.equal(message.value, 'Keep my sample request');
  assert.equal(result.events.length, 0, 'Changing model/configuration is not a lead');
  const mismatched = runContact(`https://talrivo.com/contact/?product=g938&reference=${reference}`);
  assert.equal(mismatched.nodes.get('#contact-product-reference').value, '', 'A mismatched incoming link must also be safe');
}
const changedGuide = runContact('https://talrivo.com/contact/?product=g946&reference=sample-evaluation-guide');
changedGuide.nodes.get('select[name="product"]').value = 'G938 Wireless Gaming Headset';
changedGuide.nodes.get('select[name="product"]').handlers.change();
assert.match(changedGuide.nodes.get('#contact-product-reference').value, /sample evaluation checklist/,
  'A guide is still useful source context after selecting a different model');
console.log('Configuration change checks passed: switch away, return, mismatched link, retained guide context and no lead.');


// A native multi-model GET form carries only the reviewed wireless shortlist.
const shortlistPage = readFileSync('product-comparison/index.html', 'utf8');
const shortlistForm = shortlistPage.match(/<form id="sample-shortlist"[\s\S]*?<\/form>/)?.[0];
assert.ok(shortlistForm);
assert.match(shortlistForm, /action="\.\.\/contact\/#inquiry-form" method="get"/);
const shortlistValues = [...shortlistForm.matchAll(/type="checkbox" name="models" value="([^"]+)"/g)].map(m => m[1]);
assert.deepEqual(shortlistValues, ['g946','g926','g938','g941','g935','g936']);
assert.equal(new Set(shortlistValues).size, 6);
assert.match(shortlistForm, /name="reference" value="model-shortlist"/);
assert.match(shortlistForm, /type="reset"/);
const shortlistUrl = 'https://talrivo.com/contact/?product=gaming-headsets&inquiry=compare&reference=model-shortlist';
for (const consent of [null, 'denied', 'granted']) {
  const contact = runContact(shortlistUrl + '&models=g946&models=g938&models=g936&models=g938&models=__proto__&models=%3Cimg%20src=x%3E', null, consent);
  const ref = contact.nodes.get('#contact-product-reference');
  const note = contact.nodes.get('#contact-reference-note');
  assert.match(note.textContent, /Requested wireless models: G946, G938, G936/);
  assert.match(ref.value, /Requested wireless models: G946, G938, G936/);
  assert.match(ref.value, /G946 package to confirm: Headset Only or the same headset with a wireless charging dock/);
  assert.doesNotMatch(note.textContent + ref.value, /__proto__|<img|G938, G938/);
  const message = contact.nodes.get('textarea[name="message"]');
  if (message) message.value = 'Keep this buyer question';
  const product = contact.nodes.get('select[name="product"]');
  const inquiry = contact.nodes.get('#contact-inquiry-type');
  product.value = 'G938 Wireless Gaming Headset'; product.handlers.change();
  assert.doesNotMatch(ref.value + note.textContent, /Requested wireless models|G946 package to confirm/);
  product.value = 'Gaming Headset Collection'; product.handlers.change();
  assert.match(ref.value, /Requested wireless models/);
  inquiry.value = 'Product document question'; inquiry.handlers.change();
  assert.doesNotMatch(ref.value + note.textContent, /Requested wireless models|G946 package to confirm/);
  inquiry.value = 'Model comparison'; inquiry.handlers.change();
  assert.match(ref.value, /G946, G938, G936/);
  if (message) assert.equal(message.value, 'Keep this buyer question');
  assert.equal(contact.events.length, 0, 'A selected shortlist and form opening are not leads');
  assert.equal(contact.storage.value('talrivoInquirySource'), undefined, 'The shortlist needs no tracking storage');
}
for (const suffix of ['', '&models=g936-wired&models=G938&models=unknown', '&models=constructor&models=toString']) {
  const contact = runContact(shortlistUrl + suffix, null, 'denied');
  assert.doesNotMatch(contact.nodes.get('#contact-product-reference').value, /Requested wireless models/);
  assert.equal(contact.nodes.get('select[name="product"]').value, 'Gaming Headset Collection');
}
for (const query of [
  '?product=g938&inquiry=compare&reference=model-shortlist&models=g946',
  '?product=gaming-headsets&inquiry=documents&reference=model-shortlist&models=g946',
  '?product=gaming-headsets&inquiry=compare&reference=rfq-template&models=g946',
]) {
  const contact = runContact('https://talrivo.com/contact/' + query);
  assert.doesNotMatch(contact.nodes.get('#contact-product-reference').value, /Requested wireless models/);
}
console.log('Sample shortlist passed: native six-choice form, valid model context, package boundary, no injection/duplicates, stale-selection clearing and no lead or storage.');

// Search referrers are source hints only: they do not establish organic traffic.
for (const [host, expected] of [
  ['www.google.com', 'google'], ['www.google.co.uk', 'google'],
  ['www.google.com.br', 'google'], ['www.bing.com', 'bing'],
  ['www.google.com.evil.example', 'other'], ['bing.com.evil.example', 'other']
]) {
  const source = runAnalytics('https://talrivo.com/tws-earbuds/', 'granted', null, `https://${host}/search?q=private`);
  assert.equal(source.latestSourceTouch.channel, expected);
  assert.equal(source.latestSourceTouch.evidence, 'external_referrer');
  assert.doesNotMatch(JSON.stringify(source.latestSourceTouch), /private|search\?q/);
  const form = runContact('https://talrivo.com/contact/', source);
  assert.equal(form.nodes.get('#contact-observed-source').value, expected);
}
for (const channel of ['google', 'bing']) {
  const source = runAnalytics(`https://talrivo.com/?utm_source=${channel}&utm_medium=cpc`);
  assert.equal(source.latestSourceTouch.channel, channel);
  assert.equal(source.latestSourceTouch.evidence, 'tagged_link');
  assert.equal(source.utmMedium, 'cpc');
}
assert.equal(runAnalytics('https://talrivo.com/', 'denied', null, 'https://www.google.com/search'), null);

// Last observed acquisition hints survive internal navigation, without inventing
// an AI source for direct traffic or borrowing a stale marketing campaign.
const linkedinTouch = runAnalytics('https://talrivo.com/?utm_source=linkedin&utm_medium=social&utm_campaign=old');
const aiEntry = runAnalytics('https://talrivo.com/gaming-headsets/g946-rgb/?message=private-buyer-note',
  'granted', linkedinTouch, 'https://chatgpt.com/c/private-conversation?query=private-query');
assert.equal(aiEntry.latestSourceTouch.channel, 'chatgpt');
assert.equal(aiEntry.latestSourceTouch.evidence, 'external_referrer');
assert.equal(aiEntry.utmSource, '', 'A new untagged referral must clear the older campaign');
assert.doesNotMatch(JSON.stringify(aiEntry.latestSourceTouch), /private|query=|message=|https:/,
  'New source hints contain only fixed categories, the public landing path and timestamp');
const afterInternal = runAnalytics('https://talrivo.com/rfq-guide/', 'granted', aiEntry,
  'https://talrivo.com/gaming-headsets/g946-rgb/');
assert.deepEqual(afterInternal.latestSourceTouch, aiEntry.latestSourceTouch);
const hintedContact = runContact('https://talrivo.com/contact/?product=g946&inquiry=sample', afterInternal);
assert.equal(hintedContact.nodes.get('#contact-observed-source').value, 'chatgpt');
assert.equal(hintedContact.nodes.get('#contact-source-evidence').value, 'external_referrer');
assert.equal(hintedContact.nodes.get('#contact-source-landing-path').value, '/gaming-headsets/g946-rgb/');
assert.equal(hintedContact.nodes.get('#contact-utm-source').value, '');
assert.equal(hintedContact.events.length, 0, 'Capturing a source is not a lead or a new analytics event');
for (const [referer, expected] of [
  ['https://www.perplexity.ai/search/private-note', 'perplexity'],
  ['https://gemini.google.com/app/private-note', 'gemini'],
  ['https://copilot.microsoft.com/chats/private-note', 'copilot'],
  ['https://chat.openai.com/c/private-note', 'chatgpt'],
  ['https://chatgpt.com.evil.example/private-note', 'other'],
  ['https://www.youtube.com/watch?v=private-note', 'youtube'],
]) {
  const result = runAnalytics('https://talrivo.com/gaming-headsets/', 'granted', aiEntry, referer);
  assert.equal(result.latestSourceTouch.channel, expected);
  assert.doesNotMatch(JSON.stringify(result.latestSourceTouch), /private-note|watch|chats/);
}
const taggedAI = runAnalytics('https://talrivo.com/gaming-headsets/?utm_source=ChatGPT.com',
  'granted', null, 'https://www.youtube.com/');
assert.equal(taggedAI.latestSourceTouch.channel, 'chatgpt');
assert.equal(taggedAI.latestSourceTouch.evidence, 'tagged_link', 'A campaign tag is a hint, not a verified referral');
const fakeTag = runAnalytics('https://talrivo.com/?utm_source=chatgpt.com.evil.example');
assert.equal(fakeTag.latestSourceTouch.channel, 'other');
const canonicalAlias = runAnalytics('https://talrivo.com/contact/', 'granted', aiEntry, 'https://www.talrivo.com/rfq-guide/');
assert.deepEqual(canonicalAlias.latestSourceTouch, aiEntry.latestSourceTouch);
const direct = runAnalytics('https://talrivo.com/');
assert.equal(direct.latestSourceTouch, undefined, 'Do not invent AI attribution for direct visits');
for (const consent of [null, 'denied']) {
  const unconsented = runContact('https://talrivo.com/contact/', aiEntry, consent);
  assert.equal(unconsented.nodes.get('#contact-observed-source').value, 'unknown');
  assert.equal(unconsented.nodes.get('#contact-source-evidence').value, 'unavailable');
  assert.equal(unconsented.nodes.get('#contact-source-landing-path').value, '');
}
for (const touch of [
  [], { ...aiEntry.latestSourceTouch, channel: '<private-note>' },
  { ...aiEntry.latestSourceTouch, evidence: 'guessed' },
  { ...aiEntry.latestSourceTouch, recordedAt: new Date(Date.now() - 31 * 86400000).toISOString() },
  { ...aiEntry.latestSourceTouch, recordedAt: new Date(Date.now() + 86400000).toISOString() },
  { ...aiEntry.latestSourceTouch, landingPath: '/contact/?message=private-note' },
  { ...aiEntry.latestSourceTouch, landingPath: '//evil.example/' },
]) {
  const invalid = runContact('https://talrivo.com/contact/', {latestSourceTouch:touch});
  assert.equal(invalid.nodes.get('#contact-observed-source').value, 'unknown');
  assert.equal(invalid.nodes.get('#contact-source-landing-path').value, '');
}
assert.equal(runAnalytics('https://talrivo.com/', 'denied', aiEntry), null);
const discovery = contactHtml.match(/<select name="discovery_source"[^>]*>[\s\S]*?<\/select>/)?.[0];
assert.ok(discovery && !discovery.includes('required'));
assert.match(discovery, /<option value="">/);
assert.match(discovery, /<option>ChatGPT<\/option>/);
assert.ok(contactHtml.indexOf(discovery) > contactHtml.indexOf('<details class="rfq-optional-details">'));
console.log('Acquisition-hint checks passed: consent, last observed source, internal navigation, new referral override, AI host boundaries, tagged-link distinction, 30-day expiry, no private new fields and optional self-report.');


// Distinguish supported social sources without persisting referrer contents in a touch.
for (const [host, expected] of [
  ['www.linkedin.com', 'linkedin'], ['lnkd.in', 'linkedin'],
  ['www.facebook.com', 'facebook'], ['l.facebook.com', 'facebook'], ['lm.facebook.com', 'facebook'],
  ['www.youtube.com', 'youtube'], ['youtu.be', 'youtube'],
  ['www.reddit.com', 'reddit'], ['old.reddit.com', 'reddit'], ['out.reddit.com', 'reddit'],
  ['linkedin.com.evil.example', 'other'], ['reddit.com.evil.example', 'other'],
]) {
  const social = runAnalytics('https://talrivo.com/insights/gaming-headset-microphone-performance/',
    'granted', null, `https://${host}/private-thread?message=private-message`);
  assert.equal(social.latestSourceTouch.channel, expected);
  assert.equal(social.latestSourceTouch.evidence, 'external_referrer');
  assert.doesNotMatch(JSON.stringify(social.latestSourceTouch), /private-|message=|https:/);
  const internal = runAnalytics('https://talrivo.com/contact/?product=g946', 'granted', social,
    'https://talrivo.com/insights/gaming-headset-microphone-performance/');
  assert.deepEqual(internal.latestSourceTouch, social.latestSourceTouch);
  const inquiry = runContact('https://talrivo.com/contact/?product=g946', internal);
  assert.equal(inquiry.nodes.get('#contact-observed-source').value, expected);
  assert.equal(inquiry.events.length, 0);
  for (const consent of [null, 'denied']) {
    assert.equal(runAnalytics('https://talrivo.com/', consent, null, `https://${host}/`), null);
    assert.equal(runContact('https://talrivo.com/contact/', internal, consent)
      .nodes.get('#contact-observed-source').value, 'unknown');
  }
}
for (const channel of ['linkedin','facebook','youtube','reddit']) {
  const tagged = runAnalytics(`https://talrivo.com/?utm_source=${channel}&utm_medium=organic_social&utm_campaign=mic_noise_202611`);
  assert.equal(tagged.latestSourceTouch.channel, channel);
  assert.equal(tagged.latestSourceTouch.evidence, 'tagged_link');
  assert.equal(runContact('https://talrivo.com/contact/', tagged).nodes.get('#contact-utm-source').value, channel);
}
for (const touch of [
  undefined,
  {...linkedinTouch.latestSourceTouch, recordedAt: new Date(Date.now()-31*86400000).toISOString()},
  {...linkedinTouch.latestSourceTouch, recordedAt: new Date(Date.now()+86400000).toISOString()},
  {...linkedinTouch.latestSourceTouch, recordedAt: 'invalid'},
]) {
  const stale = {...linkedinTouch, latestSourceTouch:touch};
  const inquiry = runContact('https://talrivo.com/contact/', stale);
  for (const field of ['source','medium','campaign','term','content']) {
    assert.equal(inquiry.nodes.get(`#contact-utm-${field}`).value, '', 'Unproven/stale campaign must not enter an inquiry');
  }
  const current = runContact('https://talrivo.com/contact/?utm_source=facebook&utm_medium=organic_social', stale);
  assert.equal(current.nodes.get('#contact-utm-source').value, 'facebook');
  assert.equal(current.nodes.get('#contact-utm-campaign').value, '');
}
console.log('Social handoff passed: exact host categories, tagged-link distinction, internal retention, consent, spoofed domains, expired/invalid legacy campaigns and current-link precedence.');

assert.match(shortlistForm, /name="inquiry" value="rfq"/);
assert.match(shortlistForm, /name="inquiry" value="compare"/);
const quoteNodes = runContact(shortlistUrl.replace('inquiry=compare', 'inquiry=rfq') + '&models=g935&models=g941').nodes;
assert.equal(quoteNodes.get('#contact-inquiry-type').value, 'Quotation request');
assert.match(quoteNodes.get('#contact-product-reference').value, /Requested wireless models: G935, G941/);
const twsNodes = runContact('https://talrivo.com/contact/?product=tws-tws042s&inquiry=rfq').nodes;
const question = twsNodes.get('textarea[name="message"]');
assert.match(question.placeholder, /earbuds.*case.*minimum order quantity/);
question.value = 'Keep my brief';
const changeProduct = twsNodes.get('select[name="product"]');
changeProduct.value = 'Gaming Headset Collection';
changeProduct.handlers.change();
assert.match(question.placeholder, /gaming headsets/);
assert.equal(question.value, 'Keep my brief');

// A G946 price comparison is a single RFQ, not a request for two samples.
for (const consent of [null, 'denied', 'granted']) {
  for (const [key, expected] of [
    ['g946-headset-only', /G946 without the dock/],
    ['g946-wireless-charging-dock', /G946 with the charging dock/]
  ]) {
    const quote = runContact(`https://talrivo.com/contact/?product=g946&inquiry=rfq&reference=${key}`, null, consent);
    assert.match(quote.nodes.get('textarea[name="message"]').placeholder, expected);
    assert.equal(quote.events.length, 0);
  }
  const run = runContact('https://talrivo.com/contact/?product=g946&inquiry=rfq&reference=g946-compare-packages', null, consent);
  const ref = run.nodes.get('#contact-product-reference');
  const type = run.nodes.get('#contact-inquiry-type');
  const product = run.nodes.get('select[name="product"]');
  assert.equal(type.value, 'Quotation request');
  assert.match(ref.value, /G946 price comparison with and without the dock/);
  assert.match(run.nodes.get('#contact-reference-note').textContent, /same quantity/);
  const message = run.nodes.get('textarea[name="message"]');
  assert.match(message.placeholder, /same quantity with and without the dock/);
  assert.match(run.nodes.get('#model-reference-help').textContent, /ZIP code/);
  type.value = 'Sample request';
  type.handlers.change();
  assert.equal(ref.value, '');
  const sample = runContact('https://talrivo.com/contact/?product=g946&inquiry=sample', null, consent);
  assert.equal(message.placeholder, sample.nodes.get('textarea[name="message"]').placeholder);
  assert.equal(run.nodes.get('#model-reference-help').textContent, sample.nodes.get('#model-reference-help').textContent);
  type.value = 'Quotation request';
  type.handlers.change();
  assert.match(ref.value, /G946 price comparison/);
  product.value = 'G938 Wireless Gaming Headset';
  product.handlers.change();
  assert.equal(ref.value, '');
  assert.doesNotMatch(message.placeholder, /with and without the dock/);
  assert.doesNotMatch(run.nodes.get('#model-reference-help').textContent, /ZIP code/);
  assert.equal(run.events.length, 0);
}

// .form-helper forces display:block, even when the empty note is hidden.
assert.match(contactHtml, /<p class="form-reassurance" id="contact-reference-note" aria-live="polite" hidden>/);
for (const [guide, product, key, title] of [
  ['gaming-headsets', 'gaming-headsets', 'single-trial', '1,000 gaming headsets, one model'],
  ['first-tws-earbuds-order', 'tws-earbuds', 'tws-trial', '1,000-set TWS trial'],
  ['first-tws-earbuds-order', 'tws-earbuds', 'tws-compare', 'Compare a 1,000-set trial and a larger 2,000-set order for one TWS model'],
  ['open-ear-tws-earbuds-private-label-buyers', 'earclip09s', 'earclip09s-trial', '1,000-set Earclip09S trial']
]) {
  const folder = key === 'single-trial' ? guide : 'insights/' + guide;
  const source = 'https://talrivo.com/' + folder + '/';
  const href = '/contact/?product=' + product + '&inquiry=rfq&reference=' + key + '#inquiry-form';
  assert.ok(readFileSync(folder + '/index.html', 'utf8').includes(href.replaceAll('&', '&amp;')));
  const url = 'https://talrivo.com' + href;
  for (const consent of [null, 'denied', 'granted']) {
    const {nodes, events, storage} = runContact(url, null, consent);
    const ref = nodes.get('#contact-product-reference');
    const note = nodes.get('#contact-reference-note');
    const message = nodes.get('textarea[name="message"]');
    const change = (selector, value) => {
      const field = nodes.get(selector);
      field.value = value;
      field.handlers.change();
    };
    assert.equal(ref.value, title + ': ' + source);
    assert.ok(note.textContent.includes(title) && note.textContent.includes('logo is optional'));
    assert.equal(nodes.get('select[name="quantity"]').value, '', 'Quote context cannot set a purchase quantity');
    assert.equal(message.value, '');
    message.value = 'Please confirm the delivery time.';
    change('select[name="quantity"]', '2,000–2,999 units');
    assert.equal(Boolean(ref.value), key === 'tws-compare');
    change('select[name="quantity"]', '3,000–4,999 units');
    assert.equal(ref.value, '');
    assert.equal(note.hidden, true);
    change('select[name="quantity"]', '1,000–1,999 units');
    assert.ok(ref.value.startsWith(title));
    change('#contact-inquiry-type', 'Sample request');
    assert.equal(ref.value, '');
    assert.equal(note.hidden, true);
    change('#contact-inquiry-type', 'Quotation request');
    assert.ok(ref.value.startsWith(title));
    change('select[name="product"]', productRoutes.g946);
    assert.equal(ref.value, '');
    assert.equal(note.textContent, '');
    assert.equal(message.value, 'Please confirm the delivery time.');
    assert.equal(events.length, 0);
    assert.equal(storage.value('talrivoInquirySource'), undefined);
  }
  for (const mismatch of [url.replace(product, 'g946'), url.replace('inquiry=rfq', 'inquiry=sample')]) {
    assert.equal(runContact(mismatch).nodes.get('#contact-product-reference').value, '');
  }
}
console.log('TWS trial and quote comparison passed: source, product, quantity, edits, consent and no lead on opening.');

// Inspection requests must follow the original model and inquiry type.
for (const [key, intent, ref, section] of [
  ['ha01', 'rfq', 'ha01-spare', 'ha01'],
  ['tws-tws057', 'rfq', 'tws057-spare', 'tws057'],
  ['tws-tws042s', 'sample', 'tws-playback', 'runtime'],
  ['tws-tws057', 'sample', 'tws-playback', 'runtime'],
  ['tws-earbuds', 'rfq', 'tws-batch', 'batch-check']
]) {
  const path = ref.endsWith('-spare') ? 'insights/headphones-earbuds-battery-replacement/' : 'insights/compare-tws-earbuds-private-label-sampling/';
  const href = '/contact/?product=' + key + '&inquiry=' + intent + '&reference=' + ref + '#inquiry-form';
  assert.ok(readFileSync(path + 'index.html', 'utf8').includes(href.replaceAll('&', '&amp;')));
  for (const consent of [null, 'denied', 'granted']) {
    const {nodes} = runContact('https://talrivo.com' + href, null, consent);
    const product = nodes.get('select[name="product"]');
    const inquiry = nodes.get('#contact-inquiry-type');
    const reference = nodes.get('#contact-product-reference');
    const message = nodes.get('textarea[name="message"]');
    const label = inquiry.value;
    assert.equal(product.value, productRoutes[key]);
    assert.equal(label, intent === 'rfq' ? 'Quotation request' : 'Sample request');
    assert.ok(reference.value.endsWith(path + '#' + section));
    if (ref.endsWith('-spare')) {
      const note = nodes.get('#contact-reference-note').textContent;
      assert.match(note, /separate prices, compatible part number, spare MOQ, lead time and supply period/);
      assert.ok(reference.value.startsWith(note));
      assert.match(message.placeholder, key === 'ha01' ? /500 mAh earcup battery/ : /300 mAh case battery/);
    }
    assert.equal(nodes.get('select[name="quantity"]').value, '');
    assert.equal(message.value, '');
    message.value = 'My own question';
    product.value = productRoutes.g936;
    product.handlers.change();
    assert.equal(reference.value, '');
    product.value = productRoutes[key];
    product.handlers.change();
    assert.ok(reference.value.endsWith(path + '#' + section));
    if (ref.endsWith('-spare')) {
      const note = nodes.get('#contact-reference-note').textContent;
      assert.match(note, /separate prices, compatible part number, spare MOQ, lead time and supply period/);
      assert.ok(reference.value.startsWith(note));
      assert.match(message.placeholder, key === 'ha01' ? /500 mAh earcup battery/ : /300 mAh case battery/);
    }
    inquiry.value = 'Quick product question';
    inquiry.handlers.change();
    assert.equal(reference.value, '');
    assert.equal(nodes.get('#contact-reference-note').hidden, true);
    assert.equal(message.value, 'My own question');
    const wrong = runContact('https://talrivo.com' + href.replace('product=' + key, 'product=g936'), null, consent);
    assert.equal(wrong.nodes.get('#contact-product-reference').value, '');
  }
}
