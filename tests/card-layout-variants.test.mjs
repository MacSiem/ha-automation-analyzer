// Card sizes (5.3.0) for Automation Analyzer: grids, the legacy full card,
// summary from the integration's entities or automation states, household
// read-only, the administrator refresh action, editor, tabs, XSS, the
// full-card dialog and registration. Synthetic hass only; no live HA.
import { apply535Copy } from './helpers/v535-copy.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createShell, createHassFixture, flushTurns, waitFor } from './helpers/ha-shell.mjs';
import { assertOnlyUnusedCssRemoved } from './helpers/css-diff.mjs';

const require = createRequire(import.meta.url);
const installDialogHarness = require('./helpers/native-dialog.cjs');
const SOURCES = ['ha-automation-analyzer.js', 'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js'];
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const plain = value => JSON.parse(JSON.stringify(value));
const text = node => node?.textContent.replace(/\s+/g, ' ').trim();

function shellFor(t, source = SOURCES[0]) {
  const shell = createShell({ source: read(source) });
  t.after(() => shell.dispose());
  installDialogHarness(shell.window);
  return shell;
}

// Contract entities (platform ha_automation_analyzer, found by translation_key).
function contract({ withErrors = '0', stale = '0', unavailable = '0', total = '6', last = '2026-08-31T09:55:00.000Z', problem = 'off' } = {}) {
  const entities = {}, states = {};
  const add = (entity_id, translation_key, state) => {
    entities[entity_id] = { entity_id, platform: 'ha_automation_analyzer', translation_key };
    if (state !== undefined) states[entity_id] = { entity_id, state, attributes: {} };
  };
  add('sensor.automation_analyzer_automations_with_errors', 'automations_with_errors', withErrors);
  add('sensor.automation_analyzer_stale_automations', 'stale_automations', stale);
  add('sensor.automation_analyzer_unavailable_automations', 'unavailable_automations', unavailable);
  add('sensor.automation_analyzer_disabled_automations', 'disabled_automations', '1');
  add('sensor.automation_analyzer_automations', 'total_automations', total);
  add('sensor.automation_analyzer_last_analysis', 'last_analysis', last);
  add('binary_sensor.automation_analyzer_automation_problems', 'automation_problems', problem);
  add('button.automation_analyzer_refresh_analysis', 'refresh', 'unknown');
  entities['sensor.unrelated'] = { entity_id: 'sensor.unrelated', platform: 'other', translation_key: 'automations_with_errors' };
  states['sensor.unrelated'] = { entity_id: 'sensor.unrelated', state: '42', attributes: {} };
  return { entities, states };
}

function smallHass({ admin = false, language = 'en', entities = {}, states = {}, services = {} } = {}) {
  const calls = { ws: [], api: [], services: [] };
  const hass = {
    user: { id: admin ? 'admin-a' : 'member-b', is_admin: admin, name: 'User' },
    language, locale: { language, time_format: '24', time_zone: 'server' },
    config: { time_zone: 'Europe/Warsaw', components: ['ha_automation_analyzer'], unit_system: {}, version: '2026.8.0' },
    themes: { darkMode: false, themes: {} }, entities, states, services,
    callWS: async message => { calls.ws.push(plain(message)); return []; },
    callApi: async (...args) => { calls.api.push(plain(args)); return {}; },
    callService: async (...args) => { calls.services.push(plain(args)); return {}; },
    formatEntityState: entity => String(entity?.state ?? ''),
    formatEntityAttributeValue: () => '',
    connection: { subscribeEvents: async () => () => {}, subscribeMessage: async () => () => {}, sendMessagePromise: async () => [], socket: { readyState: 1 } },
  };
  return { hass, calls };
}

const automation = (id, state, lastTriggered) => [`automation.${id}`, { entity_id: `automation.${id}`, state, attributes: { id, friendly_name: id, last_triggered: lastTriggered } }];
const small = card => card.shadowRoot.querySelector('.hat-l');

