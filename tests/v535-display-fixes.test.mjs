// 5.3.5 display fixes found in P-HOME QA (every one fails on 364ab8b):
// 1. tab labels never overlap: when they do not fit the card's own width (a
//    narrow dashboard column on a wide screen) the tab picker replaces the row;
// 2. chart axis names are shortened at the end to the axis width, never cut at
//    the start, the full name stays in the tooltip;
// 3. counted phrases use the right plural (EN one/other, PL one/few/many);
// 4. timeline step labels are readable words in the card language, with the
//    full label as a tooltip;
// 5. Polish uses "ślady", never "Trace"; no claim that restarts clear traces;
// 6. no internal source ids in the card;
// 7. household members get no administrator hint, no action they cannot take,
//    and nobody gets a page row for a single page;
// 8. plain intro sentences.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createShell, createHassFixture, flushTurns, waitFor } from './helpers/ha-shell.mjs';

// The card is one closure; its pure helpers are read from the shipped source.
const SOURCE = readFileSync(new URL('../ha-automation-analyzer.js', import.meta.url), 'utf8');
function declaration(name) {
  const start = SOURCE.search(new RegExp(`\\n(?:function ${name}\\(|const ${name} = )`));
  assert.ok(start >= 0, `${name} is defined in the card`);
  let depth = 0, i = SOURCE.indexOf('{', start);
  for (; i < SOURCE.length; i++) { if (SOURCE[i] === '{') depth++; else if (SOURCE[i] === '}' && --depth === 0) break; }
  return SOURCE.slice(start, i + 1) + (SOURCE[i + 1] === ';' ? ';' : '');
}
const helpers = () => new Function(['aaIntlCache', 'aaIntl', '_AA_STEP_WORDS', 'aaPluralPick', 'aaStepLabel', 'aaFitLabel', 'aaAxisLabelCallback', 'aaRelativeTime']
  .map(declaration).join('\n') + '\nreturn { aaPluralPick, aaStepLabel, aaFitLabel, aaAxisLabelCallback, aaRelativeTime };')();

function shellWithObserver(t) {
  const observers = [];
  const shell = createShell({ beforeLoad(window) {
    window.ResizeObserver = class {
      constructor(callback) { this.callback = callback; this.targets = new Set(); observers.push(this); }
      observe(target) { this.targets.add(target); }
      disconnect() { this.targets.clear(); }
    };
  } });
  t.after(() => shell.dispose());
  return { shell, observers };
}

async function mount(t, { language = 'en', admin = true, extra = {}, config = {} } = {}) {
  const { shell, observers } = shellWithObserver(t);
  const hass = createHassFixture({ label: 'display' });
  hass.language = language;
  if (!admin) hass.user = { id: 'qa-household', name: 'Household', is_admin: false, is_owner: false };
  Object.assign(hass.states, extra);
  const card = shell.mount(hass, { auto_refresh: false, show_support: false, ...config });
  await waitFor(() => !card._loadingInProgress && card.automationStats.size > 0, 'card loaded');
  await flushTurns();
  return { shell, hass, card, observers, root: card.shadowRoot, window: shell.window };
}

const unavailable = count => Object.fromEntries(Array.from({ length: count }, (_, i) => [`automation.broken_${i}`,
  { entity_id: `automation.broken_${i}`, state: 'unavailable', attributes: { id: `broken_${i}`, friendly_name: `Broken ${i}` } }]));

test('1: tab labels that do not fit the card width switch to the tab picker; they fit again, the row returns', async t => {
  const f = await mount(t);
  const resize = width => {
    const observer = f.observers.find(item => item.targets.has(f.card));
    observer.callback([{ target: f.card, contentRect: { width } }]);
  };
  const layout = (scrollWidth, clientWidth) => {
    const nav = f.root.querySelector('.tabs');
    Object.defineProperty(nav, 'scrollWidth', { configurable: true, get: () => scrollWidth });
    Object.defineProperty(nav, 'clientWidth', { configurable: true, get: () => clientWidth });
  };
  layout(420, 331); resize(331);
  assert.equal(f.root.querySelector('.tabs').hidden, true, 'a 331 px card whose labels need 420 px uses the picker');
  assert.equal(f.root.querySelector('.aa-tab-picker').hidden, false);
  layout(420, 600); resize(600);
  assert.equal(f.root.querySelector('.tabs').hidden, false, 'labels fit: the tab row is back');
  assert.equal(f.root.querySelector('.aa-tab-picker').hidden, true);
  const css = f.root.querySelector('style').textContent;
  assert.match(css, /\.tabs \.tab-btn \{ flex:1 0 auto !important;min-width:max-content !important; \}/, 'a tab never shrinks under its label');
});

