// 5.3.2: the card installed on its own (HACS Dashboard, no integration) keeps
// working without misleading errors (5.3.3: and without any notice), and the card's own browser preferences use
// the same localStorage keys with and without the integration, so moving from
// the Dashboard install to the Integration keeps them.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createShell, createHassFixture, flushTurns } from './helpers/ha-shell.mjs';

const SOURCES = ['ha-automation-analyzer.js', 'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js'];
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const CARD_ONLY = ['lovelace', 'trace'];
const WITH_INTEGRATION = ['lovelace', 'trace', 'ha_automation_analyzer'];

function visibleText(card) {
  const box = card.ownerDocument.createElement('div');
  box.innerHTML = card.shadowRoot.innerHTML;
  box.querySelectorAll('style').forEach(style => style.remove());
  return box.textContent.replace(/\s+/g, ' ');
}

function hassFor(components, admin) {
  const hass = createHassFixture({ label: 'hall', lastTriggered: '2026-08-31T08:00:00.000Z' });
  hass.config = { ...hass.config, components };
  if (!admin) hass.user = { id: 'member', name: 'Member', is_admin: false, is_owner: false };
  return hass;
}

for (const file of SOURCES) {
  test(`${file}: card only: full card and small sizes render without integration requests or error text`, async t => {
    const shell = createShell({ source: read(file) });
    t.after(() => shell.dispose());
    for (const admin of [true, false]) {
      for (const variant of [null, 'button', 'tile', 'compact']) {
        const hass = hassFor(CARD_ONLY, admin);
        const card = shell.mount(hass, variant ? { variant } : {});
        await flushTurns(40);
        const label = `${admin ? 'admin' : 'household'} ${variant || 'full'}`;
        const text = visibleText(card);
        assert.ok(text.trim().length > 0, `${label}: renders content`);
        assert.doesNotMatch(text, /Unknown command|unknown_command|not set up|Retry|could not be refreshed|unavailable for/i, label);
        assert.deepEqual(hass.__calls.filter(call => String(call.payload?.type || call.payload?.domain || '').startsWith('ha_automation_analyzer')), [],
          `${label}: no integration request without the integration`);
        if (variant) assert.match(text, /Automations/, `${label}: the small size shows the summary`);
        else assert.ok(card.shadowRoot.querySelector('.card'), `${label}: the full card renders`);
        // 5.3.3: the Dashboard install needs no migration, so there is no notice at all.
        assert.equal(card.shadowRoot.querySelector('.migration-notice, [data-notice]'), null, `${label}: no notice`);
        card.remove();
      }
    }
  });

  // D5 parity with 4.2.2, the last card-only release: the same four tabs, and
  // trace statistics from Home Assistant's own trace/list, loaded on request.
  test(`${file}: card only keeps everything 4.2.2 offered: four tabs and trace statistics from trace/list`, async t => {
    const shell = createShell({ source: read(file) });
    t.after(() => shell.dispose());
    const hass = hassFor(CARD_ONLY, true);
    const card = shell.mount(hass, {});
    await flushTurns(40);
    const tabs = [...card.shadowRoot.querySelectorAll('.tab-btn')].map(tab => tab.dataset.tab);
    for (const tab of ['overview', 'performance', 'optimization', 'timeline']) assert.ok(tabs.includes(tab), `tab ${tab}: ${tabs}`);
    const traceLists = () => hass.__calls.filter(call => call.payload?.type === 'trace/list' && call.payload.item_id === undefined);
    assert.equal(traceLists().length, 0, 'as in 4.2.2, statistics are not fetched automatically without the integration');
    let button = null;
    for (const tab of ['overview', 'performance', 'optimization', 'timeline']) {
      card.setActiveTab(tab);
      await flushTurns(10);
      button = card.shadowRoot.getElementById('trace-stats-load');
      if (button) break;
    }
    assert.ok(button, 'the load button is there for administrators');
    button.click();
    await flushTurns(40);
    assert.deepEqual(JSON.parse(JSON.stringify(traceLists().map(call => call.payload))), [{ type: 'trace/list', domain: 'automation' }]);
    assert.deepEqual(hass.__calls.filter(call => String(call.payload?.type || '').startsWith('ha_automation_analyzer')), []);
  });

  test(`${file}: the card's preferences use the same storage keys with and without the integration`, async () => {
    const seen = {};
    for (const components of [CARD_ONLY, WITH_INTEGRATION]) {
      const keys = new Set();
      const shell = createShell({
        source: read(file),
        beforeLoad(window) {
          const proto = window.Storage.prototype;
          for (const method of ['getItem', 'setItem', 'removeItem']) {
            const original = proto[method];
            proto[method] = function (key, ...rest) { keys.add(String(key)); return original.call(this, key, ...rest); };
          }
        },
      });
      try {
        const card = shell.mount(hassFor(components, true), {});
        await flushTurns(40);
        for (const tab of ['performance', 'optimization', 'timeline', 'overview']) {
          card.setActiveTab?.(tab);
          await flushTurns(10);
        }
        // Closing the hints writes their keys.
        card.shadowRoot.querySelector('.intro-close, .intro-dismiss, [data-intro-dismiss]')?.click();
        card.shadowRoot.querySelector('.support-dismiss')?.click();
        await flushTurns(5);
        seen[components.join()] = [...keys].filter(key => !key.includes('notice')).sort();
      } finally { shell.dispose(); }
    }
    const [cardOnly, integration] = Object.values(seen);
    assert.deepEqual(cardOnly, integration);
    assert.ok(cardOnly.includes('ha-intro-dismissed-ha-automation-analyzer'), JSON.stringify(cardOnly));
    assert.ok(cardOnly.includes('ha-automation-analyzer-support-dismissed'), JSON.stringify(cardOnly));
  });
}
