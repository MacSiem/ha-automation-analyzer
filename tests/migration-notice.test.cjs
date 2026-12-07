// 5.3.3: the Dashboard (HACS plugin) install needs no migration. The integration
// keeps exactly one source of the card by itself, so the card shows no
// installation or double-load notice in any combination: card only, integration
// only, a Dashboard copy next to the integration, a copy at another path, any
// user, any earlier dismissal. Nothing links to migration steps or Repairs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const OWN = '/ha_automation_analyzer/ha-automation-analyzer.js?v=5.3.3&h=0123456789ab';
const HACS = '/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js?hacstag=1181';
const EARLIER_KEYS = ['ha-automation-analyzer-migration-notice-v1-dismissed', 'ha-automation-analyzer-migration-notice-v2-dismissed',
  'ha-automation-analyzer-migration-notice-v3-dismissed', 'ha-automation-analyzer-card-only-notice-v1-dismissed'];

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

function assertNoNotice(card, label) {
  const root = card.shadowRoot;
  assert.ok(root.querySelector('.card'), `${label}: the card renders`);
  assert.equal(root.querySelector('.migration-notice, [data-notice], .migration-dismiss'), null, `${label}: no notice`);
  assert.equal(root.querySelector('a[href="/config/repairs"], a[href*="#migrat"]'), null, `${label}: no link to Repairs or migration steps`);
  assert.doesNotMatch(root.textContent, /HACS installed only the card|also loads from|Switch the Automation Analyzer resource|zainstalował tylko kartę|ładuje się też z|Przełącz zasób/, label);
}

for (const source of ['ha-automation-analyzer.js', 'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js']) {
  test(source + ': no notice for any install: card only, integration only, Dashboard copy next to the integration, other paths', () => {
    const cases = [
      ['integration only', { scripts: [OWN] }, ['ha_automation_analyzer']],
      ['card only (Dashboard)', { scripts: [HACS] }, ['lovelace']],
      ['card only (Marketplace path)', { scripts: ['/local/community/ha-automation-analyzer/ha-automation-analyzer.js?v=1181460307-v5.3.3'] }, ['lovelace']],
      ['Dashboard copy next to the integration', { scripts: [OWN, HACS] }, ['ha_automation_analyzer']],
      ['manual /local copy', { scripts: [OWN, '/local/ha-automation-analyzer.js'] }, ['ha_automation_analyzer']],
      ['wrapper that loads a copy', { scripts: [OWN, '/local/scoped/ha-tools-wrapper.js'], entries: ['http://qa.invalid/local/community/ha-automation-analyzer/ha-automation-analyzer.js'] }, ['ha_automation_analyzer']],
    ];
    for (const [label, options, components] of cases) {
      const f = setup(source, options);
      try {
        for (const language of ['en', 'pl']) {
          assertNoNotice(f.mount({ ...f.hass, language, config: { ...f.hass.config, components } }), `${label} (${language})`);
        }
      } finally { f.dom.window.close(); }
    }
  });

  test(source + ': no notice for household members, inactive administrators or after earlier dismissals', () => {
    const f = setup(source, { scripts: [OWN, HACS] });
    try {
      assertNoNotice(f.mount({ ...f.hass, user: { id: 'member', is_admin: false } }), 'household member');
      assertNoNotice(f.mount({ ...f.hass, user: { id: 'qa', is_admin: true, is_active: false } }), 'inactive administrator');
      for (const key of EARLIER_KEYS) f.dom.window.localStorage.setItem(key, '1');
      assertNoNotice(f.mount(), 'earlier dismissals');
    } finally { f.dom.window.close(); }
  });

  test(source + ': the notice code and its storage keys are gone', () => {
    const text = fs.readFileSync(source, 'utf8');
    assert.doesNotMatch(text, /_migrationNotice|_aaForeignCardCopy|migration-notice|card-only-notice|#migrating-from|#migracja-z/);
  });
}
