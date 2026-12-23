// 5.3.6: every state of Home Assistant and of the integration has its own words
// on every card size, every request ends, failures stay on the card, and the
// card reads again on its own. Synthetic hass only; no live HA.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createShell, createHassFixture, flushTurns, waitFor } from './helpers/ha-shell.mjs';

const require = createRequire(import.meta.url);
const installDialogHarness = require('./helpers/native-dialog.cjs');
const source = readFileSync(new URL('../ha-automation-analyzer.js', import.meta.url), 'utf8');
const DOMAIN = 'ha_automation_analyzer';
const text = node => node?.textContent.replace(/\s+/g, ' ').trim();
const plain = value => JSON.parse(JSON.stringify(value));
const ACTIVE = { en: 'Settings → Devices & services', pl: 'W menu Ustawienia → Urządzenia oraz usługi' };

function connection() {
  const listeners = new Map();
  return {
    connected: true, socket: { readyState: 1 },
    subscribeEvents: async () => () => {}, subscribeMessage: async () => () => {}, sendMessagePromise: async () => [],
    addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
    fire(type) { for (const fn of [...(listeners.get(type) || [])]) fn(this, type); },
  };
}
const KEYS = { automations_with_errors: 'sensor', stale_automations: 'sensor', unavailable_automations: 'sensor', total_automations: 'sensor', last_analysis: 'sensor', automation_problems: 'binary_sensor' };
const VALUES = { automations_with_errors: '0', stale_automations: '0', unavailable_automations: '0', total_automations: '1', last_analysis: '2026-08-31T09:55:00.000Z', automation_problems: 'off' };
// entities: which of the integration's entities exist; restored: only remembered.
function hassFor({ language = 'en', admin = true, entities = Object.keys(KEYS), values = {}, restored = false, components = ['automation', DOMAIN], state = 'RUNNING', entries, fixture = {}, answers = {} } = {}) {
  const hass = createHassFixture({ label: 'porch', lastTriggered: '2026-08-31T08:00:00.000Z', ...fixture });
  Object.assign(hass, { language, locale: { ...hass.locale, language }, user: { id: admin ? 'admin-a' : 'member-b', name: 'User', is_admin: admin },
    config: { ...hass.config, components, state, time_zone: 'Europe/Warsaw' }, connection: connection(), services: { [DOMAIN]: { refresh: {} } } });
  hass.entities = { 'automation.porch': { entity_id: 'automation.porch', platform: 'automation' } };
  for (const key of entities) {
    const id = `${KEYS[key]}.aa_${key}`;
    hass.entities[id] = { entity_id: id, platform: DOMAIN, translation_key: key };
    hass.states[id] = { entity_id: id, state: restored ? 'unavailable' : { ...VALUES, ...values }[key], attributes: restored ? { restored: true } : {} };
  }
  const base = hass.callWS.bind(hass);
  hass.callWS = message => {
    if (Object.hasOwn(answers, message.type)) { hass.__calls.push({ kind: 'callWS', payload: plain(message) }); return answers[message.type](message); }
    if (message.type === 'config_entries/get') { hass.__calls.push({ kind: 'callWS', payload: plain(message) }); return Promise.resolve(entries ?? []); }
    return base(message);
  };
  return hass;
}
const asked = (hass, type) => hass.__calls.filter(call => call.payload?.type === type).length;
function shellFor(t) {
  const shell = createShell({ source });
  t.after(() => shell.dispose());
  installDialogHarness(shell.window);
  shell.startCase();
  return shell;
}
const loaded = card => waitFor(() => !card._loadingInProgress && card.automationStats.size > 0, 'card loaded');
const small = card => card.shadowRoot.querySelector('.hat-l');
const spoken = card => small(card).querySelector('[data-hat-open]').getAttribute('aria-label');
const entry = (state, disabled_by = null) => [{ domain: DOMAIN, source: 'user', state, disabled_by }];
const summary = (count = 0) => ({ schema: 'aa-trace-summary-v1', run_count: count, execution_count: count, by_automation: {},
  daily_counts: Array.from({ length: 14 }, (_, index) => ({ date: `2026-08-${18 + index}`, count: 0 })), durations_ms: [] });
