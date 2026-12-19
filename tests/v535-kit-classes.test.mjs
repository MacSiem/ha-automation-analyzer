// 5.3.5: the defect classes found by the kit in Device Health and Energy
// Optimizer, checked here before the kit checks Automation Analyzer.
// - a 12-hour clock shows "9:05 AM", not "09:05 AM";
// - a household member gets no link into the automation editor (/config) and
//   no Settings path they cannot open;
// - a disabled chart Previous/Next looks disabled;
// - the page arrows and page number stay on one row on a narrow card;
// - a cut-off button/tile name keeps its full text in a title.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createShell, flushTurns, waitFor } from './helpers/ha-shell.mjs';

const require = createRequire(import.meta.url);
const installDialogHarness = require('./helpers/native-dialog.cjs');
const { JSDOM } = require('jsdom');
const SOURCES = ['ha-automation-analyzer.js', 'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js'];
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

function homeHass({ admin, language = 'en', locale = {} }) {
  const navigations = [];
  const entities = {}, states = {};
  const add = (entity_id, translation_key, state) => {
    entities[entity_id] = { entity_id, platform: 'ha_automation_analyzer', translation_key };
    states[entity_id] = { entity_id, state, attributes: {} };
  };
  add('sensor.automation_analyzer_automations_with_errors', 'automations_with_errors', '0');
  add('sensor.automation_analyzer_unavailable_automations', 'unavailable_automations', '1');
  add('sensor.automation_analyzer_stale_automations', 'stale_automations', '0');
  add('sensor.automation_analyzer_automations', 'total_automations', '3');
  add('sensor.automation_analyzer_last_analysis', 'last_analysis', '2026-08-31T09:05:00.000Z');
  add('binary_sensor.automation_analyzer_automation_problems', 'automation_problems', 'off');
  add('button.automation_analyzer_refresh_analysis', 'refresh', 'unknown');
  for (const [id, state] of [['hall', 'on'], ['garage', 'off'], ['porch', 'unavailable']]) {
    states[`automation.${id}`] = { entity_id: `automation.${id}`, state, attributes: { id, friendly_name: id, last_triggered: '2026-08-31T08:00:00.000Z' } };
  }
  const quiet = async () => [];
  const hass = {
    user: { id: admin ? 'admin' : 'household', name: 'User', is_admin: admin, is_owner: admin },
    language, locale: { language, number_format: 'language', time_zone: 'server', ...locale },
    config: { time_zone: 'UTC', components: ['ha_automation_analyzer'], unit_system: {}, version: '2026.11.0' },
    themes: { darkMode: false, themes: {} }, entities, states,
    services: { ha_automation_analyzer: { refresh: {} }, automation: { turn_on: {}, turn_off: {} } },
    callWS: async request => request?.type === 'automation/config'
      ? { config: { id: request.entity_id.replace('automation.', ''), triggers: [], conditions: [], actions: [] } } : [],
    callApi: quiet, callService: quiet,
    navigate: path => navigations.push(path),
    formatEntityState: entity => String(entity?.state ?? ''), formatEntityAttributeValue: () => '',
    connection: { subscribeEvents: async () => () => {}, subscribeMessage: async () => () => {}, sendMessagePromise: quiet,
      sendMessage() {}, addEventListener() {}, removeEventListener() {}, socket: { readyState: 1 } },
  };
  return { hass, navigations };
}

function shellFor(t, source) {
  const shell = createShell({ source: read(source) });
  t.after(() => shell.dispose());
  installDialogHarness(shell.window);
  return shell;
}

async function fullCard(shell, hass) {
  const card = shell.mount(hass, { show_support: false, show_help: false, auto_refresh: false });
  await waitFor(() => !card._loadingInProgress && card.automationStats.size === 3, 'automations loaded');
  await flushTurns(10);
  return card;
}

function cssRules(card) {
  // jsdom does not expose shadow-root style sheets: parse the card's CSS in a page.
  const css = Array.from(card.shadowRoot.querySelectorAll('style'), node => node.textContent).join('\n');
  const page = new JSDOM('<!doctype html><html><head></head><body></body></html>').window.document;
  const style = page.createElement('style'); style.textContent = css; page.head.append(style);
  const rules = [];
  const walk = list => { for (const rule of list) { if (rule.selectorText) rules.push(rule); else if (rule.cssRules) walk(rule.cssRules); } };
  walk(style.sheet.cssRules);
  return rules;
}

