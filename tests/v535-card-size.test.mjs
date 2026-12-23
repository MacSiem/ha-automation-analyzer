// 5.3.5 (V8): the card bundle lost dead CSS of the shared design system and a
// few unused strings without a build step. Proofs:
// - both shipped copies are identical and the bundle stays under its budget;
// - static: every removed class name is absent from the whole bundle (also as
//   a dynamic `prefix-${…}` / 'prefix-' + … class), removed @keyframes too;
// - runtime: no removed selector matches any element of the rendered card for
//   administrator and household member, English and Polish, every size and
//   every tab, the full-card window included.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createShell, createHassFixture, flushTurns } from './helpers/ha-shell.mjs';
import { assertOnlyUnusedCssRemoved, selectorMatches } from './helpers/css-diff.mjs';

const require = createRequire(import.meta.url);
const installDialogHarness = require('./helpers/native-dialog.cjs');
const SOURCES = ['ha-automation-analyzer.js', 'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js'];
const read = file => readFileSync(new URL(`../${file}`, import.meta.url));
const removed = JSON.parse(readFileSync(new URL('./fixtures/v535-removed-css.json', import.meta.url), 'utf8'));
// 5.3.4 shipped 581 382 bytes, 5.3.5 573 582. 5.3.6 bundles a Chart.js build with
// only the used chart types (about 172 kB instead of 209 kB); card layout 1.0.4
// adds about 6 kB. The vendored shared modules (about 89 kB) are not touched.
// 5.3.5 display fixes (tab picker by card width, chart axis labels, plurals,
// readable step labels, plain source names) add about 6 kB; the neutral health
// tile (no automations / trace read failed) adds about 1.5 kB.
// 5.3.6 also adds the reasons for missing data, time limits, messages that stay
// and readable colours (about 25 kB), and says when errors are not known: traces
// unread, automations without an id, and tells equal names apart (about 3 kB).
// 5.3.6 last batch: rows that stay under the finger, partial scores and what the
// card says when a list has just moved (about 3 kB after joining repeated code).
// 5.3.6 review: what the traces do not say (runs without a trace, runs that ended
// early, a limited number of runs, nothing run yet), each with its reason in two
// languages, about 7 kB. This is the project's own guard against accidental growth,
// not a limit of Home Assistant; the browser downloads about 173 kB (gzip).
const SIZE_BUDGET = 587500;

test('the card bundle stays under its size budget and both copies are identical', () => {
  const [card, installed] = SOURCES.map(read);
  assert.ok(card.length < SIZE_BUDGET, `card is ${card.length} bytes`);
  assert.ok(card.equals(installed), 'root and integration copies are identical');
});

