// 5.3.6: what the full card says for every state of the traces, with and without
// the integration. The states and the expected words are one table, shared with
// the integration (tests/test_run_evidence.py): tests/fixtures/run-evidence.json.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createShell, createHassFixture, flushTurns, waitFor } from './helpers/ha-shell.mjs';

const source = readFileSync(new URL('../ha-automation-analyzer.js', import.meta.url), 'utf8');
const { rows } = JSON.parse(readFileSync(new URL('./fixtures/run-evidence.json', import.meta.url), 'utf8'));
const text = node => node?.textContent.replace(/\s+/g, ' ').trim();
const PRAISE = { en: /Excellent|✅/, pl: /Doskonały|✅/ };
const ago = (hours, ms = 0) => new Date(Date.now() - hours * 3600000 + ms).toISOString();

function hassFor(automations, { language = 'en', admin = true, answer = null, runs } = {}) {
  const hass = createHassFixture({ label: 'x' });
  Object.assign(hass, { language, locale: { ...hass.locale, language }, user: { id: 'u', name: 'User', is_admin: admin } });
  hass.config = { ...hass.config, components: ['automation', ...(answer ? ['ha_automation_analyzer'] : [])] };
  hass.states = Object.fromEntries(Object.entries(automations).map(([name, item]) => [`automation.${name}`, {
    entity_id: `automation.${name}`, state: item.state,
    attributes: { friendly_name: name, ...(item.id ? { id: name } : {}), last_triggered: item.ran === null ? null : ago(item.ran) } }]));
  const listed = runs || Object.entries(automations).flatMap(([name, item]) => item.traces.map((run, index) => ({
    last_step: 'action/0', run_id: `${name}${index}`, state: run.running ? 'running' : 'stopped', script_execution: run.execution,
    timestamp: { start: ago(run.hours, -1), finish: run.running ? null : ago(run.hours, 20) }, domain: 'automation', item_id: item.id ? name : 'None',
    ...(run.error === undefined ? {} : { error: run.error }), ...(run.not_triggered ? { not_triggered: true } : {}) })));
  const base = hass.callWS.bind(hass);
  hass.callWS = async message => message.type === 'trace/list' ? listed.filter(run => !message.item_id || run.item_id === message.item_id)
    : message.type === 'ha_automation_analyzer/summary' ? { ...answer, daily_counts: Array.from({ length: 14 }, (_, day) => ({ date: ago((13 - day) * 24).slice(0, 10), count: 0 })) }
      : base(message);
  return hass;
}
async function mount(t, hass, config) {
  const shell = createShell({ source });
  t.after(() => shell.dispose());
  shell.startCase();
  const card = shell.mount(hass, config);
  await waitFor(() => !card._loadingInProgress && card.automationStats.size > 0, 'card loaded');
  await card._loadTraceStatistics({ force: true });
  await flushTurns(8);
  return { shell, card };
}

for (const row of rows) for (const [where, answer] of [['integration', row.summary], ['alone', null]]) for (const language of ['en', 'pl']) {
  test(`${where}, ${language}: ${row.name}`, async t => {
    const expected = row[where];
    const { card } = await mount(t, hassFor(row.automations, { language, answer }));
    assert.ok(['available', 'no_data'].includes(card._traceStatsCapability.status));
    const circle = card.shadowRoot.querySelector('.health-circle');
    assert.equal(text(circle), expected.score);
    assert.deepEqual([...circle.classList].slice(1), [expected.color]);
    const overview = text(card.shadowRoot), errors = text(card.shadowRoot.getElementById('aa-trace-errors-value'));
    card.setActiveTab('optimization');
    const [slow, failed] = [...card.shadowRoot.querySelectorAll('.opt-section .auto-list')].map(text);
    const all = `${overview} ${text(card.shadowRoot)}`;
    if (expected.praise) assert.match(overview, language === 'pl' ? /Doskonały/ : /Excellent/);
    else {
      assert.doesNotMatch(overview, PRAISE[language]);
      assert.doesNotMatch(failed, PRAISE[language], '"No errors" is not said');
      if (expected.color === 'neutral') assert.doesNotMatch(slow, PRAISE[language]);
    }
    if (language === 'en') assert.ok(all.includes(expected.said), `${expected.said}: ${overview.slice(0, 700)}`);
    else if (expected.said_pl) assert.ok(all.includes(expected.said_pl), `${expected.said_pl}: ${overview.slice(0, 700)}`);
    // Zero is a number only when it is known.
    if (expected.color === 'neutral' && !/No runs to rate/.test(expected.said)) assert.equal(errors, '—');
    assert.doesNotMatch(all, /undefined|NaN|null/);
  });
}

