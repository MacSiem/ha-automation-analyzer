// Render of cards configured without `variant` (the layout used before card
// sizes), used to prove a release leaves them unchanged.
// `node tests/helpers/no-variant-render.mjs <card.js> <out.json>` writes the
// golden file from a given card source (for 5.3.0: `git show aa75faa:ha-automation-analyzer.js`).
// The golden file was written in Europe/Warsaw; local dates and times in the
// render follow the process time zone, so it is pinned before any date is formatted.
process.env.TZ = 'Europe/Warsaw';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createShell, createHassFixture, flushTurns, waitFor } from './ha-shell.mjs';

// 5.3.0 reads the v1 key; 5.3.1 reads v2 (new notice text); 5.3.2 reads v3
// (Repairs text) and, without the integration, the card-only key. Dismiss all,
// so earlier sources render without them; 5.3.3 has no notices at all
// (migration-notice.test.cjs).
const MIGRATION_DISMISSED = ['ha-automation-analyzer-migration-notice-v1-dismissed', 'ha-automation-analyzer-migration-notice-v2-dismissed', 'ha-automation-analyzer-migration-notice-v3-dismissed', 'ha-automation-analyzer-card-only-notice-v1-dismissed'];

function hassFor({ admin = true, language = 'en', label, friendlyName, lastTriggered }) {
  const hass = createHassFixture({ label, friendlyName, lastTriggered });
  hass.language = language;
  hass.locale = { language, number_format: 'language', time_format: '24' };
  hass.config = { ...hass.config, time_zone: 'Europe/Warsaw' };
  if (!admin) hass.user = { id: 'household-user', name: 'Household', is_admin: false, is_owner: false };
  return hass;
}

// Each scenario: [name, card config, hass options]. The migration notice is
// dismissed (its own tests cover it); the rest is the full card as shipped.
export const SCENARIOS = [
  ['admin, English, Overview', { title: 'Analyzer <b>' },
    { label: 'kitchen_lights', friendlyName: 'Kitchen <b> lights', lastTriggered: '2026-08-31T09:12:00.000Z' }],
  ['household, Polish, Overview', {},
    { admin: false, language: 'pl', label: 'hall', friendlyName: 'Światło w holu', lastTriggered: '2026-08-30T21:40:00.000Z' }],
  ['admin, Polish, own title, no help, no support, Timeline first', { title: 'Automatyzacje', show_help: false, show_support: false, tabs: ['overview', 'timeline'], default_tab: 'timeline' },
    { language: 'pl', label: 'garage', friendlyName: 'Brama garażowa', lastTriggered: '2026-08-29T06:05:00.000Z' }],
  ['admin, English, Performance first, disabled automations hidden', { default_tab: 'performance', show_disabled: false },
    { label: 'porch', friendlyName: 'Porch light', lastTriggered: null }],
  ['admin, legacy compact: true', { compact: true },
    { label: 'legacy', friendlyName: 'Legacy compact', lastTriggered: '2026-08-31T08:30:00.000Z' }],
];

// "Last updated" mixes the real and the test clock; its text is not compared.
const normalizeUpdated = html => html.replace(/(<span data-aa-last-updated="">)[^<]*(<\/span>)/g, '$1…$2');

export async function renderNoVariant(sourceCode) {
  const out = [];
  for (const [name, config, options] of SCENARIOS) {
    const shell = createShell({ source: sourceCode, beforeLoad: window => MIGRATION_DISMISSED.forEach(key => window.localStorage.setItem(key, '1')) });
    try {
      const card = shell.mount(hassFor(options), config);
      await waitFor(() => !card._loadingInProgress && card.automationStats.size === 1, name);
      await flushTurns();
      const version = (sourceCode.match(/ha-automation-analyzer v([0-9.]+)/) || [])[1];
      let html = normalizeUpdated(card.shadowRoot.innerHTML);
      if (version) html = html.split(version).join('<version>');
      out.push({ name, grid: JSON.parse(JSON.stringify(card.getGridOptions())), size: card.getCardSize(), html });
    } finally { shell.dispose(); }
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const rows = await renderNoVariant(readFileSync(resolve(process.argv[2]), 'utf8'));
  writeFileSync(process.argv[3], JSON.stringify(rows, null, 1) + '\n');
  console.log(rows.map(row => [row.name, row.html.length]));
}
