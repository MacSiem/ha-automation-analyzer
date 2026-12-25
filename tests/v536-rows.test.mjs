// 5.3.6: a click, tap or key press never reaches another automation than the one
// the person chose, and runs that cannot be told apart are never called a success.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createShell, createHassFixture, deferred, flushTurns, waitFor } from './helpers/ha-shell.mjs';

const installDialogHarness = createRequire(import.meta.url)('./helpers/native-dialog.cjs');
const source = readFileSync(new URL('../ha-automation-analyzer.js', import.meta.url), 'utf8');
const text = node => node?.textContent.replace(/\s+/g, ' ').trim();
const LAST = '2026-08-31T08:00:00.000Z';
const summary = by => ({ schema: 'aa-trace-summary-v1', run_count: 9, execution_count: 9, by_automation: by,
  daily_counts: Array.from({ length: 14 }, (_, index) => ({ date: `2026-08-${18 + index}`, count: 0 })), durations_ms: [20, 20] });
const good = { trace_count: 2, today_count: 1, error_count: 0, avg_execution_ms: 20 };

// automations: { name: [state, attributes] }
function hassFor(automations, { language = 'en', by = {}, entities = {} } = {}) {
  const hass = createHassFixture({ label: 'x', friendlyName: 'X', lastTriggered: LAST });
  Object.assign(hass, { language, locale: { ...hass.locale, language }, user: { id: 'u', name: 'User', is_admin: true } });
  const like = hass.states['automation.x'];
  hass.states = {};
  for (const [name, [state, attributes]] of Object.entries(automations)) {
    hass.states[`automation.${name}`] = { ...like, entity_id: `automation.${name}`, state, attributes: { friendly_name: name, last_triggered: LAST, ...attributes } };
  }
  hass.config = { ...hass.config, components: ['automation', 'ha_automation_analyzer'] };
  const base = hass.callWS.bind(hass);
  hass.callWS = message => message.type === 'ha_automation_analyzer/summary' ? Promise.resolve(summary(by)) : base(message);
  for (const [key, state] of Object.entries(entities)) {
    const id = `sensor.aa_${key}`;
    hass.states[id] = { entity_id: id, state, attributes: {}, last_updated: LAST };
    hass.entities = { ...hass.entities, [id]: { entity_id: id, platform: 'ha_automation_analyzer', translation_key: key } };
  }
  return hass;
}
async function mount(t, hass, config = { default_tab: 'optimization' }) {
  const shell = createShell({ source });
  t.after(() => shell.dispose());
  shell.startCase();
  const card = shell.mount(hass, config);
  await waitFor(() => !card._loadingInProgress && card.automationStats.size > 0, 'card loaded');
  await flushTurns(8);
  return { shell, card };
}
async function readTraces(shell, card) {
  for (const record of shell.timers.liveAll().filter(item => item.delay === 0)) { shell.window.clearTimeout(record.handle); record.callback(); }
  await waitFor(() => card._traceStatsCapability?.status === 'available', 'traces read');
  await flushTurns(8);
}
const push = (card, hass, name, state) => {
  hass.states = { ...hass.states, [`automation.${name}`]: { ...hass.states[`automation.${name}`], state } };
  card.hass = { ...hass };
};
const enableButtons = card => [...card.shadowRoot.querySelectorAll('.toggle-btn[data-entity-id]')];
const button = (card, name) => enableButtons(card).find(item => item.dataset.entityId === `automation.${name}`);
const rows = card => [...card.shadowRoot.querySelectorAll('[data-aa-disabled] .auto-item .auto-name')].map(text);
const fire = (shell, delay) => { for (const item of shell.timers.liveAll().filter(row => row.delay === delay)) { shell.window.clearTimeout(item.handle); item.callback(); } };
const OFF = { one: ['off', { id: 'one' }], two: ['off', { id: 'two' }], three: ['off', { id: 'three' }] };
const calls = hass => { const out = []; hass.callService = async (_domain, _service, data) => { out.push(data.entity_id.slice(11)); }; return out; };
const toasts = card => { const out = []; card.addEventListener('hass-notification', event => out.push(event.detail.message)); return out; };