const never = () => new Promise(() => {});
// Fires the pending timers with this delay.
const elapse = (shell, delay) => { const due = shell.timers.liveAll().filter(record => record.delay === delay); for (const record of due) { shell.window.clearTimeout(record.handle); record.callback(); } return due.length; };

for (const language of ['en', 'pl']) for (const admin of [true, false]) for (const [name, options, words] of [
  ['starting', { state: 'STARTING' }, { en: 'Home Assistant is starting', pl: 'Home Assistant się uruchamia' }],
  ['not loaded', { restored: true }, { en: 'Automation Analyzer is not loaded', pl: 'Automation Analyzer nie jest załadowany' }],
  ['disabled', { entities: [], components: ['automation'], entries: entry('not_loaded', 'user') }, { en: 'Automation Analyzer is disabled', pl: 'Automation Analyzer jest wyłączony' }],
  ['failed setup', { entities: [], components: ['automation'], entries: entry('setup_error') }, { en: 'Automation Analyzer is not loaded', pl: 'Automation Analyzer nie jest załadowany' }],
]) {
  test(`${language}, ${admin ? 'administrator' : 'household'}: ${name} is said on every size, never as "no errors"`, async t => {
    const shell = shellFor(t);
    for (const variant of ['button', 'tile', 'compact', undefined]) {
      const hass = hassFor({ language, admin, ...options, answers: { [`${DOMAIN}/summary`]: async () => summary() } });
      const card = shell.mount(hass, variant ? { variant } : { auto_refresh: false });
      if (!variant) await loaded(card);
      await flushTurns(12);
      let said;
      if (variant) {
        assert.equal(small(card).dataset.state, 'idle', variant);
        assert.doesNotMatch(text(small(card)), /No errors|Bez błędów|OK/, variant);
        said = spoken(card);
        if (variant === 'compact') assert.ok(text(small(card).querySelector('.hat-l-notice'))?.includes(words[language]) || name === 'starting', 'the whole reason is visible');
      } else said = text(card.shadowRoot.querySelector('.aa-integration[role="status"]'));
      assert.ok(said?.includes(words[language]), `${variant || 'full'}: ${said}`);
      if (name !== 'starting') {
        // A household member never reads what only an administrator can do.
        assert.equal(said.includes(ACTIVE[language]) || said.includes(ACTIVE[language].replace('Settings', 'In Settings')), admin, said);
        if (!admin) assert.match(said, /Ask an administrator|Poproś administratora/);
      }
      card.remove();
    }
    assert.deepEqual(shell.errors, []);
  });
}

test('Button and Tile show the reason before any number, so that a narrow card does not cut it off', async t => {
  const shell = shellFor(t);
  for (const [language, words, count] of [['en', 'Integration not loaded', '1 automation'], ['pl', 'Integracja niezaładowana', '1 automatyzacja']]) for (const variant of ['button', 'tile']) {
    const card = shell.mount(hassFor({ language, restored: true }), { variant });
    await flushTurns();
    assert.equal(text(small(card).querySelector('.hat-l-value')), words);
    assert.equal(text(small(card).querySelector('.aa-part')), count);
  }
});

test('the reason ends by itself when the integration is back, without a new connection', async t => {
  const shell = shellFor(t);
  const off = hassFor({ restored: true });
  const on = hassFor();
  on.connection = off.connection;
  const tile = shell.mount(off, { variant: 'tile' });
  const full = shell.mount(off, { auto_refresh: false });
  await loaded(full);
  assert.ok(full.shadowRoot.querySelector('.aa-integration'));
  tile.hass = on; full.hass = on;
  await flushTurns(12);
  assert.equal(small(tile).dataset.state, 'ok');
  assert.equal(text(small(tile).querySelector('.hat-l-value')), 'No errors');
  assert.equal(full.shadowRoot.querySelector('.aa-integration'), null);
});