test('2: chart axis names are shortened at the end to half the chart width; the full name stays for the tooltip', async t => {
  const f = await mount(t);
  const { aaAxisLabelCallback, aaFitLabel } = helpers();
  const measure = text => text.length * 7;
  const name = 'Baby Monitor - Posture fast Qwen detector for the night';
  const scale = width => ({ getLabelForValue: () => name, chart: { width }, options: { ticks: { font: { size: 12 }, padding: 3 } },
    ctx: { save() {}, restore() {}, font: '', measureText: text => ({ width: measure(text) }) } });
  for (const width of [340, 390, 430, 900]) {
    const label = aaAxisLabelCallback.call(scale(width), 0);
    assert.ok(measure(label) <= width / 2 - 17, `${width}: "${label}" fits the axis`);
    if (label !== name) {
      assert.ok(label.endsWith('…'), `${width}: shortened at the end`);
      assert.ok(name.startsWith(label.slice(0, -1).trimEnd()), `${width}: the start of the name is kept`);
    }
  }
  assert.equal(aaFitLabel('Kitchen', 200, measure), 'Kitchen', 'a short name is unchanged');
  // The chart gets full names (tooltip title) and the fitting tick callback.
  let config = null;
  f.card._chartJsLoaded = true;
  f.card._traceStatsCapability = { status: 'available' };
  f.card._aaChartModelsV3 = { 'top-auto': { title: 'Retained runs', rows: [{ id: 'a', label: name, value: 3 }] } };
  f.card.shadowRoot.innerHTML += '<canvas id="top-automations-chart"></canvas>';
  f.card._upsertChartV52 = (key, id, value) => { config = value; };
  f.card._getComputedColors = () => ({ primary: '#000', secondary: '#111' });
  f.card._drawTopAutomationsChart();
  assert.deepEqual(config.data.labels, [name]);
  assert.equal(config.options.scales.y.ticks.callback.name, 'aaAxisLabelCallback');
  assert.ok(config.options.scales.y.ticks.callback.call(scale(390), 0).endsWith('…'), 'the shipped callback shortens');
});

test('3: unavailable banner and counts use the right plural form', async t => {
  const pick = helpers().aaPluralPick;
  const pl = { one: 'automatyzacja ma', few: 'automatyzacje mają', many: 'automatyzacji ma' };
  assert.deepEqual([1, 2, 4, 5, 12, 14, 22, 25, 112, 0].map(n => pick(pl, n, 'pl')),
    ['automatyzacja ma', 'automatyzacje mają', 'automatyzacje mają', 'automatyzacji ma', 'automatyzacji ma', 'automatyzacji ma',
      'automatyzacje mają', 'automatyzacji ma', 'automatyzacji ma', 'automatyzacji ma']);
  for (const [language, count, text] of [
    ['en', 1, /^1 automation has an unavailable or unknown state\./], ['en', 3, /^3 automations have an unavailable or unknown state\./],
    ['pl', 1, /^1 automatyzacja ma stan niedostępny lub nieznany\./], ['pl', 3, /^3 automatyzacje mają stan niedostępny lub nieznany\./],
    ['pl', 5, /^5 automatyzacji ma stan niedostępny lub nieznany\./]]) {
    const f = await mount(t, { language, extra: unavailable(count) });
    const banner = f.root.querySelector('.unavailable-banner span').textContent.replace(/\s+/g, ' ').trim();
    assert.match(banner, text, `${language} ${count}`);
  }
});

test('4: timeline step labels are readable words in the card language with the full label as a tooltip', async t => {
  const f = await mount(t, { language: 'pl' });
  const { aaStepLabel } = helpers();
  assert.equal(aaStepLabel('trigger/4', 'pl'), 'Wyzwalacz 5');
  assert.equal(aaStepLabel('condition/0', 'pl'), 'Warunek 1');
  assert.equal(aaStepLabel('action/1/repeat/sequence/0/choose/1/conditions/0', 'pl'), 'Akcja 2 › powtórz › krok 1 › opcja 2 › warunek 1');
  assert.equal(aaStepLabel('action/0/repeat/sequence/1', 'en'), 'Action 1 › repeat › step 2');
  const html = f.card._renderTimelineSteps({ nodes: [{ path: 'action/1/repeat/sequence/0/choose/1/conditions/0', status: 'pass', offset_ms: 1 }] });
  assert.match(html, /<span class="tl-path" title="Akcja 2 › powtórz › krok 1 › opcja 2 › warunek 1">Akcja 2 › powtórz › krok 1 › opcja 2 › warunek 1<\/span>/);
  assert.doesNotMatch(html, /Action|repeat\/sequence/);
});

