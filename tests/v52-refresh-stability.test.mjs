import assert from 'node:assert/strict';
import test from 'node:test';
import { createShell, createHassFixture, deferred, flushTurns, waitFor } from './helpers/ha-shell.mjs';

const plain = value => JSON.parse(JSON.stringify(value));

async function loaded(t, { language = 'en', gates = {} } = {}) {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const hass = createHassFixture({ label: 'refresh', friendlyName: 'Demo rule', gates });
  hass.language = language;
  const card = shell.mount(hass, { auto_refresh: false, show_support: false });
  return { shell, hass, card };
}

async function settled(card) {
  await waitFor(() => !card._loadingInProgress && card.automationStats.size === 1, 'first load');
  await flushTurns();
}

function countRenders(card) {
  const counter = { calls: 0 };
  const render = card.render.bind(card);
  card.render = options => { counter.calls += 1; return render(options); };
  return counter;
}

test('first load announces phases in the user language inside an overlay toast', async t => {
  for (const [language, phase, foreign] of [
    ['en', 'Fetching automation configuration...', /Odczytywanie|Pobieranie/],
    ['pl', 'Pobieranie konfiguracji automatyzacji...', /Reading automation|Fetching automation/],
  ]) {
    const gate = deferred();
    const { card } = await loaded(t, { language, gates: { 'automation/config': gate } });
    await waitFor(() => card.shadowRoot.querySelector('.loading-toast'), `${language} configuration toast`);
    const toast = card.shadowRoot.querySelector('.loading-toast');
    assert.equal(toast.textContent.trim(), phase);
    assert.equal(toast.getAttribute('role'), 'status');
    assert.ok(toast.parentElement.classList.contains('aa-content'), 'toast overlays the content area');
    assert.doesNotMatch(card.shadowRoot.textContent, foreign);
    gate.resolve({ config: { id: 'refresh', alias: 'Demo rule', trigger: [{ platform: 'state' }], action: [] } });
    await settled(card);
    assert.equal(card.shadowRoot.querySelector('.loading-toast'), null);
    card.remove();
  }
});

