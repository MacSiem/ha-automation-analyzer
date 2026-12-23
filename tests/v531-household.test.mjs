// 5.3.1: a household member (hass.user.is_admin === false) with the
// integration installed. Every network path of the card is recorded: the small
// sizes read the integration's entities only, the full card (in place and in
// the full-card window) makes no WebSocket, REST or service call, administrator
// actions are hidden (not disabled), including Enable for a disabled automation,
// and traces are explained as administrator-only.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createShell, flushTurns, waitFor } from './helpers/ha-shell.mjs';

const require = createRequire(import.meta.url);
const installDialogHarness = require('./helpers/native-dialog.cjs');
const SOURCES = ['ha-automation-analyzer.js', 'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js'];
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

function householdHass() {
  const calls = [];
  const record = kind => (...args) => { calls.push([kind, JSON.stringify(args).slice(0, 200)]); return kind.startsWith('subscribe') ? Promise.resolve(() => {}) : Promise.resolve([]); };
  const entities = {}, states = {};
  const add = (entity_id, translation_key, state) => {
    entities[entity_id] = { entity_id, platform: 'ha_automation_analyzer', translation_key };
    states[entity_id] = { entity_id, state, attributes: {} };
  };
  add('sensor.automation_analyzer_automations_with_errors', 'automations_with_errors', '1');
  add('sensor.automation_analyzer_unavailable_automations', 'unavailable_automations', '2');
  add('sensor.automation_analyzer_stale_automations', 'stale_automations', '3');
  add('sensor.automation_analyzer_automations', 'total_automations', '9');
  add('sensor.automation_analyzer_last_analysis', 'last_analysis', '2026-08-31T09:55:00.000Z');
  add('button.automation_analyzer_refresh_analysis', 'refresh', 'unknown');
  for (const [id, state] of [['hall', 'on'], ['garage', 'off'], ['porch', 'unavailable']]) {
    states[`automation.${id}`] = { entity_id: `automation.${id}`, state, attributes: { id, friendly_name: id, last_triggered: '2026-08-31T08:00:00.000Z' } };
  }
  const hass = {
    user: { id: 'household', name: 'Household', is_admin: false, is_owner: false },
    language: 'pl', locale: { language: 'pl', number_format: 'language', time_format: '24', time_zone: 'server' },
    config: { time_zone: 'Europe/Warsaw', components: ['ha_automation_analyzer'], unit_system: {}, version: '2026.11.0' },
    themes: { darkMode: false, themes: {} }, entities, states,
    services: { ha_automation_analyzer: { refresh: {} }, automation: { turn_on: {}, turn_off: {} } },
    callWS: record('callWS'), callApi: record('callApi'), callService: record('callService'),
    formatEntityState: entity => String(entity?.state ?? ''), formatEntityAttributeValue: () => '',
    connection: { subscribeEvents: record('subscribeEvents'), subscribeMessage: record('subscribeMessage'), sendMessagePromise: record('sendMessagePromise'),
      sendMessage: record('sendMessage'), addEventListener() {}, removeEventListener() {}, socket: { readyState: 1 } },
  };
  return { hass, calls };
}

test('an administrator gets the Enable button next to a disabled automation', async t => {
  const shell = createShell({ source: read(SOURCES[0]) });
  t.after(() => shell.dispose());
  const { hass } = householdHass();
  hass.user = { ...hass.user, id: 'admin', is_admin: true, is_owner: true };
  const card = shell.mount(hass, {});
  await waitFor(() => !card._loadingInProgress && card.automationStats.size === 3, 'admin load');
  card.setActiveTab('optimization');
  await flushTurns(20);
  const button = card.shadowRoot.querySelector('.toggle-btn[data-action="enable"]');
  assert.ok(button, 'Enable is drawn for administrators');
  assert.equal(button.dataset.entityId, 'automation.garage');
});