for (const source of SOURCES) {
  test(`${source}: no variant keeps the 5.2.1 grid, card size and tolerant legacy keys`, t => {
    const shell = shellFor(t, source);
    const card = shell.document.createElement('ha-automation-analyzer');
    card.setConfig({ type: 'custom:ha-automation-analyzer' });
    assert.deepEqual(plain(card.getGridOptions()), { columns: 12, min_columns: 6 });
    assert.equal(card.getCardSize(), 8);
    card.setConfig({ type: 'custom:ha-automation-analyzer', compact: true, default_tab: 'nope', show_support: 'yes', auto_refresh: 'false', show_disabled: 0, title: 7 });
    assert.deepEqual(plain(card.getGridOptions()), { columns: 12, min_columns: 6 });
    assert.equal(card.getCardSize(), 8);
    assert.equal(card._isSmall(), false);
    assert.deepEqual(plain(card.config), { title: 'Automation Analyzer', show_disabled: true, auto_refresh: true, default_tab: 'overview', show_support: true });
    assert.doesNotThrow(() => card.setConfig(['not', 'an', 'object']));
    assert.doesNotThrow(() => card.setConfig(null));
  });

  test(`${source}: button, tile, compact and full grids come from the layout module`, t => {
    const shell = shellFor(t, source);
    const card = shell.document.createElement('ha-automation-analyzer');
    const grid = variant => { card.setConfig({ variant }); return [plain(card.getGridOptions()), card.getCardSize()]; };
    assert.deepEqual(grid('button'), [{ columns: 6, rows: 1, min_columns: 3, min_rows: 1, max_rows: 1 }, 1]);
    assert.deepEqual(grid('tile'), [{ columns: 6, rows: 1, min_columns: 3, min_rows: 1, max_rows: 2 }, 1]);
    assert.deepEqual(grid('compact'), [{ columns: 12, rows: 'auto', min_rows: 2, min_columns: 6 }, 3]);
    assert.deepEqual(grid('full'), [{ columns: 12, min_columns: 6 }, 8]);
    assert.throws(() => card.setConfig({ variant: 'huge' }), /variant/);
    assert.throws(() => card.setConfig({ appearance: 'neon' }), /appearance/);
  });
}

// Golden render of 5.2.1 (fa5251b). CI checks out without history, so the
// baseline is a fixture; regenerate with WRITE_LEGACY_GOLDEN=1 in a full clone.
// The 5.3.0 list fix (S1b) is the only intended difference and is removed
// from the current markup before comparing.
const LEGACY_GOLDEN = new URL('./fixtures/aa-5.2.1-full.html', import.meta.url);
// "Last updated" mixes the real and the test clock in both versions; its text is not compared.
const normalizeUpdated = html => html.replace(/(<span data-aa-last-updated="">)[^<]*(<\/span>)/g, '$1…$2');
// 5.3.1: the migration notice is shown only while a copy of the card loads from
// outside the integration; this shell has none, so the 5.2.1 notice is left out.
const MIGRATION_NOTICE = /<div class="migration-notice"[^>]*>[^<]*<button[^>]*class="migration-dismiss"[^>]*>×<\/button><\/div>/;
test('legacy full card renders byte for byte like 5.2.1 without variant', async t => {
  const html = async code => {
    const shell = createShell({ source: code });
    t.after(() => shell.dispose());
    const card = shell.mount(createHassFixture({ label: 'golden', friendlyName: 'Golden <b> rule' }), { title: 'Analyzer <b>', show_disabled: true });
    await waitFor(() => !card._loadingInProgress && card.automationStats.size === 1, 'golden load');
    await flushTurns();
    return normalizeUpdated(card.shadowRoot.innerHTML);
  };
  if (process.env.WRITE_LEGACY_GOLDEN === '1') {
    const previous = execFileSync('git', ['show', 'fa5251b:ha-automation-analyzer.js'], { cwd: new URL('..', import.meta.url), encoding: 'utf8' });
    writeFileSync(LEGACY_GOLDEN, await html(previous));
  }
  const current = read('ha-automation-analyzer.js');
  const listCss = current.match(/const _AA_LIST_CSS_V53 = `([\s\S]*?)`;/)[1];
  const rendered = await html(current);
  assert.ok(rendered.includes(listCss), 'the 5.3.0 list CSS is part of the full card');
  // 5.3.1: the search field takes its own row in a narrow card.
  const filterCss = current.match(/const _AA_FILTER_CSS_V531 = `([\s\S]*?)`;/)[1];
  assert.ok(rendered.includes(filterCss), 'the 5.3.1 search field CSS is part of the full card');
  const tabRowCss = current.match(/const _AA_TAB_ROW_CSS = `([\s\S]*?)`;/)[1];
  assert.ok(rendered.includes(tabRowCss), 'single-row tab CSS is present');
  // 5.3.5: card controls (disabled chart buttons, household rows, pagination row).
  const kitCss = current.match(/const _AA_KIT_CSS_V535 = `([\s\S]*?)`;/)[1];
  assert.ok(rendered.includes(kitCss), '5.3.5 card-control CSS is present');
  // 5.3.6: readable colours and the card's messages.
  const readableCss = ['_AA_READABLE_CSS_V536', '_AA_RESULT_CSS_V536'].map(name => current.match(new RegExp(`const ${name} = \`([\\s\\S]*?)\`;`))[1]);
  for (const css of readableCss) assert.ok(rendered.includes(css), '5.3.6 CSS is present');
  const withoutReadable = readableCss.reduce((html, css) => html.split(css).join(''), rendered);
  const golden = readFileSync(LEGACY_GOLDEN, 'utf8');
  assert.match(golden, MIGRATION_NOTICE, 'the 5.2.1 render had the notice');
  assert.equal(rendered.includes('migration-notice'), false);
  // 5.3.5 (V8): markup byte for byte; only CSS rules that match nothing are gone.
  // 5.3.5 (named exceptions): display fixes listed in tests/helpers/v535-copy.mjs.
  assertOnlyUnusedCssRemoved(apply535Copy(golden.replace(MIGRATION_NOTICE, ''), { lang: 'en' }), withoutReadable.split(listCss).join('').split(filterCss).join('').split(tabRowCss).join('').split(kitCss).join(''), '5.2.1 full card');
});

