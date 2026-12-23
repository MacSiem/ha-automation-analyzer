// 5.3.5 (named exceptions to the byte-for-byte goldens): display fixes that
// intentionally change text or remove an element. Applied to the older golden
// markup so everything else must still match byte for byte.
// - plain intro sentences; no "cleared on restart" claim (Home Assistant keeps
//   traces across restarts); Polish "Trasy", not "Trace";
// - chart sources in plain words instead of internal ids;
// - household: no stored_traces administrator hint and empty states without an
//   action they cannot take;
// - no page row when every page size shows all items on one page;
// - readable timeline step labels with the full label as a tooltip;
// - grammatical count for unavailable automations.
// 5.3.6: grammatical number of automations in the header; Polish "ślady" as in
//   Home Assistant instead of "trasy"; no praise while the traces are unread
//   (an excellent score from states alone); the one-day filter says 24 hours;
//   the Timeline picker names the time first, so a narrow one never cuts it;
//   the dot of a row says what it means.
const TEXT = [
  ['Surface slow / failing / suspicious automations.', 'Find slow, failing and suspicious automations.'],
  ['<li>Overview shows total + health score + top failing.</li><li>Performance tab ranks by avg runtime.</li><li>Optimization tab suggests improvements (loops, redundant triggers).</li>',
    '<li>Automations shows how many automations you have, a health score and the most common errors.</li><li>Performance sorts automations by their average run time.</li><li>Optimization suggests improvements, such as loops and unnecessary triggers.</li>'],
  ['Sprawdź wolne automatyzacje i błędy.', 'Znajdź wolne, nieudane i podejrzane automatyzacje.'],
  ['<li>Przegląd pokazuje liczbę automatyzacji', '<li>Automatyzacje pokazują liczbę automatyzacji'],
  ['Traces are <strong>cleared on restart</strong>. You can', 'Older runs are then not shown. You can'],
  ['Trasy są <strong>czyszczone po restarcie</strong> HA. Limit', 'Starsze uruchomienia nie są wtedy widoczne. Limit'],
  ['ℹ️ Trace są dostępne', 'ℹ️ Trasy są dostępne'],
  ['Source: home_assistant.aa_trace_summary_v1', 'Source: automation traces kept by Home Assistant'],
  ['Source: home_assistant.trace_ws_v1', 'Source: automation traces kept by Home Assistant'],
  ['Source: home_assistant.automation_configuration', 'Source: automation configuration in Home Assistant'],
  ['Źródło: home_assistant.aa_trace_summary_v1', 'Źródło: zachowane trasy automatyzacji w Home Assistant'],
  ['Źródło: home_assistant.trace_ws_v1', 'Źródło: zachowane trasy automatyzacji w Home Assistant'],
  ['Źródło: home_assistant.automation_configuration', 'Źródło: konfiguracja automatyzacji w Home Assistant'],
  ['<span>1 automations</span>', '<span>1 automation</span>'],
  ['<span>1 automatyzacji</span>', '<span>1 automatyzacja</span>'],
  ['<span>2 automatyzacji</span>', '<span>2 automatyzacje</span>'],
  ['Pozostałe karty pokazują', 'Pozostałe zakładki pokazują'],
  ['<div class="health-circle excellent">', '<div class="health-circle neutral">'],
  ['<div class="health-label">Excellent</div>', '<div class="health-label">Errors not checked</div>'],
  ['<div class="health-label">Doskonały</div>', '<div class="health-label">Błędy niesprawdzone</div>'],
  ['<div class="health-label">Based on states and available data</div>', '<div class="health-label">Based on states only: traces have not been read</div>'],
  ['<div class="health-label">Na podstawie stanów i dostępnych danych</div>', '<div class="health-label">Tylko na podstawie stanów: śladów nie odczytano</div>'],
  ['<option value="1">Today</option>', '<option value="1">Last 24 hours</option>'],
  ['<option value="1">Dziś</option>', '<option value="1">Ostatnie 24 h</option>'],
  ['</b> automations have an unavailable or unknown state.', '</b> automation has an unavailable or unknown state.', /<b>1<\/b> automations have/],
  ['</b> automatyzacji ma stan niedostępny lub nieznany.', '</b> automatyzacja ma stan niedostępny lub nieznany.', /<b>1<\/b> automatyzacji ma/]
];
const HOUSEHOLD_EMPTY = {
  en: ['Load trace statistics in Performance or Optimization to compare retained executions.', 'Load trace statistics to see retained executions from the last 14 days.',
    'Load trace statistics to evaluate timings and errors in retained executions.', 'No execution time data — too few runs with complete data'],
  pl: ['Wczytaj statystyki tras w zakładce Wydajność lub Optymalizacja, aby porównać zachowane wykonania.', 'Wczytaj statystyki tras, aby zobaczyć zachowane wykonania z ostatnich 14 dni.',
    'Wczytaj statystyki tras, aby ocenić czasy i błędy w zachowanych wykonaniach.', 'Brak danych o czasach wykonania — zbyt mało uruchomień z pełnymi danymi']
};
const HOUSEHOLD_EMPTY_TEXT = { en: 'Trace statistics are available to Home Assistant administrators.', pl: 'Statystyki tras są dostępne dla administratora Home Assistanta.' };
const TRACE_NOTICE = /\n\s*<div class="trace-notice-global" id="trace-storage-notice">[\s\S]*?<button class="trace-notice-dismiss"[^>]*>×<\/button>\n\s*<\/div>\n\s*/;
const SINGLE_PAGE = /\n\s*<div class="pagination">\n\s*<div class="pagination-nav">[\s\S]*?<span class="pagination-info">\d+ \/ 1 \(([1-9]|10)\)<\/span>[\s\S]*?<\/select>\n\s*<\/div>/g;
const TL_PATH = /<span class="tl-path">([^<]*)<\/span>/g;

