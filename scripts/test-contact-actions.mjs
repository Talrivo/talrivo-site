import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const code = readFileSync('analytics.js', 'utf8');
function scenario(consent, blocked = false, url = 'https://talrivo.com/contact/?utm_content=private-text') {
  const values = new Map(consent ? [['talrivoAnalyticsConsent', consent]] : []);
  const handlers = new Map();
  const rendered = [];
  const node = () => ({
    attributes: new Map(), addEventListener() {}, remove() {},
    setAttribute(name, value) { this.attributes.set(name, value); }
  });
  const document = {
    readyState: 'complete', referrer: '',
    head: { appendChild() {} }, body: { appendChild(element) { rendered.push(element); } },
    querySelector: () => null, createElement: node,
    addEventListener: (event, callback) => handlers.set(event, callback)
  };
  const window = {
    location: new URL(url),
    localStorage: {
      getItem: key => { if (blocked) throw Error('blocked'); return values.get(key) ?? null; },
      setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key)
    }
  };
  vm.runInNewContext(code, { window, document, URL, URLSearchParams, Date });
  const click = (href, region = '', wechat = false, inMain = false) => {
    const target = {
      getAttribute: key => key === 'href' ? href : null,
      hasAttribute: key => key === 'data-open-wechat' && wechat,
      closest: selector => selector === 'a[href], [data-open-wechat], #sample-review-preview, #sample-review-download, #sample-review-print' ? target
        : selector === region || (selector === 'main' && inMain) ? {} : null
    };
    handlers.get('click')({ target });
  };
  const reviewAction = (id, {insideTool = true, fieldsetDisabled = false, disabled = false} = {}) => {
    const target = {id, disabled, getAttribute: () => null, hasAttribute: () => false,
      closest: selector => selector.includes('a[href]') ? target
        : selector === '#sample-review-tool' && insideTool ? {}
        : selector === 'fieldset[disabled]' && fieldsetDisabled ? {} : null};
    handlers.get('click')({target});
  };
  const events = () => window.dataLayer.filter(args => args[0] === 'event');
  return { values, click, reviewAction, events, rendered };
}
const firstVisit = scenario(null);
const consentPanel = firstVisit.rendered.find(element => element.className === 'analytics-consent');
assert.equal(consentPanel.attributes.get('data-nosnippet'), '', 'Keep consent boilerplate out of search snippets');
assert.equal(consentPanel.attributes.get('role'), 'dialog');
assert.match(consentPanel.innerHTML, /data-analytics-consent="denied"/);
assert.match(consentPanel.innerHTML, /data-analytics-consent="granted"/);
for (const consent of [null, 'denied']) {
  const run = scenario(consent);
  run.click('mailto:sales@talrivo.com');
  assert.equal(run.events().length, 0);
}
const allowed = scenario('granted');
allowed.click('mailto:sales@talrivo.com?body=private-message', '.site-footer');
allowed.click('https://wa.me/8613824276001?text=private-message', '.contact-dock');
allowed.click('', '', true);
allowed.click('https://wa.me.example.org/');
allowed.click('/gaming-headsets/');
assert.equal(allowed.events().length, 3);
assert.deepEqual(Array.from(allowed.events(), args => args[2].contact_method), ['email', 'whatsapp', 'wechat']);
assert.equal(allowed.events()[0][2].contact_location, 'footer');
assert.equal(allowed.events()[1][2].contact_location, 'contact_dock');
for (const args of allowed.events()) {
  assert.equal(args[1], 'contact_click');
  assert.equal(args[2].page_path, '/contact/');
  assert.equal(JSON.stringify(args).includes('private-'), false);
  assert.equal(JSON.stringify(args).includes('sales@'), false);
}
allowed.values.set('talrivoAnalyticsConsent', 'denied');
allowed.click('mailto:sales@talrivo.com');
assert.equal(allowed.events().length, 3);
const blocked = scenario(null, true);
blocked.click('mailto:sales@talrivo.com');
assert.equal(blocked.events().length, 0);

