// HACS Dashboard → Integration notice. 5.3.1: administrators only, with the
// integration installed, and only while a copy of the card still loads from
// outside the integration (a HACS Dashboard resource, a manual /local copy or a
// wrapper that loads one). It links to the README steps that remove that copy;
// the close button sits in the notice's top corner and the dismissal is remembered.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const OWN = '/ha_automation_analyzer/ha-automation-analyzer.js?v=5.3.1&h=0123456789ab';

function setup(source, { scripts = [OWN], entries = [] } = {}) {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { runScripts: 'dangerously', url: 'http://qa.invalid/lovelace/0', virtualConsole: new VirtualConsole() });
  const doc = dom.window.document;
  // Resource <script> elements as Home Assistant adds them (not executed by jsdom).
  for (const src of scripts) { const s = doc.createElement('script'); s.type = 'module-qa'; s.setAttribute('src', src); doc.head.append(s); }
  dom.window.performance.getEntriesByType = type => type === 'resource' ? entries.map(name => ({ name })) : [];
  dom.window.eval(fs.readFileSync(source, 'utf8'));
  const hass = { language: 'en', themes: {}, states: {}, user: { id: 'qa', is_admin: true, is_active: true }, config: { components: ['ha_automation_analyzer'], version: '2026.9.4' }, callWS: async () => [], callApi: async () => ({}) };
  const mount = (h = hass) => { const card = doc.createElement('ha-automation-analyzer'); card.setConfig({ title: 'Example', show_support: false }); doc.body.append(card); card.hass = h; return card; };
  return { dom, doc, hass, mount };
}
const notice = card => card.shadowRoot.querySelector('.migration-notice');