test('an integration older than the card: an automation that ran and has no counted run is not called fine', async t => {
  const { unrecorded, ...answer } = rows.find(row => row.name.startsWith('some fine, one without a trace')).summary;
  const { card } = await mount(t, hassFor({ a: { state: 'on', id: true, ran: 1, traces: [] }, b: { state: 'on', id: true, ran: 1, traces: [] } }, { answer }));
  assert.match(text(card.shadowRoot), /Partial score.*1 automation ran, but Home Assistant has no trace/);
});

test('the Polish words for what is missing have the right plural forms', async t => {
  const { card } = await mount(t, hassFor(rows[0].automations, { language: 'pl', answer: rows[0].summary }));
  const forms = {
    untracked: [[1, 'automatyzacja nie ma'], [2, 'automatyzacje nie mają'], [5, 'automatyzacji nie ma'], [12, 'automatyzacji nie ma'], [22, 'automatyzacje nie mają']],
    unrecorded: [[1, 'automatyzacja działała'], [2, 'automatyzacje działały'], [5, 'automatyzacji działało'], [12, 'automatyzacji działało'], [22, 'automatyzacje działały']],
    undecided: [[1, 'automatyzacja ma'], [2, 'automatyzacje mają'], [5, 'automatyzacji ma'], [12, 'automatyzacji ma'], [22, 'automatyzacje mają']],
  };
  for (const [gap, expected] of Object.entries(forms)) for (const [count, words] of expected) {
    const said = card._gapText({ [gap]: count }).replace(/\s+/g, ' ');
    assert.ok(said.startsWith(`${count} ${words}`), said);
  }
});

test('a run after the traces were read does not make its automation unknown', async t => {
  const row = rows[0], hass = hassFor(row.automations, { answer: row.summary });
  const { card } = await mount(t, hass);
  hass.states = { ...hass.states, 'automation.a': { ...hass.states['automation.a'], attributes: { ...hass.states['automation.a'].attributes, last_triggered: ago(0) } } };
  card.hass = { ...hass };
  await card.updateAutomationData(null, { background: true });
  card._rerenderContent();
  assert.match(text(card.shadowRoot), /Excellent/);
});

test('Timeline shows the long, wide and deep traces of real automations', async t => {
  let deep = { event: 'done' };
  for (let level = 0; level < 12; level += 1) deep = { choose: [{ conditions: [], sequence: [deep] }] };
  const run = { last_step: 'action/0', run_id: 'r', state: 'stopped', script_execution: 'finished', timestamp: { start: ago(1), finish: ago(1, 50) }, domain: 'automation', item_id: 'a', trigger: 'state' };
  const wide = Object.fromEntries(Array.from({ length: 140 }, (_, index) => [`attribute_${index}`, index]));
  const full = { ...run, config: { action: [deep] }, blueprint_inputs: null, context: { id: 'c', parent_id: null, user_id: null },
    trace: { 'action/0': [{ path: 'action/0', timestamp: ago(1, 25), changed_variables: { message: 'x'.repeat(20000), wide }, result: { params: { message: 'ż'.repeat(5000) } } }] } };
  const hass = hassFor({ a: { state: 'on', id: true, ran: 1, traces: [] } }, { runs: [run] });
  const base = hass.callWS;
  hass.callWS = async message => message.type === 'trace/get' ? full : base(message);
  const { card } = await mount(t, hass);
  card._selectedTimelineId = 'automation.a';
  await card._fetchTimeline('automation.a');
  card.setActiveTab('timeline');
  await flushTurns(8);
  assert.equal(card._timelineError, null);
  assert.equal(card.shadowRoot.querySelectorAll('.tl-step').length, 1);
});