const micPage = '/insights/gaming-headset-microphone-performance/';
const packingPage = '/insights/gaming-headset-packaging-accessories-checklist/';
const documentsPage = '/insights/gaming-headset-import-documents-checklist/';
const resourceCases = [
  ['/insights/', '../assets/downloads/g946-configuration-packing-review.pdf?note=private-message#private-hash', 'g946_packing_sheet_pdf'],
  ['/insights/', '../assets/downloads/gaming-headset-rfq-template.pdf?note=private-message#private-hash', 'rfq_template_file_pdf'],
  ['/insights/', '../assets/downloads/gaming-headset-quote-scope-review.pdf?note=private-message#private-hash', 'quote_scope_file_pdf'],
  ['/insights/', '../assets/downloads/gaming-headset-mic-recording-sheet.pdf?note=private-message#private-hash', 'mic_recording_sheet_pdf'],
  ['/insights/', '../assets/downloads/gaming-headset-packing-review-sheet.pdf?note=private-message#private-hash', 'packing_review_sheet_pdf'],
  ['/insights/', '../assets/downloads/wireless-gaming-headset-sample-review.pdf?note=private-message#private-hash', 'sample_review_sheet_pdf'],
  ['/gaming-headsets/', '../insights/#gaming-headset-quote-scope-review', 'quote_scope_section'],
  ['/wireless-gaming-headsets/', '../insights/#gaming-headset-rfq-template', 'rfq_template_section'],
  ['/wireless-gaming-headsets/', '../insights/#g946-configuration-packing-review', 'g946_packing_section'],
  ['/', 'insights/#headset-answers', 'headset_answers'],
  ['/rfq-guide/', '../assets/downloads/gaming-headset-rfq-template.txt?note=private-message#private-hash', 'rfq_template_file'],
  ['/rfq-guide/', '#rfq-download', 'rfq_template_section'],
  ['/rfq-guide/', '../insights/private-label-gaming-headset-rfq-checklist/#quote-comparison', 'quote_scope_guide'],
  ['/rfq-guide/', '../gaming-headset-models/', 'model_directory'],
  ['/rfq-guide/', '../contact/?product=gaming-headsets&inquiry=rfq&reference=rfq-template&message=private-message#inquiry-form', 'inquiry_form'],
  ['/insights/private-label-gaming-headset-rfq-checklist/', '../../assets/downloads/gaming-headset-quote-scope-review.txt', 'quote_scope_file'],
  ['/insights/private-label-gaming-headset-rfq-checklist/', '#quote-comparison', 'quote_scope_section'],
  ['/insights/private-label-gaming-headset-rfq-checklist/', '../../rfq-guide/#rfq-download', 'rfq_template_guide'],
  ['/insights/', '../assets/downloads/gaming-headset-rfq-template.txt', 'rfq_template_file'],
  ['/insights/', '../assets/downloads/gaming-headset-quote-scope-review.txt', 'quote_scope_file'],
  ['/insights/', '../rfq-guide/#rfq-download', 'rfq_template_guide'],
  ['/insights/', 'private-label-gaming-headset-rfq-checklist/#quote-comparison', 'quote_scope_guide'],
  ['/gaming-headset-models/', '../gaming-headsets/g936-lightweight/', 'model_details'],
  ['/gaming-headset-models/', '../contact/?product=g936&inquiry=sample#inquiry-form', 'inquiry_form'],
  ['/insights/evaluate-gaming-headset-sample-before-bulk-order/', '../../assets/downloads/wireless-gaming-headset-sample-review.txt', 'sample_review_sheet'],
  ['/insights/evaluate-gaming-headset-sample-before-bulk-order/', '#review-worksheet', 'sample_worksheet'],
  ['/insights/evaluate-gaming-headset-sample-before-bulk-order/', '#sample-review-tool', 'sample_worksheet'],
  ['/insights/choose-2-4g-wireless-gaming-headset/', '../../assets/downloads/wireless-gaming-headset-sample-review.txt', 'sample_review_sheet'],
  ['/insights/choose-2-4g-wireless-gaming-headset/', '#receiver-checks', 'receiver_checklist'],
  ['/insights/2-4g-vs-bluetooth-gaming-headsets-importers/', '../../assets/downloads/wireless-gaming-headset-sample-review.txt', 'sample_review_sheet'],
  ['/insights/2-4g-vs-bluetooth-gaming-headsets-importers/', '#connection-comparison', 'connection_comparison'],
  ['/insights/', '../assets/downloads/gaming-headset-mic-recording-sheet.txt', 'mic_recording_sheet'],
  ['/insights/', '../assets/downloads/gaming-headset-packing-review-sheet.txt', 'packing_review_sheet'],
  ['/insights/', '../assets/downloads/wireless-gaming-headset-sample-review.txt', 'sample_review_sheet'],
  [micPage, '#quick-mic-test', 'mic_script'],
  [packingPage, '#packing-checklist', 'packing_checklist'],
  [documentsPage, '#certificate-match', 'certificate_match'],
  [documentsPage, '../../assets/certificates/sit240719190301-red.pdf', 'red_document'],
  [documentsPage, '../../assets/certificates/sit240719190302r-rohs.pdf', 'rohs_document'],
  [documentsPage, '/contact/?product=gaming-headsets&inquiry=documents&reference=import-documents-guide', 'inquiry_form'],
  [micPage, '../../assets/downloads/gaming-headset-mic-recording-sheet.txt', 'mic_recording_sheet'],
  [packingPage, '../../assets/downloads/gaming-headset-packing-review-sheet.txt', 'packing_review_sheet'],
  ['/sample-request/', '../assets/downloads/gaming-headset-mic-recording-sheet.txt', 'mic_recording_sheet'],
  [micPage, '/gaming-headsets/g938-wireless/', 'model_details'],
  [packingPage, '/sample-request/', 'sample_guide'],
  [micPage, '/contact/?product=gaming-headsets&reference=mic-comparison-guide&message=private-text#inquiry-form', 'inquiry_form']
];
const pdfEvents = new Map([
  ['g946_packing_sheet_pdf', 'pdf_g946_packing_click'],
  ['rfq_template_file_pdf', 'pdf_rfq_template_click'],
  ['quote_scope_file_pdf', 'pdf_quote_scope_click'],
  ['mic_recording_sheet_pdf', 'pdf_mic_recording_click'],
  ['packing_review_sheet_pdf', 'pdf_packing_review_click'],
  ['sample_review_sheet_pdf', 'pdf_sample_review_click']
]);
assert.equal(new Set(pdfEvents.values()).size, 6);
for (const [path, href, type] of resourceCases) {
  const run = scenario('granted', false, `https://talrivo.com${path}?utm_content=private-text`);
  run.click(href, '', false, true);
  assert.equal(run.events().length, 1, `${path}: ${href}`);
  const event = run.events()[0];
  assert.equal(event[1], pdfEvents.get(type) ?? 'buyer_resource_click');
  assert.equal(event[2].resource_type, type);
  assert.equal(event[2].page_path, path);
  assert.equal(event[2].destination_path, new URL(href, `https://talrivo.com${path}`).pathname);
  assert.deepEqual(Object.keys(event[2]).sort(), ['destination_path', 'page_path', 'resource_type']);
  assert.doesNotMatch(JSON.stringify(event), /private-(?:text|message|model|buyer|hash|note)|message=|utm_|generate_lead/);
  run.values.set('talrivoAnalyticsConsent', 'denied');
  run.click(href, '', false, true);
  assert.equal(run.events().length, 1, 'withdrawal stops resource events');
  for (const consent of [null, 'denied']) {
    const denied = scenario(consent, false, `https://talrivo.com${path}`);
    denied.click(href, '', false, true);
    assert.equal(denied.events().length, 0);
  }
}
const exclusions = scenario('granted', false, `https://talrivo.com${micPage}`);
for (const href of [
  'https://example.com/contact/', 'https://talrivo.com.example.org/contact/',
  'https://[', 'javascript:void(0)', 'data:text/plain,test', '#unrelated',
  '/insights/gaming-headset-microphone-performance/#packing-checklist-other',
  '/assets/downloads/unrelated.txt'
]) exclusions.click(href, '', false, true);
exclusions.click('/sample-request/', '.site-header');
assert.equal(exclusions.events().length, 0, 'ignore unrelated, external, invalid and navigation links');
const otherPage = scenario('granted', false, 'https://talrivo.com/');
otherPage.click('/sample-request/', '', false, true);
assert.equal(otherPage.events().length, 0, 'resource tracking stays scoped to the buyer pages');
const blockedResource = scenario(null, true, `https://talrivo.com${micPage}`);
blockedResource.click('#quick-mic-test', '', false, true);
assert.equal(blockedResource.events().length, 0);
console.log('Contact and buyer-resource action checks passed: consent, withdrawal, scoped paths, downloads, contact channels, no private payloads and no lead event.');


