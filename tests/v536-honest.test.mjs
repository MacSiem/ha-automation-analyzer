// 5.3.6: the card says when it does not know. No praise before the traces are
// read, nothing borrowed for automations without an id, equal names stay apart.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createShell, createHassFixture, flushTurns, waitFor } from './helpers/ha-shell.mjs';

const source = readFileSync(new URL('../ha-automation-analyzer.js', import.meta.url), 'utf8');
const text = node => node?.textContent.replace(/\s+/g, ' ').trim();
const asked = (hass, type) => hass.__calls.filter(call => call.payload?.type === type).length;
const summary = () => ({ schema: 'aa-trace-summary-v1', run_count: 2, execution_count: 2,
  by_automation: { porch: { trace_count: 2, today_count: 0, error_count: 0, avg_execution_ms: 20 } },
  daily_counts: Array.from({ length: 14 }, (_, index) => ({ date: `2026-08-${18 + index}`, count: 0 })), durations_ms: [20, 20] });

function hassFor({ language = 'en', admin = true, integration = false, others = [] } = {}) {
  const hass = createHassFixture({ label: 'porch', friendlyName: 'Porch', lastTriggered: '2026-08-31T08:00:00.000Z' });
  Object.assign(hass, { language, locale: { ...hass.locale, language }, user: { id: 'u', name: 'User', is_admin: admin } });
  for (const [name, attributes] of others) {
    hass.states[`automation.${name}`] = { ...hass.states['automation.porch'], entity_id: `automation.${name}`,
      attributes: { last_triggered: '2026-08-31T08:00:00.000Z', ...attributes } };
  }
  if (integration) {
    hass.config = { ...hass.config, components: ['automation', 'ha_automation_analyzer'] };
    const base = hass.callWS.bind(hass);
    hass.callWS = message => {
      if (message.type !== 'ha_automation_analyzer/summary') return base(message);
      hass.__calls.push({ kind: 'callWS', payload: { type: message.type } });
      return Promise.resolve(summary());
    };
  }
  return hass;
}
async function mount(t, hass, config) {
  const shell = createShell({ source });
  t.after(() => shell.dispose());
  const card = shell.mount(hass, config);
  await waitFor(() => !card._loadingInProgress && card.automationStats.size > 0, 'card loaded');
  await flushTurns(8);
  return { shell, card };
}
const health = card => ({ circle: card.shadowRoot.querySelector('.health-circle'),
  said: [...card.shadowRoot.querySelectorAll('.health-label')].map(text).join(' | ') });

for (const [language, unread, praise] of [['en', /Errors not checked.*traces have not been read/, /Excellent/], ['pl', /Błędy niesprawdzone.*śladów nie odczytano/, /Doskonały/]]) {
  for (const admin of [true, false]) test(`${language}, ${admin ? 'administrator' : 'household'}: no "excellent" from states alone`, async t => {
    const { card } = await mount(t, hassFor({ language, admin }));
    const { circle, said } = health(card);
    assert.match(said, unread);
    assert.doesNotMatch(said, praise);
    assert.ok(circle.classList.contains('neutral'));
    assert.equal(text(circle), '100', 'the number from states stays');
  });
}

test('with the traces read the excellent score is said', async t => {
  const hass = hassFor({ integration: true });
  const { shell, card } = await mount(t, hass);
  for (const record of shell.timers.liveAll().filter(item => item.delay === 0)) { shell.window.clearTimeout(record.handle); record.callback(); }
  await flushTurns(12);
  assert.ok(health(card).circle.classList.contains('excellent'));
  assert.match(health(card).said, /Excellent/);
});

// YAML automation without an id whose entity name equals another one's id.
const BORROW = { others: [['porch_2', { friendly_name: 'Yaml porch' }]] };
function borrowing(language = 'en') {
  const hass = hassFor({ language, ...BORROW });
  hass.states['automation.porch'].attributes.id = 'porch_2';
  return hass;
}

