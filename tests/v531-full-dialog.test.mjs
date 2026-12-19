// 5.3.1: card layout 1.0.3 (ha-tools-shared d057bff). Button, tile and
// compact open the full analyzer in the shared full-card window (revision 2):
// the title is shown once, in the window header; focus stays in the window,
// the page behind it is inert and focus returns to the small card. The tile is
// drawn by the module exactly like the button (Bubble Card button metrics).
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { createShell, flushTurns } from './helpers/ha-shell.mjs';

const require = createRequire(import.meta.url);
const installDialogHarness = require('./helpers/native-dialog.cjs');
const SOURCES = ['ha-automation-analyzer.js', 'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js'];
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const DIALOG = 'ha-tools-full-card-dialog-v1';
// 5.3.5: d057bff plus the name title of the button/tile variants (ha-tools-shared 1.0.4).
const LAYOUT_SHA = '45e4c96468c05c4225e7baae58ec27b3c5b5a34ce98ee563c569f4849acfed14';

function shellFor(t, source = SOURCES[0]) {
  const shell = createShell({ source: read(source) });
  t.after(() => shell.dispose());
  installDialogHarness(shell.window);
  // jsdom has no layout; every element counts as visible for the focus order.
  shell.window.Element.prototype.checkVisibility = () => true;
  return shell;
}

function contract() {
  const entities = {}, states = {};
  const add = (entity_id, translation_key, state) => {
    entities[entity_id] = { entity_id, platform: 'ha_automation_analyzer', translation_key };
    states[entity_id] = { entity_id, state, attributes: {} };
  };
  add('sensor.automation_analyzer_automations_with_errors', 'automations_with_errors', '2');
  add('sensor.automation_analyzer_stale_automations', 'stale_automations', '1');
  add('sensor.automation_analyzer_unavailable_automations', 'unavailable_automations', '0');
  add('sensor.automation_analyzer_automations', 'total_automations', '6');
  add('sensor.automation_analyzer_last_analysis', 'last_analysis', '2026-08-31T09:55:00.000Z');
  return { entities, states };
}

function smallHass({ admin = true, language = 'en' } = {}) {
  const { entities, states } = contract();
  return {
    user: { id: admin ? 'admin-a' : 'member-b', is_admin: admin, name: 'User' },
    language, locale: { language, time_format: '24', time_zone: 'server' },
    config: { time_zone: 'Europe/Warsaw', components: ['ha_automation_analyzer'], unit_system: {}, version: '2026.8.0' },
    themes: { darkMode: false, themes: {} }, entities, states, services: {},
    callWS: async () => [], callApi: async () => ({}), callService: async () => ({}),
    formatEntityState: entity => String(entity?.state ?? ''), formatEntityAttributeValue: () => '',
    connection: { subscribeEvents: async () => () => {}, subscribeMessage: async () => () => {}, sendMessagePromise: async () => [], socket: { readyState: 1 } },
  };
}

const deepActive = doc => { let a = doc.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return a; };

for (const source of SOURCES) {
  test(`${source}: card layout 1.0.3 is inlined once with its provenance`, () => {
    const code = read(source);
    assert.equal(createHash('sha256').update(read('shared/ha-tools-card-layout.js')).digest('hex'), LAYOUT_SHA);
    assert.ok(code.includes(`// Provenance: ha-tools-shared shared/ha-tools-card-layout.js 1.0.3 SHA256 ${LAYOUT_SHA}\n// HA_CARD_LAYOUT_START\n`));
    assert.equal(code.split('function createCardLayoutV1(').length, 2);
    assert.match(code, /const LAYOUT_VERSION = '1\.0\.3';/);
    assert.equal(code.split('// HA_CARD_LAYOUT_START').length, 2);
  });
}

