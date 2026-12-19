// S1b (5.3.0): a background refresh must not flicker. When only text changes
// (relative times, counts) the live nodes stay and only their text is
// patched; any other difference still repaints once. The automation list keeps
// its row heights on narrow cards.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createShell, createHassFixture, flushTurns, waitFor } from './helpers/ha-shell.mjs';

async function loaded(t, fixture = {}) {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const hass = createHassFixture({ label: 'flicker', friendlyName: 'Hall light', lastTriggered: '2026-08-31T09:00:00.000Z', ...fixture });
  const card = shell.mount(hass, { auto_refresh: false, show_support: false });
  await waitFor(() => !card._loadingInProgress && card.automationStats.size === 1, 'first load');
  await flushTurns();
  // JSDOM has no canvas: keep chart canvases in place like a browser does.
  card._drawCharts = async () => {};
  card.render();
  return { shell, hass, card };
}

const withTrigger = (hass, lastTriggered) => {
  const entity = hass.states['automation.flicker'];
  return { ...hass, states: { ...hass.states, 'automation.flicker': { ...entity, attributes: { ...entity.attributes, last_triggered: lastTriggered } } } };
};

test('a background refresh that changes only text keeps every node, the intro and focus', async t => {
  const { shell, hass, card } = await loaded(t);
  const root = card.shadowRoot;
  const intro = root.querySelector('.intro-banner');
  const cardNode = root.querySelector('.card');
  const row = root.querySelector('.auto-item-full');
  const canvases = [...root.querySelectorAll('canvas')];
  assert.ok(intro, 'the first-run intro is shown');
  assert.ok(row);
  assert.match(row.textContent, /1 hour ago/);
  const input = root.querySelector('#aa-filter-input');
  input.focus(); input.value = 'hall'; input.setSelectionRange(1, 3);
  let replaced = 0;
  const observer = new shell.window.MutationObserver(records => {
    for (const record of records) for (const node of record.removedNodes) if (node.nodeType === 1) replaced += 1;
  });
  observer.observe(root, { childList: true, subtree: true });
  const before = card._aaRenderedTemplateV52;

  card.hass = withTrigger(hass, '2026-08-31T09:30:00.000Z');
  await card._loadAndRender();
  await flushTurns();
  observer.disconnect();

  assert.notEqual(card._aaRenderedTemplateV52, before, 'the data did change');
  assert.equal(replaced, 0, 'no element was removed or recreated');
  assert.equal(root.querySelector('.intro-banner'), intro, 'the intro animation does not replay');
  assert.equal(root.querySelector('.card'), cardNode);
  assert.equal(root.querySelector('.auto-item-full'), row);
  assert.deepEqual([...root.querySelectorAll('canvas')], canvases);
  assert.match(row.textContent, /30 minutes ago/);
  assert.equal(root.activeElement, input);
  assert.equal(input.value, 'hall');
  assert.deepEqual([input.selectionStart, input.selectionEnd], [1, 3]);
  // The patched DOM equals a fresh render of the same data.
  const patched = root.querySelector('.card').innerHTML;
  card.render();
  assert.equal(root.querySelector('.card').innerHTML, patched);
  assert.deepEqual(shell.errors, []);
});

test('a background refresh that changes structure or attributes still repaints once', async t => {
  const { hass, card } = await loaded(t);
  const cardNode = card.shadowRoot.querySelector('.card');
  const next = withTrigger(hass, '2026-08-31T09:30:00.000Z');
  next.states['automation.flicker'] = { ...next.states['automation.flicker'], state: 'off' };
  card.hass = next;
  await card._loadAndRender();
  await flushTurns();
  assert.notEqual(card.shadowRoot.querySelector('.card'), cardNode, 'a changed state class is not patched as text');
  assert.equal(card.shadowRoot.querySelector('.auto-state-dot').classList.contains('off'), true);
});

test('the narrow tab picker and the hidden tab bar do not block a text patch', async t => {
  const { hass, card } = await loaded(t);
  const root = card.shadowRoot;
  const picker = root.querySelector('.aa-tab-picker');
  assert.ok(picker, 'the picker is inserted at runtime');
  root.querySelector('.tabs').hidden = true;
  const cardNode = root.querySelector('.card');
  card.hass = withTrigger(hass, '2026-08-31T09:45:00.000Z');
  await card._loadAndRender();
  await flushTurns();
  assert.equal(root.querySelector('.card'), cardNode);
  assert.equal(root.querySelector('.aa-tab-picker'), picker);
  assert.equal(root.querySelector('.tabs').hidden, true);
  assert.match(root.querySelector('.auto-item-full').textContent, /15 minutes ago/);
});

test('automation list rows keep their height and wrap details under the name on narrow cards', async t => {
  const { card } = await loaded(t);
  const css = card.shadowRoot.querySelector('style').textContent;
  assert.match(css, /\.auto-list-full > \.auto-item-full \{ flex-shrink:0; \}/);
  assert.match(css, /\.auto-item-full \.auto-name \{ max-width:none; \}/);
  const narrow = css.match(/@container \(max-width: 500px\) \{\s*\.auto-item-full \{ position:relative;[^}]*\}[^@]*\}\s*\}/)?.[0] || '';
  assert.match(narrow, /\.auto-item-full \{ position:relative; row-gap:2px; padding-inline-start:calc\(var\(--aa-space-3\) \+ 16px\); \}/);
  assert.match(narrow, /\.auto-item-full \.auto-state-dot \{ position:absolute; inset-inline-start:var\(--aa-space-3\); top:14px; \}/);
  assert.match(narrow, /\.auto-item-full \.auto-name \{ flex-basis:100%; \}/);
  // The fix comes after the 480 px rule that capped names at 140 px.
  assert.ok(css.indexOf('.auto-item-full .auto-name { max-width:none; }') > css.lastIndexOf('.auto-name { max-width: 140px'));
});
