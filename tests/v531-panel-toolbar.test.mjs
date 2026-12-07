// 5.3.1: the sidebar panel on a phone (narrow) or with the sidebar hidden gets
// Home Assistant's toolbar with the menu button and the title, like Home
// Assistant's own panels; the title is then shown once, in the toolbar.
// Dashboard cards never get a toolbar. Same toolbar block as Network Map and
// Storage Monitor (HA_PANEL_TOOLBAR_START/END).
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { createShell, createHassFixture, flushTurns, waitFor } from './helpers/ha-shell.mjs';

const SOURCES = ['ha-automation-analyzer.js', 'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js'];
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const PANEL = { url_path: 'ha-automation-analyzer', title: 'Automation Analyzer', component_name: 'custom' };
const toolbar = root => root.querySelector('.hat-panel-toolbar');

// Mirrors ha-panel-custom: hass, narrow, route and panel are set together, hass first.
async function panelElement(t, narrow, { source = SOURCES[0], sidebar = 'docked', language = 'en' } = {}) {
  const shell = createShell({ source: read(source) });
  t.after(() => shell.dispose());
  const el = shell.document.createElement('ha-automation-analyzer-panel');
  shell.document.body.append(el);
  const hass = createHassFixture({ label: 'panel', friendlyName: 'Panel rule' });
  hass.dockedSidebar = sidebar;
  hass.language = language;
  el.hass = hass;
  el.narrow = narrow;
  el.route = { prefix: '/ha-automation-analyzer', path: '' };
  el.panel = PANEL;
  await waitFor(() => !el._loadingInProgress && el.automationStats.size === 1, 'panel load');
  await flushTurns();
  return { shell, el, hass, root: el.shadowRoot };
}

for (const source of SOURCES) {
  test(`${source}: a narrow panel has Home Assistant's menu button and the title once, in the toolbar`, async t => {
    const { el, hass, root } = await panelElement(t, true, { source });
    const bar = toolbar(root);
    assert.ok(bar, 'toolbar present at phone width');
    assert.equal(root.firstElementChild, bar, 'toolbar comes first');
    const menu = bar.querySelector('ha-menu-button');
    assert.ok(menu);
    assert.equal(menu.hass, hass);
    assert.equal(menu.narrow, true);
    assert.equal(bar.querySelector('.hat-panel-title').textContent, 'Automation Analyzer');
    assert.equal(root.querySelector('.header h1'), null, 'no second title under the toolbar');
    assert.ok(root.querySelector('.header [data-aa-last-updated]'), 'the last update stays');
    assert.ok(root.querySelector('.tabs .tab-btn'), 'tabs stay');
    assert.equal(el.narrow, true);
    assert.equal(el.panel, PANEL);
    assert.equal(el.hass, hass);
  });
}

test('the toolbar survives full renders and background text updates, and follows new hass objects', async t => {
  const { el, root } = await panelElement(t, true);
  const bar = toolbar(root);
  el._aaRenderedTemplateV52 = null;
  el.render();
  assert.equal(toolbar(root), bar, 'same toolbar element after a full render');
  assert.equal(root.firstElementChild, bar);
  assert.equal(root.querySelectorAll('.hat-panel-toolbar').length, 1);
  const header = root.querySelector('.header');
  el.render({ onlyIfChanged: true });
  assert.equal(root.querySelector('.header'), header, 'a background refresh patches text instead of rebuilding');
  assert.equal(toolbar(root), bar);
  const next = { ...el._hass };
  el.hass = next;
  assert.equal(bar.querySelector('ha-menu-button').hass, next);
});

test('the wide panel is unchanged: no toolbar and the card title as before', async t => {
  const { el, root } = await panelElement(t, false);
  assert.equal(toolbar(root), null);
  assert.equal(root.querySelector('.header h1').textContent, 'Automation Analyzer');
  el.narrow = true;
  assert.ok(toolbar(root));
  assert.equal(root.querySelector('.header h1'), null);
  el.narrow = false;
  assert.equal(toolbar(root), null);
  assert.equal(root.querySelector('.header h1').textContent, 'Automation Analyzer');
});

test('a wide panel with the sidebar hidden also gets the menu button', async t => {
  const { root } = await panelElement(t, false, { sidebar: 'always_hidden' });
  const bar = toolbar(root);
  assert.ok(bar);
  assert.equal(bar.querySelector('ha-menu-button').narrow, false);
});

test('dashboard cards never get a toolbar', async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  const hass = createHassFixture({ label: 'card' });
  hass.dockedSidebar = 'always_hidden';
  const card = shell.mount(hass, { title: 'Card' });
  await waitFor(() => !card._loadingInProgress && card.automationStats.size === 1, 'card load');
  card.narrow = true;
  card._aaRenderedTemplateV52 = null;
  card.render();
  assert.equal(toolbar(card.shadowRoot), null);
  assert.equal(card.shadowRoot.querySelector('.header h1').textContent, 'Card');
});

test('the toolbar block is self-contained for reuse in other panels', () => {
  const source = read(SOURCES[0]);
  const start = '// HA_PANEL_TOOLBAR_START\n', end = '// HA_PANEL_TOOLBAR_END';
  assert.equal(source.split(start).length, 2, 'one marker pair');
  const block = source.split(start)[1].split(end)[0];
  const dom = new JSDOM('<div id="host"></div>');
  try {
    const create = new Function('document', `${block}; return createPanelToolbar;`)(dom.window.document);
    const host = dom.window.document.getElementById('host').attachShadow({ mode: 'open' });
    host.innerHTML = '<p>panel</p>';
    const bar = create();
    assert.equal(bar.sync(host, { hass: { dockedSidebar: 'docked' }, narrow: true, panel: { title: 'Tool' } }), true);
    assert.equal(host.firstElementChild.className, 'hat-panel-toolbar');
    assert.equal(bar.sync(host, { hass: { dockedSidebar: 'docked' }, narrow: false, panel: { title: 'Tool' } }), false);
    assert.equal(host.querySelector('.hat-panel-toolbar'), null);
  } finally { dom.window.close(); }
});
