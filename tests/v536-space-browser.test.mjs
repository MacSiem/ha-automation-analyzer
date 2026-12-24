// 5.3.6: the space bar in the window that a small card opens, in a real browser
// (jsdom does not press a button for a key). Skipped without Playwright or Chrome:
// AA_PLAYWRIGHT_CORE=<path to playwright-core> node --test tests/v536-space-browser.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

let chromium;
try { ({ chromium } = createRequire(import.meta.url)(process.env.AA_PLAYWRIGHT_CORE || 'playwright-core')); } catch (_) { /* skipped */ }
const executablePath = process.env.AA_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const skip = chromium && existsSync(executablePath) ? false : 'needs playwright-core and Chrome';
const source = readFileSync(process.env.AA_CARD || new URL('../ha-automation-analyzer.js', import.meta.url), 'utf8');

// One automation with one run; `inHa`: the window opens inside <home-assistant>, as in Home Assistant.
function mount({ variant, inHa }) {
  const base = Date.now() - 3600000; // one clock: a later answer must not fall after the run's end
  const at = ms => new Date(base + ms).toISOString();
  const run = { run_id: 'r1', item_id: 'a', domain: 'automation', state: 'stopped', script_execution: 'finished', last_step: 'action/0', trigger: 'state', timestamp: { start: at(0), finish: at(50) } };
  const hass = { language: 'en', locale: { language: 'en', time_zone: 'local' }, themes: {}, user: { id: 'u', is_admin: true }, config: { state: 'RUNNING', time_zone: 'UTC', components: ['automation'] }, services: {}, entities: {},
    states: { 'automation.a': { entity_id: 'automation.a', state: 'on', attributes: { id: 'a', friendly_name: 'Example', last_triggered: at(0) } } },
    connection: { connected: true, subscribeEvents: async () => () => {}, subscribeMessage: async () => () => {}, addEventListener() {}, removeEventListener() {} },
    callApi: async () => ({}), callService: async () => ({}),
    callWS: async ({ type }) => type === 'trace/list' ? [run] : type === 'automation/config' ? { config: { triggers: [], actions: [] } }
      : type === 'trace/get' ? { ...run, trace: { 'action/0': [{ path: 'action/0', timestamp: at(10) }] }, config: {}, context: { id: 'c' } } : [] };
  if (inHa) { const ha = document.createElement('home-assistant'); ha.attachShadow({ mode: 'open' }); document.body.append(ha); }
  const card = document.createElement('ha-automation-analyzer');
  card.setConfig({ type: 'custom:ha-automation-analyzer', variant });
  document.body.append(card);
  card.hass = hass;
}

for (const inHa of [false, true]) for (const variant of ['button', 'tile', 'compact']) {
  test(`space bar, short and held, in the window opened from ${variant}${inHa ? ' in Home Assistant' : ''}`, { skip, timeout: 120000 }, async () => {
    const browser = await chromium.launch({ headless: true, executablePath });
    try {
      const page = await browser.newPage({ viewport: { width: 800, height: 900 } });
      await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }));
      await page.goto('http://localhost/');
      await page.addScriptTag({ content: source });
      await page.evaluate(mount, { variant, inHa });
      const dialog = page.locator('ha-tools-full-card-dialog-v1');
      const exporting = dialog.locator('dialog[data-export="dialog"]');
      const secret = dialog.locator('input[data-export="private"]');
      // Held: for about a second, repeated as a keyboard does.
      const press = async (target, held) => {
        await target.waitFor();
        await target.focus();
        for (let i = 0; i < (held ? 20 : 1); i += 1) { await page.keyboard.down('Space'); await page.waitForTimeout(40); }
        await page.keyboard.up('Space');
        await page.waitForTimeout(150);
      };
      for (const held of [false, true]) {
        const how = held ? 'held' : 'short';
        await press(page.locator('ha-automation-analyzer [data-hat-open]').first(), held);
        assert.equal(await dialog.count(), 1, `${how}: the window opens and stays open`);
        await press(dialog.locator('[data-tab="timeline"]'), held);
        await dialog.locator('#tl-export-btn:not([disabled])').waitFor();
        await press(dialog.locator('#tl-export-btn'), held);
        assert.equal(await exporting.count(), 1, `${how}: a button works`);
        const before = await secret.isChecked();
        await press(secret, held);
        assert.equal(await secret.isChecked(), !before, `${how}: a checkbox changes once`);
        await press(dialog.locator('button[data-export="cancel"]'), held);
        assert.equal(await exporting.count(), 0, `${how}: Cancel works`);
        assert.equal(await dialog.count(), 1, `${how}: Cancel leaves the window open`);
        await press(dialog.locator('[data-close]'), held);
        assert.equal(await dialog.count(), 0, `${how}: Close works`);
      }
    } finally { await browser.close(); }
  });
}