// ---- runs of automations without an id ------------------------------------
const PRAISE = { en: /Excellent|No errors in retained traces|No slow automations \(/, pl: /Doskonały|Brak błędów w zachowanych śladach|Brak wolnych automatyzacji \(/ };
// Slow and failed runs are the first two lists of Optimization.
function noPraise(card, language) {
  assert.doesNotMatch(text(card.shadowRoot), PRAISE[language]);
  const lists = [...card.shadowRoot.querySelectorAll('.opt-section .auto-list')].slice(0, 2);
  assert.equal(lists.length, 2);
  for (const list of lists) assert.doesNotMatch(text(list), /✅/);
}
for (const language of ['en', 'pl']) {
  test(`${language}: when no automation has an id there is no score, no praise and no zero`, async t => {
    const hass = hassFor({ a: ['on', {}], b: ['on', {}] }, { language });
    const { shell, card } = await mount(t, hass);
    await readTraces(shell, card);
    const circle = card.shadowRoot.querySelector('.health-circle');
    card.setActiveTab('optimization');
    noPraise(card, language);
    card.setActiveTab('overview');
    await flushTurns(4);
    const overview = card.shadowRoot.querySelector('.health-circle');
    for (const item of [circle, overview].filter(Boolean)) {
      assert.equal(text(item), '—');
      assert.ok(item.classList.contains('neutral'));
    }
    assert.match(text(card.shadowRoot), language === 'pl' ? /Błędy nieznane/ : /Errors not known/);
    assert.equal(text(card.shadowRoot.getElementById('aa-trace-errors-value')), '—');
  });

  test(`${language}: with some automations without an id the score and the counts are partial`, async t => {
    const hass = hassFor({ a: ['on', { id: 'a' }], b: ['on', {}] }, { language, by: { a: good } });
    const { shell, card } = await mount(t, hass);
    await readTraces(shell, card);
    card.setActiveTab('overview');
    const circle = card.shadowRoot.querySelector('.health-circle');
    assert.match(text(circle), /^\d+$/);
    assert.ok(circle.classList.contains('neutral'), 'not green');
    assert.match(text(card.shadowRoot), language === 'pl' ? /Ocena częściowa/ : /Partial score/);
    assert.equal(text(card.shadowRoot.getElementById('aa-trace-errors-value')), '—');
    card.setActiveTab('optimization');
    noPraise(card, language);
  });
}

test('errors that are known stay a number, as "at least"', async t => {
  const hass = hassFor({ a: ['on', { id: 'a' }], b: ['on', {}] }, { by: { a: { ...good, error_count: 1 } } });
  const { shell, card } = await mount(t, hass);
  await readTraces(shell, card);
  card.setActiveTab('overview');
  assert.equal(text(card.shadowRoot.getElementById('aa-trace-errors-value')), '≥ 1');
});

test('the chart of retained runs shows an automation without an id as no data, not as 0', async t => {
  const hass = hassFor({ a: ['on', { id: 'a' }], b: ['on', {}] }, { by: { a: good } });
  const { shell, card } = await mount(t, hass);
  await readTraces(shell, card);
  card._buildChartModelsV3();
  const model = card._aaChartModelsV3['top-auto'];
  assert.deepEqual(Object.fromEntries(model.rows.map(row => [row.label, row.value])), { a: 1, b: null });
  assert.match(card._chartTableV3('top-auto'), /data-aa-value[^>]*>no data</);
});

for (const variant of ['button', 'tile', 'compact']) test(`${variant}: none found among runs that are not all known is not "no errors"`, async t => {
  const shell = createShell({ source });
  t.after(() => shell.dispose());
  for (const [automations, errors, wanted, wrong] of [
    [{ a: ['on', {}], b: ['on', {}] }, '0', /not known|No data|—/, /No errors/],
    [{ a: ['on', { id: 'a' }], b: ['on', {}] }, '0', /not known|No data|—/, /No errors/],
    [{ a: ['on', { id: 'a' }], b: ['on', {}] }, '2', /≥\s?2/, /No errors/],
    [{ a: ['on', { id: 'a' }] }, '0', /No errors|OK|0/, /not known/],
  ]) {
    const card = shell.mount(hassFor(automations, { entities: { automations_with_errors: errors, unavailable_automations: '0', stale_automations: '0', total_automations: String(Object.keys(automations).length) } }), { variant });
    await flushTurns(12);
    const said = `${text(card.shadowRoot)} ${[...card.shadowRoot.querySelectorAll('[aria-label]')].map(node => node.getAttribute('aria-label')).join(' ')}`;
    assert.match(said, wanted, `${variant} ${errors}`);
    assert.doesNotMatch(said, wrong, `${variant} ${errors}`);
    card.remove();
  }
});

test('the picker of the Timeline names the time before the name', async t => {
  const { card } = await mount(t, hassFor({ porch: ['on', { id: 'porch' }] }), { default_tab: 'timeline' });
  const option = [...card.shadowRoot.querySelectorAll('#tl-auto-select option')].find(item => item.value === 'automation.porch');
  assert.match(text(option), /^2 hours ago · porch$/);
});

// ---- rows that stay under the finger --------------------------------------
test('after Enable every row stays in its place and says what happened to it', async t => {
  const hass = hassFor(OFF);
  const called = calls(hass);
  const { shell, card } = await mount(t, hass);
  const order = rows(card);
  assert.equal(order.length, 3);
  button(card, order[1]).click();
  await flushTurns(8);
  assert.ok(button(card, order[1]).disabled, 'off until Home Assistant shows the state');
  push(card, hass, order[1], 'on');
  await card.updateAutomationData(null, { background: true });
  card._rerenderContent();
  assert.deepEqual(rows(card), order);
  assert.equal(button(card, order[1]), undefined, 'nothing to press in this row');
  assert.match(text(card.shadowRoot.querySelector(`[data-aa-enabled="automation.${order[1]}"]`)), /Enabled/);
  button(card, order[2]).click();
  await flushTurns(8);
  assert.deepEqual(called, [order[1], order[2]], 'the next row works at once');
  push(card, hass, order[2], 'on');
  fire(shell, 4000);
  assert.deepEqual(rows(card), [order[0]], 'put in order when nobody touches the card');
});

test('the list is not put in order while the focus is in it', async t => {
  const hass = hassFor(OFF);
  calls(hass);
  const { shell, card } = await mount(t, hass);
  const order = rows(card);
  button(card, order[0]).focus();
  button(card, order[0]).click();
  await flushTurns(8);
  push(card, hass, order[0], 'on');
  assert.equal(card.shadowRoot.activeElement?.dataset.aaEnabled, `automation.${order[0]}`, 'the focus stays on its row');
  fire(shell, 4000);
  assert.deepEqual(rows(card), order);
  card.shadowRoot.activeElement.blur();
  fire(shell, 4000);
  assert.deepEqual(rows(card), order.slice(1));
});

test('one held Enter is one request, and the button waits for the state', async t => {
  const hass = hassFor(OFF);
  const called = calls(hass);
  const { shell, card } = await mount(t, hass);
  const [first] = rows(card);
  const key = repeat => {
    const target = card.shadowRoot.activeElement;
    const event = new shell.window.KeyboardEvent('keydown', { key: 'Enter', repeat, bubbles: true, composed: true, cancelable: true });
    if (target?.dispatchEvent(event) && target.tagName === 'BUTTON' && !target.disabled) target.click();
  };
  button(card, first).focus();
  key(false);
  for (let i = 0; i < 10; i += 1) { await flushTurns(4); key(true); }
  push(card, hass, first, 'on');
  for (let i = 0; i < 10; i += 1) { await flushTurns(4); key(true); }
  assert.deepEqual(called, [first]);
});

test('without a confirmed state the button comes back with an error at its row', async t => {
  const hass = hassFor(OFF);
  calls(hass);
  const { shell, card } = await mount(t, hass);
  const [first] = rows(card);
  button(card, first).click();
  await flushTurns(8);
  assert.ok(button(card, first).disabled);
  fire(shell, 10000);
  assert.equal(button(card, first).disabled, false);
  assert.match(text(button(card, first).closest('.auto-item').nextElementSibling), new RegExp(`${first}: The automation state change was not confirmed`));
  push(card, hass, first, 'on');
  assert.equal(card.shadowRoot.querySelector('.aa-message'), null, 'the state came late: no error is left');
});

test('a failure is said at its row, not above the list, and the rows keep their order', async t => {
  const hass = hassFor(OFF);
  hass.callService = async () => { throw { code: 'unauthorized' }; };
  const { card } = await mount(t, hass);
  const order = rows(card);
  button(card, order[0]).click();
  await flushTurns(8);
  const box = card.shadowRoot.querySelector('.aa-message[role="alert"]');
  assert.equal(box.previousElementSibling, button(card, order[0]).closest('.auto-item'));
  assert.deepEqual(rows(card), order);
});

test('a list that moved waits: the tap reaches nobody, the card says so, the next one works', async t => {
  const hass = hassFor(OFF);
  const called = calls(hass);
  const { shell, card } = await mount(t, hass);
  const said = toasts(card);
  const moved = async name => { push(card, hass, name, 'on'); await card.updateAutomationData(null, { background: true }); card._rerenderContent(); };
  const [first] = rows(card);
  enableButtons(card)[0].dispatchEvent(new shell.window.MouseEvent('pointerover', { bubbles: true, composed: true }));
  await moved(first); // changed by somebody else
  assert.ok(card.hasAttribute('data-aa-moved'), 'visibly waiting');
  // measured, so a busy computer cannot make the gap longer than it was
  const start = shell.window.performance.now();
  enableButtons(card)[0].click();
  const gap = shell.window.performance.now() - start;
  assert.ok(gap < 600, `the click came ${gap} ms after the move`);
  await flushTurns(4);
  assert.deepEqual(called, []);
  assert.deepEqual(said, ['The list has just moved and nothing was chosen. Choose the item again.']);
  const waiting = new shell.window.MouseEvent('click', { bubbles: true, composed: true });
  // jsdom counts this from 1970; browsers count it like performance.now().
  Object.defineProperty(waiting, 'timeStamp', { value: shell.window.performance.now() });
  fire(shell, 600);
  assert.equal(card.hasAttribute('data-aa-moved'), false);
  enableButtons(card)[0].dispatchEvent(waiting);
  await flushTurns(4);
  assert.deepEqual(called, [], 'made while the list was waiting, delivered later');
  enableButtons(card)[0].click();
  await flushTurns(4);
  assert.equal(called.length, 1);
});

test('the names that open the editor wait too', async t => {
  const hass = hassFor(OFF);
  const { shell, card } = await mount(t, hass);
  const opened = [];
  card._navigateToAutomation = id => opened.push(id);
  const [first] = rows(card);
  push(card, hass, first, 'on');
  await card.updateAutomationData(null, { background: true });
  card._rerenderContent();
  const name = () => card.shadowRoot.querySelector('[data-aa-disabled] .auto-item[data-automation-id]');
  name().click();
  assert.deepEqual(opened, []);
  fire(shell, 600);
  name().click();
  assert.equal(opened.length, 1);
});

test('a tap on "Enabled" or beside it never opens the editor, the name still does', async t => {
  const hass = hassFor(OFF);
  calls(hass);
  const { shell, card } = await mount(t, hass);
  const opened = [];
  card._navigateToAutomation = id => opened.push(id);
  const [first] = rows(card);
  button(card, first).click();
  await flushTurns(8);
  push(card, hass, first, 'on');
  await card.updateAutomationData(null, { background: true });
  card._rerenderContent();
  fire(shell, 600);
  const badge = card.shadowRoot.querySelector(`[data-aa-enabled="automation.${first}"]`);
  badge.click();
  badge.parentElement.click();
  assert.deepEqual(opened, []);
  badge.closest('.auto-item').querySelector('.auto-name').click();
  assert.equal(opened.length, 1);
});

test('another page of the list waits as well', async t => {
  const many = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`auto_${String(i).padStart(2, '0')}`, ['off', { id: `i${i}` }]]));
  const hass = hassFor(many);
  const called = calls(hass);
  const { card } = await mount(t, hass);
  const next = [...card.shadowRoot.querySelectorAll('.pagination-btn')].find(item => !item.disabled);
  const opened = [];
  card._navigateToAutomation = id => opened.push(id);
  next.click();
  await flushTurns(4);
  enableButtons(card)[0].click();
  card.shadowRoot.querySelector('[data-aa-disabled] .auto-item').click();
  await flushTurns(4);
  assert.deepEqual([called, opened], [[], []]);
});