test('an automation without an id never gets the traces or the editor of another', async t => {
  const hass = borrowing();
  const { card } = await mount(t, hass);
  assert.equal(card.automationStats.get('automation.porch_2').automationId, '');
  const row = [...card.shadowRoot.querySelectorAll('.auto-item-full')].find(item => /Yaml porch/.test(text(item)));
  assert.ok(row.hasAttribute('data-aa-readonly') && !row.hasAttribute('role'), 'there is no editor page to open');
  assert.match(health(card).said, /1 automation has no id/);
  card._selectedTimelineId = 'automation.porch_2';
  await card._fetchTimeline('automation.porch_2');
  card.setActiveTab('timeline');
  await flushTurns(8);
  assert.equal(asked(hass, 'trace/list'), 0, 'nothing is asked for');
  assert.match(text(card.shadowRoot), /has no id in its configuration/);
  assert.doesNotMatch(text(card.shadowRoot), /increase stored_traces in its configuration/);
  card.setActiveTab('optimization');
  assert.match(text(card.shadowRoot.querySelector('[data-aa-untracked]')), /1 automation has no id, so no traces are kept/);
});

for (const [count, words] of [[2, '2 automatyzacje nie mają'], [5, '5 automatyzacji nie ma']]) {
  test(`Polish number of automations without an id: ${count}`, async t => {
    const others = Array.from({ length: count }, (_, i) => [`yaml_${i}`, { friendly_name: `Yaml ${i}` }]);
    const { card } = await mount(t, hassFor({ language: 'pl', others }));
    card.setActiveTab('optimization');
    assert.match(text(card.shadowRoot.querySelector('[data-aa-untracked]')), new RegExp(words));
  });
}

test('automations with one name are told apart in the list, the charts and the picker', async t => {
  const { card } = await mount(t, hassFor({ others: [['porch_2', { id: 'b', friendly_name: 'Porch' }], ['hall', { id: 'c', friendly_name: 'Hall' }]] }));
  const names = [...card.shadowRoot.querySelectorAll('.auto-item-full .auto-name')].map(text).sort();
  assert.deepEqual(names, ['Hall', 'Porch (porch)', 'Porch (porch_2)']);
  card.setActiveTab('timeline');
  await flushTurns(8);
  const options = [...card.shadowRoot.querySelectorAll('#tl-auto-select option')].map(text).join(' | ');
  assert.match(options, /Porch \(porch_2\)/);
});

test('the one-day filter says what it does: the last 24 hours', async t => {
  for (const [language, label] of [['en', 'Last 24 hours'], ['pl', 'Ostatnie 24 h']]) {
    const { card } = await mount(t, hassFor({ language }));
    assert.equal(text(card.shadowRoot.querySelector('#aa-time-range option[value="1"]')), label);
  }
});

test('without any automation the list does not blame the filters', async t => {
  const hass = hassFor();
  delete hass.states['automation.porch'];
  const shell = createShell({ source });
  t.after(() => shell.dispose());
  const card = shell.mount(hass);
  await waitFor(() => !card._loadingInProgress && card._lastUpdated, 'card loaded');
  await flushTurns(8);
  assert.equal(text(card.shadowRoot.querySelector('.auto-list-full')), 'No automations to rate');
});

test('a second tap does not enable the automation that moved under the finger', async t => {
  let now = 1_000_000;
  const hass = hassFor({ others: [['one', { id: 'one', friendly_name: 'One' }], ['two', { id: 'two', friendly_name: 'Two' }]] });
  for (const name of ['one', 'two']) hass.states[`automation.${name}`] = { ...hass.states[`automation.${name}`], state: 'off' };
  const toggled = [];
  hass.callService = async (domain, service, data) => { toggled.push(data.entity_id); };
  const { shell, card } = await mount(t, hass, { default_tab: 'optimization' });
  shell.window.Date.now = () => now;
  const buttons = () => [...card.shadowRoot.querySelectorAll('.toggle-btn')];
  const [first, second] = buttons().map(button => button.dataset.entityId);
  buttons()[0].click();
  await flushTurns(8);
  card.hass = { ...hass, states: { ...hass.states, [first]: { ...hass.states[first], state: 'on' } } };
  await card.updateAutomationData(null, { background: true });
  card._rerenderContent();
  assert.deepEqual(buttons().map(button => button.dataset.entityId), [second]);
  now += 600;
  buttons()[0].click();
  await flushTurns(8);
  assert.deepEqual(toggled, [first], 'the tap that followed belongs to the row that is gone');
  now += 600;
  buttons()[0].click();
  await flushTurns(8);
  assert.deepEqual(toggled, [first, second]);
});