for (const source of SOURCES) {
  test(`${source}: the last analysis on a 12-hour clock has no leading zero`, async t => {
    const shell = shellFor(t, source);
    const cases = [
      ['en', {}, 'checked 9:05 AM'],
      ['en', { time_format: '12' }, 'checked 9:05 AM'],
      ['en', { time_format: '24' }, 'checked 09:05'],
      ['pl', {}, 'sprawdzono 09:05'],
    ];
    for (const [language, locale, expected] of cases) {
      const { hass } = homeHass({ admin: true, language, locale });
      const card = shell.mount(hass, { variant: 'tile' });
      await flushTurns(6);
      const text = card.shadowRoot.querySelector('.hat-l-secondary')?.textContent.replace(/ /g, ' ') || '';
      assert.ok(text.includes(expected), `${language} ${JSON.stringify(locale)}: ${text}`);
      card.remove();
    }
    const { hass } = homeHass({ admin: true, locale: { time_format: '12' } });
    const card = shell.mount(hass, { variant: 'tile' });
    card._lastUpdated = Date.parse('2026-08-31T07:05:00.000Z');
    assert.equal(card._formatLastUpdated().replace(/ /g, ' '), '7:05 AM', 'last updated in the full card');
  });

  test(`${source}: a household member gets no link into the automation editor`, async t => {
    for (const admin of [true, false]) {
      const shell = shellFor(t, source);
      const { hass, navigations } = homeHass({ admin, language: admin ? 'en' : 'pl' });
      const card = await fullCard(shell, hass);
      const rows = [...card.shadowRoot.querySelectorAll('.auto-item-full')];
      assert.ok(rows.length >= 3, 'overview lists the automations');
      for (const row of rows) {
        assert.equal(row.getAttribute('role'), admin ? 'button' : null, `${admin ? 'admin' : 'household'}: row role`);
        assert.equal(row.hasAttribute('tabindex'), admin, `${admin ? 'admin' : 'household'}: row focus`);
      }
      rows[0].click();
      assert.deepEqual(navigations, admin ? ['/config/automation/edit/hall'] : [], 'opens the editor only for an administrator');
      const banner = card.shadowRoot.querySelector('.unavailable-banner')?.textContent || '';
      assert.ok(banner, 'the unavailable banner is shown');
      if (admin) assert.match(banner, /Settings → System → Repairs/);
      else assert.doesNotMatch(banner, /Ustawienia →|Settings →/, 'no Settings path a household member cannot open');
      card.setActiveTab('optimization');
      await flushTurns(20);
      const items = [...card.shadowRoot.querySelectorAll('.auto-item')];
      assert.ok(items.length > 0, 'optimization lists an automation');
      for (const item of items) assert.equal(!!item.querySelector('.auto-arrow'), admin, `${admin ? 'admin' : 'household'}: link arrow`);
      const readonly = cssRules(card).filter(rule => /\[data-aa-readonly\]/.test(rule.selectorText) && rule.style.getPropertyValue('cursor'));
      assert.ok(readonly.some(rule => rule.style.getPropertyValue('cursor') === 'default'), 'read-only rows have no pointer');
      assert.equal(items.every(item => item.hasAttribute('data-aa-readonly')), !admin);
    }
  });

  test(`${source}: a disabled chart Previous or Next looks disabled`, async t => {
    const shell = shellFor(t, source);
    const { hass } = homeHass({ admin: true });
    const card = await fullCard(shell, hass);
    const rules = cssRules(card).filter(rule => rule.selectorText.split(',').map(s => s.trim()).includes('.aa-measured-chart button:disabled'));
    assert.ok(rules.some(rule => ['.5', '0.5'].includes(rule.style.getPropertyValue('opacity'))), 'dimmed');
    assert.ok(rules.some(rule => rule.style.getPropertyValue('cursor') === 'not-allowed'), 'not-allowed cursor');
  });

  test(`${source}: page arrows and page number share one row`, async t => {
    const shell = shellFor(t, source);
    for (const language of ['en', 'pl']) {
      const { hass } = homeHass({ admin: true, language });
      const card = await fullCard(shell, hass);
      const doc = new JSDOM(`<body>${card._renderPagination('opt-slow', 42)}</body>`).window.document;
      const nav = doc.querySelector('.pagination > .pagination-nav');
      assert.ok(nav, `${language}: navigation row`);
      assert.equal(nav.querySelectorAll('.pagination-btn').length, 2);
      assert.ok(nav.querySelector('.pagination-info'));
      assert.equal(doc.querySelector('.page-size-select').parentElement, doc.querySelector('.pagination'));
      const rules = cssRules(card);
      const value = (selector, property) => rules.filter(rule => rule.selectorText.split(',').map(s => s.trim()).includes(selector)).map(rule => rule.style.getPropertyValue(property)).filter(Boolean).pop();
      assert.equal(value('.pagination-nav', 'flex-wrap'), 'nowrap');
      assert.equal(value('.pagination-nav .pagination-btn', 'white-space'), 'nowrap');
      assert.ok(['0', '0px'].includes(value('.pagination-nav .pagination-info', 'min-width')), 'the page number may shrink');
      card.remove();
    }
  });

  test(`${source}: a cut-off button or tile name keeps its full text in a title`, async t => {
    const shell = shellFor(t, source);
    const name = 'Automations of the whole house and garden';
    for (const variant of ['button', 'tile']) {
      const { hass } = homeHass({ admin: true });
      const card = shell.mount(hass, { variant, name });
      await flushTurns(6);
      const node = card.shadowRoot.querySelector('.hat-l-name');
      assert.ok(node, `${variant}: name rendered`);
      assert.equal(node.getAttribute('title'), node.textContent, `${variant}: title holds the full name`);
      card.remove();
    }
  });
}