test('the focus of a row that is gone goes to the next one', async t => {
  const hass = hassFor(OFF);
  const { card } = await mount(t, hass);
  const [first, second] = rows(card);
  button(card, first).focus();
  push(card, hass, first, 'on');
  await card.updateAutomationData(null, { background: true });
  card._rerenderContent();
  assert.equal(card.shadowRoot.activeElement?.dataset.entityId, `automation.${second}`);
});

test('another user gets neither the answer nor the rows of the previous one', async t => {
  const hass = hassFor(OFF);
  const gate = deferred();
  hass.callService = () => gate.promise;
  const { card } = await mount(t, hass);
  const said = toasts(card);
  button(card, rows(card)[0]).click();
  await flushTurns(4);
  card.hass = { ...hass, user: { id: 'other', name: 'Other', is_admin: true } };
  gate.reject({ code: 'unauthorized' });
  await flushTurns(8);
  assert.deepEqual(said, []);
  assert.equal(card.shadowRoot.querySelector('.aa-message[role="alert"]'), null);
  assert.equal(card._toggles.size, 0);
});

for (const variant of ['button', 'tile', 'compact']) for (const key of ['Enter', ' ']) test(`a held ${key === ' ' ? 'space bar' : key} that opens the full card does not close it again (${variant})`, async t => {
  const shell = createShell({ source });
  t.after(() => shell.dispose());
  installDialogHarness(shell.window);
  const card = shell.mount(hassFor(OFF), { variant });
  await flushTurns(12);
  card.shadowRoot.querySelector('[data-hat-open]').dispatchEvent(new shell.window.KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
  await flushTurns(4);
  const dialog = shell.document.querySelector('ha-tools-full-card-dialog-v1');
  const close = dialog.shadowRoot.querySelector('[data-close]');
  const press = repeat => close.dispatchEvent(new shell.window.KeyboardEvent('keydown', { key, repeat, bubbles: true, composed: true, cancelable: true }));
  assert.equal(press(true), false, 'the browser does not click the close button');
  assert.equal(press(false), true, 'a new press works');
});

// The list puts itself in order 4 s after the first tap. A second tap at the same
// place 4.0, 4.3, 4.6 or 5.0 s after the first one lands 0 to 1 s after the move.
test('the list that put itself in order waits longer than a reaction: no late tap enables the next one', async t => {
  const hass = hassFor(OFF);
  const called = calls(hass);
  const { shell, card } = await mount(t, hass);
  const said = toasts(card);
  const [first, second] = rows(card);
  button(card, first).click();
  await flushTurns(8);
  push(card, hass, first, 'on');
  const before = new Set(shell.timers.liveAll());
  fire(shell, 4000);
  assert.equal(rows(card)[0], second, 'the next row has slid under the finger');
  const lock = shell.timers.liveAll().find(item => !before.has(item) && item.delay >= 600 && item.delay < 4000);
  for (const tapped of [4000, 4300, 4600, 5000]) {
    if (tapped - 4000 >= lock.delay) lock.callback();
    enableButtons(card)[0].click();
    await flushTurns(4);
    assert.deepEqual(called, [first], `a tap ${tapped} ms after the first one`);
  }
  assert.equal(said.filter(item => /just moved/.test(item)).length, 4);
  shell.window.clearTimeout(lock.handle);
  lock.callback();
  enableButtons(card)[0].click();
  await flushTurns(4);
  assert.deepEqual(called, [first, second], 'a tap after the wait works');
});