// Check procurement entry points, without joining them to search impressions.
for (const path of ['/gaming-headsets/', '/wireless-gaming-headsets/', '/wired-gaming-headsets/', '/product-comparison/',
  '/gaming-headsets/g926-wireless/', '/gaming-headsets/g940-low-latency/', '/gaming-headsets/g935-wireless/', '/gaming-headsets/g936-lightweight/', '/gaming-headsets/g938-wireless/',
  '/gaming-headsets/g941-tri-mode-anc/', '/gaming-headsets/g946-rgb/', '/gaming-headsets/g947-foldable/']) {
  for (const [href,type] of [
    ['/insights/evaluate-gaming-headset-sample-before-bulk-order/?model=g946#sample-review-tool','sample_review_guide'],
    ['/product-comparison/','model_comparison'],
    ['/contact/?product=g946&reference=g946-headset-only&private=buyer-note','inquiry_form']
  ]) {
    const run=scenario('granted',false,`https://talrivo.com${path}?private=buyer-note`);
    run.click(href,'',false,true);
    if (path === '/product-comparison/' && href === '/product-comparison/') {
      assert.equal(run.events().length,0); continue;
    }
    assert.equal(run.events().length,1,`${path} -> ${href}`);
    assert.equal(run.events()[0][2].resource_type,type);
    assert.doesNotMatch(JSON.stringify(run.events()),/private|buyer-note|reference=|generate_lead/);
    run.values.set('talrivoAnalyticsConsent','denied');
    run.click(href,'',false,true);
    assert.equal(run.events().length,1);
  }
}
const reviewPath='/insights/evaluate-gaming-headset-sample-before-bulk-order/';
for (const consent of [null,'denied','granted']) {
  const run=scenario(consent,false,`https://talrivo.com${reviewPath}?model=g946&private=buyer-note`);
  for (const id of ['sample-review-preview','sample-review-download','sample-review-print']) run.reviewAction(id);
  assert.equal(run.events().length,consent==='granted'?3:0);
  if (consent==='granted') {
    assert.deepEqual(Array.from(run.events(),e=>e[2].review_action),['preview_request','download_request','print_request']);
    for (const event of run.events()) {
      assert.equal(event[1],'sample_review_action');
      assert.deepEqual(Object.keys(event[2]).sort(),['page_path','review_action']);
      assert.doesNotMatch(JSON.stringify(event),/buyer-note|private|model=|generate_lead/);
    }
    run.values.set('talrivoAnalyticsConsent','denied');
    run.reviewAction('sample-review-download');
    assert.equal(run.events().length,3);
  }
}
for (const opts of [{insideTool:false},{fieldsetDisabled:true},{disabled:true}]) {
  const run=scenario('granted',false,`https://talrivo.com${reviewPath}`);
  run.reviewAction('sample-review-download',opts);
  assert.equal(run.events().length,0);
}
const wrongToolPage=scenario('granted',false,'https://talrivo.com/contact/');
wrongToolPage.reviewAction('sample-review-download');
assert.equal(wrongToolPage.events().length,0);
const blockedTool=scenario('granted',true,`https://talrivo.com${reviewPath}`);
blockedTool.reviewAction('sample-review-download');
assert.equal(blockedTool.events().length,0);
console.log('Procurement measurement checks passed: scoped product entries, tool action requests, no disabled-tool events, consent withdrawal and fixed non-personal payloads.');