test('5 + 8: Polish hint says "Ślady", no restart claim; intro is plain sentences in both languages', async t => {
  const pl = await mount(t, { language: 'pl' });
  const plText = pl.root.textContent;
  assert.match(plText, /Ślady są dostępne tylko dla administratora/);
  assert.doesNotMatch(plText, /Trace są|\btras(y|ach)?\b|czyszczone po restarcie/);
  assert.match(pl.root.querySelector('.intro-headline').textContent, /Znajdź wolne, nieudane i podejrzane automatyzacje\./);
  const en = await mount(t, { language: 'en' });
  assert.doesNotMatch(en.root.textContent, /cleared on restart/);
  assert.match(en.root.querySelector('.intro-headline').textContent, /Find slow, failing and suspicious automations\./);
  assert.doesNotMatch(en.root.querySelector('.intro-banner').textContent, / \+ |avg /);
});

test('6: no internal source ids in any tab, administrator or household, English or Polish', async t => {
  for (const language of ['en', 'pl']) for (const admin of [true, false]) {
    const f = await mount(t, { language, admin });
    for (const tab of ['overview', 'performance', 'optimization', 'timeline']) {
      f.card.setActiveTab(tab); await flushTurns();
      assert.doesNotMatch(f.root.textContent, /home_assistant\.[a-z_]+/, `${language} ${admin ? 'admin' : 'household'} ${tab}`);
    }
    f.card.setActiveTab('performance'); await flushTurns();
    // A household member has no configuration data, so no source line at all (second review).
    if (admin) assert.match(f.root.textContent, language === 'pl' ? /Źródło: konfiguracja automatyzacji w Home Assistant/ : /Source: automation configuration in Home Assistant/);
  }
});

test('7: household gets no stored_traces hint and no "load statistics" action; one page has no page row', async t => {
  for (const language of ['en', 'pl']) {
    const disabled = { 'automation.off': { entity_id: 'automation.off', state: 'off', attributes: { id: 'off', friendly_name: 'Off' } } };
    const household = await mount(t, { language, admin: false, extra: disabled, config: { show_disabled: true } });
    assert.equal(household.root.querySelector('#trace-storage-notice'), null, `${language}: no administrator hint`);
    for (const tab of ['overview', 'performance', 'optimization']) {
      household.card.setActiveTab(tab); await flushTurns();
      assert.doesNotMatch(household.root.textContent, /Load trace statistics|Wczytaj statystyki śladów|too few runs|zbyt mało uruchomień/, `${language} ${tab}`);
    }
    assert.match(household.root.textContent, language === 'pl' ? /Statystyki śladów są dostępne dla administratora Home Assistanta\./ : /Trace statistics are available to Home Assistant administrators\./);
    assert.equal(household.root.querySelectorAll('.pagination').length, 0, `${language}: no page row for one disabled automation`);
    const admin = await mount(t, { language, extra: disabled, config: { show_disabled: true } });
    assert.ok(admin.root.querySelector('#trace-storage-notice'), `${language}: the administrator keeps the hint`);
    admin.card.setActiveTab('optimization'); await flushTurns();
    assert.equal(admin.root.querySelectorAll('.pagination').length, 0, `${language}: administrator, one page, no page row`);
  }
});