for (const source of SOURCES) {
  test(`${source}: the Polish unavailable banner names Home Assistant's Problemy page for administrators`, async t => {
    const shell = createShell({ source: read(source) });
    t.after(() => shell.dispose());
    const { hass } = householdHass();
    const card = shell.mount(hass, {});
    await waitFor(() => !card._loadingInProgress && card.automationStats.size === 3, 'load');
    await flushTurns(20);
    const banner = card.shadowRoot.querySelector('.unavailable-banner');
    assert.ok(banner, 'the unavailable automation is reported');
    // 5.3.5: a household member cannot open Settings; the note says an administrator can check.
    assert.match(banner.textContent, /Administrator może sprawdzić Problemy i log Home Assistanta\./);
    assert.doesNotMatch(banner.textContent, /Ustawienia →|Naprawy/);
    card.hass = { ...hass, user: { ...hass.user, id: 'admin', is_admin: true, is_owner: true } };
    await flushTurns(20);
    const adminBanner = card.shadowRoot.querySelector('.unavailable-banner');
    assert.match(adminBanner.textContent, /Sprawdź menu Ustawienia → System → Problemy oraz Ustawienia → System → Logi\./);
    assert.doesNotMatch(adminBanner.textContent, /Naprawy/);
  });

  test(`${source}: the English unavailable banner names Settings → System → Repairs for administrators`, async t => {
    const shell = createShell({ source: read(source) });
    t.after(() => shell.dispose());
    const { hass } = householdHass();
    hass.language = 'en'; hass.locale = { ...hass.locale, language: 'en' };
    const card = shell.mount(hass, {});
    await waitFor(() => !card._loadingInProgress && card.automationStats.size === 3, 'load');
    await flushTurns(20);
    const banner = card.shadowRoot.querySelector('.unavailable-banner');
    assert.ok(banner, 'the unavailable automation is reported');
    assert.match(banner.textContent, /An administrator can check Repairs and the Home Assistant log\./);
    assert.doesNotMatch(banner.textContent, /Settings →/);
    card.hass = { ...hass, user: { ...hass.user, id: 'admin', is_admin: true, is_owner: true } };
    await flushTurns(20);
    const adminBanner = card.shadowRoot.querySelector('.unavailable-banner');
    assert.match(adminBanner.textContent, /Check Settings → System → Repairs and Settings → System → Logs\./);
    assert.doesNotMatch(adminBanner.textContent, /Settings → Repairs/);
  });

  test(`${source}: compact summary shows unavailable automations with trace errors withheld`, async t => {
    const shell = createShell({ source: read(source) });
    t.after(() => shell.dispose());
    const { hass, calls } = householdHass();
    hass.states['sensor.automation_analyzer_automations_with_errors'].state = 'unavailable';
    const card = shell.mount(hass, { variant: 'compact' });
    await flushTurns();
    const root = card.shadowRoot;
    assert.equal(root.querySelector('.hat-l-value').textContent, '2 niedostępne');
    assert.match(root.querySelector('[data-hat-open]').getAttribute('aria-label'), /brak danych o błędach z ostatnich 24 h/);
    assert.deepEqual(calls, []);
    assert.deepEqual(shell.errors, []);
  });

  test(`${source}: household member — small sizes, the full-card window and every tab make no request and show no administrator action`, async t => {
    const shell = createShell({ source: read(source), beforeLoad: window => {
      // A HACS Dashboard copy is loaded too: the migration notice is still only for administrators.
      const script = window.document.createElement('script'); script.type = 'qa-inert';
      script.setAttribute('src', '/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js'); window.document.head.append(script);
    } });
    t.after(() => shell.dispose());
    installDialogHarness(shell.window);
    const { hass, calls } = householdHass();

    for (const variant of ['button', 'tile', 'compact']) {
      const card = shell.mount(hass, { variant, quick_actions: ['refresh'] });
      await flushTurns();
      const root = card.shadowRoot;
      assert.equal(root.querySelector('.hat-l-name').textContent, 'Automatyzacje', variant);
      assert.equal(root.querySelector('.hat-l-value').textContent, '1 z błędami', `${variant}: summary from the integration's entities`);
      assert.equal(root.querySelectorAll('[data-hat-action]').length, 0, `${variant}: no Refresh analysis action at all`);
      assert.equal(root.querySelector('button[disabled]'), null, `${variant}: nothing disabled in its place`);
      root.querySelector('[data-hat-open]').click();
      const dialog = shell.document.querySelector('ha-tools-full-card-dialog-v1');
      assert.ok(dialog, `${variant}: tap opens the full-card window`);
      const inner = dialog.card;
      await waitFor(() => !inner._loadingInProgress && inner.automationStats.size === 3, `${variant} window load`);
      await flushTurns();
      assert.equal(inner.shadowRoot.querySelector('.migration-notice'), null);
      dialog.close();
      card.remove();
    }

    const card = shell.mount(hass, {});
    await waitFor(() => !card._loadingInProgress && card.automationStats.size === 3, 'full card load');
    await flushTurns();
    const root = card.shadowRoot;
    assert.equal(root.querySelector('.migration-notice'), null, 'no migration notice for a household member');
    assert.equal(root.querySelector('.donate-section'), null);
    for (const tab of ['overview', 'performance', 'optimization', 'timeline']) {
      card.setActiveTab(tab);
      await flushTurns(20);
      assert.equal(root.getElementById('trace-stats-load'), null, `${tab}: Load trace statistics is hidden`);
      assert.deepEqual([...root.querySelectorAll('button[disabled]:not(.pagination-btn)')].map(node => node.id || node.className), [], `${tab}: no disabled administrator control`);
      if (tab === 'performance') assert.match(root.textContent, /Statystyki śladów wymagają konta administratora Home Assistanta\./);
      if (tab === 'optimization') {
        const garage = [...root.querySelectorAll('.auto-item')].find(item => item.textContent.includes('garage') && item.querySelector('.badge-info'));
        assert.ok(garage, 'the disabled automation is listed with its badge');
        assert.equal(root.querySelectorAll('.toggle-btn').length, 0, 'no Enable button for a household member');
      }
    }
    const note = root.querySelector('[data-aa-admin-only="timeline"]');
    assert.ok(note, 'Timeline explains that traces are for administrators');
    assert.equal(note.textContent.trim(), 'Dostęp do śladów wymaga konta administratora Home Assistanta. Pozostałe zakładki pokazują automatyzacje na podstawie ich stanów.');
    assert.equal(root.getElementById('tl-auto-select'), null);
    await card._toggleAutomation('automation.garage', true);
    shell.advanceClock(120_000);
    card.hass = { ...hass, states: { ...hass.states } };
    await flushTurns(20);
    assert.deepEqual(calls, [], 'no WebSocket, REST or service call');
    assert.deepEqual(shell.errors, []);
  });
}
