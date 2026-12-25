// 5.3.6: after "Enable" the row keeps its height, and a second tap on the same
// place neither opens the editor nor enables the next automation. Real layout and
// real touches, so a real browser. Skipped without Playwright or Chrome:
// AA_PLAYWRIGHT_CORE=<path to playwright-core> node --test tests/v536-rowtap-browser.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

let chromium;
try { ({ chromium } = createRequire(import.meta.url)(process.env.AA_PLAYWRIGHT_CORE || 'playwright-core')); } catch (_) { /* skipped */ }
const executablePath = process.env.AA_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const skip = chromium && existsSync(executablePath) ? false : 'needs playwright-core and Chrome';
const source = readFileSync(process.env.AA_CARD || new URL('../ha-automation-analyzer.js', import.meta.url), 'utf8');

// Four disabled automations; Home Assistant shows the new state 150 ms after the call.
function mount(language) {
  const states = {};
  for (const n of [1, 2, 3, 4]) states[`automation.off${n}`] = { entity_id: `automation.off${n}`, state: 'off', attributes: { id: `off${n}`, friendly_name: `Wyłączona ${n}`, last_triggered: new Date().toISOString() } };
  const card = document.createElement('ha-automation-analyzer');
  window.calls = [];
  const hass = { language, locale: { language, time_zone: 'local' }, themes: {}, user: { id: 'u', is_admin: true }, config: { state: 'RUNNING', time_zone: 'UTC', components: ['automation'] }, services: {}, entities: {}, states,
    connection: { connected: true, subscribeEvents: async () => () => {}, subscribeMessage: async () => () => {}, addEventListener() {}, removeEventListener() {} },
    callApi: async () => ({}), callWS: async () => [],
    callService: async (domain, service, { entity_id: id }) => {
      window.calls.push(id);
      setTimeout(() => { hass.states = { ...hass.states, [id]: { ...hass.states[id], state: 'on' } }; card.hass = { ...hass }; }, 150);
    } };
  card.setConfig({ type: 'custom:ha-automation-analyzer', default_tab: 'optimization' });
  document.body.append(card);
  card.hass = hass;
}

// 396: with the fonts of a desktop Chrome, the layout that Home Assistant's own
// font gives at 390 (name, badge and button on one line, the arrow below).
for (const width of [360, 390, 396, 400, 402, 412, 430]) for (const language of ['en', 'pl']) {
  test(`${language} ${width} px: a second tap where "Enable" was does nothing and the row does not grow`, { skip, timeout: 120000 }, async () => {
    const browser = await chromium.launch({ headless: true, executablePath });
    try {
      const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: true, isMobile: true });
      const page = await context.newPage();
      await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:8px"></body>' }));
      await page.goto('http://localhost/card');
      await page.addScriptTag({ content: source });
      await page.evaluate(mount, language);
      const row = page.locator('[data-aa-disabled] .auto-item').first();
      const button = row.locator('.toggle-btn[data-entity-id]');
      await button.scrollIntoViewIfNeeded();
      const height = async () => (await row.boundingBox()).height;
      const before = await height();
      // Where "Enable" is, seen or not.
      const place = () => row.locator('.toggle-btn').evaluate(item => { const r = item.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); });
      const placed = await place();
      const box = await button.boundingBox();
      const tap = () => page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      const start = Date.now();
      await tap();
      await row.locator('[data-aa-enabled]').waitFor();
      const stays = await place();
      // Everything is collected first, so a failure shows all that went wrong.
      const seen = [['enabled', await height(), '/card', 1]];
      for (const at of [900, 1500, 2100, 3800]) {
        await page.waitForTimeout(Math.max(0, start + at - Date.now()));
        await tap();
        await page.waitForTimeout(100);
        seen.push([at, await height(), new URL(page.url()).pathname, await page.evaluate(() => window.calls.length)]);
        if (seen.at(-1)[2] !== '/card') break;
      }
      // [ms after the first tap, row height, address, automations enabled]
      assert.deepEqual(seen, seen.map(([at]) => [at, before, '/card', 1]));
      assert.deepEqual(stays, placed, 'the place that was tapped stays where it was');
      // At every phone width the row is as high as the still disabled one below it.
      const uneven = [];
      for (let w = 360; w <= 430; w += 2) {
        await page.setViewportSize({ width: w, height: 900 });
        const high = await page.locator('[data-aa-disabled] .auto-item').evaluateAll(rows => rows.slice(0, 2).map(item => item.getBoundingClientRect().height));
        if (Math.abs(high[0] - high[1]) > 0.1) uneven.push([w, ...high]);
      }
      assert.deepEqual(uneven, [], '[width, enabled row, disabled row]');
      await page.setViewportSize({ width, height: 900 });
      // The rest of the row still opens the editor.
      await row.locator('.auto-name').tap();
      assert.equal(new URL(page.url()).pathname, '/config/automation/edit/off1');
    } finally { await browser.close(); }
  });
}