test('static: removed classes and @keyframes appear nowhere in the bundle', () => {
  const source = read(SOURCES[0]).toString('utf8');
  const tokens = new Set(source.match(/[A-Za-z_][\w-]*/g));
  const prefixes = [
    ...[...source.matchAll(/([A-Za-z][\w-]*-)\$\{/g)].map(m => m[1]),
    ...[...source.matchAll(/['"`]([A-Za-z][\w-]*-)['"`]\s*\+/g)].map(m => m[1]),
  ];
  assert.ok(removed.classes.length > 50);
  for (const name of removed.classes) {
    assert.equal(tokens.has(name), false, `class ${name} is still named in the bundle`);
    assert.equal(prefixes.some(prefix => name.startsWith(prefix)), false, `class ${name} could be built from a prefix`);
  }
  for (const name of removed.keyframes) assert.equal(tokens.has(name), false, `@keyframes ${name}`);
  for (const selector of removed.selectors) {
    assert.ok([...selector.replace(/:host\([^)]*\)/g, '').matchAll(/\.([A-Za-z_][\w-]*)/g)].some(m => removed.classes.includes(m[1])), selector);
  }
});

test('the CSS proof rejects a removed rule that is still used', () => {
  const before = '<style>.card { color: red; }\n.unused { color: blue; }</style><div class="card"></div>';
  assert.doesNotThrow(() => assertOnlyUnusedCssRemoved(before, '<style>.card { color: red; }\n</style><div class="card"></div>', 'ok'));
  assert.throws(() => assertOnlyUnusedCssRemoved(before, '<style>.unused { color: blue; }</style><div class="card"></div>', 'used'), /removed rule is used: \.card/);
  assert.throws(() => assertOnlyUnusedCssRemoved(before, '<style>.card { color: green; }</style><div class="card"></div>', 'changed'), /unchanged rule/);
});

function failingTrace() {
  const trace = JSON.parse(readFileSync(new URL('./fixtures/trace-v1.json', import.meta.url), 'utf8'));
  return [
    { ...trace, item_id: 'hall', run_id: 'hall-ok' },
    { ...trace, item_id: 'hall', run_id: 'hall-error', script_execution: 'error', state: 'stopped' },
  ];
}

function hassFor({ admin, language }) {
  const hass = createHassFixture({ label: 'hall', friendlyName: 'Hall light', lastTriggered: '2026-08-31T08:00:00.000Z', traces: failingTrace() });
  hass.language = language;
  hass.locale = { ...hass.locale, language };
  hass.config = { ...hass.config, components: ['lovelace', 'trace', 'ha_automation_analyzer'], time_zone: 'Europe/Warsaw' };
  if (!admin) hass.user = { id: 'member', name: 'Member', is_admin: false, is_owner: false };
  return hass;
}

function roots(document) {
  const found = [document];
  const walk = node => {
    for (const element of node.querySelectorAll('*')) {
      if (element.shadowRoot) { found.push(element.shadowRoot); walk(element.shadowRoot); }
    }
  };
  walk(document);
  return found;
}

for (const file of SOURCES) {
  test(`${file}: no removed selector matches any element in any size, tab, role or language`, async t => {
    const shell = createShell({ source: read(file).toString('utf8') });
    installDialogHarness(shell.window);
    t.after(() => shell.dispose());
    const seen = new Set();
    let states = 0;
    const check = label => {
      states++;
      for (const root of roots(shell.document)) {
        root.querySelectorAll('[class]').forEach(element => element.classList.forEach(name => seen.add(name)));
        for (const selector of removed.selectors) assert.equal(selectorMatches(root, selector), false, `${label}: ${selector}`);
      }
    };
    for (const admin of [true, false]) {
      for (const language of ['en', 'pl']) {
        for (const variant of [null, 'full', 'compact', 'tile', 'button']) {
          const label = `${admin ? 'admin' : 'household'} ${language} ${variant || 'no variant'}`;
          const hass = hassFor({ admin, language });
          const card = shell.mount(hass, variant ? { variant } : {});
          await flushTurns(40);
          check(label);
          if (!variant || variant === 'full') {
            for (const tab of ['overview', 'performance', 'optimization', 'timeline']) {
              card.setActiveTab(tab);
              await flushTurns(20);
              check(`${label} ${tab}`);
              const load = card.shadowRoot.getElementById('trace-stats-load');
              if (load) { load.click(); await flushTurns(40); check(`${label} ${tab} with trace statistics`); }
            }
          } else {
            card.shadowRoot.querySelector('[data-hat-open]')?.click();
            await flushTurns(40);
            check(`${label} full-card window`);
            for (const dialog of shell.document.querySelectorAll('dialog, [open]')) dialog.close?.();
            await flushTurns(5);
          }
          card.remove();
          await flushTurns(5);
        }
      }
    }
    assert.ok(states >= 60, `${states} rendered states`);
    // The renders covered the card's own building blocks.
    for (const name of ['card', 'tab-btn', 'stat-value', 'auto-item-full', 'hat-l']) assert.ok(seen.has(name), name);
  });
}