// Second review (on 2571720): relative times, role-limited source lines and tiles.
test('9: one locale-aware relative time: "przed chwilą", "2 min temu", "1 godz. temu", "wczoraj" / "just now", "2 minutes ago"', async t => {
  const { aaRelativeTime } = helpers();
  assert.equal(typeof aaRelativeTime, 'function');
  const now = new Date(2026, 11, 19, 12, 0, 0).getTime();
  const ago = ms => new Date(now - ms);
  const cases = [[30e3, 'przed chwilą', 'just now'], [2 * 60e3, '2 min temu', '2 minutes ago'], [61 * 60e3, '1 godz. temu', '1 hour ago'],
    [5 * 3600e3, '5 godz. temu', '5 hours ago'], [26 * 3600e3, 'wczoraj', 'yesterday'], [4 * 86400e3, '4 dni temu', '4 days ago']];
  for (const [ms, pl, en] of cases) {
    assert.equal(aaRelativeTime(ago(ms), 'pl', 'przed chwilą', now), pl);
    assert.equal(aaRelativeTime(ago(ms), 'en', 'just now', now), en);
  }
  assert.equal(aaRelativeTime(ago(10 * 86400e3), 'pl', 'przed chwilą', now), null, 'a week or more is shown as a date');
  for (const language of ['pl', 'en']) {
    const { shell } = shellWithObserver(t);
    const hass = createHassFixture({ label: 'times', lastTriggered: '2026-08-31T09:58:00.000Z' });
    hass.language = language;
    const card = shell.mount(hass, { auto_refresh: false, show_support: false });
    await waitFor(() => !card._loadingInProgress && card.automationStats.size > 0, 'card loaded');
    await flushTurns();
    const text = card.shadowRoot.textContent;
    assert.doesNotMatch(text, /\b\d+[smhd] (?:temu|ago)\b/, `${language}: no "2m temu" / "0s ago" abbreviations`);
    assert.match(card.shadowRoot.querySelector('[data-aa-last-updated]').textContent, language === 'pl' ? /Ostatnia aktualizacja: przed chwilą/ : /Last updated: just now/);
    assert.match(text, language === 'pl' ? /2 min temu/ : /2 minutes ago/);
  }
});

test('10: household: no source or read-time line and no chart controls without data; administrators keep the chart, no "Source: —"', async t => {
  for (const language of ['pl', 'en']) {
    const household = await mount(t, { language, admin: false });
    for (const tab of ['overview', 'performance']) {
      household.card.setActiveTab(tab); await flushTurns();
      const text = household.root.textContent;
      assert.doesNotMatch(text, /(?:Źródło|Source): —|(?:Odczyt|Read): —/, `${language} ${tab}`);
      for (const section of household.root.querySelectorAll('[data-aa-chart]')) {
        assert.equal(section.querySelector('.aa-chart-source, .aa-chart-controls, .aa-chart-caption'), null, `${language} ${tab} ${section.dataset.aaChart}: only the neutral text`);
        assert.ok(section.classList.contains('chart-unavailable-card'), `${language} ${tab} ${section.dataset.aaChart}: no empty chart height`);
        assert.match(section.querySelector('.chart-empty').textContent, language === 'pl' ? /administrator/i : /administrator/i);
      }
    }
    const admin = await mount(t, { language });
    assert.doesNotMatch(admin.root.textContent, /(?:Źródło|Source): —/, `${language}: no empty source line for an administrator either`);
    assert.ok(admin.root.querySelector('[data-aa-chart="top-auto"] .aa-chart-controls'), `${language}: the administrator keeps chart controls`);
  }
});

test('11: household gets no tile whose value only their role hides; three overview tiles stay balanced', async t => {
  for (const language of ['pl', 'en']) {
    const household = await mount(t, { language, admin: false });
    const tiles = () => [...household.root.querySelectorAll('.stats .stat-value, .opt-stat-value')].map(node => node.textContent.trim());
    assert.equal(household.root.querySelector('#aa-trace-errors-value'), null, `${language}: no trace-errors tile`);
    assert.equal(household.root.querySelectorAll('.stats.aa-stats-3 > .stat').length, 3);
    assert.ok(!tiles().includes('—'), `${language} overview: ${tiles()}`);
    for (const tab of ['performance', 'optimization']) {
      household.card.setActiveTab(tab); await flushTurns();
      assert.ok(!tiles().includes('—'), `${language} ${tab}: ${tiles()}`);
    }
    assert.equal(household.root.querySelectorAll('.opt-stat').length, 2, `${language}: disabled and inactive remain`);
    const css = household.root.querySelector('style').textContent;
    assert.match(css, /\.stats\.aa-stats-3 \{ display:flex !important;flex-wrap:wrap; \}/);
    const admin = await mount(t, { language });
    assert.equal(admin.root.querySelectorAll('.stats > .stat').length, 4, `${language}: the administrator keeps four tiles`);
    assert.ok(admin.root.querySelector('#aa-trace-errors-value'));
  }
});