const parts = root => [...root.querySelectorAll('.aa-part')].map(text);
const label = root => root.querySelector('[data-hat-open]').getAttribute('aria-label');

test('household member: entity summary, separate meanings, spoken breakdown, no action and zero WS calls', async t => {
  const shell = shellFor(t);
  const { entities, states } = contract({ withErrors: '2', unavailable: '1', stale: '3' });
  const { hass, calls } = smallHass({ entities, states, services: { ha_automation_analyzer: { refresh: {} } } });
  const card = shell.mount(hass, { variant: 'tile' });
  await flushTurns();
  const root = small(card);
  assert.equal(root.dataset.state, 'error');
  assert.equal(text(root.querySelector('.hat-l-name')), 'Automations');
  assert.equal(text(root.querySelector('.hat-l-value')), '2 with errors', 'errors are never added to unavailable');
  assert.deepEqual(parts(root.querySelector('.hat-l-secondary')), ['1 unavailable', '3 not run in 30 days', 'checked 11:55']);
  const spoken = 'Automations: 2 with errors in the last 24 h, 1 unavailable, 3 not run in 30 days, checked 11:55';
  assert.equal(label(root), spoken);
  assert.equal(root.querySelector('[data-hat-open]').getAttribute('title'), spoken);
  assert.equal(text(root.querySelector('.aa-v-short')), '2');
  assert.equal(root.querySelector('.aa-v-short').getAttribute('aria-hidden'), 'true');
  assert.equal(root.querySelector('.aa-v-short ha-icon').getAttribute('icon'), 'mdi:alert-circle');
  assert.equal(root.querySelector('ha-icon').getAttribute('icon'), 'mdi:robot-confused-outline');
  assert.equal(root.querySelectorAll('[data-hat-action]').length, 0, 'no administrator action for a household member');
  card.hass = { ...hass, states: { ...hass.states } };
  await flushTurns();
  assert.equal(small(card), root, 'an unchanged summary is not re-rendered');
  assert.deepEqual(calls, { ws: [], api: [], services: [] });
  assert.deepEqual(shell.errors, []);
});