// Every explicitly measured product route must be a real public page.
const productRoutes=code.match(/const productPages = \[([\s\S]*?)\];/)[1];
for (const [,path] of productRoutes.matchAll(/"([^" ]+)"/g)) {
  assert.ok(readFileSync(`.${path}index.html`,'utf8').includes('<main'),path);
}
for (const consent of [null,'denied']) {
  const run=scenario(consent,false,'https://talrivo.com/gaming-headsets/g946-rgb/');
  run.click('/contact/?product=g946','',false,true);
  assert.equal(run.events().length,0);
}

// These fixed resource signals must never read finder input or emit lead events.
for (const path of ['/rfq-guide/', '/insights/private-label-gaming-headset-rfq-checklist/', '/gaming-headset-models/']) {
  const run = scenario('granted', false, `https://talrivo.com${path}?message=private-message&model=private-model`);
  run.click('/assets/downloads/gaming-headset-rfq-template.txt?buyer=private-buyer#private-hash', '', false, true);
  assert.equal(run.events().length, 1);
  assert.deepEqual(Object.keys(run.events()[0][2]).sort(), ['destination_path', 'page_path', 'resource_type']);
  assert.doesNotMatch(JSON.stringify(run.events()), /private-(?:text|message|model|buyer|hash|note)|message=|buyer=|generate_lead|file_download/);
  const denied = scenario('granted', true, `https://talrivo.com${path}`);
  denied.click('/assets/downloads/gaming-headset-rfq-template.txt', '', false, true);
  assert.equal(denied.events().length, 0);
}
console.log('RFQ and model-directory resource signals passed: fixed paths, consent/withdrawal, blocked storage and no buyer-input payloads.');