test('Timeline lists more than 100 stored runs of one automation', async t => {
  const runs = Array.from({ length: 250 }, (_, index) => ({ last_step: null, run_id: `r${index}`, state: 'stopped', script_execution: 'finished',
    timestamp: { start: ago(index + 1), finish: ago(index + 1, 5) }, domain: 'automation', item_id: 'a' }));
  const { card } = await mount(t, hassFor({ a: { state: 'on', id: true, ran: 1, traces: [] } }, { runs }));
  await card._fetchTimeline('automation.a');
  assert.equal(card._timelineRuns.length, 250);
});

// ---- a list that moves ------------------------------------------------------
const TWO = { a: { state: 'on', id: true, ran: 1, traces: [] }, b: { state: 'on', id: true, ran: 2, traces: [] } };
async function runAndRefresh(card, hass) {
  hass.states = { ...hass.states, 'automation.b': { ...hass.states['automation.b'], attributes: { ...hass.states['automation.b'].attributes, last_triggered: ago(0) } } };
  card.hass = { ...hass };
  await card.updateAutomationData(null, { background: true });
  card._rerenderContent();
}
const first = card => text(card.shadowRoot.querySelector('.auto-item-full .auto-name'));
for (const [name, admin, on, grey] of [
  ['nobody is at the list: nothing blinks', true, null, false],
  ['the pointer is on the list: the rows wait visibly', true, 'pointerover', true],
  ['the pointer has left the list', true, 'pointerout', false],
  ['the focus is in the list', true, 'focus', true],
  ['a list that only shows never blinks', false, 'pointerover', false],
]) test(`a row moves up after a refresh: ${name}`, async t => {
  const hass = hassFor(TWO, { admin });
  const { shell, card } = await mount(t, hass);
  const row = card.shadowRoot.querySelector('.auto-item-full');
  if (on === 'focus') row.focus();
  else if (on) for (const type of new Set(['pointerover', on])) row.dispatchEvent(new shell.window.MouseEvent(type, { bubbles: true, composed: true }));
  assert.equal(first(card), 'a');
  await runAndRefresh(card, hass);
  assert.equal(first(card), 'b', 'the list did move');
  assert.equal(card.hasAttribute('data-aa-moved'), grey);
  // A tap on its way is stopped in every list whose rows do something.
  assert.equal(Boolean(card._moveTimer), admin);
});

test('the dot of a row says what it means and is green for nobody', async t => {
  const failed = rows.find(row => row.name === 'failed');
  for (const [language, words] of [['en', ['Errors in traces', 'Unavailable', 'Disabled', 'Enabled']], ['pl', ['Błędy w śladach', 'Niedostępna', 'Wyłączona', 'Włączona']]]) {
    const { card } = await mount(t, hassFor({ ...failed.automations, b: { state: 'unavailable', id: true, ran: 2, traces: [] },
      c: { state: 'off', id: true, ran: 3, traces: [] }, d: { state: 'on', id: true, ran: 4, traces: [] } }, { language, answer: failed.summary }));
    assert.deepEqual([...card.shadowRoot.querySelectorAll('.auto-state-dot')].map(dot => dot.getAttribute('aria-label')), words);
  }
  // The style block added last wins over the older green rule.
  assert.match(source.split('const _AA_READABLE_CSS_V536 = `')[1].split('`;')[0], /\.auto-state-dot\.on \{ background:var\(--bento-text-secondary\); \}/);
});