for (const source of ['ha-automation-analyzer.js', 'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js']) {
  test(source + ': no notice when the card loads only from the integration', () => {
    const f = setup(source);
    try {
      assert.equal(notice(f.mount()), null);
      assert.ok(f.mount().shadowRoot.querySelector('.card'));
    } finally { f.dom.window.close(); }
  });

  test(source + ': a HACS Dashboard copy shows the localized notice with the close button in its corner; dismissal is remembered', () => {
    const f = setup(source, { scripts: [OWN, '/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js?hacstag=1181'] });
    try {
      const card = f.mount();
      let box = notice(card);
      assert.ok(box);
      assert.equal(box.textContent.replace('×', ''), 'The Automation Analyzer card also loads from the old HACS (Dashboard) resource. The integration provides the card itself — follow “Moving from Dashboard to Integration” in the README so the card loads once.');
      let link = box.querySelector('a.migration-link');
      assert.equal(link.textContent, 'Moving from Dashboard to Integration');
      assert.equal(link.getAttribute('href'), 'https://github.com/MacSiem/ha-automation-analyzer#moving-from-dashboard-to-integration');
      assert.equal(link.getAttribute('target'), '_blank');
      assert.equal(link.getAttribute('rel'), 'noopener');
      assert.match(link.getAttribute('style'), /display:inline;min-height:0 !important;min-width:0 !important/, 'stays inline in the text');
      assert.doesNotMatch(box.textContent, /wait|30|transition/i, 'no transition-period wording');
      assert.match(box.getAttribute('style'), /position:relative;/);
      assert.match(box.getAttribute('style'), /padding-inline-end:52px/);
      const close = box.querySelector('button.migration-dismiss');
      assert.equal(box.lastElementChild, close);
      assert.match(close.getAttribute('style'), /position:absolute;top:2px;inset-inline-end:2px;min-width:44px;min-height:44px/);
      assert.equal(close.getAttribute('aria-label'), 'Dismiss migration notice');
      assert.equal(close.textContent, '×');
      card.hass = { ...f.hass, language: 'pl-PL' };
      box = notice(card);
      assert.equal(box.textContent.replace('×', ''), 'Karta Automation Analyzer ładuje się też ze starego zasobu HACS (Dashboard). Integracja dostarcza kartę sama — wykonaj kroki „Migracja z Dashboard do Integration” z README, żeby karta ładowała się raz.');
      link = box.querySelector('a.migration-link');
      assert.equal(link.getAttribute('href'), 'https://github.com/MacSiem/ha-automation-analyzer#migracja-z-dashboard-do-integration');
      assert.equal(link.getAttribute('target'), '_blank');
      assert.equal(link.getAttribute('rel'), 'noopener');
      assert.equal(box.lastElementChild, box.querySelector('button.migration-dismiss'), 'the × stays last, in the corner');
      assert.equal(box.querySelector('button').getAttribute('aria-label'), 'Ukryj informację o migracji');
      assert.ok(card.shadowRoot.querySelector('.card'));
      box.querySelector('button').click();
      assert.equal(notice(card), null);
      assert.equal(notice(f.mount()), null, 'a new card remembers the dismissal');
      f.dom.window.localStorage.clear();
      assert.ok(notice(f.mount()), 'back without the remembered dismissal');
    } finally { f.dom.window.close(); }
  });

  test(source + ': closing the earlier transition notice (v1 key) does not hide the new actionable notice', () => {
    const f = setup(source, { scripts: [OWN, '/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js?hacstag=1181'] });
    try {
      f.dom.window.localStorage.setItem('ha-automation-analyzer-migration-notice-v1-dismissed', '1');
      const card = f.mount();
      assert.ok(notice(card));
      notice(card).querySelector('button.migration-dismiss').click();
      assert.equal(f.dom.window.localStorage.getItem('ha-automation-analyzer-migration-notice-v2-dismissed'), '1');
      assert.equal(notice(f.mount()), null);
    } finally { f.dom.window.close(); }
  });

  test(source + ': /local/community, a manual /local copy and a wrapper that loads one count as copies outside the integration', () => {
    for (const options of [
      { scripts: ['/local/community/ha-automation-analyzer/ha-automation-analyzer.js?v=1181460297-v5.3.0'] },
      { scripts: [OWN, '/local/ha-automation-analyzer.js'] },
      { scripts: [OWN, '/local/scoped/ha-automation-analyzer.js?lazy=20261018'] },
      { scripts: [OWN, '/local/scoped/ha-tools-wrapper.js'], entries: ['http://qa.invalid/local/community/ha-automation-analyzer/ha-automation-analyzer.js'] },
    ]) {
      const f = setup(source, options);
      try { assert.ok(notice(f.mount()), JSON.stringify(options)); } finally { f.dom.window.close(); }
    }
    for (const options of [
      { scripts: [OWN, '/local/community/ha-automation-analyzer-extra/other-card.js'] },
      { scripts: [OWN], entries: ['http://qa.invalid' + OWN, 'http://qa.invalid/ha_automation_analyzer/ha-automation-analyzer.js?v=5.3.0&h=8fff9c16b348'] },
    ]) {
      const f = setup(source, options);
      try { assert.equal(notice(f.mount()), null, JSON.stringify(options)); } finally { f.dom.window.close(); }
    }
  });

  test(source + ': household members and inactive administrators never see the notice', () => {
    const f = setup(source, { scripts: ['/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js'] });
    try {
      assert.equal(notice(f.mount({ ...f.hass, user: { id: 'member', is_admin: false } })), null);
      assert.equal(notice(f.mount({ ...f.hass, user: { id: 'old-admin', is_admin: true, is_active: false } })), null);
      assert.ok(notice(f.mount()));
    } finally { f.dom.window.close(); }
  });

  test(source + ': without the integration installed there is no second copy to remove, so no notice', () => {
    const f = setup(source, { scripts: ['/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js'] });
    try {
      assert.equal(notice(f.mount({ ...f.hass, config: { ...f.hass.config, components: [] } })), null);
      assert.ok(notice(f.mount()));
    } finally { f.dom.window.close(); }
  });
}
