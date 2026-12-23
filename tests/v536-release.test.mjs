// 5.3.6: the trimmed Chart.js build, the "not loaded" message, card layout 1.0.4
// and no local paths in tracked files. Synthetic hass only; no live HA.
import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createShell, createHassFixture, flushTurns, waitFor } from './helpers/ha-shell.mjs';

const require = createRequire(import.meta.url);
const installDialogHarness = require('./helpers/native-dialog.cjs');
const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const text = node => node?.textContent.replace(/\s+/g, ' ').trim();
const card = read('ha-automation-analyzer.js');
const notLoaded = { code: 'not_loaded', message: 'Automation Analyzer is not loaded', translation_key: 'not_loaded', translation_domain: 'ha_automation_analyzer' };
const EXPECTED = { en: /Automation Analyzer is not loaded\. In Settings → Devices & services, find “Automation Analyzer” and add, enable or reload it\./,
  pl: /Automation Analyzer nie jest załadowany\. W menu Ustawienia → Urządzenia oraz usługi znajdź integrację „Automation Analyzer” i dodaj ją, włącz albo przeładuj\./ };

test('the card holds exactly the trimmed Chart.js build named in the provenance', () => {
  const provenance = JSON.parse(read('vendor/Chart.js-PROVENANCE.json'));
  const vendor = read(provenance.vendor_file);
  assert.equal(createHash('sha256').update(vendor).digest('hex'), provenance.vendor_sha256);
  assert.ok(vendor.length < 175000, `${vendor.length} characters`);
  const block = card.slice(card.indexOf('/* BEGIN LOCAL CHART.JS */'), card.indexOf('/* END LOCAL CHART.JS */'));
  assert.ok(block.includes(`const AAChart = (() => {\n${vendor.trim()}\nreturn AAChartLibrary.default;\n})();`));
  assert.ok(block.includes(read(provenance.license_file)), 'Chart.js license');
  assert.ok(block.includes(read(provenance.includes.license_file).match(/^Copyright.*$/m)[0]), '@kurkle/color notice');
});