test('the config entry is asked once per connection for all cards, and not again when nothing changed', async t => {
  const shell = shellFor(t);
  const hass = hassFor({ entities: [], components: ['automation'], entries: [] });
  const cards = ['button', 'tile', 'compact'].map(variant => shell.mount(hass, { variant }));
  await flushTurns();
  for (let index = 0; index < 5; index += 1) for (const card of cards) card.hass = { ...hass, states: { ...hass.states } };
  await flushTurns();
  assert.equal(asked(hass, 'config_entries/get'), 1);
  assert.doesNotMatch(cards.map(card => text(small(card))).join(' '), /not loaded|disabled|not set up/, 'the card on its own needs no integration');
  // A failed question waits before the next one.
  const failing = hassFor({ entities: [], components: ['automation'], answers: { 'config_entries/get': async () => { throw { code: 'unknown_error' }; } } });
  const card = shell.mount(failing, { variant: 'tile' });
  await flushTurns();
  for (let index = 0; index < 5; index += 1) card.hass = { ...failing, states: { ...failing.states } };
  await flushTurns();
  assert.equal(asked(failing, 'config_entries/get'), 1);
  // No question while Home Assistant starts or the connection is away.
  const starting = hassFor({ entities: [], components: ['automation'], state: 'STARTING' });
  shell.mount(starting, { variant: 'tile' });
  await flushTurns();
  assert.equal(asked(starting, 'config_entries/get'), 0);
});

test('without the error counter nothing is called fine; disabled counters are read from the automations', async t => {
  const shell = shellFor(t);
  const counters = Object.keys(KEYS).filter(key => key !== 'automations_with_errors');
  const card = shell.mount(hassFor({ entities: counters }), { variant: 'tile' });
  await flushTurns();
  assert.equal(small(card).dataset.state, 'idle');
  assert.equal(text(small(card).querySelector('.hat-l-value')), '1 automation');
  assert.match(text(small(card)), /no error data/);
  assert.notEqual(small(card).querySelector('ha-icon').getAttribute('icon'), 'mdi:robot-happy-outline');
  // The problem flag alone still warns.
  const problem = shell.mount(hassFor({ language: 'pl', entities: counters, values: { automation_problems: 'on' } }), { variant: 'tile' });
  await flushTurns();
  assert.equal(small(problem).dataset.state, 'warn');
  assert.equal(text(small(problem).querySelector('.hat-l-value')), 'Wykryto problemy');
  // Only the error counter is enabled: an unavailable automation is still found.
  const unavailable = shell.mount(hassFor({ entities: ['automations_with_errors'], fixture: { state: 'unavailable' } }), { variant: 'tile' });
  await flushTurns();
  assert.equal(small(unavailable).dataset.state, 'warn');
  assert.match(text(small(unavailable)), /1 unavailable/);
});