for (const variant of ['button', 'tile', 'compact']) {
  test(`${variant}: tap opens the full card in the shared window, titled once; the small card does not grow`, async t => {
    const shell = shellFor(t);
    const card = shell.mount(smallHass(), { variant, title: 'Reguły' });
    await flushTurns();
    const root = card.shadowRoot;
    const before = [root.querySelector('[data-aa-small]').innerHTML, card.getCardSize(), JSON.stringify(card.getGridOptions())];
    const open = root.querySelector('[data-hat-open]');
    open.focus();
    open.click();
    await flushTurns();
    const dialog = shell.document.querySelector(DIALOG);
    assert.ok(dialog, 'the full-card window opened');
    assert.equal(shell.document.querySelectorAll(DIALOG).length, 1);
    assert.deepEqual([root.querySelector('[data-aa-small]').innerHTML, card.getCardSize(), JSON.stringify(card.getGridOptions())], before,
      'the small card keeps its markup, size and grid');
    assert.equal(root.querySelector('.card'), null, 'no full card in place');
    const box = dialog.shadowRoot.querySelector('dialog');
    assert.equal(box.getAttribute('aria-modal'), 'true');
    assert.equal(dialog.shadowRoot.querySelector('h2#t').textContent, 'Reguły');
    const inner = dialog.card;
    assert.equal(inner.localName, 'ha-automation-analyzer');
    assert.equal(inner._layout.variant, 'full');
    assert.equal(inner._raw.show_title, false);
    await flushTurns(20);
    const innerRoot = inner.shadowRoot;
    assert.ok(innerRoot.querySelector('.header'), 'the header stays');
    assert.equal(innerRoot.querySelector('.header h1'), null, 'the title is not repeated inside the window');
    assert.ok(innerRoot.querySelector('[data-aa-last-updated]'), 'the last update stays in the header');
    assert.equal(innerRoot.textContent.includes('Reguły'), false);
    // The page behind the window is inert and hidden from assistive technology.
    assert.equal(card.inert, true);
    assert.equal(card.getAttribute('aria-hidden'), 'true');
    assert.equal(shell.foreign.element.inert, true);
    assert.notEqual(dialog.inert, true, "the window itself stays usable");
    // Esc closes it; focus returns to the small card; the page is usable again.
    box.dispatchEvent(new shell.window.Event('cancel', { cancelable: true }));
    await flushTurns();
    assert.equal(shell.document.querySelector(DIALOG), null);
    assert.equal(card.inert, false);
    assert.equal(card.hasAttribute('aria-hidden'), false);
    assert.equal(root.activeElement, root.querySelector('[data-hat-open]'));
  });
}

test('window title: the small card name, then its title, then the tool name', async t => {
  const shell = shellFor(t);
  for (const [config, language, expected] of [
    [{ name: 'Robot', title: 'Reguły' }, 'en', 'Robot'],
    [{ title: 'Reguły' }, 'en', 'Reguły'],
    [{}, 'en', 'Automations'],
    [{}, 'pl', 'Automatyzacje'],
  ]) {
    const card = shell.mount(smallHass({ language }), { variant: 'tile', ...config });
    await flushTurns();
    card.shadowRoot.querySelector('[data-hat-open]').click();
    const dialog = shell.document.querySelector(DIALOG);
    assert.equal(dialog.shadowRoot.querySelector('#t').textContent, expected, JSON.stringify(config));
    dialog.close();
    card.remove();
  }
});

test('Tab and Shift+Tab stay inside the window; focus comes back to a re-rendered small card', async t => {
  const shell = shellFor(t);
  const hass = smallHass();
  const card = shell.mount(hass, { variant: 'button' });
  await flushTurns();
  const first = card.shadowRoot.querySelector('[data-hat-open]');
  first.focus();
  first.click();
  await flushTurns(20);
  const dialog = shell.document.querySelector(DIALOG);
  const close = dialog.shadowRoot.querySelector('[data-close]');
  assert.equal(deepActive(shell.document), close, 'the close button has focus first');
  const tab = shift => shell.document.dispatchEvent(new shell.window.KeyboardEvent('keydown', { key: 'Tab', shiftKey: shift, bubbles: true, cancelable: true }));
  tab(true);
  const last = deepActive(shell.document);
  assert.notEqual(last, close);
  assert.ok(dialog.shadowRoot.contains(last) || dialog.card.shadowRoot.contains(last), 'Shift+Tab from the first control wraps to the last one in the window');
  tab(false);
  assert.equal(deepActive(shell.document), close, 'Tab from the last control wraps to the close button');
  // A state change re-renders the small card under the window.
  card.hass = { ...hass, states: { ...hass.states, 'sensor.automation_analyzer_automations_with_errors': { entity_id: 'sensor.automation_analyzer_automations_with_errors', state: '3', attributes: {} } } };
  const second = card.shadowRoot.querySelector('[data-hat-open]');
  assert.notEqual(second, first, 'the summary was rebuilt');
  assert.equal(dialog.card._hass, card._hass, 'the window follows hass');
  dialog.close();
  assert.equal(card.shadowRoot.activeElement, second);
});

test('a second tap does not open a second window; hold and double tap keep their actions', async t => {
  const shell = shellFor(t);
  const card = shell.mount(smallHass(), { variant: 'compact', hold_action: 'more-info', tap_entity: 'sensor.automation_analyzer_automations_with_errors' });
  await flushTurns();
  const open = card.shadowRoot.querySelector('[data-hat-open]');
  open.click(); open.click();
  assert.equal(shell.document.querySelectorAll(DIALOG).length, 1);
  shell.document.querySelector(DIALOG).close();
  const nav = shell.mount(smallHass(), { variant: 'tile', tap_target: 'navigate', navigation_path: '/config/automation' });
  await flushTurns();
  nav.shadowRoot.querySelector('[data-hat-open]').click();
  assert.equal(shell.document.querySelector(DIALOG), null);
  assert.equal(shell.window.location.pathname, '/config/automation');
});