test('the loading toast is absolutely positioned so it never shifts the content below', async t => {
  const { card } = await loaded(t);
  await settled(card);
  const css = card.shadowRoot.querySelector('style').textContent;
  assert.match(css, /\.aa-content \{ position: relative; \}/);
  assert.match(css, /\.loading-toast \{\s*position: absolute;/);
  assert.doesNotMatch(css, /\.loading-toast \{[^}]*margin-bottom/);
});

test('an unchanged background refresh keeps the DOM, charts and spinner-free state', async t => {
  const { shell, hass, card } = await loaded(t);
  await settled(card);
  const root = card.shadowRoot.querySelector('.card');
  const input = card.shadowRoot.querySelector('#aa-filter-input');
  input.focus(); input.value = 'draft'; input.setSelectionRange(1, 3);
  const renders = countRenders(card);
  let destroyed = 0;
  card._charts['top-auto'] = { destroy() { destroyed += 1; } };
  const phases = [];
  let spinner = false;
  const observer = new shell.window.MutationObserver(() => {
    if (card.shadowRoot.querySelector('.loading-toast,.loading-state')) spinner = true;
  });
  observer.observe(card.shadowRoot, { childList: true, subtree: true });
  shell.advanceClock(65_000);
  card.hass = { ...hass, states: { ...hass.states } };
  const load = card._loadAndRender();
  phases.push(card._loadingPhase, card._isLoading);
  await load;
  await flushTurns();
  observer.disconnect();
  assert.deepEqual(phases, ['', false]);
  assert.equal(spinner, false);
  assert.equal(renders.calls, 1, 'one render request, at the end');
  assert.equal(card.shadowRoot.querySelector('.card'), root, 'unchanged data must not rebuild the DOM');
  assert.equal(card.shadowRoot.activeElement, input);
  assert.equal(input.value, 'draft');
  assert.equal(destroyed, 0);
  // Only the relative time text is patched in place.
  assert.match(card.shadowRoot.querySelector('[data-aa-last-updated]').textContent, /^Last updated: \S/);
});

test('a background refresh with pending configuration keeps old values and repaints once when data changed', async t => {
  const gates = {};
  const { shell, hass, card } = await loaded(t, { gates });
  await settled(card);
  card.setActiveTab('performance');
  await flushTurns();
  const before = card.shadowRoot.querySelector('.card');
  const triggerTypesBefore = plain([...card.triggerTypes]);
  const renders = countRenders(card);
  shell.advanceClock(11 * 60_000); // expire the 10-minute configuration cache
  gates['automation/config'] = deferred();
  const entity = hass.states['automation.refresh'];
  const next = { ...hass, states: { ...hass.states, 'automation.refresh': {
    ...entity, attributes: { ...entity.attributes, last_triggered: '2026-08-31T10:05:00.000Z' },
  } } };
  card.hass = next;
  const load = card._loadAndRender();
  await waitFor(() => next.__calls.some(call => call.payload.type === 'automation/config' && gates['automation/config']), 'config request');
  await flushTurns();
  assert.equal(card._isLoading, false);
  assert.equal(card._loadingPhase, '');
  assert.equal(card.shadowRoot.querySelector('.loading-toast'), null);
  assert.equal(card.shadowRoot.querySelector('.card'), before);
  assert.deepEqual(plain([...card.triggerTypes]), triggerTypesBefore, 'old statistics stay until the new set is ready');
  assert.equal(renders.calls, 0);
  gates['automation/config'].resolve({ config: { id: 'refresh', alias: 'Demo rule', trigger: [{ platform: 'time' }], action: [] } });
  await load;
  await flushTurns();
  assert.equal(renders.calls, 1);
  assert.notEqual(card.shadowRoot.querySelector('.card'), before);
  assert.deepEqual(plain([...card.triggerTypes]), [['time', 1]]);
});

test('a chart whose canvas survives a repaint is updated in place without animation', async t => {
  const { card } = await loaded(t);
  await settled(card);
  card._drawCharts = async () => {};
  card.setActiveTab('performance');
  const canvas = card.shadowRoot.getElementById('trigger-type-chart');
  assert.ok(canvas, 'performance renders the trigger chart canvas');
  const wrap = canvas.parentNode;
  const updates = [];
  let destroyed = 0;
  card._charts['trigger-type'] = { canvas, data: null, options: null,
    update(mode) { updates.push(mode); }, destroy() { destroyed += 1; } };
  card.render();
  assert.equal(card.shadowRoot.getElementById('trigger-type-chart'), canvas, 'canvas is kept');
  assert.equal(canvas.parentNode, wrap);
  assert.ok(card.shadowRoot.contains(wrap));
  assert.equal(destroyed, 0);
  delete card._drawCharts;
  card._chartJsLoaded = true;
  await card._drawCharts();
  assert.deepEqual(updates, ['none']);
  assert.deepEqual(plain(card._charts['trigger-type'].data.labels), ['state']);
  assert.equal(destroyed, 0);
  card.setActiveTab('overview');
  assert.equal(destroyed, 1, 'a chart without a canvas in the new view is released');
});

test('ordinary hass updates neither read computed styles nor rebuild the automation signature', async t => {
  const { shell, hass, card } = await loaded(t);
  await settled(card);
  let styleReads = 0;
  const native = shell.window.getComputedStyle.bind(shell.window);
  shell.window.getComputedStyle = (...args) => { styleReads += 1; return native(...args); };
  const entities = card._aaAutomationEntitiesV52;
  const signature = card._lastAutomationSetSignature;
  const generation = card._sessionGeneration;
  assert.equal(signature, 'automation.refresh\u0000refresh');
  const light = { entity_id: 'light.kitchen', state: 'on', attributes: {} };
  card.hass = { ...hass, states: { ...hass.states, 'light.kitchen': light } };
  card.hass = { ...hass, states: { ...hass.states, 'light.kitchen': { ...light, state: 'off' } } };
  const entity = hass.states['automation.refresh'];
  card.hass = { ...hass, states: { ...hass.states, 'automation.refresh': { ...entity, state: 'off' } } };
  assert.equal(styleReads, 0, 'same themes object: no getComputedStyle');
  assert.equal(card._aaAutomationEntitiesV52, entities, 'no rebuild for non-set changes');
  assert.equal(card._lastAutomationSetSignature, signature);
  assert.equal(card._sessionGeneration, generation);
  card.hass = { ...hass, themes: { ...hass.themes, darkMode: true } };
  assert.equal(styleReads, 1, 'a new themes object re-evaluates the theme once');
  card.hass = { ...hass, themes: card.hass.themes, states: { ...hass.states, 'automation.added': {
    entity_id: 'automation.added', state: 'on', attributes: { id: 'added' } } } };
  assert.notEqual(card._aaAutomationEntitiesV52, entities);
  assert.equal(card._lastAutomationSetSignature, 'automation.added\u0000added\u0001automation.refresh\u0000refresh');
  assert.equal(card._sessionGeneration, generation + 1);
});

test('control CSS wraps prose without !important and keeps tab labels on one line', async t => {
  const { card } = await loaded(t);
  await settled(card);
  const css = card.shadowRoot.querySelector('style').textContent;
  assert.match(css, /:host button,:host summary,:host a\[href\] \{ white-space:normal;overflow-wrap:break-word; \}/);
  assert.match(css, /\.tabs \.tab-btn \{ white-space:nowrap;flex:0 0 auto;max-width:100%; \}/);
  assert.doesNotMatch(css, /white-space:normal !important/);
  assert.match(css, /\.tabs \{ flex-wrap:nowrap !important;overflow-x:auto !important;overflow-y:hidden !important;padding:4px !important;max-width:100%; \}/);
  assert.ok(card.shadowRoot.querySelector('#aa-tab-picker'), 'narrow tab picker is still bound');
});

test('in a narrow card the traces notice text gets its own full-width row', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../ha-automation-analyzer.js', import.meta.url), 'utf8');
  assert.match(src, /@container \(max-width: 420px\) \{\s*\.trace-notice-global \{ flex-wrap: wrap; \}\s*\.trace-notice-global > div \{ flex: 1 1 100%; order: 2; \}/);
});