test('state colours: red only for errors, amber only for unavailable, not run in 30 days is information', async t => {
  const shell = shellFor(t);
  const cases = [
    [{}, 'ok', 'No errors', ['checked 11:55'], 'mdi:robot-happy-outline', 'OK'],
    [{ stale: '158' }, 'ok', 'No errors', ['158 not run in 30 days', 'checked 11:55'], 'mdi:robot-happy-outline', 'OK'],
    [{ unavailable: '3', stale: '1' }, 'warn', 'No errors', ['3 unavailable', '1 not run in 30 days', 'checked 11:55'], 'mdi:robot-outline', '3'],
    [{ withErrors: '4', unavailable: '4' }, 'error', '4 with errors', ['4 unavailable', 'checked 11:55'], 'mdi:robot-confused-outline', '4'],
    [{ problem: 'on' }, 'ok', 'No errors', ['checked 11:55'], 'mdi:robot-happy-outline', 'OK'],
    [{ last: '2026-08-29T07:00:00.000Z' }, 'ok', 'No errors', [/^checked (29 Aug|Aug 29),? 09:00$/], 'mdi:robot-happy-outline', 'OK'],
  ];
  for (const [values, state, value, secondary, icon, short] of cases) {
    const { entities, states } = contract(values);
    const card = shell.mount(smallHass({ entities, states }).hass, { variant: 'tile' });
    await flushTurns();
    const root = small(card);
    assert.equal(root.dataset.state, state, JSON.stringify(values));
    assert.equal(text(root.querySelector('.hat-l-value')), value);
    const got = parts(root.querySelector('.hat-l-secondary'));
    assert.equal(got.length, secondary.length, JSON.stringify(got));
    secondary.forEach((expected, i) => expected instanceof RegExp ? assert.match(got[i], expected) : assert.equal(got[i], expected));
    assert.equal(root.querySelector('ha-icon').getAttribute('icon'), icon);
    assert.equal(text(root.querySelector('.aa-v-short')), short);
    card.remove();
  }
});

test('without the integration the summary comes from automation states, each automation counted once, zero WS calls', async t => {
  const shell = shellFor(t);
  const states = Object.fromEntries([
    automation('recent', 'on', '2026-08-30T10:00:00.000Z'),
    automation('stale', 'on', '2026-07-01T10:00:00.000Z'),
    automation('never', 'on', null),
    automation('broken', 'unavailable', null),
    automation('missing', 'unknown', '2026-07-01T10:00:00.000Z'),
    automation('disabled', 'off', null),
  ]);
  const { hass, calls } = smallHass({ states });
  const card = shell.mount(hass, { variant: 'compact' });
  await flushTurns();
  const root = small(card);
  assert.equal(root.dataset.state, 'warn', 'unavailable is amber; errors cannot be read from states');
  assert.equal(text(root.querySelector('.hat-l-value')), '2 unavailable');
  assert.deepEqual(parts(card.shadowRoot.querySelector('.hat-l-summary')), ['2 not run in 30 days'], 'unavailable is not repeated, not counted as stale');
  assert.equal(label(root), 'Automations: no error data for the last 24 h, 2 unavailable, 2 not run in 30 days');
  assert.deepEqual(calls, { ws: [], api: [], services: [] });

  const healthy = shell.mount(smallHass({ language: 'pl', states: Object.fromEntries([automation('a', 'on', '2026-08-30T10:00:00.000Z'), automation('b', 'off', null)]) }).hass, { variant: 'button' });
  await flushTurns();
  // 5.3.6: without an error count nothing is called fine.
  assert.equal(small(healthy).dataset.state, 'idle');
  assert.equal(text(small(healthy).querySelector('.aa-v-short')), '2');
  assert.equal(text(small(healthy).querySelector('.hat-l-value')), '2 automatyzacje');
  assert.equal(label(small(healthy)), 'Automatyzacje: brak danych o błędach z ostatnich 24 h');

  const empty = shell.mount(smallHass({ states: {} }).hass, { variant: 'button' });
  await flushTurns();
  assert.equal(small(empty).dataset.state, 'idle');
  assert.equal(text(small(empty).querySelector('.hat-l-value')), 'No automations');
});