for (const page of ['/gaming-headsets/g946-rgb/', '/insights/', '/insights/gaming-headset-packaging-accessories-checklist/']) {
for (const consent of [null, 'denied', 'granted']) {
  const run = scenario(consent, false, `https://talrivo.com${page}`);
  run.click('/assets/downloads/g946-configuration-packing-review.txt', '', false, true);
  assert.equal(run.events().length, consent === 'granted' ? 1 : 0);
  if (consent === 'granted') {
    assert.equal(run.events()[0][1], 'buyer_resource_click');
    assert.equal(run.events()[0][2].resource_type, 'g946_packing_sheet');
    assert.deepEqual(Object.keys(run.events()[0][2]).sort(), ['destination_path','page_path','resource_type']);
  }
}
}
console.log('G946 worksheet signal remains a consented resource click, never a lead or a completed review.');

// Cover published TWS/Bluetooth routes without sending input, query strings or lead events.
const audioFolders = ['tws-earbuds', 'bluetooth-headphones'];
const { readdirSync, existsSync } = await import('node:fs');
const allAudioRoutes = audioFolders.flatMap(folder => readdirSync(folder, {withFileTypes:true})
  .filter(entry => entry.isDirectory() && existsSync(`${folder}/${entry.name}/index.html`))
  .map(entry => `/${folder}/${entry.name}/`));