const STEP_WORDS = {
  pl: { Trigger: 'Wyzwalacz', Condition: 'Warunek', Action: 'Akcja', conditions: 'warunek', sequence: 'krok', repeat: 'powtórz', choose: 'opcja', default: 'domyślnie', then: 'wtedy', else: 'w przeciwnym razie', parallel: 'równolegle', if: 'jeśli', while: 'dopóki', until: 'aż do' },
  en: { Trigger: 'Trigger', Condition: 'Condition', Action: 'Action', conditions: 'condition', sequence: 'step', repeat: 'repeat', choose: 'option', default: 'default', then: 'then', else: 'else', parallel: 'parallel', if: 'if', while: 'while', until: 'until' }
};
// Old label "Action 1 › repeat/sequence/0" → new "Action 1 › repeat › step 1".
function stepLabel(old, lang) {
  const words = STEP_WORDS[lang];
  const [head, rest] = old.split(' › ');
  const [type, number] = head.split(' ');
  const out = [number ? `${words[type] ?? type} ${number}` : (words[type] ?? type)];
  if (rest) for (const part of rest.split('/')) {
    if (/^\d+$/.test(part) && out.length && !/ \d+$/.test(out[out.length - 1])) out[out.length - 1] += ` ${Number(part) + 1}`;
    else out.push(/^\d+$/.test(part) ? String(Number(part) + 1) : (words[part] ?? part));
  }
  return out.join(' › ');
}

const TRACES_PL = [['ostatnią trasę', 'ostatni ślad'], ['zachowanej trasy', 'zachowanego śladu'], ['Pobieranie trasy', 'Pobieranie śladu'],
  ['Trasy', 'Ślady'], ['trasy', 'ślady'], ['trasach', 'śladach'], ['tras', 'śladów']];
const traces536 = html => TRACES_PL.reduce((out, [from, to]) => out.replace(new RegExp(`(?<![\\p{L}])${from}(?![\\p{L}])`, 'gu'), to), html);