test('Polish summary wording, plural forms and spoken breakdown', async t => {
  const shell = shellFor(t);
  const cases = [
    [{ withErrors: '44', unavailable: '3', stale: '158' }, '44 z błędami', ['3 niedostępne', '158 bez uruchomienia 30 dni', 'sprawdzono 11:55'],
      'Automatyzacje: 44 z błędami w ostatnich 24 h, 3 niedostępne, 158 bez uruchomienia od 30 dni, sprawdzono 11:55'],
    [{ withErrors: '1', unavailable: '1', stale: '1' }, '1 z błędami', ['1 niedostępna', '1 bez uruchomienia 30 dni', 'sprawdzono 11:55'],
      'Automatyzacje: 1 z błędami w ostatnich 24 h, 1 niedostępna, 1 bez uruchomienia od 30 dni, sprawdzono 11:55'],
    [{ unavailable: '5' }, 'Bez błędów', ['5 niedostępnych', 'sprawdzono 11:55'], 'Automatyzacje: bez błędów w ostatnich 24 h, 5 niedostępnych, sprawdzono 11:55'],
    [{ unavailable: '22' }, 'Bez błędów', ['22 niedostępne', 'sprawdzono 11:55'], null],
    [{ unavailable: '12' }, 'Bez błędów', ['12 niedostępnych', 'sprawdzono 11:55'], null],
    [{}, 'Bez błędów', ['sprawdzono 11:55'], 'Automatyzacje: bez błędów w ostatnich 24 h, sprawdzono 11:55'],
  ];
  for (const [values, value, secondary, spoken] of cases) {
    const { entities, states } = contract(values);
    const card = shell.mount(smallHass({ language: 'pl', entities, states }).hass, { variant: 'tile' });
    await flushTurns();
    assert.equal(text(small(card).querySelector('.hat-l-name')), 'Automatyzacje');
    assert.equal(text(small(card).querySelector('.hat-l-value')), value);
    assert.deepEqual(parts(small(card).querySelector('.hat-l-secondary')), secondary);
    if (spoken) assert.equal(label(small(card)), spoken);
    card.remove();
  }
});

test('narrow sizes show the number in the state colour; the custom name leads the spoken label', async t => {
  const shell = shellFor(t);
  const { entities, states } = contract({ withErrors: '44', unavailable: '3', stale: '158' });
  const card = shell.mount(smallHass({ entities, states }).hass, { variant: 'button', name: 'Robots' });
  await flushTurns();
  const root = small(card);
  assert.equal(label(root), 'Robots: 44 with errors in the last 24 h, 3 unavailable, 158 not run in 30 days, checked 11:55');
  const css = card.shadowRoot.querySelector('style').textContent;
  assert.match(css, /@container \(max-width:140px\)\{\.hat-l-line \.hat-l-value\{display:none\}\.aa-v-short\{display:inline-flex\}\}/);
  assert.match(css, /@container \(max-width:90px\)\{\.aa-v-short ha-icon\{display:inline-flex\}\}/);
  assert.match(css, /\.aa-v-short\{display:none;[^}]*color:var\(--hat-l-state\)/);
  assert.match(css, /\.hat-l-line \.aa-parts\{flex:1 1 0;block-size:16px;block-size:1lh\}/, 'a part that does not fit wraps out of the box of exactly one line');
  // An empty first item: also the first part wraps out whole instead of being cut ("1 niedostę…").
  assert.match(css, /\.hat-l-secondary\.aa-parts::before\{content:"\\200b";inline-size:0\}/);
  assert.match(css, /\.hat-l-line \.aa-part\{flex:none\}/);
  assert.match(css, /\.aa-parts\{display:flex;flex-wrap:wrap;[^}]*overflow:hidden/);
});