// Top-level rules of the card's own style sheets resolved by specificity and
// order (jsdom does not cascade shadow styles).
function rulesOf(root) {
  const out = []; let order = 0;
  for (const style of root.querySelectorAll('style')) {
    const css = style.textContent.replace(/\/\*[\s\S]*?\*\//g, ''); let depth = 0, start = 0, head = '';
    for (let i = 0; i < css.length; i += 1) {
      if (css[i] === '{') { if (depth === 0) { head = css.slice(start, i).trim(); start = i + 1; } depth += 1; }
      else if (css[i] === '}') { depth -= 1; if (depth === 0) { const body = css.slice(start, i); start = i + 1; if (!head.startsWith('@')) out.push({ head, body, order: order++ }); } }
    }
  }
  return out;
}
const specificity = selector => {
  const s = selector.replace(/::?[a-z-]+\([^)]*\)/g, m => m.startsWith('::') ? '' : ':x');
  const ids = (s.match(/#/g) || []).length, classes = (s.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) || []).length;
  const types = (s.replace(/\.[\w-]+|\[[^\]]+\]|:[\w-]+|#[\w-]+/g, ' ').match(/(^|[\s>+~])[a-z][\w-]*/gi) || []).length;
  return ids * 10000 + classes * 100 + types;
};
function resolved(element, rules) {
  const hits = [];
  for (const rule of rules) for (const selector of rule.head.split(',').map(item => item.trim()).filter(Boolean)) {
    if (selector.startsWith(':host')) continue;
    let ok = false; try { ok = element.matches(selector); } catch (_) { ok = false; }
    if (ok) hits.push({ spec: specificity(selector), order: rule.order, body: rule.body });
  }
  hits.sort((a, b) => a.spec - b.spec || a.order - b.order);
  const out = {};
  for (const hit of hits) for (const declaration of hit.body.split(';')) {
    const colon = declaration.indexOf(':'); if (colon < 0) continue;
    const property = declaration.slice(0, colon).trim(); if (property) out[property] = declaration.slice(colon + 1).trim();
  }
  return out;
}
const PARTS = ['.hat-l', '.hat-l-main', '.hat-l-icon', '.hat-l-text', '.hat-l-name', '.hat-l-line', '.hat-l-value'];

test('tile renders through the module with the button metrics (Bubble Card button) and the dashboard font', async t => {
  const shell = shellFor(t);
  for (const admin of [true, false]) {
    const hass = smallHass({ admin, language: 'pl' });
    const button = shell.mount(hass, { variant: 'button' }), tile = shell.mount(hass, { variant: 'tile' });
    await flushTurns();
    const b = button.shadowRoot, tl = tile.shadowRoot;
    assert.ok(tl.querySelector('.hat-l[data-variant="tile"]'));
    assert.equal(tl.querySelector('.hat-l').dataset.state, 'error');
    const br = rulesOf(b), tr = rulesOf(tl);
    for (const part of PARTS) {
      const be = b.querySelector(part), te = tl.querySelector(part);
      assert.ok(be && te, part);
      const bv = resolved(be, br), tv = resolved(te, tr);
      if (part === '.hat-l') { delete bv['block-size']; delete tv['block-size']; }
      assert.deepEqual(tv, bv, `${part} resolves to the button's declarations`);
    }
    const icon = resolved(tl.querySelector('.hat-l-icon'), tr), name = resolved(tl.querySelector('.hat-l-name'), tr);
    const line = resolved(tl.querySelector('.hat-l-line'), tr), box = resolved(tl.querySelector('.hat-l'), tr);
    assert.deepEqual([icon['inline-size'], icon['block-size'], icon['border-radius'], icon['--mdc-icon-size']], ['42px', '42px', '50%', '24px']);
    assert.deepEqual([name['font-size'], name['line-height'], name['font-weight']], ['13px', '18px', '600']);
    assert.deepEqual([line['font-size'], line['line-height'], line.opacity], ['12px', '18px', '0.7']);
    assert.equal(box['box-shadow'], 'var(--hat-l-shadow)');
    assert.match(box['--hat-l-shadow'], /--bubble-button-box-shadow/);
    const css = [...tl.querySelectorAll('style')].map(style => style.textContent).join('\n');
    assert.match(css, /:host\{display:block;block-size:100%;font-family:inherit\}/, 'the dashboard font, like Bubble Card');
    assert.equal(tl.querySelector('.hat-l-name').textContent, 'Automatyzacje');
    assert.equal(tl.querySelector('.hat-l-value').textContent, '2 z błędami');
    // At 140 px or less the tile keeps only the value (the module hides the name).
    assert.match(css, /@container \(max-width:140px\)\{\.hat-l-name,/);
    assert.equal(tl.querySelector('.aa-v-short').textContent, '2');
    button.remove(); tile.remove();
  }
});