test('every chart type and axis type the card uses is registered in the build', () => {
  const own = card.slice(card.indexOf('/* END LOCAL CHART.JS */'));
  const entry = read('vendor/chart.trimmed.entry.mjs');
  const registered = entry.slice(entry.indexOf('Chart.register('));
  const drawn = [...own.matchAll(/_upsertChartV52\([^{]*\{\s*type: ["'](\w+)["']/g)].map(match => match[1]);
  assert.equal(drawn.length, own.split('this._upsertChartV52(').length - 1, 'each chart names its type literally');
  assert.deepEqual([...new Set(drawn)].sort(), ['bar', 'doughnut', 'line']);
  for (const type of drawn) assert.match(registered, new RegExp(`${type[0].toUpperCase()}${type.slice(1)}Controller`));
  assert.doesNotMatch(own, /type: ["'](?:time|timeseries|logarithmic|radialLinear|pie|polarArea|radar|scatter|bubble)["']/);
  assert.doesNotMatch(own, /plugins: \{[^}]*\b(?:title|subtitle|decimation|colors):/, 'plugins that are not in the build');
});

const hassWithIntegration = language => {
  const hass = createHassFixture({ label: 'porch' });
  Object.assign(hass, { language, locale: { ...hass.locale, language } });
  hass.config.components = ['ha_automation_analyzer'];
  const base = hass.callWS.bind(hass);
  hass.callWS = async request => {
    if (request.type === 'ha_automation_analyzer/summary') throw { ...notLoaded };
    return base(request);
  };
  return hass;
};

for (const language of ['en', 'pl']) {
  test(`${language}: the full card says that the integration is not loaded and recovers`, async t => {
    const shell = createShell();
    t.after(() => shell.dispose());
    const hass = hassWithIntegration(language);
    const element = shell.mount(hass, { auto_refresh: false, show_support: false });
    await waitFor(() => !element._loadingInProgress && element.automationStats.size > 0, 'card loaded');
    await element._loadTraceStatistics({ force: true });
    await flushTurns();
    assert.equal(element._traceStatsCapability.status, 'not_loaded');
    assert.equal(element._traceStatsCapability.evidence.error_code, 'not_loaded');
    assert.ok([...element.shadowRoot.querySelectorAll('.health-label')].some(node => EXPECTED[language].test(text(node))), 'health tile');
    assert.equal(text(element.shadowRoot.querySelector('.health-circle')), '—');
    element.shadowRoot.querySelector('[data-tab="performance"]').click();
    assert.match(text(element.shadowRoot.querySelector('.trace-stats-copy')), EXPECTED[language]);
    // The automatic refresh brings the statistics back once the integration is loaded.
    hass.callWS = async () => ({ schema: 'aa-trace-summary-v1', run_count: 0, execution_count: 0, by_automation: {},
      daily_counts: Array.from({ length: 14 }, (_, index) => ({ date: `2026-08-${18 + index}`, count: 0 })), durations_ms: [] });
    await element._loadTraceStatistics({ automatic: true });
    await flushTurns();
    assert.doesNotMatch(text(element.shadowRoot.querySelector('.trace-stats-copy')), EXPECTED[language]);
  });

  test(`${language}: Refresh on a small card says that the integration is not loaded`, async t => {
    const shell = createShell();
    t.after(() => shell.dispose());
    installDialogHarness(shell.window);
    const hass = hassWithIntegration(language);
    hass.services = { ha_automation_analyzer: { refresh: {} } };
    hass.callService = async () => { throw { ...notLoaded, code: 'service_validation_error' }; };
    const element = shell.mount(hass, { variant: 'compact' });
    await flushTurns();
    const messages = [];
    shell.window.addEventListener('hass-notification', event => messages.push(event.detail.message));
    element.shadowRoot.querySelector('[data-hat-action="refresh"]').click();
    await flushTurns();
    assert.equal(messages.length, 1);
    assert.match(messages[0], EXPECTED[language]);
  });
}

test('card layout 1.0.4: the module alone tints warn and error; compact keeps its height for every user', async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  installDialogHarness(shell.window);
  const own = card.match(/const AA_SMALL_CSS = `([\s\S]*?)`;/)[1];
  assert.doesNotMatch(own, /background/, 'no state background of its own');
  const hass = createHassFixture({ label: 'porch' });
  hass.states['automation.porch_gone'] = { entity_id: 'automation.porch_gone', state: 'unavailable', attributes: {} };
  hass.user = { id: 'member', name: 'Member', is_admin: false, is_owner: false };
  hass.services = { ha_automation_analyzer: { refresh: {} } };
  const element = shell.mount(hass, { variant: 'compact' });
  await flushTurns();
  const css = [...element.shadowRoot.querySelectorAll('style')].map(node => node.textContent).join('\n');
  assert.match(css, /\.hat-l\[data-state=warn\],\.hat-l\[data-state=error\]\{background:linear-gradient/);
  assert.equal(element.shadowRoot.querySelector('.hat-l').dataset.state, 'warn');
  assert.ok(element.shadowRoot.querySelector('.hat-l-actions[data-hat-reserved]'), 'household member: the empty action row stays');
  assert.equal(element.shadowRoot.querySelectorAll('[data-hat-action]').length, 0);
});

test('the full-card window another HA Tools card has registered is reused', async t => {
  // The tag belongs to the shared module: whichever card loads first defines it.
  const shell = createShell();
  t.after(() => shell.dispose());
  installDialogHarness(shell.window);
  const module = read('shared/ha-tools-card-layout.js').split('// Node tests use the canonical factory;')[0];
  shell.window.eval(`(() => { ${module}\ncreateCardLayoutV1().defineFullCardDialog(window); })()`);
  const first = shell.window.customElements.get('ha-tools-full-card-dialog-v1');
  assert.ok(first);
  const element = shell.mount(createHassFixture({ label: 'porch' }), { variant: 'tile', name: 'Porch rules' });
  await flushTurns();
  element.shadowRoot.querySelector('[data-hat-open]').click();
  await flushTurns(20);
  const dialog = shell.document.querySelector('ha-tools-full-card-dialog-v1');
  assert.ok(dialog instanceof first);
  assert.equal(text(dialog.shadowRoot.querySelector('#t')), 'Porch rules');
  assert.equal(dialog.card.localName, 'ha-automation-analyzer');
  assert.deepEqual(shell.errors, []);
});

test('no tracked text file names a folder of the maintainer\'s computer', () => {
  const local = new RegExp(['Users', 'Volumes', 'private/tmp'].map(part => `/${part}/`).join('|'));
  const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0')
    .filter(file => file && !/\.(?:png|jpg|webp|ico)$/.test(file));
  assert.ok(files.length > 50);
  for (const file of files) {
    let content;
    try { content = read(file); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    assert.doesNotMatch(content, local, file);
  }
});