test('refresh: administrator only, only with ha_automation_analyzer.refresh, busy while running, never another service', async t => {
  const shell = shellFor(t);
  const { entities, states } = contract();
  const member = smallHass({ entities, states, services: { ha_automation_analyzer: { refresh: {} } } });
  assert.equal(shell.mount(member.hass, { variant: 'compact' }).shadowRoot.querySelectorAll('[data-hat-action]').length, 0);
  const old = smallHass({ admin: true, entities, states, services: { automation: { reload: {} } } });
  assert.equal(shell.mount(old.hass, { variant: 'compact' }).shadowRoot.querySelectorAll('[data-hat-action]').length, 0, 'no refresh service, no action');

  const admin = smallHass({ admin: true, entities, states, services: { ha_automation_analyzer: { refresh: {} } } });
  let release;
  admin.hass.callService = (...args) => { admin.calls.services.push(plain(args)); return new Promise(resolve => { release = resolve; }); };
  const card = shell.mount(admin.hass, { variant: 'compact', quick_actions: ['refresh'] });
  await flushTurns();
  const toasts = [];
  shell.window.addEventListener('hass-notification', event => toasts.push(event.detail.message));
  const action = card.shadowRoot.querySelector('[data-hat-action="refresh"]');
  assert.ok(action && !action.disabled);
  assert.equal(text(action), 'Refresh analysis');
  action.focus();
  action.click();
  await flushTurns();
  assert.equal(card.shadowRoot.querySelector('[data-hat-action="refresh"]').disabled, true, 'busy while the service runs');
  card.shadowRoot.querySelector('[data-hat-action="refresh"]').click();
  release({});
  await flushTurns();
  assert.deepEqual(admin.calls.services, [['ha_automation_analyzer', 'refresh', {}, null, false]]);
  assert.deepEqual(toasts, ['Automation analysis refreshed.']);
  const enabled = card.shadowRoot.querySelector('[data-hat-action="refresh"]');
  assert.equal(enabled.disabled, false);
  assert.equal(card.shadowRoot.activeElement, enabled, 'focus returns to the action');
  admin.hass.callService = async () => { throw new Error('denied'); };
  enabled.click();
  await flushTurns();
  assert.deepEqual(toasts.at(-1), 'The automation analysis could not be refreshed. Try again; if it fails again, check Settings → System → Logs.');
  assert.deepEqual(admin.calls.ws, []);
});

test('XSS: name, title and icon values are escaped on every small size', async t => {
  const shell = shellFor(t);
  const { entities, states } = contract();
  for (const variant of ['button', 'tile', 'compact']) {
    const card = shell.mount(smallHass({ entities, states }).hass, { variant, name: '<img src=x onerror=alert(1)>', title: '"><script>x</script>' });
    await flushTurns();
    assert.equal(card.shadowRoot.querySelector('img, script'), null, variant);
    assert.equal(text(small(card).querySelector('.hat-l-name')), '<img src=x onerror=alert(1)>');
  }
  assert.throws(() => shell.mount(smallHass().hass, { variant: 'tile', icon: '"><b>' }), /icon/);
});

test('tap opens the full card in the module dialog; Esc closes it and hass is forwarded', async t => {
  const shell = shellFor(t);
  const { entities, states } = contract();
  const { hass } = smallHass({ entities, states });
  const card = shell.mount(hass, { variant: 'button', title: 'Rules <i>', tabs: ['performance', 'timeline'], appearance: 'pill' });
  await flushTurns();
  card.shadowRoot.querySelector('[data-hat-open]').click();
  await flushTurns();
  const dialog = shell.document.querySelector('ha-tools-full-card-dialog-v1');
  assert.ok(dialog);
  assert.equal(dialog.shadowRoot.querySelector('#t').textContent, 'Rules <i>');
  const inner = dialog.card;
  assert.equal(inner.localName, 'ha-automation-analyzer');
  assert.equal(inner._layout.variant, 'full');
  assert.equal(inner._raw.appearance, undefined, 'small-card keys are not passed to the full card');
  assert.deepEqual(plain(inner._layout.tabs), ['performance', 'timeline']);
  assert.equal(inner.currentTab, 'performance');
  const next = { ...hass, states: { ...hass.states } };
  card.hass = next;
  assert.equal(inner._hass, next);
  dialog.shadowRoot.querySelector('dialog').dispatchEvent(new shell.window.Event('cancel', { cancelable: true }));
  await flushTurns();
  assert.equal(shell.document.querySelector('ha-tools-full-card-dialog-v1'), null);
  card.shadowRoot.querySelector('[data-hat-open]').dispatchEvent(new shell.window.KeyboardEvent('keydown', { key: 'Enter' }));
  await flushTurns();
  assert.ok(shell.document.querySelector('ha-tools-full-card-dialog-v1'), 'Enter opens it too');
});