export function apply535Copy(html, options) { return traces536(copy535(html, options)); }
function copy535(html, { household = false, lang } = {}) {
  const pl = lang ? lang === 'pl' : /Automatyzacje|automatyzacji/.test(html);
  let out = html;
  for (const [from, to, guard] of TEXT) {
    if (guard) { if (guard.test(out)) out = out.split(from).join(to); }
    else out = out.split(from).join(to);
  }
  if (household) {
    out = out.replace(TRACE_NOTICE, '\n        \n        ');
    for (const text of HOUSEHOLD_EMPTY[pl ? 'pl' : 'en']) out = out.split(text).join(HOUSEHOLD_EMPTY_TEXT[pl ? 'pl' : 'en']);
  }
  out = out.replace(SINGLE_PAGE, '');
  // Second review: one locale-aware relative time; no source line without a
  // source; no tile whose value only the household role hides.
  out = out.replace(/<p class="aa-chart-source">(?:Source|Źródło): —<br>[^<]*<\/p>/g, '');
  const plural = (n, one, other) => `${n} ${n === 1 ? one : other}`;
  out = out.replace(/\b(\d+)m ago\b/g, (_, n) => `${plural(+n, 'minute', 'minutes')} ago`)
    .replace(/\b(\d+)h ago\b/g, (_, n) => `${plural(+n, 'hour', 'hours')} ago`)
    .replace(/\b(\d+)d ago\b/g, (_, n) => +n === 1 ? 'yesterday' : `${n} days ago`)
    .replace(/\b(\d+)m temu\b/g, '$1 min temu').replace(/\b(\d+)h temu\b/g, '$1 godz. temu')
    .replace(/\b(\d+)d temu\b/g, (_, n) => +n === 1 ? 'wczoraj' : +n === 2 ? 'przedwczoraj' : `${n} dni temu`);
  if (household) {
    out = out.replace(/\n\s*<div class="stat">\n\s*<div class="stat-value" id="aa-trace-errors-value">—<\/div>\n\s*<div class="stat-label">[^<]*<\/div>\n\s*<\/div>/, '\n          ')
      .replace('<div class="stats">', '<div class="stats aa-stats-3">')
      .replace(/<section class="card aa-measured-chart"( data-aa-chart="[^"]*"[^>]*>\n\s*<h2 class="card-title">[^<]*<\/h2>(?:(?!<\/section>)[\s\S])*?\n\s*<div class="chart-empty">)/g,
        '<section class="card aa-measured-chart chart-unavailable-card"$1')
      .replace(/(<section class="card aa-measured-chart chart-unavailable-card" data-aa-chart="[^"]*"[^>]*>\n\s*<h2 class="card-title">[^<]*<\/h2>)(?:(?!<\/section>)[\s\S])*?\n\s*(<div class="chart-empty">[^<]*<\/div>)\s*<\/section>/g,
        '$1\n      $2\n    </section>');
  }
  out = out.replace(/(<select[^>]*id="tl-auto-select"[\s\S]*?<\/select>)/, select => select.replace(/(<option value="automation\.[^>]*>)(.*) \(([^()]*)\)(<\/option>)/g, '$1$3 · $2$4'));
  const dots = pl ? { on: 'Włączona', off: 'Wyłączona', error: 'Błędy w śladach' } : { on: 'Enabled', off: 'Disabled', error: 'Errors in traces' };
  out = out.replace(/<span class="auto-state-dot (on|off|error)"><\/span>/g, (_, kind) => `<span class="auto-state-dot ${kind}" role="img" aria-label="${dots[kind]}" title="${dots[kind]}"></span>`);
  out = out.replace(TL_PATH, (_, label) => {
    const next = stepLabel(label, pl ? 'pl' : 'en');
    return `<span class="tl-path" title="${next}">${next}</span>`;
  });
  return out;
}