test('a missing entity of the card\'s own YAML is named on every small size', async t => {
  const shell = shellFor(t);
  for (const [language, words] of [['en', /sensor\.gone \(.*\. Ask an administrator/], ['pl', /sensor\.gone \(.*Poproś administratora/]]) {
    for (const variant of ['button', 'tile', 'compact']) {
      const card = shell.mount(hassFor({ language, admin: false }), { variant, tap_target: 'more-info', tap_entity: 'sensor.gone' });
      await flushTurns();
      assert.match(spoken(card), words);
      assert.equal(small(card).dataset.state, 'warn');
      if (variant === 'compact') assert.match(text(small(card).querySelector('.hat-l-notice')), words);
      card.remove();
    }
  }
});

test('lists are not praised without automations, while Home Assistant starts or when disabled ones are left out', async t => {
  const shell = shellFor(t);
  const starting = shell.mount(hassFor({ state: 'STARTING' }), { auto_refresh: false, tabs: ['optimization', 'overview'], default_tab: 'optimization' });
  await loaded(starting);
  assert.doesNotMatch(text(starting.shadowRoot.querySelector('.card')), /✅/);
  const empty = hassFor();
  delete empty.states['automation.porch'];
  const none = shell.mount(empty, { auto_refresh: false, default_tab: 'optimization' });
  await flushTurns(12);
  assert.doesNotMatch(text(none.shadowRoot.querySelector('.card')), /✅/);
  assert.match(text(none.shadowRoot.querySelector('.card')), /No automations to rate/);
  const left = shell.mount(hassFor({ language: 'pl', fixture: { state: 'off' } }), { auto_refresh: false, show_disabled: false, default_tab: 'optimization' });
  await flushTurns(12);
  assert.match(text(left.shadowRoot.querySelector('.card')), /Wyłączone automatyzacje są pominięte w ustawieniach tej karty\./);
  assert.equal(text(left.shadowRoot.querySelector('.opt-stat.info .opt-stat-value')), '—');
  // The score is not read from states that are not there yet.
  starting.setActiveTab('overview');
  assert.equal(text(starting.shadowRoot.querySelector('.health-circle')), '—');
});

test('each failure code of a statistics or trace read has its own sentence in both languages', async t => {
  const shell = shellFor(t);
  const codes = {
    timeout: [/did not answer in time/, /nie odpowiedział na czas/], unknown_command: [/restart Home Assistant/, /uruchom Home Assistanta ponownie/],
    summary_unavailable: [/could not prepare the statistics/, /nie przygotował statystyk/], unauthorized: [/require a Home Assistant administrator/, /wymaga konta administratora/],
    not_loaded: [/is not loaded/, /nie jest załadowany/], 3: [/connection to Home Assistant was lost/, /Utracono połączenie z Home Assistantem/],
  };
  for (const [code, expected] of Object.entries(codes)) for (const [index, language] of ['en', 'pl'].entries()) {
    const card = shell.mount(hassFor({ language, answers: { [`${DOMAIN}/summary`]: async () => { throw { code: code === '3' ? 3 : code, message: 'PRIVATE' }; } } }), { auto_refresh: false, default_tab: 'performance' });
    await loaded(card);
    await card._loadTraceStatistics({ force: true });
    const copy = text(card.shadowRoot.querySelector('.trace-stats-copy'));
    assert.match(copy, expected[index], `${code} ${language}`);
    assert.match(text(card.shadowRoot.querySelector('[data-aa-chart="sparkline"] .chart-empty')), expected[index], 'the chart gives the same reason');
    assert.doesNotMatch(text(card.shadowRoot), /PRIVATE/);
    card.remove();
  }
});

test('a request without an answer ends, and the next one can run', async t => {
  const shell = shellFor(t);
  let answer = never;
  const hass = hassFor({ answers: { [`${DOMAIN}/summary`]: () => answer() } });
  const card = shell.mount(hass, { auto_refresh: false, default_tab: 'performance' });
  await loaded(card);
  card.shadowRoot.getElementById('trace-stats-load').click();
  await flushTurns();
  assert.equal(card._traceStatsLoading, true);
  assert.equal(elapse(shell, 30000), 1);
  await flushTurns();
  assert.equal(card._traceStatsLoading, false);
  assert.match(text(card.shadowRoot.querySelector('.trace-stats-copy')), /did not answer in time/);
  answer = async () => summary(2);
  card.shadowRoot.getElementById('trace-stats-load').click();
  await flushTurns();
  assert.match(text(card.shadowRoot.querySelector('.trace-stats-copy')), /loaded: 2/);
});

test('configurations: silence stops the round, is not kept as an answer and is not asked in a loop', async t => {
  const shell = shellFor(t);
  let answer = never;
  const hass = hassFor({ answers: { 'automation/config': () => answer() } });
  const card = shell.mount(hass, {});
  await flushTurns();
  assert.equal(card._loadingInProgress, true);
  elapse(shell, 10000);
  await loaded(card);
  assert.equal(asked(hass, 'automation/config'), 1);
  await card._loadAndRender();
  assert.equal(asked(hass, 'automation/config'), 1, 'waits before the next try');
  answer = async () => ({ config: { id: 'porch', triggers: [{ trigger: 'state' }], actions: [], conditions: [] } });
  hass.connection.fire('ready');
  await flushTurns(12);
  assert.equal(asked(hass, 'automation/config'), 2, 'the reconnection reads again');
  assert.equal(card.triggerTypes.get('state'), 1);
});

test('a trace that could not be read offers another try and is read again after a reconnection', async t => {
  const shell = shellFor(t);
  let fail = { code: 3 };
  const hass = hassFor({ language: 'pl', answers: { 'trace/list': async () => { if (fail) throw fail; return []; } } });
  const card = shell.mount(hass, { auto_refresh: false, default_tab: 'timeline' });
  await loaded(card);
  await waitFor(() => card.shadowRoot.querySelector('.tl-inline-err[role="alert"]'), 'timeline error');
  assert.match(text(card.shadowRoot.querySelector('.tl-inline-err')), /Utracono połączenie/);
  const before = asked(hass, 'trace/list');
  card.shadowRoot.getElementById('tl-retry').click();
  await flushTurns();
  assert.equal(asked(hass, 'trace/list'), before + 1);
  fail = null;
  hass.connection.fire('ready');
  await flushTurns(12);
  assert.equal(card.shadowRoot.querySelector('.tl-inline-err'), null);
  assert.equal(asked(hass, 'trace/list'), before + 2);
});

test('statistics are read at once after a reconnection, when the page is visible again and when the integration returns', async t => {
  const shell = shellFor(t);
  const hass = hassFor({ answers: { [`${DOMAIN}/summary`]: async () => summary() } });
  const card = shell.mount(hass, {});
  await loaded(card);
  const reads = () => asked(hass, `${DOMAIN}/summary`);
  elapse(shell, 0); await flushTurns();
  assert.equal(reads(), 1);
  hass.connection.fire('ready');
  elapse(shell, 0); await flushTurns();
  assert.equal(reads(), 2, 'reconnection');
  let hidden = true;
  Object.defineProperty(shell.document, 'hidden', { configurable: true, get: () => hidden });
  card._traceStatsCache.expiresAt = 0;
  shell.document.dispatchEvent(new shell.window.Event('visibilitychange'));
  elapse(shell, 0); await flushTurns();
  assert.equal(reads(), 2, 'nothing is read while hidden');
  hidden = false;
  shell.document.dispatchEvent(new shell.window.Event('visibilitychange'));
  elapse(shell, 0); await flushTurns();
  assert.equal(reads(), 3, 'visible again');
  shell.document.dispatchEvent(new shell.window.Event('visibilitychange'));
  elapse(shell, 0); await flushTurns();
  assert.equal(reads(), 3, 'an answer younger than a minute is kept');
  const without = { ...hass, config: { ...hass.config, components: ['automation'] } };
  card.hass = without;
  elapse(shell, 60000); await flushTurns();
  card._traceStatsCache = null;
  card.hass = { ...hass, states: { ...hass.states } };
  elapse(shell, 0); await flushTurns();
  assert.equal(reads(), 4, 'the integration is back');
  card.remove();
  assert.deepEqual(shell.timers.liveAll(), []);
});

test('an automatic failure replaces an older failure, but keeps a recent good answer', async t => {
  const shell = shellFor(t);
  let answer = async () => { throw { code: 'not_loaded' }; };
  const card = shell.mount(hassFor({ answers: { [`${DOMAIN}/summary`]: () => answer() } }), { auto_refresh: false });
  await loaded(card);
  await card._loadTraceStatistics({ automatic: true });
  answer = async () => { throw { code: 'summary_unavailable' }; };
  await card._loadTraceStatistics({ automatic: true });
  assert.equal(card._traceStatsCapability.evidence.error_code, 'summary_unavailable');
  answer = async () => summary(1);
  await card._loadTraceStatistics({ force: true });
  answer = async () => { throw { code: 'timeout' }; };
  card._traceStatsCache = null;
  await card._loadTraceStatistics({ automatic: true });
  assert.equal(card._traceStatsCapability.status, 'available');
  card._traceStatsCapability = { ...card._traceStatsCapability, observed_at: '2026-08-31T09:00:00.000Z' };
  await card._loadTraceStatistics({ automatic: true });
  assert.equal(card._traceStatsCapability.evidence.error_code, 'timeout', 'an hour-old answer is not shown as current');
});

test('a failed action stays on the card until it is closed and never reaches another person', async t => {
  const shell = shellFor(t);
  const hass = hassFor({ fixture: { state: 'off', friendlyName: 'Porch <b>' } });
  hass.callService = async () => { throw { code: 'unauthorized' }; };
  const card = shell.mount(hass, { auto_refresh: false, default_tab: 'optimization' });
  await loaded(card);
  const box = () => card.shadowRoot.querySelector('.aa-message[role="alert"]');
  const fail = async () => { card.shadowRoot.querySelector('.toggle-btn').click(); await flushTurns(); };
  await fail();
  assert.match(text(box()), /Porch <b>: The automation state change request was rejected\./);
  for (const record of shell.timers.liveAll()) record.callback();
  await flushTurns(12);
  assert.ok(box(), 'no timer removes it');
  card.hass = { ...hass, language: 'pl' };
  assert.match(text(box()), /zostało odrzucone/);
  assert.equal(box().querySelector('button').getAttribute('aria-label'), 'Zamknij komunikat');
  box().querySelector('button').click();
  assert.equal(box(), null);
  assert.ok(card.shadowRoot.activeElement, 'the focus stays in the card');
  await fail();
  assert.ok(box());
  card.hass = { ...hass, user: { id: 'other', name: 'Other', is_admin: true } };
  await flushTurns();
  assert.equal(box(), null);
});

for (const [language, words] of [['en', { not_loaded: /is not loaded/, timeout: /did not answer in time/, 3: /connection to Home Assistant was lost/, not_found: /not available.*restart/, home_assistant_error: /could not be refreshed.*Logs/ }],
  ['pl', { not_loaded: /nie jest załadowany/, timeout: /nie odpowiedział na czas/, 3: /Utracono połączenie/, not_found: /nie jest dostępna.*ponownie/, home_assistant_error: /Nie udało się odświeżyć.*Logi/ }]]) {
  test(`${language}: a small card keeps the reason of a failed refresh until a newer analysis`, async t => {
    const shell = shellFor(t);
    for (const [code, expected] of Object.entries(words)) {
      const hass = hassFor({ language });
      hass.callService = async (...args) => {
        assert.equal(args[4], false, 'Home Assistant shows no second message');
        throw code === 'not_loaded' ? { code: 'service_validation_error', translation_key: 'not_loaded', translation_domain: DOMAIN } : { code: code === '3' ? 3 : code, message: 'PRIVATE' };
      };
      const card = shell.mount(hass, { variant: 'compact' });
      const toasts = [];
      card.addEventListener('hass-notification', event => toasts.push(event.detail));
      small(card).querySelector('[data-hat-action="refresh"]').click();
      await flushTurns();
      const notice = small(card).querySelector('.hat-l-notice[role="alert"]');
      assert.match(text(notice), expected, code);
      assert.equal(small(card).dataset.state, 'warn');
      assert.match(spoken(card), expected);
      assert.ok(toasts[0].duration >= 12000 && toasts[0].dismissable === true, 'time to read and a close button');
      const id = 'sensor.aa_last_analysis';
      card.hass = { ...hass, states: { ...hass.states, [id]: { ...hass.states[id], state: '2026-08-31T09:59:00.000Z' } } };
      assert.equal(small(card).querySelector('.hat-l-notice'), null);
      assert.equal(small(card).dataset.state, 'ok');
      card.remove();
    }
  });
}

test('a refresh without an answer ends; its result never reaches another person', async t => {
  const shell = shellFor(t);
  const hass = hassFor();
  hass.callService = never;
  const card = shell.mount(hass, { variant: 'tile' });
  const button = () => small(card).querySelector('[data-hat-action="refresh"]');
  button().click();
  await flushTurns();
  assert.equal(button().disabled, true);
  assert.equal(elapse(shell, 60000), 1);
  await flushTurns();
  assert.equal(button().disabled, false);
  assert.match(spoken(card), /did not answer in time/);
  card.hass = { ...hass, user: { id: 'other', name: 'Other', is_admin: true } };
  assert.doesNotMatch(spoken(card), /did not answer/);
});

test('counted words use the right Polish and English form', async t => {
  const shell = shellFor(t);
  const card = shell.mount(hassFor({ language: 'pl', answers: { [`${DOMAIN}/summary`]: async () => ({ ...summary(3), by_automation: { porch: { trace_count: 3, today_count: 0, error_count: 2, avg_execution_ms: 5 } } }) } }), { auto_refresh: false, default_tab: 'optimization' });
  await loaded(card);
  await card._loadTraceStatistics({ force: true });
  assert.match(text(card.shadowRoot.querySelector('.badge-error')), /^2 błędy w zachowanych śladach$/);
  assert.match(text(card.shadowRoot.querySelector('.subtitle')), /1 automatyzacja$/);
  card._timelineComparison = { status: 'available', data: { run: { classification: 'slower', delta_ms: 5 }, nodes: { reached_later: [1], reached_earlier: [1, 2], added: [1, 2, 3, 4, 5], removed: [] } } };
  assert.match(card._renderTimelineComparison(), /później: 1 krok · wcześniej: 2 kroki · dodano: 5 kroków/);
  card.hass = { ...hassFor(), connection: card.hass.connection, user: card.hass.user };
  card._timelineComparison = { status: 'available', data: { run: { classification: 'slower', delta_ms: 5 }, nodes: { reached_later: [1], reached_earlier: [], added: [1, 2], removed: [] } } };
  assert.match(card._renderTimelineComparison(), /1 step reached later · 2 steps added/);
});

test('a chart that cannot be drawn says so in the card language and shows its data', async t => {
  const shell = shellFor(t);
  shell.window.HTMLCanvasElement.prototype.getContext = () => null;
  const card = shell.mount(hassFor({ language: 'pl' }), { auto_refresh: false, default_tab: 'performance' });
  card._chartJsLoaded = false;
  await loaded(card);
  await waitFor(() => card.shadowRoot.querySelector('.chart-unavailable'), 'fallback');
  const section = card.shadowRoot.querySelector('.chart-unavailable').closest('section');
  assert.match(text(section), /Wykres niedostępny/);
  assert.ok(section.querySelector('table'), 'the exact data');
  assert.doesNotMatch(text(card.shadowRoot), /Chart unavailable/);
});

test('a long list creates a handful of Intl objects, not several for each row', async t => {
  const shell = shellFor(t);
  const hass = hassFor();
  for (let index = 0; index < 300; index += 1) hass.states[`automation.row_${index}`] = { entity_id: `automation.row_${index}`, state: 'on',
    attributes: { id: `row_${index}`, friendly_name: `Row ${index}`, last_triggered: new Date(Date.parse('2026-08-31T08:00:00Z') - index * 3600e3).toISOString() } };
  let made = 0;
  for (const kind of ['DateTimeFormat', 'RelativeTimeFormat', 'NumberFormat', 'PluralRules', 'Collator']) {
    const Native = shell.window.Intl[kind];
    shell.window.Intl[kind] = new Proxy(Native, { construct(target, args) { made += 1; return new target(...args); }, apply(target, self, args) { made += 1; return target(...args); } });
  }
  const card = shell.mount(hass, { auto_refresh: false });
  await loaded(card);
  assert.equal(card.shadowRoot.querySelectorAll('.auto-item-full').length, 301);
  assert.ok(made < 30, `${made} Intl objects`);
});

test('changing the tab keeps the address and the history state of Home Assistant', async t => {
  const shell = shellFor(t);
  shell.window.history.replaceState({ root: true }, '', '/lovelace/runtime?edit=1');
  const card = shell.mount(hassFor(), { auto_refresh: false });
  await loaded(card);
  card.shadowRoot.querySelector('[data-tab="optimization"]').click();
  assert.equal(shell.window.location.search, '?edit=1');
  assert.deepEqual(plain(shell.window.history.state), { root: true });
  assert.match(shell.window.location.hash, /optimization$/);
});

test('narrow compact card: the default name gives its room to the value, a chosen name stays', async t => {
  const shell = shellFor(t);
  const card = shell.mount(hassFor(), { variant: 'compact' });
  assert.ok(small(card).querySelector('.hat-l-name.aa-name-extra'));
  assert.match(card.shadowRoot.querySelector('style').textContent, /@container \(max-width:212px\)\{[^@]*\.aa-name-extra\{display:none\}/);
  assert.equal(small(shell.mount(hassFor(), { variant: 'compact', name: 'Robots' })).querySelector('.aa-name-extra'), null);
});

test('texts name Home Assistant menus as Home Assistant does', () => {
  const own = source.slice(source.indexOf('/* END LOCAL CHART.JS */'));
  assert.doesNotMatch(own, /\bw Ustawienia|(?<!menu )(?<!oraz )Ustawienia →/);
});

test('Polish calls traces "ślady", the word Home Assistant uses', () => {
  const own = source.slice(source.indexOf('/* END LOCAL CHART.JS */'));
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  for (const content of [own, readme]) {
    assert.doesNotMatch(content, /(?<!\p{L})tras(a|y|ę|ą|om|ami|ach|ie)?(?!\p{L})/iu);
    assert.match(content, /śladów/);
  }
});

test('a unit in a label keeps its case: "860 ms", never "860 MS"', async t => {
  const shell = shellFor(t);
  const answer = { ...summary(3), by_automation: { porch: { trace_count: 3, today_count: 0, error_count: 2, avg_execution_ms: 860 } } };
  for (const default_tab of ['overview', 'performance', 'optimization']) {
    const card = shell.mount(hassFor({ answers: { [`${DOMAIN}/summary`]: async () => answer } }), { auto_refresh: false, default_tab });
    await loaded(card);
    await card._loadTraceStatistics({ force: true });
    const labels = [...card.shadowRoot.querySelectorAll('.badge, .tag, .tl-badge, .stat-label, th')];
    for (const label of labels) if (/\d\s*(ms|s|min|h)\b/.test(text(label))) assert.ok(label.classList.contains('aa-unit'), text(label));
    if (default_tab === 'optimization') assert.equal(text(card.shadowRoot.querySelector('.badge.aa-unit')), '860 ms');
    const css = [...card.shadowRoot.querySelectorAll('style')].map(style => style.textContent).join('');
    assert.match(css, /\.badge\.aa-unit \{ text-transform:none; \}/);
    assert.match(css, /\.badge, \.tag \{[^}]*text-transform: uppercase/, 'other labels look as before');
    card.remove();
  }
});