test('tabs, default_tab, show_header and show_help shape the full card; invalid values throw', async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  const card = shell.mount(createHassFixture({ label: 'tabs' }), { tabs: ['optimization', 'timeline'], default_tab: 'timeline', show_support: false });
  await waitFor(() => !card._loadingInProgress && card.automationStats.size === 1, 'tabs load');
  await flushTurns();
  assert.deepEqual([...card.shadowRoot.querySelectorAll('.tab-btn')].map(button => button.dataset.tab), ['optimization', 'timeline']);
  assert.deepEqual([...card.shadowRoot.querySelectorAll('#aa-tab-picker option')].map(option => option.value), ['optimization', 'timeline']);
  assert.equal(card.currentTab, 'timeline');
  card.setActiveTab('overview');
  assert.equal(card.currentTab, 'timeline', 'a hidden tab cannot be opened');
  assert.ok(card.shadowRoot.querySelector('.header'));
  assert.ok(card.shadowRoot.querySelector('#trace-storage-notice'));
  assert.ok(card.shadowRoot.querySelector('.intro-banner'));
  card.setConfig({ show_header: false, show_help: false });
  await flushTurns();
  assert.equal(card.shadowRoot.querySelector('.header'), null);
  assert.equal(card.shadowRoot.querySelector('#trace-storage-notice'), null);
  assert.equal(card.shadowRoot.querySelector('.intro-banner'), null);
  assert.equal(card.currentTab, 'overview', 'all tabs are visible again');
  assert.equal(card.shadowRoot.querySelectorAll('.tab-btn').length, 4);
  // default_tab existed before 5.3: a value outside the visible tabs falls back instead of throwing.
  assert.doesNotThrow(() => card.setConfig({ tabs: ['overview'], default_tab: 'timeline' }));
  assert.equal(card.currentTab, 'overview');
  assert.throws(() => card.setConfig({ tabs: ['nope'] }), /tabs/);
  assert.deepEqual(shell.errors, []);
});

test('setConfig keeps the layout keys in the runtime config but not unknown keys', t => {
  const shell = shellFor(t);
  const card = shell.document.createElement('ha-automation-analyzer');
  card.setConfig({ type: 'custom:ha-automation-analyzer', variant: 'tile', tabs: ['timeline'], appearance: 'flat', double_tap_action: 'none', private_option: 'PRIVATE' });
  assert.equal(card.config.variant, 'tile');
  assert.deepEqual(plain(card.config.tabs), ['timeline']);
  assert.equal(card.config.default_tab, 'timeline');
  assert.equal(card.config.appearance, 'flat');
  assert.equal(card.config.double_tap_action, 'none');
  assert.equal(Object.hasOwn(card.config, 'private_option'), false);
  assert.equal(card._raw.private_option, 'PRIVATE');
});

test('switching between a small size and the full card loads the analysis only for the full card', async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  const hass = createHassFixture({ label: 'switch' });
  const card = shell.mount(hass, { variant: 'tile' });
  await flushTurns();
  assert.ok(small(card));
  assert.equal(hass.__calls.length, 0, 'the small summary makes no call');
  card.setConfig({ type: 'custom:ha-automation-analyzer' });
  await waitFor(() => !card._loadingInProgress && card.automationStats.size === 1, 'full load after switching');
  assert.equal(small(card), null);
  assert.ok(card.shadowRoot.querySelector('.card .tabs'));
  card.setConfig({ type: 'custom:ha-automation-analyzer', variant: 'button' });
  await flushTurns();
  const callsAfter = hass.__calls.length;
  assert.ok(small(card));
  assert.equal(card.shadowRoot.querySelector('.card'), null);
  shell.advanceClock(120_000);
  card.hass = { ...hass, states: { ...hass.states } };
  await flushTurns();
  assert.equal(hass.__calls.length, callsAfter, 'no analysis calls while small');
  assert.deepEqual(shell.errors, []);
});