const retiredAudioRoutes = ['ows-035','tws016','tws017','tws019','tws056','tws058'].map(slug => '/tws-earbuds/' + slug + '/');
const audioModelRoutes = allAudioRoutes.filter(route => !retiredAudioRoutes.includes(route));
assert.equal(audioModelRoutes.length, 28);
for (const route of retiredAudioRoutes) {
  assert.ok(allAudioRoutes.includes(route));
  const run = scenario('granted', false, 'https://talrivo.com/tws-earbuds/');
  run.click(route, '', false, true);
  assert.equal(run.events().length, 0);
}
for (const route of audioModelRoutes) {
  const category = `/${route.split('/')[1]}/`;
  const run = scenario('granted', false, `https://talrivo.com${category}?private=buyer-note`);
  run.click(`${route}?message=private-text#private-hash`, '', false, true);
  assert.equal(run.events().length, 1, `Record category-to-model click: ${route}`);
  assert.equal(run.events()[0][1], 'buyer_resource_click');
  assert.equal(run.events()[0][2].resource_type, 'model_details');
  assert.equal(run.events()[0][2].destination_path, route);
  assert.equal(run.events()[0][2].page_path, category);
  assert.deepEqual(Object.keys(run.events()[0][2]).sort(), ['destination_path','page_path','resource_type']);
  assert.doesNotMatch(JSON.stringify(run.events()), /private|buyer-note|message=|generate_lead/);
  const detail = scenario('granted', false, `https://talrivo.com${route}?private=buyer-note`);
  detail.click('/contact/?product=ignored&inquiry=sample&message=private-text#inquiry-form','',false,true);
  assert.equal(detail.events().length, 1);
  assert.equal(detail.events()[0][2].resource_type, 'inquiry_form');
  assert.equal(detail.events()[0][2].destination_path, '/contact/');
  assert.doesNotMatch(JSON.stringify(detail.events()), /private|buyer-note|product=|inquiry=|generate_lead/);
  detail.values.set('talrivoAnalyticsConsent','denied');
  detail.click('/sample-request/','',false,true);
  assert.equal(detail.events().length, 1, 'Withdrawal stops tracking on new audio pages');
  for (const consent of [null,'denied']) {
    const denied = scenario(consent,false,`https://talrivo.com${category}`);
    denied.click(route,'',false,true);
    assert.equal(denied.events().length,0);
  }
  const unavailable = scenario('granted',true,`https://talrivo.com${route}`);
  unavailable.click('/contact/','',false,true);
  assert.equal(unavailable.events().length,0);
  const html = readFileSync(`${route.slice(1)}index.html`,'utf8');
  assert.match(html, /analytics\.js\?v=20261116audio/);
}
for (const guide of ['in-ear-vs-open-ear-tws-earbuds-private-label','compare-tws-earbuds-private-label-sampling','open-ear-tws-earbuds-private-label-buyers','first-tws-earbuds-order']) {
  const run=scenario('granted',false,`https://talrivo.com/insights/${guide}/`);
  run.click('/tws-earbuds/earclip09s/','',false,true);
  assert.equal(run.events().length,1);
  assert.equal(run.events()[0][2].resource_type,'model_details');
}
for (const [guide, resource] of [
  ['compare-tws-earbuds-private-label-sampling', 'tws_sample_tests'],
  ['first-tws-earbuds-order', 'tws_first_order'],
  ['open-ear-tws-earbuds-private-label-buyers', 'tws_open_ear_guide']
]) {
  const run = scenario('granted', false, 'https://talrivo.com/tws-earbuds/');
  run.click('/insights/' + guide + '/?private=value#stock-calculator', '', false, true);
  assert.equal(run.events().length, 1);
  assert.equal(run.events()[0][2].resource_type, resource);
  assert.equal(run.events()[0][2].destination_path, '/insights/' + guide + '/');
  assert.ok(!JSON.stringify(run.events()).includes('private=value'));
}
const audioExclusions=scenario('granted',false,'https://talrivo.com/tws-earbuds/');
for (const href of ['/tws-earbuds/private-buyer/','/bluetooth-headphones/private-buyer/','https://example.org/tws-earbuds/tws044f/','https://talrivo.com.example.org/tws-earbuds/tws044f/','#unrelated','/contact/extra/']) {
  audioExclusions.click(href,'',false,true);
}
audioExclusions.click('/contact/?product=tws044f','.site-header');
assert.equal(audioExclusions.events().length,0,'Ignore unknown routes, external destinations and navigation');
const unknownAudioSource=scenario('granted',false,'https://talrivo.com/tws-earbuds/private-buyer/');
unknownAudioSource.click('/contact/','',false,true);
assert.equal(unknownAudioSource.events().length,0,'Do not collect an unknown source pathname');
console.log('Audio click checks passed: 28 current and 6 retired model routes, 2 categories, 4 guides, correct cache tags, consent/withdrawal/storage limits and no private or lead payloads.');

for (const consent of [null, 'denied', 'granted']) {
  const checker = scenario(consent, false, 'https://talrivo.com/insights/compare-tws-earbuds-private-label-sampling/');
  checker.click('/assets/downloads/tws-charging-and-playback-check.pdf?message=buyer-test-secret#secret', '', false, true);
  assert.equal(checker.events().length, consent === 'granted' ? 1 : 0);
  if (consent !== 'granted') continue;
  const event = checker.events()[0];
  assert.equal(event[1], 'buyer_resource_click');
  assert.equal(event[2].resource_type, 'tws_inspection_sheet_pdf');
  assert.deepEqual(Object.keys(event[2]).sort(), ['destination_path','page_path','resource_type']);
  assert.equal(event[2].page_path, '/insights/compare-tws-earbuds-private-label-sampling/');
  assert.equal(event[2].destination_path, '/assets/downloads/tws-charging-and-playback-check.pdf');
  assert.doesNotMatch(JSON.stringify(event), /secret|buyer-test|message=|generate_lead/);
}