test('editor: ha-form schema with size, title, tabs, appearance and analyzer options; minimal YAML', t => {
  const shell = shellFor(t);
  const editor = shell.window.customElements.get('ha-automation-analyzer').getConfigElement();
  assert.equal(editor.localName, 'ha-automation-analyzer-editor');
  const events = [];
  shell.document.body.addEventListener('config-changed', event => events.push(plain(event.detail.config)));
  const original = { type: 'custom:ha-automation-analyzer', title: 'Automation Analyzer', show_disabled: true, auto_refresh: true, default_tab: 'overview' };
  editor.setConfig(original);
  editor.hass = { language: 'pl', locale: { language: 'pl' } };
  shell.document.body.append(editor);
  const form = editor.shadowRoot.querySelector('ha-form');
  const names = [];
  const walk = list => list.forEach(item => item.schema ? walk(item.schema) : names.push(item.name));
  walk(form.schema);
  for (const name of ['variant', 'title', 'tabs', 'default_tab', 'quick_actions', 'show_header', 'show_help', 'show_support', 'show_disabled', 'auto_refresh', 'appearance', 'accent', 'tap_target']) assert.ok(names.includes(name), name);
  assert.equal(form.computeLabel({ name: 'variant' }), 'Rozmiar karty');
  assert.equal(form.computeLabel({ name: 'show_disabled' }), 'Uwzględniaj wyłączone automatyzacje w analizie');
  const tabs = form.schema.find(item => item.name === 'content_group').schema.find(item => item.name === 'tabs');
  assert.deepEqual(plain(tabs.selector.select.options.map(option => option.label)), ['Automatyzacje', 'Wydajność', 'Optymalizacja', 'Oś czasu']);
  // Choosing a size, then clearing it, restores the original YAML exactly.
  const emit = value => form.dispatchEvent(new shell.window.CustomEvent('value-changed', { detail: { value } }));
  emit({ ...form.data, variant: 'button' });
  assert.deepEqual(events.at(-1), { ...original, variant: 'button' });
  emit({ ...form.data, variant: undefined });
  assert.deepEqual(events.at(-1), original);
  emit({ ...form.data, tabs: ['performance', 'timeline'], default_tab: 'timeline', appearance: 'pill' });
  assert.deepEqual(events.at(-1), { ...original, tabs: ['performance', 'timeline'], default_tab: 'timeline', appearance: 'pill' });
});

test('editor: a minimal YAML stays minimal and legacy compact survives choosing and clearing a size', t => {
  const shell = shellFor(t);
  const editor = shell.window.customElements.get('ha-automation-analyzer').getConfigElement();
  const events = [];
  shell.document.body.addEventListener('config-changed', event => events.push(plain(event.detail.config)));
  editor.setConfig({ type: 'custom:ha-automation-analyzer' });
  shell.document.body.append(editor);
  const form = editor.shadowRoot.querySelector('ha-form');
  form.dispatchEvent(new shell.window.CustomEvent('value-changed', { detail: { value: { ...form.data, variant: 'tile' } } }));
  assert.deepEqual(events.at(-1), { type: 'custom:ha-automation-analyzer', variant: 'tile' });
  editor.setConfig({ type: 'custom:ha-automation-analyzer', compact: true });
  form.dispatchEvent(new shell.window.CustomEvent('value-changed', { detail: { value: { ...form.data, variant: 'compact' } } }));
  assert.deepEqual(events.at(-1), { type: 'custom:ha-automation-analyzer', compact: true, variant: 'compact' });
  form.dispatchEvent(new shell.window.CustomEvent('value-changed', { detail: { value: { ...form.data, variant: '' } } }));
  assert.deepEqual(events.at(-1), { type: 'custom:ha-automation-analyzer', compact: true });
});

test('registration: one picker entry with documentation, no window global, loading twice does not throw', t => {
  const shell = shellFor(t);
  const entries = shell.window.customCards.filter(card => card.type === 'ha-automation-analyzer');
  assert.deepEqual(plain(entries), [{
    type: 'ha-automation-analyzer', name: 'Automation Analyzer', description: 'Analyze automation performance, find issues and optimize',
    preview: false, documentationURL: 'https://github.com/MacSiem/ha-automation-analyzer',
  }]);
  assert.equal(JSON.parse(read('hacs.json')).name, entries[0].name, 'picker name matches hacs.json');
  assert.equal(typeof shell.window.createCardLayoutV1, 'undefined');
  assert.doesNotThrow(() => shell.window.eval(read('ha-automation-analyzer.js')));
  assert.equal(shell.window.customCards.filter(card => card.type === 'ha-automation-analyzer').length, 1);
  assert.ok(shell.window.customElements.get('ha-automation-analyzer-editor'));
});
