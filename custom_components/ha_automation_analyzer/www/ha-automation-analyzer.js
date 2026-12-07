/* HA Tools split — ha-automation-analyzer v5.3.2 — single-tool standalone repo */
(function() {
'use strict';
// 5.3.2: new text (Repairs instead of removing the resource first), so a notice
// closed in 5.3.1 (v2) is shown once more while a second copy still loads.
const _migrationKey = 'ha-automation-analyzer-migration-notice-v3-dismissed';
// 5.3.2: the card-only notice is closed separately from the double-load notice.
const _cardOnlyKey = 'ha-automation-analyzer-card-only-notice-v1-dismissed';
function _noticeDismissed(key) { try { return localStorage.getItem(key) === '1'; } catch (_) { return false; } }
// 5.3.2: the notices are for administrators only. With the integration installed,
// the double-load notice shows while a copy of the card still loads from outside the
// integration: a Dashboard (HACS plugin) resource under /hacsfiles or
// /local/community, a manual /local copy, or a wrapper module that loads one. The
// integration serves its own copy at /ha_automation_analyzer/ha-automation-analyzer.js.
// Loaded scripts and the browser's resource timing entries are read; no request is
// made. Without the integration the card-only notice points to the migration steps.
const _AA_CARD_FILE = 'ha-automation-analyzer.js';
const _AA_OWN_CARD_PATH = '/ha_automation_analyzer/' + _AA_CARD_FILE;
const _AA_README_MIGRATE_EN = 'https://github.com/MacSiem/ha-automation-analyzer#migrating-from-the-dashboard-card-only-install--no-downtime';
const _AA_README_MIGRATE_PL = 'https://github.com/MacSiem/ha-automation-analyzer#migracja-z-instalacji-dashboard-sama-karta--bez-przerwy';
// Returns the path of the first copy loaded from outside the integration, or ''.
function _aaForeignCardCopy(doc) {
  const urls = [];
  try { for (const script of doc.querySelectorAll('script[src]')) urls.push(script.src); } catch (_) {}
  try { for (const entry of doc.defaultView.performance.getEntriesByType('resource')) urls.push(entry.name); } catch (_) {}
  for (const url of urls) {
    let path = '';
    try { path = decodeURIComponent(new URL(url, doc.baseURI).pathname); } catch (_) { continue; }
    if (path.split('/').pop() === _AA_CARD_FILE && path !== _AA_OWN_CARD_PATH) return path;
  }
  return '';
}
function _aaNoticeBox(kind, text, label) {
  // The close button sits in the top corner; the text keeps clear of it.
  return `<div class="migration-notice" data-notice="${kind}" role="status" style="position:relative;padding:12px 16px;padding-inline-end:52px;margin:8px;border-radius:8px;background:var(--secondary-background-color,#eee);color:var(--primary-text-color,#222)">${text}<button type="button" class="migration-dismiss" data-notice="${kind}" aria-label="${label}" style="position:absolute;top:2px;inset-inline-end:2px;min-width:44px;min-height:44px;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;font:inherit;font-size:20px;line-height:1;cursor:pointer">×</button></div>`;
}
// A link inside running text: inline, exempt from the 44 px control size so the lines keep their spacing.
function _aaNoticeLink(href, text, external) {
  return `<a class="migration-link" href="${href}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''} style="display:inline;min-height:0 !important;min-width:0 !important;color:var(--primary-color,#03a9f4)">${text}</a>`;
}
function _migrationNotice(card) {
  const hass = card._hass;
  if (hass?.user?.is_admin !== true || hass.user.is_active === false) return '';
  const pl = card._lang === 'pl';
  const components = hass.config?.components;
  if (Array.isArray(components) && !components.includes('ha_automation_analyzer')) {
    if (card._cardOnlyDismissed || _noticeDismissed(_cardOnlyKey)) return '';
    const link = _aaNoticeLink(pl ? _AA_README_MIGRATE_PL : _AA_README_MIGRATE_EN, pl ? 'Migracja z instalacji Dashboard bez przerwy' : 'Migrating from the Dashboard install with no downtime', true);
    const text = pl
      ? `Integracja Automation Analyzer nie jest zainstalowana – HACS zainstalował tylko kartę. Karta działa dalej; kroki są w README: „${link}”.`
      : `The Automation Analyzer integration is not installed – HACS installed only the card. The card keeps working; see “${link}” in the README.`;
    return _aaNoticeBox('card-only', text, pl ? 'Ukryj informację o instalacji' : 'Dismiss installation notice');
  }
  // Only with the integration installed: it serves the card itself, so a second copy is the one to switch.
  if (!Array.isArray(components) || card._migrationDismissed || _noticeDismissed(_migrationKey)) return '';
  const path = _aaForeignCardCopy(card.ownerDocument || document);
  if (!path) return '';
  const code = `<code style="overflow-wrap:anywhere">${_esc(path)}</code>`;
  const repairs = _aaNoticeLink('/config/repairs', pl ? 'Ustawienia → Naprawy' : 'Settings → Repairs', false);
  const text = pl
    ? `Karta Automation Analyzer ładuje się też z ${code}. Otwórz ${repairs} i wybierz „Przełącz zasób Automation Analyzer” – karty działają dalej. Potem usuń wpis Dashboard w HACS.`
    : `The Automation Analyzer card also loads from ${code}. Open ${repairs} and select “Switch the Automation Analyzer resource” – your cards keep working. Then remove the Dashboard entry in HACS.`;
  return _aaNoticeBox('double-load', text, pl ? 'Ukryj informację o migracji' : 'Dismiss migration notice');
}
function _bindMigrationNotice(card) {
  card.shadowRoot.querySelector('.migration-dismiss')?.addEventListener('click', event => {
    const cardOnly = event.currentTarget.dataset.notice === 'card-only';
    if (cardOnly) card._cardOnlyDismissed = true; else card._migrationDismissed = true;
    try { localStorage.setItem(cardOnly ? _cardOnlyKey : _migrationKey, '1'); } catch (_) {}
    card.shadowRoot.querySelector('.migration-notice')?.remove();
  });
}


// BEGIN HA TOOLS UI V3 source-sha256=029c06206e55abad9aa09dfcf65bb13027ec24ce6a0bfacc45a938891b27254e
// HA Tools v3: vendored inside each consumer's own closure, never a window API.
function createUiV3({ language = 'en' } = {}) {
  const pl = String(language).startsWith('pl');
  const states = {
    success: ['Success', 'Sukces', '✓'],
    partial: ['Partial', 'Częściowo', '½'],
    unconfirmed: ['Unconfirmed', 'Niepotwierdzony', '?'],
    error: ['Error', 'Błąd', '✕'],
    not_checked: ['Not checked', 'Nie sprawdzono', '–'],
    no_data: ['No data', 'Brak danych', '∅'],
  };
  const status = (value) => {
    const code = typeof value === 'string' && Object.hasOwn(states, value) ? value : 'not_checked';
    const row = states[code];
    return { code, label: row[pl ? 1 : 0], icon: row[2], countsAsSuccess: code === 'success' };
  };
  const statusHtml = (value) => {
    const result = status(value);
    return `<span class="ht-result-state ht-result-state--${result.code}" data-result-state="${result.code}"><span aria-hidden="true">${result.icon}</span> ${result.label}</span>`;
  };
  const css = `
.ht-result-state { display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border:1px solid currentColor;border-radius:6px;font-size:12px;line-height:1.4;white-space:normal; }
.ht-result-state--success { color:#237b3d;background:rgba(35,123,61,.10); }
.ht-result-state--partial { color:#966400;background:rgba(150,100,0,.10); }
.ht-result-state--unconfirmed { color:#ad5200;background:rgba(173,82,0,.10); }
.ht-result-state--error { color:#c32b2b;background:rgba(195,43,43,.10); }
.ht-result-state--not_checked,.ht-result-state--no_data { color:var(--secondary-text-color,#666);background:transparent; }
.ht-result-state--no_data { border-style:dashed; }
:host(.bento-dark) .ht-result-state--success { color:#81cf99; }
:host(.bento-dark) .ht-result-state--partial { color:#efd080; }
:host(.bento-dark) .ht-result-state--unconfirmed { color:#ffb97b; }
:host(.bento-dark) .ht-result-state--error { color:#ff9999; }
`;
  return { status, statusHtml, css };
}
// END HA TOOLS UI V3
// BEGIN HA TOOLS EXPORT V3 source-sha256=bae4197cb254a7e24affbf90f029833127c5ba09b5b96f876a6fd8112f816a3d
/**
 * W6 export dialog. Pure ES module; vendor this factory INSIDE each consumer's
 * own IIFE (remove only the `export` keyword). Never attach it to window.
 * Construction is inert. open() appends only its own container to root.
 *
 * Required dependency injection:
 * root: Element/ShadowRoot; getLanguage(): 'pl'|'en'; createUiV3: existing W4 factory.
 * getContext(): {role,userId,connectionId,datasetId,revision,connected,canExport,
 *                sourceConfirmed}. Identities/revision are nonempty scalar values;
 * bump revision monotonically for source/filter/selection/identity changes,
 * including a restored source; never reuse an old revision. Never return tokens or data.
 * policy: {id,allowlistedFields:string[],neverInclude:[tokens,users,addresses,raw_config]}.
 * formats: explicit subset of ['json','csv','txt']; defaults must be explicit valid choices.
 * buildPayload({context,draft,policy,signal}): read-only, Promise or sync result:
 * {serialized:string,confirmed:true,sourceConfirmed:true,status:'success'|'partial',
 *  included:string[],excluded:string[],sourceLimit:string}.
 * Included/Excluded/sourceLimit describe the REVIEWED CONSUMER policy and actual
 * source limitations in the current language. The consumer MUST explicitly select
 * allowed fields, exclude tokens/users/addresses/raw configuration under EVERY
 * private opt-in, and sanitize CSV formula cells where applicable. A generic
 * recursive export/redactor of arbitrary raw state/config is NOT a valid consumer.
 * This factory cannot inspect or truthfully sanitize an unknown arbitrary schema.
 * For partial reports the consumer also encodes the partial status, inclusion
 * scope and source limitations IN its allowlisted file schema, not only UI text.
 * performDownload({serialized,blob,filename,format,context,signal}): explicit Save
 * only. Return {outcome:'initiated'|'saved'|'unknown'}; 'saved' requires actual
 * adapter confirmation, never infer disk persistence from an anchor click.
 * Optional clock(): monotonic milliseconds; setTimer(fn,ms), clearTimer(handle).
 *
 * Returned API: open({opener}), cancel(), contextChanged(), destroy(). Every open
 * resets private consent. contextChanged() discards bytes/consent immediately;
 * owner also calls cancel/destroy on disconnect. Save ALWAYS rechecks context.
 * One preview on open, explicit Refresh thereafter; bounded 10s, no automatic
 * retries/downloads/persistence. AbortSignal is advisory; late results are ignored.
 */
function createExportDialog(options) {
  const { root, getContext, getLanguage, createUiV3, buildPayload, performDownload,
    clock = () => globalThis.performance.now(), setTimer = (fn, ms) => globalThis.setTimeout(fn, ms),
    clearTimer = id => globalThis.clearTimeout(id), defaultFormat, defaultFilename } = options || {};
  const allowedFormats = ['json', 'csv', 'txt', 'yaml'];
  const excludedCategories = ['tokens', 'users', 'addresses', 'raw_config'];
  const strings = value => Array.isArray(value) && value.length > 0 && value.every(v => typeof v === 'string' && v.trim());
  if (!root?.append || !root.ownerDocument || [getContext, getLanguage, createUiV3, buildPayload, performDownload, clock, setTimer, clearTimer].some(fn => typeof fn !== 'function')) {
    throw new TypeError('root and injected getContext/getLanguage/createUiV3/buildPayload/performDownload/clock/timers are required');
  }
  const suppliedPolicy = options.policy;
  if (!suppliedPolicy || typeof suppliedPolicy.id !== 'string' || !suppliedPolicy.id.trim() || !strings(suppliedPolicy.allowlistedFields) || !strings(suppliedPolicy.neverInclude) || excludedCategories.some(key => !suppliedPolicy.neverInclude.includes(key))) {
    throw new TypeError('Explicit reviewed consumer policy with allowlistedFields and neverInclude is required');
  }
  const policy = Object.freeze({ id: suppliedPolicy.id, allowlistedFields: Object.freeze([...suppliedPolicy.allowlistedFields]), neverInclude: Object.freeze([...suppliedPolicy.neverInclude]) });
  if (!strings(options.formats) || options.formats.some(f => !allowedFormats.includes(f)) || new Set(options.formats).size !== options.formats.length || !options.formats.includes(defaultFormat) || typeof defaultFilename !== 'string') {
    throw new TypeError('Explicit formats/defaultFormat/defaultFilename are required');
  }
  const formats = Object.freeze([...options.formats]);
  const doc = root.ownerDocument;
  const mime = { json: 'application/json;charset=utf-8', csv: 'text/csv;charset=utf-8', txt: 'text/plain;charset=utf-8', yaml: 'application/yaml;charset=utf-8' };
  const copy = {
    en: { title: 'Export', filename: 'Filename', format: 'Format', private: 'Include reviewed private fields (this export only)', included: 'Included in the file', excluded: 'Excluded from the file', source: 'Source and limits', preview: 'Exact file content', save: 'Save', refresh: 'Refresh preview', cancel: 'Cancel', busy: 'Building preview… Save waits for confirmed bytes.', changed: 'Choices changed. Refresh preview before Save.', context: 'Source or access changed. Review the source and refresh preview.', unavailable: 'Source unavailable or unconfirmed. Reconnect or confirm the source, then refresh.', invalidFormat: 'Choose an allowed format: JSON, CSV, TXT or YAML as offered.', invalidName: 'Use a basename of 1–128 characters: no paths, control characters, reserved names or leading/trailing spaces.', extension: 'Filename must end with the selected extension. Edit the filename, then refresh.', timeout: 'Preview exceeded 10 seconds. Check the source and explicitly refresh.', buildError: 'Could not build a confirmed preview. Check the source and refresh.', unconfirmed: 'Bytes or source metadata are unconfirmed. Confirm the source and refresh.', noData: 'No confirmed file content. Select available data and refresh.', saving: 'Handing off the confirmed preview… Wait for the adapter result.', initiated: 'Download initiated. Saving to the filesystem is not confirmed. Refresh only for a new export intent.', saved: 'Save confirmed by the download adapter.', unknown: 'Download result unconfirmed. Check the previous attempt before explicitly refreshing for a new export intent.' },
    pl: { title: 'Eksport', filename: 'Nazwa pliku', format: 'Format', private: 'Dołącz sprawdzone pola prywatne (tylko ten eksport)', included: 'W pliku jest', excluded: 'W pliku nie ma', source: 'Źródło i ograniczenia', preview: 'Dokładna zawartość pliku', save: 'Zapisz', refresh: 'Odśwież podgląd', cancel: 'Anuluj', busy: 'Przygotowywanie podglądu… Zapis wymaga potwierdzonej zawartości.', changed: 'Wybór zmieniony. Odśwież podgląd przed zapisem.', context: 'Źródło lub uprawnienia zmienione. Sprawdź źródło i odśwież podgląd.', unavailable: 'Źródło niedostępne lub niepotwierdzone. Połącz lub potwierdź źródło i odśwież.', invalidFormat: 'Wybierz dostępny format: JSON, CSV, TXT lub YAML z listy.', invalidName: 'Użyj nazwy pliku o długości 1–128 znaków: bez ścieżek, znaków sterujących, nazw zastrzeżonych i skrajnych spacji.', extension: 'Nazwa pliku musi mieć rozszerzenie wybranego formatu. Popraw nazwę i odśwież.', timeout: 'Podgląd przekroczył 10 sekund. Sprawdź źródło i jawnie odśwież.', buildError: 'Nie udało się przygotować potwierdzonego podglądu. Sprawdź źródło i odśwież.', unconfirmed: 'Zawartość lub opis źródła niepotwierdzony. Potwierdź źródło i odśwież.', noData: 'Brak potwierdzonej zawartości pliku. Wybierz dostępne dane i odśwież.', saving: 'Przekazywanie potwierdzonego podglądu… Poczekaj na wynik zapisu.', initiated: 'Pobieranie rozpoczęte. Zapis na dysku nie jest potwierdzony. Odśwież tylko dla nowej próby eksportu.', saved: 'Adapter pobierania potwierdził zapis.', unknown: 'Wynik pobierania niepotwierdzony. Sprawdź poprzednią próbę przed jawnym odświeżeniem dla nowego eksportu.' },
  };
  const css = `
[data-ha-tools-export] { min-width:0;max-width:100%;color:var(--primary-text-color,#1e293b);font:inherit; }
[data-ha-tools-export] * { box-sizing:border-box; }
[data-ha-tools-export] dialog { width:min(520px,calc(100vw - 32px));max-width:none;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);min-width:0;margin:auto;padding:0;border:1px solid var(--divider-color,#e2e8f0);border-radius:18px;background:var(--card-background-color,#fff);color:inherit;font:inherit;box-shadow:0 24px 64px #0f172a33;overflow:hidden; }
[data-ha-tools-export] dialog[open] { display:flex;flex-direction:column; }
[data-ha-tools-export] dialog::backdrop { background:#0f172a66; }
[data-ha-tools-export] .ht-export-body { min-height:0;overflow:auto;overscroll-behavior:contain;padding:24px; }
[data-ha-tools-export] h2,[data-ha-tools-export] h3,[data-ha-tools-export] p,[data-ha-tools-export] li { overflow-wrap:anywhere;white-space:normal; }
[data-ha-tools-export] h2 { margin:0 0 16px;font-size:1.25em;line-height:1.4; }
[data-ha-tools-export] h3 { margin:16px 0 6px;font-size:1em;line-height:1.5; }
[data-ha-tools-export] p { line-height:1.5; }
[data-ha-tools-export] .ht-export-fields { display:grid;grid-template-columns:minmax(0,1fr);gap:12px; }
[data-ha-tools-export] label { display:flex;flex-direction:column;gap:6px;min-width:0;overflow-wrap:anywhere; }
[data-ha-tools-export] .ht-export-format { margin-top:16px; }
[data-ha-tools-export] .ht-export-private { flex-direction:row;align-items:center;min-height:44px;margin-top:12px; }
[data-ha-tools-export] input:not([type=checkbox]),[data-ha-tools-export] select,[data-ha-tools-export] button { font:inherit;min-width:44px;min-height:44px;max-width:100%; }
[data-ha-tools-export] input:not([type=checkbox]),[data-ha-tools-export] select { width:100%;color:inherit;background:var(--ht-export-field-bg,#f8fafc);border:1px solid var(--divider-color,#cbd5e1);border-radius:8px;padding:8px 12px; }
[data-ha-tools-export] input[type=checkbox] { width:24px;height:24px;flex:none;margin:10px; }
[data-ha-tools-export] [data-export-scope] { padding:12px 14px;border-radius:10px;margin-top:14px; }
[data-ha-tools-export] [data-export-scope] h3 { margin:0 0 6px; }
[data-ha-tools-export] [data-export-scope=included] { background:var(--ht-export-included-bg,#ecfdf3);color:var(--ht-export-included-text,#166534); }
[data-ha-tools-export] [data-export-scope=excluded] { background:var(--ht-export-excluded-bg,#fff1f2);color:var(--ht-export-excluded-text,#9f1239); }
[data-ha-tools-export] ul { padding:0;margin:0;list-style:none; }
[data-ha-tools-export] li { display:flex;gap:6px;line-height:1.5; }
[data-ha-tools-export] li + li { margin-top:4px; }
[data-ha-tools-export] [data-export-scope=included] li::before { content:'✓';flex:none; }
[data-ha-tools-export] [data-export-scope=excluded] li::before { content:'×';flex:none; }
[data-ha-tools-export] button { padding:8px 12px;white-space:normal;overflow-wrap:anywhere;cursor:pointer;border:1px solid transparent;border-radius:8px;color:var(--ht-export-accent,#0369a1);background:transparent; }
[data-ha-tools-export] [data-export=save] { color:var(--ht-export-save-text,#fff);background:var(--ht-export-accent,#0369a1); }
[data-ha-tools-export] :focus-visible { outline:3px solid var(--ht-export-accent,#0369a1);outline-offset:2px; }
[data-ha-tools-export] button:disabled { cursor:default;opacity:.6; }
[data-ha-tools-export] .ht-export-actions { display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;flex:none;padding:12px 24px;border-top:1px solid var(--divider-color,#e2e8f0);background:var(--card-background-color,#fff); }
[data-ha-tools-export] pre { max-width:100%;min-width:0;max-height:260px;overflow:auto;white-space:pre;margin:0;padding:12px;border:1px solid var(--divider-color,#cbd5e1);border-radius:8px;background:var(--ht-export-field-bg,#f8fafc); }
:host(.bento-dark) { --ht-export-field-bg:#0f172a;--ht-export-included-bg:#103827;--ht-export-included-text:#bbf7d0;--ht-export-excluded-bg:#43212a;--ht-export-excluded-text:#fda4af;--ht-export-accent:#7dd3fc;--ht-export-save-text:#0f172a; }
@media (max-width:399px) { [data-ha-tools-export] .ht-export-body { padding:16px; } [data-ha-tools-export] .ht-export-actions { padding:12px 16px;gap:6px; } }
@media (max-width:319px) { [data-ha-tools-export] dialog { width:calc(100vw - 16px); } [data-ha-tools-export] .ht-export-actions button { flex:1 1 auto; } }
`;  let container, nodes, L, ui, opener, alive = false, destroyed = false, serial = 0;
  let pending = null, handoff = null, ready = null, observed = null;
  const listeners = [];
  const on = (target, event, handler, capture = false) => {
    target.addEventListener(event, handler, capture);
    listeners.push(() => target.removeEventListener(event, handler, capture));
  };
  const contextKeys = ['role', 'userId', 'connectionId', 'datasetId', 'revision'];
  function readContext() {
    try {
      const value = getContext();
      if (!value || contextKeys.some(k => !['string', 'number'].includes(typeof value[k]) || String(value[k]).trim() === '' || (typeof value[k] === 'number' && !Number.isFinite(value[k])))) return null;
      return Object.freeze(Object.fromEntries([...contextKeys, 'connected', 'canExport', 'sourceConfirmed'].map(k => [k, value[k]])));
    } catch { return null; }
  }
  const same = (a, b) => !!a && !!b && [...contextKeys, 'connected', 'canExport', 'sourceConfirmed'].every(k => a[k] === b[k]);
  const available = c => !!c && c.connected === true && c.canExport === true && c.sourceConfirmed === true;
  const draft = () => Object.freeze({ filename: nodes.filename.value, format: nodes.format.value, includePrivate: nodes.private.checked });
  const sameDraft = (a, b) => a.filename === b.filename && a.format === b.format && a.includePrivate === b.includePrivate;
  function validation(value) {
    if (!formats.includes(value.format)) return 'invalidFormat';
    const name = value.filename;
    if (!name || [...name].length > 128 || name !== name.trim() || /[\p{Cc}\p{Cf}/\\<>:"|?*]/u.test(name) || /[. ]$/.test(name) || /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(?:\.|$)/i.test(name)) return 'invalidName';
    if (!name.endsWith(`.${value.format}`) || name.length <= value.format.length + 1) return 'extension';
    return null;
  }
  function status(code, message) {
    if (!alive) return;
    const result = ui.status(code); // exact existing W4 labels/icons/codes
    nodes.status.className = `ht-result-state ht-result-state--${result.code}`;
    nodes.status.dataset.resultState = result.code;
    nodes.status.replaceChildren();
    const icon = doc.createElement('span'); icon.setAttribute('aria-hidden', 'true'); icon.textContent = result.icon;
    nodes.status.append(icon, doc.createTextNode(` ${result.label}`));
    nodes.message.textContent = ` ${L[message]}`;
    nodes.save.disabled = !ready || !!pending || !!handoff;
    nodes.refresh.disabled = !!pending || !!handoff;
  }
  function stop(job) {
    if (!job) return;
    if (job.timer !== null) clearTimer(job.timer);
    job.timer = null; job.controller.abort();
  }
  function discard(resetPrivate = false) {
    serial++; stop(pending); pending = null; ready = null;
    if (alive) {
      nodes.preview.textContent = ''; nodes.included.replaceChildren(); nodes.excluded.replaceChildren(); nodes['source-limit'].textContent = '';
      if (resetPrivate) nodes.private.checked = false;
    }
  }
  function contextChanged() {
    if (!alive) return;
    observed = readContext(); discard(true);
    // Once a handoff began we cannot retract a browser download. Ignore its late
    // callback and retain the prohibition on a second write until it settles.
    if (handoff) handoff.controller.abort();
    status(root.isConnected && available(observed) ? 'unconfirmed' : 'no_data', 'context');
  }
  function validContext(original) {
    const current = readContext();
    if (!root.isConnected || !same(original, current) || !available(current)) { contextChanged(); return false; }
    return true;
  }
  function changeDraft() {
    if (!alive) return;
    if (!same(observed, readContext())) { contextChanged(); return; }
    discard();
    const error = validation(draft()); status(error ? 'error' : 'not_checked', error || 'changed');
  }
  function fillList(node, items) {
    node.replaceChildren(...items.map(text => { const li = doc.createElement('li'); li.textContent = text; return li; }));
  }
  async function refresh() {
    if (!alive || pending || handoff) return;
    const current = readContext();
    if (!same(observed, current)) { observed = current; discard(true); }
    const value = draft(), error = validation(value);
    discard();
    if (error) { status('error', error); return; }
    if (!root.isConnected || !available(current)) { status(!root.isConnected || current?.connected === false ? 'no_data' : 'unconfirmed', 'unavailable'); return; }
    observed = current;
    const job = { id: serial, context: current, draft: value, started: clock(), controller: new globalThis.AbortController(), timer: null };
    pending = job; status('not_checked', 'busy');
    const timeout = () => {
      if (!alive || pending !== job) return;
      discard(); status('unconfirmed', 'timeout');
    };
    job.timer = setTimer(timeout, 10000);
    try {
      const payload = await buildPayload(Object.freeze({ context: current, draft: value, policy, signal: job.controller.signal }));
      if (!alive || pending !== job || job.id !== serial) return;
      if (clock() - job.started >= 10000) { timeout(); return; }
      if (!validContext(current)) return;
      clearTimer(job.timer); job.timer = null;
      if (!sameDraft(value, draft())) { changeDraft(); return; }
      const { serialized, confirmed, sourceConfirmed, status: resultState, included, excluded, sourceLimit } = payload || {};
      if (resultState === 'no_data' || serialized === '') { pending = null; status('no_data', 'noData'); return; }
      if (confirmed !== true || sourceConfirmed !== true || !['success', 'partial'].includes(resultState) || typeof serialized !== 'string' || !strings(included) || !strings(excluded) || typeof sourceLimit !== 'string' || !sourceLimit.trim()) {
        pending = null; status('unconfirmed', 'unconfirmed'); return;
      }
      // Freeze the only serialized bytes and build the only Blob NOW; Save never
      // re-runs serialization or builds a second payload from potentially newer data.
      ready = Object.freeze({ serialized, blob: new globalThis.Blob([serialized], { type: mime[value.format] }), context: current, draft: value });
      nodes.preview.textContent = ready.serialized;
      fillList(nodes.included, [...included]); fillList(nodes.excluded, [...excluded]);
      nodes['source-limit'].textContent = sourceLimit;
      pending = null; status(resultState, 'changed'); nodes.message.textContent = '';
    } catch {
      if (!alive || pending !== job || job.id !== serial) return;
      if (clock() - job.started >= 10000) { timeout(); return; }
      if (!validContext(current)) return;
      discard(); status('error', 'buildError');
    }
  }
  async function save() {
    if (!alive || !ready || pending || handoff) return;
    if (!validContext(ready.context)) return;
    const value = draft(), error = validation(value);
    if (error || !sameDraft(value, ready.draft) || nodes.preview.textContent !== ready.serialized) {
      discard(); status(error ? 'error' : 'unconfirmed', error || 'changed'); return;
    }
    const snapshot = ready; ready = null; // consume intent BEFORE invoking adapter
    const job = { id: serial, context: snapshot.context, controller: new globalThis.AbortController() };
    handoff = job; status('unconfirmed', 'saving');
    // choices cannot initiate another preview while the adapter result is unknown
    for (const key of ['filename', 'format', 'private']) nodes[key].disabled = true;
    try {
      const result = await performDownload(Object.freeze({ serialized: snapshot.serialized, blob: snapshot.blob, filename: snapshot.draft.filename, format: snapshot.draft.format, context: snapshot.context, signal: job.controller.signal }));
      if (!alive || handoff !== job || job.id !== serial || !validContext(job.context)) return;
      status(result?.outcome === 'saved' ? 'success' : 'unconfirmed', result?.outcome === 'saved' ? 'saved' : result?.outcome === 'initiated' ? 'initiated' : 'unknown');
    } catch {
      if (alive && handoff === job && job.id === serial && validContext(job.context)) status('unconfirmed', 'unknown');
    } finally {
      if (handoff === job) {
        handoff = null;
        if (alive) {
          for (const key of ['filename', 'format', 'private']) nodes[key].disabled = false;
          nodes.refresh.disabled = false; nodes.save.disabled = true;
          if (job.id !== serial) status('unconfirmed', 'unknown');
        }
      }
    }
  }
  function focusable() {
    return Array.from(nodes.dialog.querySelectorAll('input,select,button,[tabindex="0"]')).filter(el => !el.disabled);
  }
  function keydown(event) {
    if (!alive) return;
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); cancel(); }
    if (event.key === 'Tab') {
      const items = focusable(), first = items[0], last = items.at(-1);
      const active = nodes.dialog.getRootNode().activeElement || root.activeElement || doc.activeElement;
      if (event.shiftKey && (active === first || !nodes.dialog.contains(active))) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && (active === last || !nodes.dialog.contains(active))) { event.preventDefault(); first?.focus(); }
    }
  }
  function cancel() {
    if (!alive) return;
    discard(true); if (handoff) handoff.controller.abort();
    alive = false; listeners.splice(0).forEach(off => off());
    if (nodes.dialog.open) nodes.dialog.close();
    container.remove();
    container = null; nodes = null; observed = null;
    // A pending handoff remains latched until settled: reopening never repeats it.
    if (opener?.isConnected && typeof opener.focus === 'function') opener.focus();
    opener = null;
  }
  function open({ opener: target } = {}) {
    if (destroyed) throw new Error('Export dialog destroyed');
    if (alive) return;
    const language = String(getLanguage());
    L = copy[language.startsWith('pl') ? 'pl' : 'en'];
    ui = createUiV3({ language });
    opener = target || root.activeElement || doc.activeElement;
    container = doc.createElement('div'); container.setAttribute('data-ha-tools-export', '');
    // The own shadow boundary contains CSS and local IDs; adjacent W4 status
    // elements retain their existing styling. Consumers can query this open root.
    const shadow = container.attachShadow({ mode: 'open' });
    if (root.host?.classList.contains('bento-dark')) container.classList.add('bento-dark');
    const style = doc.createElement('style'); style.textContent = ':host{display:block;min-width:0;max-width:100%;}' + css + '\n' + ui.css;
    shadow.append(style);
    const shell = doc.createElement('div'); shell.setAttribute('data-ha-tools-export', ''); shadow.append(shell);
    nodes = {};
    const make = (tag, key, parent, text) => { const node = doc.createElement(tag); if (key) { node.dataset.export = key; nodes[key] = node; } if (text) node.textContent = text; parent.append(node); return node; };
    const dialog = make('dialog', 'dialog', shell); dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true');
    const body = make('div', null, dialog); body.className = 'ht-export-body';
    const title = make('h2', 'title', body, L.title);
    // Locally unique IDs, no random or global counters/persistent state.
    const prefix = `ht-export-${String(clock()).replace(/\W/g, '')}`;
    title.id = prefix + '-title'; dialog.setAttribute('aria-labelledby', title.id);
    const fields = make('div', null, body); fields.className = 'ht-export-fields';
    const filenameLabel = make('label', null, fields); make('span', null, filenameLabel, L.filename);
    const filename = make('input', 'filename', filenameLabel); filename.type = 'text'; filename.value = defaultFilename; filename.autocomplete = 'off';
    for (const key of ['included', 'excluded']) {
      const scope = make('section', null, body); scope.dataset.exportScope = key;
      make('h3', null, scope, L[key]); make('ul', key, scope);
    }
    const formatLabel = make('label', null, body); formatLabel.className = 'ht-export-format'; make('span', null, formatLabel, L.format);
    const format = make('select', 'format', formatLabel);
    formats.forEach(value => { const option = make('option', null, format, value.toUpperCase()); option.value = value; }); format.value = defaultFormat;
    const privateLabel = make('label', null, body); privateLabel.className = 'ht-export-private';
    const privateInput = make('input', 'private', privateLabel); privateInput.type = 'checkbox'; privateInput.checked = false; make('span', null, privateLabel, L.private);
    const statusLine = make('p', null, body); statusLine.setAttribute('role', 'status'); statusLine.setAttribute('aria-live', 'polite');
    make('span', 'status', statusLine); make('span', 'message', statusLine);
    make('h3', null, body, L.source); make('p', 'source-limit', body);
    const previewHeading = make('h3', null, body, L.preview); previewHeading.id = prefix + '-preview';
    const preview = make('pre', 'preview', body); preview.tabIndex = 0; preview.setAttribute('aria-labelledby', previewHeading.id);
    const actions = make('div', null, dialog); actions.className = 'ht-export-actions';
    for (const key of ['refresh', 'save', 'cancel']) { const button = make('button', key, actions, L[key]); button.type = 'button'; }
    root.append(container); alive = true; observed = readContext();
    for (const [key, event] of [['filename', 'input'], ['format', 'change'], ['private', 'change']]) on(nodes[key], event, changeDraft);
    on(nodes.refresh, 'click', refresh); on(nodes.save, 'click', save); on(nodes.cancel, 'click', cancel);
    on(dialog, 'keydown', keydown);
    on(dialog, 'cancel', event => { event.preventDefault(); cancel(); });
    on(dialog, 'close', () => { if (alive && nodes?.dialog === dialog) cancel(); });
    try {
      if (typeof dialog.showModal !== 'function') throw new Error('Native export dialog is unavailable');
      dialog.showModal();
    } catch (error) {
      cancel();
      throw error;
    }
    // The consumer supplies exact opener even when its shadow DOM hides activeElement.
    filename.focus();
    if (handoff) {
      for (const key of ['filename', 'format', 'private']) nodes[key].disabled = true;
      preview.focus();
      status('unconfirmed', 'saving');
    } else { status('not_checked', 'changed'); void refresh(); }
  }
  function destroy() { cancel(); destroyed = true; }
  return Object.freeze({ open, cancel, contextChanged, destroy });
}
// END HA TOOLS EXPORT V3

/* BEGIN LOCAL CHART.JS */
/*
The MIT License (MIT)

Copyright (c) 2014-2024 Chart.js Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
const AAChart = (() => {
const module = { exports: {} };
const exports = module.exports;
/*!
 * Chart.js v4.5.1
 * https://www.chartjs.org
 * (c) 2025 Chart.js Contributors
 * Released under the MIT License
 */
!function(t,e){"object"==typeof exports&&"undefined"!=typeof module?module.exports=e():"function"==typeof define&&define.amd?define(e):(t="undefined"!=typeof globalThis?globalThis:t||self).Chart=e()}(this,(function(){"use strict";var t=Object.freeze({__proto__:null,get Colors(){return Jo},get Decimation(){return ta},get Filler(){return ba},get Legend(){return Ma},get SubTitle(){return Pa},get Title(){return ka},get Tooltip(){return Na}});function e(){}const i=(()=>{let t=0;return()=>t++})();function s(t){return null==t}function n(t){if(Array.isArray&&Array.isArray(t))return!0;const e=Object.prototype.toString.call(t);return"[object"===e.slice(0,7)&&"Array]"===e.slice(-6)}function o(t){return null!==t&&"[object Object]"===Object.prototype.toString.call(t)}function a(t){return("number"==typeof t||t instanceof Number)&&isFinite(+t)}function r(t,e){return a(t)?t:e}function l(t,e){return void 0===t?e:t}const h=(t,e)=>"string"==typeof t&&t.endsWith("%")?parseFloat(t)/100:+t/e,c=(t,e)=>"string"==typeof t&&t.endsWith("%")?parseFloat(t)/100*e:+t;function d(t,e,i){if(t&&"function"==typeof t.call)return t.apply(i,e)}function u(t,e,i,s){let a,r,l;if(n(t))if(r=t.length,s)for(a=r-1;a>=0;a--)e.call(i,t[a],a);else for(a=0;a<r;a++)e.call(i,t[a],a);else if(o(t))for(l=Object.keys(t),r=l.length,a=0;a<r;a++)e.call(i,t[l[a]],l[a])}function f(t,e){let i,s,n,o;if(!t||!e||t.length!==e.length)return!1;for(i=0,s=t.length;i<s;++i)if(n=t[i],o=e[i],n.datasetIndex!==o.datasetIndex||n.index!==o.index)return!1;return!0}function g(t){if(n(t))return t.map(g);if(o(t)){const e=Object.create(null),i=Object.keys(t),s=i.length;let n=0;for(;n<s;++n)e[i[n]]=g(t[i[n]]);return e}return t}function p(t){return-1===["__proto__","prototype","constructor"].indexOf(t)}function m(t,e,i,s){if(!p(t))return;const n=e[t],a=i[t];o(n)&&o(a)?x(n,a,s):e[t]=g(a)}function x(t,e,i){const s=n(e)?e:[e],a=s.length;if(!o(t))return t;const r=(i=i||{}).merger||m;let l;for(let e=0;e<a;++e){if(l=s[e],!o(l))continue;const n=Object.keys(l);for(let e=0,s=n.length;e<s;++e)r(n[e],t,l,i)}return t}function b(t,e){return x(t,e,{merger:_})}function _(t,e,i){if(!p(t))return;const s=e[t],n=i[t];o(s)&&o(n)?b(s,n):Object.prototype.hasOwnProperty.call(e,t)||(e[t]=g(n))}const y={"":t=>t,x:t=>t.x,y:t=>t.y};function v(t){const e=t.split("."),i=[];let s="";for(const t of e)s+=t,s.endsWith("\\")?s=s.slice(0,-1)+".":(i.push(s),s="");return i}function M(t,e){const i=y[e]||(y[e]=function(t){const e=v(t);return t=>{for(const i of e){if(""===i)break;t=t&&t[i]}return t}}(e));return i(t)}function w(t){return t.charAt(0).toUpperCase()+t.slice(1)}const k=t=>void 0!==t,S=t=>"function"==typeof t,P=(t,e)=>{if(t.size!==e.size)return!1;for(const i of t)if(!e.has(i))return!1;return!0};function D(t){return"mouseup"===t.type||"click"===t.type||"contextmenu"===t.type}const C=Math.PI,O=2*C,A=O+C,T=Number.POSITIVE_INFINITY,L=C/180,E=C/2,R=C/4,I=2*C/3,z=Math.log10,F=Math.sign;function V(t,e,i){return Math.abs(t-e)<i}function B(t){const e=Math.round(t);t=V(t,e,t/1e3)?e:t;const i=Math.pow(10,Math.floor(z(t))),s=t/i;return(s<=1?1:s<=2?2:s<=5?5:10)*i}function W(t){const e=[],i=Math.sqrt(t);let s;for(s=1;s<i;s++)t%s==0&&(e.push(s),e.push(t/s));return i===(0|i)&&e.push(i),e.sort(((t,e)=>t-e)).pop(),e}function N(t){return!function(t){return"symbol"==typeof t||"object"==typeof t&&null!==t&&!(Symbol.toPrimitive in t||"toString"in t||"valueOf"in t)}(t)&&!isNaN(parseFloat(t))&&isFinite(t)}function H(t,e){const i=Math.round(t);return i-e<=t&&i+e>=t}function j(t,e,i){let s,n,o;for(s=0,n=t.length;s<n;s++)o=t[s][i],isNaN(o)||(e.min=Math.min(e.min,o),e.max=Math.max(e.max,o))}function $(t){return t*(C/180)}function Y(t){return t*(180/C)}function U(t){if(!a(t))return;let e=1,i=0;for(;Math.round(t*e)/e!==t;)e*=10,i++;return i}function X(t,e){const i=e.x-t.x,s=e.y-t.y,n=Math.sqrt(i*i+s*s);let o=Math.atan2(s,i);return o<-.5*C&&(o+=O),{angle:o,distance:n}}function q(t,e){return Math.sqrt(Math.pow(e.x-t.x,2)+Math.pow(e.y-t.y,2))}function K(t,e){return(t-e+A)%O-C}function G(t){return(t%O+O)%O}function J(t,e,i,s){const n=G(t),o=G(e),a=G(i),r=G(o-n),l=G(a-n),h=G(n-o),c=G(n-a);return n===o||n===a||s&&o===a||r>l&&h<c}function Z(t,e,i){return Math.max(e,Math.min(i,t))}function Q(t){return Z(t,-32768,32767)}function tt(t,e,i,s=1e-6){return t>=Math.min(e,i)-s&&t<=Math.max(e,i)+s}function et(t,e,i){i=i||(i=>t[i]<e);let s,n=t.length-1,o=0;for(;n-o>1;)s=o+n>>1,i(s)?o=s:n=s;return{lo:o,hi:n}}const it=(t,e,i,s)=>et(t,i,s?s=>{const n=t[s][e];return n<i||n===i&&t[s+1][e]===i}:s=>t[s][e]<i),st=(t,e,i)=>et(t,i,(s=>t[s][e]>=i));function nt(t,e,i){let s=0,n=t.length;for(;s<n&&t[s]<e;)s++;for(;n>s&&t[n-1]>i;)n--;return s>0||n<t.length?t.slice(s,n):t}const ot=["push","pop","shift","splice","unshift"];function at(t,e){t._chartjs?t._chartjs.listeners.push(e):(Object.defineProperty(t,"_chartjs",{configurable:!0,enumerable:!1,value:{listeners:[e]}}),ot.forEach((e=>{const i="_onData"+w(e),s=t[e];Object.defineProperty(t,e,{configurable:!0,enumerable:!1,value(...e){const n=s.apply(this,e);return t._chartjs.listeners.forEach((t=>{"function"==typeof t[i]&&t[i](...e)})),n}})})))}function rt(t,e){const i=t._chartjs;if(!i)return;const s=i.listeners,n=s.indexOf(e);-1!==n&&s.splice(n,1),s.length>0||(ot.forEach((e=>{delete t[e]})),delete t._chartjs)}function lt(t){const e=new Set(t);return e.size===t.length?t:Array.from(e)}const ht="undefined"==typeof window?function(t){return t()}:window.requestAnimationFrame;function ct(t,e){let i=[],s=!1;return function(...n){i=n,s||(s=!0,ht.call(window,(()=>{s=!1,t.apply(e,i)})))}}function dt(t,e){let i;return function(...s){return e?(clearTimeout(i),i=setTimeout(t,e,s)):t.apply(this,s),e}}const ut=t=>"start"===t?"left":"end"===t?"right":"center",ft=(t,e,i)=>"start"===t?e:"end"===t?i:(e+i)/2,gt=(t,e,i,s)=>t===(s?"left":"right")?i:"center"===t?(e+i)/2:e;function pt(t,e,i){const n=e.length;let o=0,a=n;if(t._sorted){const{iScale:r,vScale:l,_parsed:h}=t,c=t.dataset&&t.dataset.options?t.dataset.options.spanGaps:null,d=r.axis,{min:u,max:f,minDefined:g,maxDefined:p}=r.getUserBounds();if(g){if(o=Math.min(it(h,d,u).lo,i?n:it(e,d,r.getPixelForValue(u)).lo),c){const t=h.slice(0,o+1).reverse().findIndex((t=>!s(t[l.axis])));o-=Math.max(0,t)}o=Z(o,0,n-1)}if(p){let t=Math.max(it(h,r.axis,f,!0).hi+1,i?0:it(e,d,r.getPixelForValue(f),!0).hi+1);if(c){const e=h.slice(t-1).findIndex((t=>!s(t[l.axis])));t+=Math.max(0,e)}a=Z(t,o,n)-o}else a=n-o}return{start:o,count:a}}function mt(t){const{xScale:e,yScale:i,_scaleRanges:s}=t,n={xmin:e.min,xmax:e.max,ymin:i.min,ymax:i.max};if(!s)return t._scaleRanges=n,!0;const o=s.xmin!==e.min||s.xmax!==e.max||s.ymin!==i.min||s.ymax!==i.max;return Object.assign(s,n),o}class xt{constructor(){this._request=null,this._charts=new Map,this._running=!1,this._lastDate=void 0}_notify(t,e,i,s){const n=e.listeners[s],o=e.duration;n.forEach((s=>s({chart:t,initial:e.initial,numSteps:o,currentStep:Math.min(i-e.start,o)})))}_refresh(){this._request||(this._running=!0,this._request=ht.call(window,(()=>{this._update(),this._request=null,this._running&&this._refresh()})))}_update(t=Date.now()){let e=0;this._charts.forEach(((i,s)=>{if(!i.running||!i.items.length)return;const n=i.items;let o,a=n.length-1,r=!1;for(;a>=0;--a)o=n[a],o._active?(o._total>i.duration&&(i.duration=o._total),o.tick(t),r=!0):(n[a]=n[n.length-1],n.pop());r&&(s.draw(),this._notify(s,i,t,"progress")),n.length||(i.running=!1,this._notify(s,i,t,"complete"),i.initial=!1),e+=n.length})),this._lastDate=t,0===e&&(this._running=!1)}_getAnims(t){const e=this._charts;let i=e.get(t);return i||(i={running:!1,initial:!0,items:[],listeners:{complete:[],progress:[]}},e.set(t,i)),i}listen(t,e,i){this._getAnims(t).listeners[e].push(i)}add(t,e){e&&e.length&&this._getAnims(t).items.push(...e)}has(t){return this._getAnims(t).items.length>0}start(t){const e=this._charts.get(t);e&&(e.running=!0,e.start=Date.now(),e.duration=e.items.reduce(((t,e)=>Math.max(t,e._duration)),0),this._refresh())}running(t){if(!this._running)return!1;const e=this._charts.get(t);return!!(e&&e.running&&e.items.length)}stop(t){const e=this._charts.get(t);if(!e||!e.items.length)return;const i=e.items;let s=i.length-1;for(;s>=0;--s)i[s].cancel();e.items=[],this._notify(t,e,Date.now(),"complete")}remove(t){return this._charts.delete(t)}}var bt=new xt;
/*!
 * @kurkle/color v0.3.2
 * https://github.com/kurkle/color#readme
 * (c) 2023 Jukka Kurkela
 * Released under the MIT License
 */function _t(t){return t+.5|0}const yt=(t,e,i)=>Math.max(Math.min(t,i),e);function vt(t){return yt(_t(2.55*t),0,255)}function Mt(t){return yt(_t(255*t),0,255)}function wt(t){return yt(_t(t/2.55)/100,0,1)}function kt(t){return yt(_t(100*t),0,100)}const St={0:0,1:1,2:2,3:3,4:4,5:5,6:6,7:7,8:8,9:9,A:10,B:11,C:12,D:13,E:14,F:15,a:10,b:11,c:12,d:13,e:14,f:15},Pt=[..."0123456789ABCDEF"],Dt=t=>Pt[15&t],Ct=t=>Pt[(240&t)>>4]+Pt[15&t],Ot=t=>(240&t)>>4==(15&t);function At(t){var e=(t=>Ot(t.r)&&Ot(t.g)&&Ot(t.b)&&Ot(t.a))(t)?Dt:Ct;return t?"#"+e(t.r)+e(t.g)+e(t.b)+((t,e)=>t<255?e(t):"")(t.a,e):void 0}const Tt=/^(hsla?|hwb|hsv)\(\s*([-+.e\d]+)(?:deg)?[\s,]+([-+.e\d]+)%[\s,]+([-+.e\d]+)%(?:[\s,]+([-+.e\d]+)(%)?)?\s*\)$/;function Lt(t,e,i){const s=e*Math.min(i,1-i),n=(e,n=(e+t/30)%12)=>i-s*Math.max(Math.min(n-3,9-n,1),-1);return[n(0),n(8),n(4)]}function Et(t,e,i){const s=(s,n=(s+t/60)%6)=>i-i*e*Math.max(Math.min(n,4-n,1),0);return[s(5),s(3),s(1)]}function Rt(t,e,i){const s=Lt(t,1,.5);let n;for(e+i>1&&(n=1/(e+i),e*=n,i*=n),n=0;n<3;n++)s[n]*=1-e-i,s[n]+=e;return s}function It(t){const e=t.r/255,i=t.g/255,s=t.b/255,n=Math.max(e,i,s),o=Math.min(e,i,s),a=(n+o)/2;let r,l,h;return n!==o&&(h=n-o,l=a>.5?h/(2-n-o):h/(n+o),r=function(t,e,i,s,n){return t===n?(e-i)/s+(e<i?6:0):e===n?(i-t)/s+2:(t-e)/s+4}(e,i,s,h,n),r=60*r+.5),[0|r,l||0,a]}function zt(t,e,i,s){return(Array.isArray(e)?t(e[0],e[1],e[2]):t(e,i,s)).map(Mt)}function Ft(t,e,i){return zt(Lt,t,e,i)}function Vt(t){return(t%360+360)%360}function Bt(t){const e=Tt.exec(t);let i,s=255;if(!e)return;e[5]!==i&&(s=e[6]?vt(+e[5]):Mt(+e[5]));const n=Vt(+e[2]),o=+e[3]/100,a=+e[4]/100;return i="hwb"===e[1]?function(t,e,i){return zt(Rt,t,e,i)}(n,o,a):"hsv"===e[1]?function(t,e,i){return zt(Et,t,e,i)}(n,o,a):Ft(n,o,a),{r:i[0],g:i[1],b:i[2],a:s}}const Wt={x:"dark",Z:"light",Y:"re",X:"blu",W:"gr",V:"medium",U:"slate",A:"ee",T:"ol",S:"or",B:"ra",C:"lateg",D:"ights",R:"in",Q:"turquois",E:"hi",P:"ro",O:"al",N:"le",M:"de",L:"yello",F:"en",K:"ch",G:"arks",H:"ea",I:"ightg",J:"wh"},Nt={OiceXe:"f0f8ff",antiquewEte:"faebd7",aqua:"ffff",aquamarRe:"7fffd4",azuY:"f0ffff",beige:"f5f5dc",bisque:"ffe4c4",black:"0",blanKedOmond:"ffebcd",Xe:"ff",XeviTet:"8a2be2",bPwn:"a52a2a",burlywood:"deb887",caMtXe:"5f9ea0",KartYuse:"7fff00",KocTate:"d2691e",cSO:"ff7f50",cSnflowerXe:"6495ed",cSnsilk:"fff8dc",crimson:"dc143c",cyan:"ffff",xXe:"8b",xcyan:"8b8b",xgTMnPd:"b8860b",xWay:"a9a9a9",xgYF:"6400",xgYy:"a9a9a9",xkhaki:"bdb76b",xmagFta:"8b008b",xTivegYF:"556b2f",xSange:"ff8c00",xScEd:"9932cc",xYd:"8b0000",xsOmon:"e9967a",xsHgYF:"8fbc8f",xUXe:"483d8b",xUWay:"2f4f4f",xUgYy:"2f4f4f",xQe:"ced1",xviTet:"9400d3",dAppRk:"ff1493",dApskyXe:"bfff",dimWay:"696969",dimgYy:"696969",dodgerXe:"1e90ff",fiYbrick:"b22222",flSOwEte:"fffaf0",foYstWAn:"228b22",fuKsia:"ff00ff",gaRsbSo:"dcdcdc",ghostwEte:"f8f8ff",gTd:"ffd700",gTMnPd:"daa520",Way:"808080",gYF:"8000",gYFLw:"adff2f",gYy:"808080",honeyMw:"f0fff0",hotpRk:"ff69b4",RdianYd:"cd5c5c",Rdigo:"4b0082",ivSy:"fffff0",khaki:"f0e68c",lavFMr:"e6e6fa",lavFMrXsh:"fff0f5",lawngYF:"7cfc00",NmoncEffon:"fffacd",ZXe:"add8e6",ZcSO:"f08080",Zcyan:"e0ffff",ZgTMnPdLw:"fafad2",ZWay:"d3d3d3",ZgYF:"90ee90",ZgYy:"d3d3d3",ZpRk:"ffb6c1",ZsOmon:"ffa07a",ZsHgYF:"20b2aa",ZskyXe:"87cefa",ZUWay:"778899",ZUgYy:"778899",ZstAlXe:"b0c4de",ZLw:"ffffe0",lime:"ff00",limegYF:"32cd32",lRF:"faf0e6",magFta:"ff00ff",maPon:"800000",VaquamarRe:"66cdaa",VXe:"cd",VScEd:"ba55d3",VpurpN:"9370db",VsHgYF:"3cb371",VUXe:"7b68ee",VsprRggYF:"fa9a",VQe:"48d1cc",VviTetYd:"c71585",midnightXe:"191970",mRtcYam:"f5fffa",mistyPse:"ffe4e1",moccasR:"ffe4b5",navajowEte:"ffdead",navy:"80",Tdlace:"fdf5e6",Tive:"808000",TivedBb:"6b8e23",Sange:"ffa500",SangeYd:"ff4500",ScEd:"da70d6",pOegTMnPd:"eee8aa",pOegYF:"98fb98",pOeQe:"afeeee",pOeviTetYd:"db7093",papayawEp:"ffefd5",pHKpuff:"ffdab9",peru:"cd853f",pRk:"ffc0cb",plum:"dda0dd",powMrXe:"b0e0e6",purpN:"800080",YbeccapurpN:"663399",Yd:"ff0000",Psybrown:"bc8f8f",PyOXe:"4169e1",saddNbPwn:"8b4513",sOmon:"fa8072",sandybPwn:"f4a460",sHgYF:"2e8b57",sHshell:"fff5ee",siFna:"a0522d",silver:"c0c0c0",skyXe:"87ceeb",UXe:"6a5acd",UWay:"708090",UgYy:"708090",snow:"fffafa",sprRggYF:"ff7f",stAlXe:"4682b4",tan:"d2b48c",teO:"8080",tEstN:"d8bfd8",tomato:"ff6347",Qe:"40e0d0",viTet:"ee82ee",JHt:"f5deb3",wEte:"ffffff",wEtesmoke:"f5f5f5",Lw:"ffff00",LwgYF:"9acd32"};let Ht;function jt(t){Ht||(Ht=function(){const t={},e=Object.keys(Nt),i=Object.keys(Wt);let s,n,o,a,r;for(s=0;s<e.length;s++){for(a=r=e[s],n=0;n<i.length;n++)o=i[n],r=r.replace(o,Wt[o]);o=parseInt(Nt[a],16),t[r]=[o>>16&255,o>>8&255,255&o]}return t}(),Ht.transparent=[0,0,0,0]);const e=Ht[t.toLowerCase()];return e&&{r:e[0],g:e[1],b:e[2],a:4===e.length?e[3]:255}}const $t=/^rgba?\(\s*([-+.\d]+)(%)?[\s,]+([-+.e\d]+)(%)?[\s,]+([-+.e\d]+)(%)?(?:[\s,/]+([-+.e\d]+)(%)?)?\s*\)$/;const Yt=t=>t<=.0031308?12.92*t:1.055*Math.pow(t,1/2.4)-.055,Ut=t=>t<=.04045?t/12.92:Math.pow((t+.055)/1.055,2.4);function Xt(t,e,i){if(t){let s=It(t);s[e]=Math.max(0,Math.min(s[e]+s[e]*i,0===e?360:1)),s=Ft(s),t.r=s[0],t.g=s[1],t.b=s[2]}}function qt(t,e){return t?Object.assign(e||{},t):t}function Kt(t){var e={r:0,g:0,b:0,a:255};return Array.isArray(t)?t.length>=3&&(e={r:t[0],g:t[1],b:t[2],a:255},t.length>3&&(e.a=Mt(t[3]))):(e=qt(t,{r:0,g:0,b:0,a:1})).a=Mt(e.a),e}function Gt(t){return"r"===t.charAt(0)?function(t){const e=$t.exec(t);let i,s,n,o=255;if(e){if(e[7]!==i){const t=+e[7];o=e[8]?vt(t):yt(255*t,0,255)}return i=+e[1],s=+e[3],n=+e[5],i=255&(e[2]?vt(i):yt(i,0,255)),s=255&(e[4]?vt(s):yt(s,0,255)),n=255&(e[6]?vt(n):yt(n,0,255)),{r:i,g:s,b:n,a:o}}}(t):Bt(t)}class Jt{constructor(t){if(t instanceof Jt)return t;const e=typeof t;let i;var s,n,o;"object"===e?i=Kt(t):"string"===e&&(o=(s=t).length,"#"===s[0]&&(4===o||5===o?n={r:255&17*St[s[1]],g:255&17*St[s[2]],b:255&17*St[s[3]],a:5===o?17*St[s[4]]:255}:7!==o&&9!==o||(n={r:St[s[1]]<<4|St[s[2]],g:St[s[3]]<<4|St[s[4]],b:St[s[5]]<<4|St[s[6]],a:9===o?St[s[7]]<<4|St[s[8]]:255})),i=n||jt(t)||Gt(t)),this._rgb=i,this._valid=!!i}get valid(){return this._valid}get rgb(){var t=qt(this._rgb);return t&&(t.a=wt(t.a)),t}set rgb(t){this._rgb=Kt(t)}rgbString(){return this._valid?(t=this._rgb)&&(t.a<255?`rgba(${t.r}, ${t.g}, ${t.b}, ${wt(t.a)})`:`rgb(${t.r}, ${t.g}, ${t.b})`):void 0;var t}hexString(){return this._valid?At(this._rgb):void 0}hslString(){return this._valid?function(t){if(!t)return;const e=It(t),i=e[0],s=kt(e[1]),n=kt(e[2]);return t.a<255?`hsla(${i}, ${s}%, ${n}%, ${wt(t.a)})`:`hsl(${i}, ${s}%, ${n}%)`}(this._rgb):void 0}mix(t,e){if(t){const i=this.rgb,s=t.rgb;let n;const o=e===n?.5:e,a=2*o-1,r=i.a-s.a,l=((a*r==-1?a:(a+r)/(1+a*r))+1)/2;n=1-l,i.r=255&l*i.r+n*s.r+.5,i.g=255&l*i.g+n*s.g+.5,i.b=255&l*i.b+n*s.b+.5,i.a=o*i.a+(1-o)*s.a,this.rgb=i}return this}interpolate(t,e){return t&&(this._rgb=function(t,e,i){const s=Ut(wt(t.r)),n=Ut(wt(t.g)),o=Ut(wt(t.b));return{r:Mt(Yt(s+i*(Ut(wt(e.r))-s))),g:Mt(Yt(n+i*(Ut(wt(e.g))-n))),b:Mt(Yt(o+i*(Ut(wt(e.b))-o))),a:t.a+i*(e.a-t.a)}}(this._rgb,t._rgb,e)),this}clone(){return new Jt(this.rgb)}alpha(t){return this._rgb.a=Mt(t),this}clearer(t){return this._rgb.a*=1-t,this}greyscale(){const t=this._rgb,e=_t(.3*t.r+.59*t.g+.11*t.b);return t.r=t.g=t.b=e,this}opaquer(t){return this._rgb.a*=1+t,this}negate(){const t=this._rgb;return t.r=255-t.r,t.g=255-t.g,t.b=255-t.b,this}lighten(t){return Xt(this._rgb,2,t),this}darken(t){return Xt(this._rgb,2,-t),this}saturate(t){return Xt(this._rgb,1,t),this}desaturate(t){return Xt(this._rgb,1,-t),this}rotate(t){return function(t,e){var i=It(t);i[0]=Vt(i[0]+e),i=Ft(i),t.r=i[0],t.g=i[1],t.b=i[2]}(this._rgb,t),this}}function Zt(t){if(t&&"object"==typeof t){const e=t.toString();return"[object CanvasPattern]"===e||"[object CanvasGradient]"===e}return!1}function Qt(t){return Zt(t)?t:new Jt(t)}function te(t){return Zt(t)?t:new Jt(t).saturate(.5).darken(.1).hexString()}const ee=["x","y","borderWidth","radius","tension"],ie=["color","borderColor","backgroundColor"];const se=new Map;function ne(t,e,i){return function(t,e){e=e||{};const i=t+JSON.stringify(e);let s=se.get(i);return s||(s=new Intl.NumberFormat(t,e),se.set(i,s)),s}(e,i).format(t)}const oe={values:t=>n(t)?t:""+t,numeric(t,e,i){if(0===t)return"0";const s=this.chart.options.locale;let n,o=t;if(i.length>1){const e=Math.max(Math.abs(i[0].value),Math.abs(i[i.length-1].value));(e<1e-4||e>1e15)&&(n="scientific"),o=function(t,e){let i=e.length>3?e[2].value-e[1].value:e[1].value-e[0].value;Math.abs(i)>=1&&t!==Math.floor(t)&&(i=t-Math.floor(t));return i}(t,i)}const a=z(Math.abs(o)),r=isNaN(a)?1:Math.max(Math.min(-1*Math.floor(a),20),0),l={notation:n,minimumFractionDigits:r,maximumFractionDigits:r};return Object.assign(l,this.options.ticks.format),ne(t,s,l)},logarithmic(t,e,i){if(0===t)return"0";const s=i[e].significand||t/Math.pow(10,Math.floor(z(t)));return[1,2,3,5,10,15].includes(s)||e>.8*i.length?oe.numeric.call(this,t,e,i):""}};var ae={formatters:oe};const re=Object.create(null),le=Object.create(null);function he(t,e){if(!e)return t;const i=e.split(".");for(let e=0,s=i.length;e<s;++e){const s=i[e];t=t[s]||(t[s]=Object.create(null))}return t}function ce(t,e,i){return"string"==typeof e?x(he(t,e),i):x(he(t,""),e)}class de{constructor(t,e){this.animation=void 0,this.backgroundColor="rgba(0,0,0,0.1)",this.borderColor="rgba(0,0,0,0.1)",this.color="#666",this.datasets={},this.devicePixelRatio=t=>t.chart.platform.getDevicePixelRatio(),this.elements={},this.events=["mousemove","mouseout","click","touchstart","touchmove"],this.font={family:"'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",size:12,style:"normal",lineHeight:1.2,weight:null},this.hover={},this.hoverBackgroundColor=(t,e)=>te(e.backgroundColor),this.hoverBorderColor=(t,e)=>te(e.borderColor),this.hoverColor=(t,e)=>te(e.color),this.indexAxis="x",this.interaction={mode:"nearest",intersect:!0,includeInvisible:!1},this.maintainAspectRatio=!0,this.onHover=null,this.onClick=null,this.parsing=!0,this.plugins={},this.responsive=!0,this.scale=void 0,this.scales={},this.showLine=!0,this.drawActiveElementsOnTop=!0,this.describe(t),this.apply(e)}set(t,e){return ce(this,t,e)}get(t){return he(this,t)}describe(t,e){return ce(le,t,e)}override(t,e){return ce(re,t,e)}route(t,e,i,s){const n=he(this,t),a=he(this,i),r="_"+e;Object.defineProperties(n,{[r]:{value:n[e],writable:!0},[e]:{enumerable:!0,get(){const t=this[r],e=a[s];return o(t)?Object.assign({},e,t):l(t,e)},set(t){this[r]=t}}})}apply(t){t.forEach((t=>t(this)))}}var ue=new de({_scriptable:t=>!t.startsWith("on"),_indexable:t=>"events"!==t,hover:{_fallback:"interaction"},interaction:{_scriptable:!1,_indexable:!1}},[function(t){t.set("animation",{delay:void 0,duration:1e3,easing:"easeOutQuart",fn:void 0,from:void 0,loop:void 0,to:void 0,type:void 0}),t.describe("animation",{_fallback:!1,_indexable:!1,_scriptable:t=>"onProgress"!==t&&"onComplete"!==t&&"fn"!==t}),t.set("animations",{colors:{type:"color",properties:ie},numbers:{type:"number",properties:ee}}),t.describe("animations",{_fallback:"animation"}),t.set("transitions",{active:{animation:{duration:400}},resize:{animation:{duration:0}},show:{animations:{colors:{from:"transparent"},visible:{type:"boolean",duration:0}}},hide:{animations:{colors:{to:"transparent"},visible:{type:"boolean",easing:"linear",fn:t=>0|t}}}})},function(t){t.set("layout",{autoPadding:!0,padding:{top:0,right:0,bottom:0,left:0}})},function(t){t.set("scale",{display:!0,offset:!1,reverse:!1,beginAtZero:!1,bounds:"ticks",clip:!0,grace:0,grid:{display:!0,lineWidth:1,drawOnChartArea:!0,drawTicks:!0,tickLength:8,tickWidth:(t,e)=>e.lineWidth,tickColor:(t,e)=>e.color,offset:!1},border:{display:!0,dash:[],dashOffset:0,width:1},title:{display:!1,text:"",padding:{top:4,bottom:4}},ticks:{minRotation:0,maxRotation:50,mirror:!1,textStrokeWidth:0,textStrokeColor:"",padding:3,display:!0,autoSkip:!0,autoSkipPadding:3,labelOffset:0,callback:ae.formatters.values,minor:{},major:{},align:"center",crossAlign:"near",showLabelBackdrop:!1,backdropColor:"rgba(255, 255, 255, 0.75)",backdropPadding:2}}),t.route("scale.ticks","color","","color"),t.route("scale.grid","color","","borderColor"),t.route("scale.border","color","","borderColor"),t.route("scale.title","color","","color"),t.describe("scale",{_fallback:!1,_scriptable:t=>!t.startsWith("before")&&!t.startsWith("after")&&"callback"!==t&&"parser"!==t,_indexable:t=>"borderDash"!==t&&"tickBorderDash"!==t&&"dash"!==t}),t.describe("scales",{_fallback:"scale"}),t.describe("scale.ticks",{_scriptable:t=>"backdropPadding"!==t&&"callback"!==t,_indexable:t=>"backdropPadding"!==t})}]);function fe(){return"undefined"!=typeof window&&"undefined"!=typeof document}function ge(t){let e=t.parentNode;return e&&"[object ShadowRoot]"===e.toString()&&(e=e.host),e}function pe(t,e,i){let s;return"string"==typeof t?(s=parseInt(t,10),-1!==t.indexOf("%")&&(s=s/100*e.parentNode[i])):s=t,s}const me=t=>t.ownerDocument.defaultView.getComputedStyle(t,null);function xe(t,e){return me(t).getPropertyValue(e)}const be=["top","right","bottom","left"];function _e(t,e,i){const s={};i=i?"-"+i:"";for(let n=0;n<4;n++){const o=be[n];s[o]=parseFloat(t[e+"-"+o+i])||0}return s.width=s.left+s.right,s.height=s.top+s.bottom,s}const ye=(t,e,i)=>(t>0||e>0)&&(!i||!i.shadowRoot);function ve(t,e){if("native"in t)return t;const{canvas:i,currentDevicePixelRatio:s}=e,n=me(i),o="border-box"===n.boxSizing,a=_e(n,"padding"),r=_e(n,"border","width"),{x:l,y:h,box:c}=function(t,e){const i=t.touches,s=i&&i.length?i[0]:t,{offsetX:n,offsetY:o}=s;let a,r,l=!1;if(ye(n,o,t.target))a=n,r=o;else{const t=e.getBoundingClientRect();a=s.clientX-t.left,r=s.clientY-t.top,l=!0}return{x:a,y:r,box:l}}(t,i),d=a.left+(c&&r.left),u=a.top+(c&&r.top);let{width:f,height:g}=e;return o&&(f-=a.width+r.width,g-=a.height+r.height),{x:Math.round((l-d)/f*i.width/s),y:Math.round((h-u)/g*i.height/s)}}const Me=t=>Math.round(10*t)/10;function we(t,e,i,s){const n=me(t),o=_e(n,"margin"),a=pe(n.maxWidth,t,"clientWidth")||T,r=pe(n.maxHeight,t,"clientHeight")||T,l=function(t,e,i){let s,n;if(void 0===e||void 0===i){const o=t&&ge(t);if(o){const t=o.getBoundingClientRect(),a=me(o),r=_e(a,"border","width"),l=_e(a,"padding");e=t.width-l.width-r.width,i=t.height-l.height-r.height,s=pe(a.maxWidth,o,"clientWidth"),n=pe(a.maxHeight,o,"clientHeight")}else e=t.clientWidth,i=t.clientHeight}return{width:e,height:i,maxWidth:s||T,maxHeight:n||T}}(t,e,i);let{width:h,height:c}=l;if("content-box"===n.boxSizing){const t=_e(n,"border","width"),e=_e(n,"padding");h-=e.width+t.width,c-=e.height+t.height}h=Math.max(0,h-o.width),c=Math.max(0,s?h/s:c-o.height),h=Me(Math.min(h,a,l.maxWidth)),c=Me(Math.min(c,r,l.maxHeight)),h&&!c&&(c=Me(h/2));return(void 0!==e||void 0!==i)&&s&&l.height&&c>l.height&&(c=l.height,h=Me(Math.floor(c*s))),{width:h,height:c}}function ke(t,e,i){const s=e||1,n=Me(t.height*s),o=Me(t.width*s);t.height=Me(t.height),t.width=Me(t.width);const a=t.canvas;return a.style&&(i||!a.style.height&&!a.style.width)&&(a.style.height=`${t.height}px`,a.style.width=`${t.width}px`),(t.currentDevicePixelRatio!==s||a.height!==n||a.width!==o)&&(t.currentDevicePixelRatio=s,a.height=n,a.width=o,t.ctx.setTransform(s,0,0,s,0,0),!0)}const Se=function(){let t=!1;try{const e={get passive(){return t=!0,!1}};fe()&&(window.addEventListener("test",null,e),window.removeEventListener("test",null,e))}catch(t){}return t}();function Pe(t,e){const i=xe(t,e),s=i&&i.match(/^(\d+)(\.\d+)?px$/);return s?+s[1]:void 0}function De(t){return!t||s(t.size)||s(t.family)?null:(t.style?t.style+" ":"")+(t.weight?t.weight+" ":"")+t.size+"px "+t.family}function Ce(t,e,i,s,n){let o=e[n];return o||(o=e[n]=t.measureText(n).width,i.push(n)),o>s&&(s=o),s}function Oe(t,e,i,s){let o=(s=s||{}).data=s.data||{},a=s.garbageCollect=s.garbageCollect||[];s.font!==e&&(o=s.data={},a=s.garbageCollect=[],s.font=e),t.save(),t.font=e;let r=0;const l=i.length;let h,c,d,u,f;for(h=0;h<l;h++)if(u=i[h],null==u||n(u)){if(n(u))for(c=0,d=u.length;c<d;c++)f=u[c],null==f||n(f)||(r=Ce(t,o,a,r,f))}else r=Ce(t,o,a,r,u);t.restore();const g=a.length/2;if(g>i.length){for(h=0;h<g;h++)delete o[a[h]];a.splice(0,g)}return r}function Ae(t,e,i){const s=t.currentDevicePixelRatio,n=0!==i?Math.max(i/2,.5):0;return Math.round((e-n)*s)/s+n}function Te(t,e){(e||t)&&((e=e||t.getContext("2d")).save(),e.resetTransform(),e.clearRect(0,0,t.width,t.height),e.restore())}function Le(t,e,i,s){Ee(t,e,i,s,null)}function Ee(t,e,i,s,n){let o,a,r,l,h,c,d,u;const f=e.pointStyle,g=e.rotation,p=e.radius;let m=(g||0)*L;if(f&&"object"==typeof f&&(o=f.toString(),"[object HTMLImageElement]"===o||"[object HTMLCanvasElement]"===o))return t.save(),t.translate(i,s),t.rotate(m),t.drawImage(f,-f.width/2,-f.height/2,f.width,f.height),void t.restore();if(!(isNaN(p)||p<=0)){switch(t.beginPath(),f){default:n?t.ellipse(i,s,n/2,p,0,0,O):t.arc(i,s,p,0,O),t.closePath();break;case"triangle":c=n?n/2:p,t.moveTo(i+Math.sin(m)*c,s-Math.cos(m)*p),m+=I,t.lineTo(i+Math.sin(m)*c,s-Math.cos(m)*p),m+=I,t.lineTo(i+Math.sin(m)*c,s-Math.cos(m)*p),t.closePath();break;case"rectRounded":h=.516*p,l=p-h,a=Math.cos(m+R)*l,d=Math.cos(m+R)*(n?n/2-h:l),r=Math.sin(m+R)*l,u=Math.sin(m+R)*(n?n/2-h:l),t.arc(i-d,s-r,h,m-C,m-E),t.arc(i+u,s-a,h,m-E,m),t.arc(i+d,s+r,h,m,m+E),t.arc(i-u,s+a,h,m+E,m+C),t.closePath();break;case"rect":if(!g){l=Math.SQRT1_2*p,c=n?n/2:l,t.rect(i-c,s-l,2*c,2*l);break}m+=R;case"rectRot":d=Math.cos(m)*(n?n/2:p),a=Math.cos(m)*p,r=Math.sin(m)*p,u=Math.sin(m)*(n?n/2:p),t.moveTo(i-d,s-r),t.lineTo(i+u,s-a),t.lineTo(i+d,s+r),t.lineTo(i-u,s+a),t.closePath();break;case"crossRot":m+=R;case"cross":d=Math.cos(m)*(n?n/2:p),a=Math.cos(m)*p,r=Math.sin(m)*p,u=Math.sin(m)*(n?n/2:p),t.moveTo(i-d,s-r),t.lineTo(i+d,s+r),t.moveTo(i+u,s-a),t.lineTo(i-u,s+a);break;case"star":d=Math.cos(m)*(n?n/2:p),a=Math.cos(m)*p,r=Math.sin(m)*p,u=Math.sin(m)*(n?n/2:p),t.moveTo(i-d,s-r),t.lineTo(i+d,s+r),t.moveTo(i+u,s-a),t.lineTo(i-u,s+a),m+=R,d=Math.cos(m)*(n?n/2:p),a=Math.cos(m)*p,r=Math.sin(m)*p,u=Math.sin(m)*(n?n/2:p),t.moveTo(i-d,s-r),t.lineTo(i+d,s+r),t.moveTo(i+u,s-a),t.lineTo(i-u,s+a);break;case"line":a=n?n/2:Math.cos(m)*p,r=Math.sin(m)*p,t.moveTo(i-a,s-r),t.lineTo(i+a,s+r);break;case"dash":t.moveTo(i,s),t.lineTo(i+Math.cos(m)*(n?n/2:p),s+Math.sin(m)*p);break;case!1:t.closePath()}t.fill(),e.borderWidth>0&&t.stroke()}}function Re(t,e,i){return i=i||.5,!e||t&&t.x>e.left-i&&t.x<e.right+i&&t.y>e.top-i&&t.y<e.bottom+i}function Ie(t,e){t.save(),t.beginPath(),t.rect(e.left,e.top,e.right-e.left,e.bottom-e.top),t.clip()}function ze(t){t.restore()}function Fe(t,e,i,s,n){if(!e)return t.lineTo(i.x,i.y);if("middle"===n){const s=(e.x+i.x)/2;t.lineTo(s,e.y),t.lineTo(s,i.y)}else"after"===n!=!!s?t.lineTo(e.x,i.y):t.lineTo(i.x,e.y);t.lineTo(i.x,i.y)}function Ve(t,e,i,s){if(!e)return t.lineTo(i.x,i.y);t.bezierCurveTo(s?e.cp1x:e.cp2x,s?e.cp1y:e.cp2y,s?i.cp2x:i.cp1x,s?i.cp2y:i.cp1y,i.x,i.y)}function Be(t,e,i,s,n){if(n.strikethrough||n.underline){const o=t.measureText(s),a=e-o.actualBoundingBoxLeft,r=e+o.actualBoundingBoxRight,l=i-o.actualBoundingBoxAscent,h=i+o.actualBoundingBoxDescent,c=n.strikethrough?(l+h)/2:h;t.strokeStyle=t.fillStyle,t.beginPath(),t.lineWidth=n.decorationWidth||2,t.moveTo(a,c),t.lineTo(r,c),t.stroke()}}function We(t,e){const i=t.fillStyle;t.fillStyle=e.color,t.fillRect(e.left,e.top,e.width,e.height),t.fillStyle=i}function Ne(t,e,i,o,a,r={}){const l=n(e)?e:[e],h=r.strokeWidth>0&&""!==r.strokeColor;let c,d;for(t.save(),t.font=a.string,function(t,e){e.translation&&t.translate(e.translation[0],e.translation[1]),s(e.rotation)||t.rotate(e.rotation),e.color&&(t.fillStyle=e.color),e.textAlign&&(t.textAlign=e.textAlign),e.textBaseline&&(t.textBaseline=e.textBaseline)}(t,r),c=0;c<l.length;++c)d=l[c],r.backdrop&&We(t,r.backdrop),h&&(r.strokeColor&&(t.strokeStyle=r.strokeColor),s(r.strokeWidth)||(t.lineWidth=r.strokeWidth),t.strokeText(d,i,o,r.maxWidth)),t.fillText(d,i,o,r.maxWidth),Be(t,i,o,d,r),o+=Number(a.lineHeight);t.restore()}function He(t,e){const{x:i,y:s,w:n,h:o,radius:a}=e;t.arc(i+a.topLeft,s+a.topLeft,a.topLeft,1.5*C,C,!0),t.lineTo(i,s+o-a.bottomLeft),t.arc(i+a.bottomLeft,s+o-a.bottomLeft,a.bottomLeft,C,E,!0),t.lineTo(i+n-a.bottomRight,s+o),t.arc(i+n-a.bottomRight,s+o-a.bottomRight,a.bottomRight,E,0,!0),t.lineTo(i+n,s+a.topRight),t.arc(i+n-a.topRight,s+a.topRight,a.topRight,0,-E,!0),t.lineTo(i+a.topLeft,s)}function je(t,e=[""],i,s,n=(()=>t[0])){const o=i||t;void 0===s&&(s=ti("_fallback",t));const a={[Symbol.toStringTag]:"Object",_cacheable:!0,_scopes:t,_rootScopes:o,_fallback:s,_getTarget:n,override:i=>je([i,...t],e,o,s)};return new Proxy(a,{deleteProperty:(e,i)=>(delete e[i],delete e._keys,delete t[0][i],!0),get:(i,s)=>qe(i,s,(()=>function(t,e,i,s){let n;for(const o of e)if(n=ti(Ue(o,t),i),void 0!==n)return Xe(t,n)?Ze(i,s,t,n):n}(s,e,t,i))),getOwnPropertyDescriptor:(t,e)=>Reflect.getOwnPropertyDescriptor(t._scopes[0],e),getPrototypeOf:()=>Reflect.getPrototypeOf(t[0]),has:(t,e)=>ei(t).includes(e),ownKeys:t=>ei(t),set(t,e,i){const s=t._storage||(t._storage=n());return t[e]=s[e]=i,delete t._keys,!0}})}function $e(t,e,i,s){const a={_cacheable:!1,_proxy:t,_context:e,_subProxy:i,_stack:new Set,_descriptors:Ye(t,s),setContext:e=>$e(t,e,i,s),override:n=>$e(t.override(n),e,i,s)};return new Proxy(a,{deleteProperty:(e,i)=>(delete e[i],delete t[i],!0),get:(t,e,i)=>qe(t,e,(()=>function(t,e,i){const{_proxy:s,_context:a,_subProxy:r,_descriptors:l}=t;let h=s[e];S(h)&&l.isScriptable(e)&&(h=function(t,e,i,s){const{_proxy:n,_context:o,_subProxy:a,_stack:r}=i;if(r.has(t))throw new Error("Recursion detected: "+Array.from(r).join("->")+"->"+t);r.add(t);let l=e(o,a||s);r.delete(t),Xe(t,l)&&(l=Ze(n._scopes,n,t,l));return l}(e,h,t,i));n(h)&&h.length&&(h=function(t,e,i,s){const{_proxy:n,_context:a,_subProxy:r,_descriptors:l}=i;if(void 0!==a.index&&s(t))return e[a.index%e.length];if(o(e[0])){const i=e,s=n._scopes.filter((t=>t!==i));e=[];for(const o of i){const i=Ze(s,n,t,o);e.push($e(i,a,r&&r[t],l))}}return e}(e,h,t,l.isIndexable));Xe(e,h)&&(h=$e(h,a,r&&r[e],l));return h}(t,e,i))),getOwnPropertyDescriptor:(e,i)=>e._descriptors.allKeys?Reflect.has(t,i)?{enumerable:!0,configurable:!0}:void 0:Reflect.getOwnPropertyDescriptor(t,i),getPrototypeOf:()=>Reflect.getPrototypeOf(t),has:(e,i)=>Reflect.has(t,i),ownKeys:()=>Reflect.ownKeys(t),set:(e,i,s)=>(t[i]=s,delete e[i],!0)})}function Ye(t,e={scriptable:!0,indexable:!0}){const{_scriptable:i=e.scriptable,_indexable:s=e.indexable,_allKeys:n=e.allKeys}=t;return{allKeys:n,scriptable:i,indexable:s,isScriptable:S(i)?i:()=>i,isIndexable:S(s)?s:()=>s}}const Ue=(t,e)=>t?t+w(e):e,Xe=(t,e)=>o(e)&&"adapters"!==t&&(null===Object.getPrototypeOf(e)||e.constructor===Object);function qe(t,e,i){if(Object.prototype.hasOwnProperty.call(t,e)||"constructor"===e)return t[e];const s=i();return t[e]=s,s}function Ke(t,e,i){return S(t)?t(e,i):t}const Ge=(t,e)=>!0===t?e:"string"==typeof t?M(e,t):void 0;function Je(t,e,i,s,n){for(const o of e){const e=Ge(i,o);if(e){t.add(e);const o=Ke(e._fallback,i,n);if(void 0!==o&&o!==i&&o!==s)return o}else if(!1===e&&void 0!==s&&i!==s)return null}return!1}function Ze(t,e,i,s){const a=e._rootScopes,r=Ke(e._fallback,i,s),l=[...t,...a],h=new Set;h.add(s);let c=Qe(h,l,i,r||i,s);return null!==c&&((void 0===r||r===i||(c=Qe(h,l,r,c,s),null!==c))&&je(Array.from(h),[""],a,r,(()=>function(t,e,i){const s=t._getTarget();e in s||(s[e]={});const a=s[e];if(n(a)&&o(i))return i;return a||{}}(e,i,s))))}function Qe(t,e,i,s,n){for(;i;)i=Je(t,e,i,s,n);return i}function ti(t,e){for(const i of e){if(!i)continue;const e=i[t];if(void 0!==e)return e}}function ei(t){let e=t._keys;return e||(e=t._keys=function(t){const e=new Set;for(const i of t)for(const t of Object.keys(i).filter((t=>!t.startsWith("_"))))e.add(t);return Array.from(e)}(t._scopes)),e}function ii(t,e,i,s){const{iScale:n}=t,{key:o="r"}=this._parsing,a=new Array(s);let r,l,h,c;for(r=0,l=s;r<l;++r)h=r+i,c=e[h],a[r]={r:n.parse(M(c,o),h)};return a}const si=Number.EPSILON||1e-14,ni=(t,e)=>e<t.length&&!t[e].skip&&t[e],oi=t=>"x"===t?"y":"x";function ai(t,e,i,s){const n=t.skip?e:t,o=e,a=i.skip?e:i,r=q(o,n),l=q(a,o);let h=r/(r+l),c=l/(r+l);h=isNaN(h)?0:h,c=isNaN(c)?0:c;const d=s*h,u=s*c;return{previous:{x:o.x-d*(a.x-n.x),y:o.y-d*(a.y-n.y)},next:{x:o.x+u*(a.x-n.x),y:o.y+u*(a.y-n.y)}}}function ri(t,e="x"){const i=oi(e),s=t.length,n=Array(s).fill(0),o=Array(s);let a,r,l,h=ni(t,0);for(a=0;a<s;++a)if(r=l,l=h,h=ni(t,a+1),l){if(h){const t=h[e]-l[e];n[a]=0!==t?(h[i]-l[i])/t:0}o[a]=r?h?F(n[a-1])!==F(n[a])?0:(n[a-1]+n[a])/2:n[a-1]:n[a]}!function(t,e,i){const s=t.length;let n,o,a,r,l,h=ni(t,0);for(let c=0;c<s-1;++c)l=h,h=ni(t,c+1),l&&h&&(V(e[c],0,si)?i[c]=i[c+1]=0:(n=i[c]/e[c],o=i[c+1]/e[c],r=Math.pow(n,2)+Math.pow(o,2),r<=9||(a=3/Math.sqrt(r),i[c]=n*a*e[c],i[c+1]=o*a*e[c])))}(t,n,o),function(t,e,i="x"){const s=oi(i),n=t.length;let o,a,r,l=ni(t,0);for(let h=0;h<n;++h){if(a=r,r=l,l=ni(t,h+1),!r)continue;const n=r[i],c=r[s];a&&(o=(n-a[i])/3,r[`cp1${i}`]=n-o,r[`cp1${s}`]=c-o*e[h]),l&&(o=(l[i]-n)/3,r[`cp2${i}`]=n+o,r[`cp2${s}`]=c+o*e[h])}}(t,o,e)}function li(t,e,i){return Math.max(Math.min(t,i),e)}function hi(t,e,i,s,n){let o,a,r,l;if(e.spanGaps&&(t=t.filter((t=>!t.skip))),"monotone"===e.cubicInterpolationMode)ri(t,n);else{let i=s?t[t.length-1]:t[0];for(o=0,a=t.length;o<a;++o)r=t[o],l=ai(i,r,t[Math.min(o+1,a-(s?0:1))%a],e.tension),r.cp1x=l.previous.x,r.cp1y=l.previous.y,r.cp2x=l.next.x,r.cp2y=l.next.y,i=r}e.capBezierPoints&&function(t,e){let i,s,n,o,a,r=Re(t[0],e);for(i=0,s=t.length;i<s;++i)a=o,o=r,r=i<s-1&&Re(t[i+1],e),o&&(n=t[i],a&&(n.cp1x=li(n.cp1x,e.left,e.right),n.cp1y=li(n.cp1y,e.top,e.bottom)),r&&(n.cp2x=li(n.cp2x,e.left,e.right),n.cp2y=li(n.cp2y,e.top,e.bottom)))}(t,i)}const ci=t=>0===t||1===t,di=(t,e,i)=>-Math.pow(2,10*(t-=1))*Math.sin((t-e)*O/i),ui=(t,e,i)=>Math.pow(2,-10*t)*Math.sin((t-e)*O/i)+1,fi={linear:t=>t,easeInQuad:t=>t*t,easeOutQuad:t=>-t*(t-2),easeInOutQuad:t=>(t/=.5)<1?.5*t*t:-.5*(--t*(t-2)-1),easeInCubic:t=>t*t*t,easeOutCubic:t=>(t-=1)*t*t+1,easeInOutCubic:t=>(t/=.5)<1?.5*t*t*t:.5*((t-=2)*t*t+2),easeInQuart:t=>t*t*t*t,easeOutQuart:t=>-((t-=1)*t*t*t-1),easeInOutQuart:t=>(t/=.5)<1?.5*t*t*t*t:-.5*((t-=2)*t*t*t-2),easeInQuint:t=>t*t*t*t*t,easeOutQuint:t=>(t-=1)*t*t*t*t+1,easeInOutQuint:t=>(t/=.5)<1?.5*t*t*t*t*t:.5*((t-=2)*t*t*t*t+2),easeInSine:t=>1-Math.cos(t*E),easeOutSine:t=>Math.sin(t*E),easeInOutSine:t=>-.5*(Math.cos(C*t)-1),easeInExpo:t=>0===t?0:Math.pow(2,10*(t-1)),easeOutExpo:t=>1===t?1:1-Math.pow(2,-10*t),easeInOutExpo:t=>ci(t)?t:t<.5?.5*Math.pow(2,10*(2*t-1)):.5*(2-Math.pow(2,-10*(2*t-1))),easeInCirc:t=>t>=1?t:-(Math.sqrt(1-t*t)-1),easeOutCirc:t=>Math.sqrt(1-(t-=1)*t),easeInOutCirc:t=>(t/=.5)<1?-.5*(Math.sqrt(1-t*t)-1):.5*(Math.sqrt(1-(t-=2)*t)+1),easeInElastic:t=>ci(t)?t:di(t,.075,.3),easeOutElastic:t=>ci(t)?t:ui(t,.075,.3),easeInOutElastic(t){const e=.1125;return ci(t)?t:t<.5?.5*di(2*t,e,.45):.5+.5*ui(2*t-1,e,.45)},easeInBack(t){const e=1.70158;return t*t*((e+1)*t-e)},easeOutBack(t){const e=1.70158;return(t-=1)*t*((e+1)*t+e)+1},easeInOutBack(t){let e=1.70158;return(t/=.5)<1?t*t*((1+(e*=1.525))*t-e)*.5:.5*((t-=2)*t*((1+(e*=1.525))*t+e)+2)},easeInBounce:t=>1-fi.easeOutBounce(1-t),easeOutBounce(t){const e=7.5625,i=2.75;return t<1/i?e*t*t:t<2/i?e*(t-=1.5/i)*t+.75:t<2.5/i?e*(t-=2.25/i)*t+.9375:e*(t-=2.625/i)*t+.984375},easeInOutBounce:t=>t<.5?.5*fi.easeInBounce(2*t):.5*fi.easeOutBounce(2*t-1)+.5};function gi(t,e,i,s){return{x:t.x+i*(e.x-t.x),y:t.y+i*(e.y-t.y)}}function pi(t,e,i,s){return{x:t.x+i*(e.x-t.x),y:"middle"===s?i<.5?t.y:e.y:"after"===s?i<1?t.y:e.y:i>0?e.y:t.y}}function mi(t,e,i,s){const n={x:t.cp2x,y:t.cp2y},o={x:e.cp1x,y:e.cp1y},a=gi(t,n,i),r=gi(n,o,i),l=gi(o,e,i),h=gi(a,r,i),c=gi(r,l,i);return gi(h,c,i)}const xi=/^(normal|(\d+(?:\.\d+)?)(px|em|%)?)$/,bi=/^(normal|italic|initial|inherit|unset|(oblique( -?[0-9]?[0-9]deg)?))$/;function _i(t,e){const i=(""+t).match(xi);if(!i||"normal"===i[1])return 1.2*e;switch(t=+i[2],i[3]){case"px":return t;case"%":t/=100}return e*t}const yi=t=>+t||0;function vi(t,e){const i={},s=o(e),n=s?Object.keys(e):e,a=o(t)?s?i=>l(t[i],t[e[i]]):e=>t[e]:()=>t;for(const t of n)i[t]=yi(a(t));return i}function Mi(t){return vi(t,{top:"y",right:"x",bottom:"y",left:"x"})}function wi(t){return vi(t,["topLeft","topRight","bottomLeft","bottomRight"])}function ki(t){const e=Mi(t);return e.width=e.left+e.right,e.height=e.top+e.bottom,e}function Si(t,e){t=t||{},e=e||ue.font;let i=l(t.size,e.size);"string"==typeof i&&(i=parseInt(i,10));let s=l(t.style,e.style);s&&!(""+s).match(bi)&&(console.warn('Invalid font style specified: "'+s+'"'),s=void 0);const n={family:l(t.family,e.family),lineHeight:_i(l(t.lineHeight,e.lineHeight),i),size:i,style:s,weight:l(t.weight,e.weight),string:""};return n.string=De(n),n}function Pi(t,e,i,s){let o,a,r,l=!0;for(o=0,a=t.length;o<a;++o)if(r=t[o],void 0!==r&&(void 0!==e&&"function"==typeof r&&(r=r(e),l=!1),void 0!==i&&n(r)&&(r=r[i%r.length],l=!1),void 0!==r))return s&&!l&&(s.cacheable=!1),r}function Di(t,e,i){const{min:s,max:n}=t,o=c(e,(n-s)/2),a=(t,e)=>i&&0===t?0:t+e;return{min:a(s,-Math.abs(o)),max:a(n,o)}}function Ci(t,e){return Object.assign(Object.create(t),e)}function Oi(t,e,i){return t?function(t,e){return{x:i=>t+t+e-i,setWidth(t){e=t},textAlign:t=>"center"===t?t:"right"===t?"left":"right",xPlus:(t,e)=>t-e,leftForLtr:(t,e)=>t-e}}(e,i):{x:t=>t,setWidth(t){},textAlign:t=>t,xPlus:(t,e)=>t+e,leftForLtr:(t,e)=>t}}function Ai(t,e){let i,s;"ltr"!==e&&"rtl"!==e||(i=t.canvas.style,s=[i.getPropertyValue("direction"),i.getPropertyPriority("direction")],i.setProperty("direction",e,"important"),t.prevTextDirection=s)}function Ti(t,e){void 0!==e&&(delete t.prevTextDirection,t.canvas.style.setProperty("direction",e[0],e[1]))}function Li(t){return"angle"===t?{between:J,compare:K,normalize:G}:{between:tt,compare:(t,e)=>t-e,normalize:t=>t}}function Ei({start:t,end:e,count:i,loop:s,style:n}){return{start:t%i,end:e%i,loop:s&&(e-t+1)%i==0,style:n}}function Ri(t,e,i){if(!i)return[t];const{property:s,start:n,end:o}=i,a=e.length,{compare:r,between:l,normalize:h}=Li(s),{start:c,end:d,loop:u,style:f}=function(t,e,i){const{property:s,start:n,end:o}=i,{between:a,normalize:r}=Li(s),l=e.length;let h,c,{start:d,end:u,loop:f}=t;if(f){for(d+=l,u+=l,h=0,c=l;h<c&&a(r(e[d%l][s]),n,o);++h)d--,u--;d%=l,u%=l}return u<d&&(u+=l),{start:d,end:u,loop:f,style:t.style}}(t,e,i),g=[];let p,m,x,b=!1,_=null;const y=()=>b||l(n,x,p)&&0!==r(n,x),v=()=>!b||0===r(o,p)||l(o,x,p);for(let t=c,i=c;t<=d;++t)m=e[t%a],m.skip||(p=h(m[s]),p!==x&&(b=l(p,n,o),null===_&&y()&&(_=0===r(p,n)?t:i),null!==_&&v()&&(g.push(Ei({start:_,end:t,loop:u,count:a,style:f})),_=null),i=t,x=p));return null!==_&&g.push(Ei({start:_,end:d,loop:u,count:a,style:f})),g}function Ii(t,e){const i=[],s=t.segments;for(let n=0;n<s.length;n++){const o=Ri(s[n],t.points,e);o.length&&i.push(...o)}return i}function zi(t,e){const i=t.points,s=t.options.spanGaps,n=i.length;if(!n)return[];const o=!!t._loop,{start:a,end:r}=function(t,e,i,s){let n=0,o=e-1;if(i&&!s)for(;n<e&&!t[n].skip;)n++;for(;n<e&&t[n].skip;)n++;for(n%=e,i&&(o+=n);o>n&&t[o%e].skip;)o--;return o%=e,{start:n,end:o}}(i,n,o,s);if(!0===s)return Fi(t,[{start:a,end:r,loop:o}],i,e);return Fi(t,function(t,e,i,s){const n=t.length,o=[];let a,r=e,l=t[e];for(a=e+1;a<=i;++a){const i=t[a%n];i.skip||i.stop?l.skip||(s=!1,o.push({start:e%n,end:(a-1)%n,loop:s}),e=r=i.stop?a:null):(r=a,l.skip&&(e=a)),l=i}return null!==r&&o.push({start:e%n,end:r%n,loop:s}),o}(i,a,r<a?r+n:r,!!t._fullLoop&&0===a&&r===n-1),i,e)}function Fi(t,e,i,s){return s&&s.setContext&&i?function(t,e,i,s){const n=t._chart.getContext(),o=Vi(t.options),{_datasetIndex:a,options:{spanGaps:r}}=t,l=i.length,h=[];let c=o,d=e[0].start,u=d;function f(t,e,s,n){const o=r?-1:1;if(t!==e){for(t+=l;i[t%l].skip;)t-=o;for(;i[e%l].skip;)e+=o;t%l!=e%l&&(h.push({start:t%l,end:e%l,loop:s,style:n}),c=n,d=e%l)}}for(const t of e){d=r?d:t.start;let e,o=i[d%l];for(u=d+1;u<=t.end;u++){const r=i[u%l];e=Vi(s.setContext(Ci(n,{type:"segment",p0:o,p1:r,p0DataIndex:(u-1)%l,p1DataIndex:u%l,datasetIndex:a}))),Bi(e,c)&&f(d,u-1,t.loop,c),o=r,c=e}d<u-1&&f(d,u-1,t.loop,c)}return h}(t,e,i,s):e}function Vi(t){return{backgroundColor:t.backgroundColor,borderCapStyle:t.borderCapStyle,borderDash:t.borderDash,borderDashOffset:t.borderDashOffset,borderJoinStyle:t.borderJoinStyle,borderWidth:t.borderWidth,borderColor:t.borderColor}}function Bi(t,e){if(!e)return!1;const i=[],s=function(t,e){return Zt(e)?(i.includes(e)||i.push(e),i.indexOf(e)):e};return JSON.stringify(t,s)!==JSON.stringify(e,s)}function Wi(t,e,i){return t.options.clip?t[i]:e[i]}function Ni(t,e){const i=e._clip;if(i.disabled)return!1;const s=function(t,e){const{xScale:i,yScale:s}=t;return i&&s?{left:Wi(i,e,"left"),right:Wi(i,e,"right"),top:Wi(s,e,"top"),bottom:Wi(s,e,"bottom")}:e}(e,t.chartArea);return{left:!1===i.left?0:s.left-(!0===i.left?0:i.left),right:!1===i.right?t.width:s.right+(!0===i.right?0:i.right),top:!1===i.top?0:s.top-(!0===i.top?0:i.top),bottom:!1===i.bottom?t.height:s.bottom+(!0===i.bottom?0:i.bottom)}}var Hi=Object.freeze({__proto__:null,HALF_PI:E,INFINITY:T,PI:C,PITAU:A,QUARTER_PI:R,RAD_PER_DEG:L,TAU:O,TWO_THIRDS_PI:I,_addGrace:Di,_alignPixel:Ae,_alignStartEnd:ft,_angleBetween:J,_angleDiff:K,_arrayUnique:lt,_attachContext:$e,_bezierCurveTo:Ve,_bezierInterpolation:mi,_boundSegment:Ri,_boundSegments:Ii,_capitalize:w,_computeSegments:zi,_createResolver:je,_decimalPlaces:U,_deprecated:function(t,e,i,s){void 0!==e&&console.warn(t+': "'+i+'" is deprecated. Please use "'+s+'" instead')},_descriptors:Ye,_elementsEqual:f,_factorize:W,_filterBetween:nt,_getParentNode:ge,_getStartAndCountOfVisiblePoints:pt,_int16Range:Q,_isBetween:tt,_isClickEvent:D,_isDomSupported:fe,_isPointInArea:Re,_limitValue:Z,_longestText:Oe,_lookup:et,_lookupByKey:it,_measureText:Ce,_merger:m,_mergerIf:_,_normalizeAngle:G,_parseObjectDataRadialScale:ii,_pointInLine:gi,_readValueToProps:vi,_rlookupByKey:st,_scaleRangesChanged:mt,_setMinAndMaxByKey:j,_splitKey:v,_steppedInterpolation:pi,_steppedLineTo:Fe,_textX:gt,_toLeftRightCenter:ut,_updateBezierControlPoints:hi,addRoundedRectPath:He,almostEquals:V,almostWhole:H,callback:d,clearCanvas:Te,clipArea:Ie,clone:g,color:Qt,createContext:Ci,debounce:dt,defined:k,distanceBetweenPoints:q,drawPoint:Le,drawPointLegend:Ee,each:u,easingEffects:fi,finiteOrDefault:r,fontString:function(t,e,i){return e+" "+t+"px "+i},formatNumber:ne,getAngleFromPoint:X,getDatasetClipArea:Ni,getHoverColor:te,getMaximumSize:we,getRelativePosition:ve,getRtlAdapter:Oi,getStyle:xe,isArray:n,isFinite:a,isFunction:S,isNullOrUndef:s,isNumber:N,isObject:o,isPatternOrGradient:Zt,listenArrayEvents:at,log10:z,merge:x,mergeIf:b,niceNum:B,noop:e,overrideTextDirection:Ai,readUsedSize:Pe,renderText:Ne,requestAnimFrame:ht,resolve:Pi,resolveObjectKey:M,restoreTextDirection:Ti,retinaScale:ke,setsEqual:P,sign:F,splineCurve:ai,splineCurveMonotone:ri,supportsEventListenerOptions:Se,throttled:ct,toDegrees:Y,toDimension:c,toFont:Si,toFontString:De,toLineHeight:_i,toPadding:ki,toPercentage:h,toRadians:$,toTRBL:Mi,toTRBLCorners:wi,uid:i,unclipArea:ze,unlistenArrayEvents:rt,valueOrDefault:l});function ji(t,e,i,n){const{controller:o,data:a,_sorted:r}=t,l=o._cachedMeta.iScale,h=t.dataset&&t.dataset.options?t.dataset.options.spanGaps:null;if(l&&e===l.axis&&"r"!==e&&r&&a.length){const r=l._reversePixels?st:it;if(!n){const n=r(a,e,i);if(h){const{vScale:e}=o._cachedMeta,{_parsed:i}=t,a=i.slice(0,n.lo+1).reverse().findIndex((t=>!s(t[e.axis])));n.lo-=Math.max(0,a);const r=i.slice(n.hi).findIndex((t=>!s(t[e.axis])));n.hi+=Math.max(0,r)}return n}if(o._sharedOptions){const t=a[0],s="function"==typeof t.getRange&&t.getRange(e);if(s){const t=r(a,e,i-s),n=r(a,e,i+s);return{lo:t.lo,hi:n.hi}}}}return{lo:0,hi:a.length-1}}function $i(t,e,i,s,n){const o=t.getSortedVisibleDatasetMetas(),a=i[e];for(let t=0,i=o.length;t<i;++t){const{index:i,data:r}=o[t],{lo:l,hi:h}=ji(o[t],e,a,n);for(let t=l;t<=h;++t){const e=r[t];e.skip||s(e,i,t)}}}function Yi(t,e,i,s,n){const o=[];if(!n&&!t.isPointInArea(e))return o;return $i(t,i,e,(function(i,a,r){(n||Re(i,t.chartArea,0))&&i.inRange(e.x,e.y,s)&&o.push({element:i,datasetIndex:a,index:r})}),!0),o}function Ui(t,e,i,s,n,o){let a=[];const r=function(t){const e=-1!==t.indexOf("x"),i=-1!==t.indexOf("y");return function(t,s){const n=e?Math.abs(t.x-s.x):0,o=i?Math.abs(t.y-s.y):0;return Math.sqrt(Math.pow(n,2)+Math.pow(o,2))}}(i);let l=Number.POSITIVE_INFINITY;return $i(t,i,e,(function(i,h,c){const d=i.inRange(e.x,e.y,n);if(s&&!d)return;const u=i.getCenterPoint(n);if(!(!!o||t.isPointInArea(u))&&!d)return;const f=r(e,u);f<l?(a=[{element:i,datasetIndex:h,index:c}],l=f):f===l&&a.push({element:i,datasetIndex:h,index:c})})),a}function Xi(t,e,i,s,n,o){return o||t.isPointInArea(e)?"r"!==i||s?Ui(t,e,i,s,n,o):function(t,e,i,s){let n=[];return $i(t,i,e,(function(t,i,o){const{startAngle:a,endAngle:r}=t.getProps(["startAngle","endAngle"],s),{angle:l}=X(t,{x:e.x,y:e.y});J(l,a,r)&&n.push({element:t,datasetIndex:i,index:o})})),n}(t,e,i,n):[]}function qi(t,e,i,s,n){const o=[],a="x"===i?"inXRange":"inYRange";let r=!1;return $i(t,i,e,((t,s,l)=>{t[a]&&t[a](e[i],n)&&(o.push({element:t,datasetIndex:s,index:l}),r=r||t.inRange(e.x,e.y,n))})),s&&!r?[]:o}var Ki={evaluateInteractionItems:$i,modes:{index(t,e,i,s){const n=ve(e,t),o=i.axis||"x",a=i.includeInvisible||!1,r=i.intersect?Yi(t,n,o,s,a):Xi(t,n,o,!1,s,a),l=[];return r.length?(t.getSortedVisibleDatasetMetas().forEach((t=>{const e=r[0].index,i=t.data[e];i&&!i.skip&&l.push({element:i,datasetIndex:t.index,index:e})})),l):[]},dataset(t,e,i,s){const n=ve(e,t),o=i.axis||"xy",a=i.includeInvisible||!1;let r=i.intersect?Yi(t,n,o,s,a):Xi(t,n,o,!1,s,a);if(r.length>0){const e=r[0].datasetIndex,i=t.getDatasetMeta(e).data;r=[];for(let t=0;t<i.length;++t)r.push({element:i[t],datasetIndex:e,index:t})}return r},point:(t,e,i,s)=>Yi(t,ve(e,t),i.axis||"xy",s,i.includeInvisible||!1),nearest(t,e,i,s){const n=ve(e,t),o=i.axis||"xy",a=i.includeInvisible||!1;return Xi(t,n,o,i.intersect,s,a)},x:(t,e,i,s)=>qi(t,ve(e,t),"x",i.intersect,s),y:(t,e,i,s)=>qi(t,ve(e,t),"y",i.intersect,s)}};const Gi=["left","top","right","bottom"];function Ji(t,e){return t.filter((t=>t.pos===e))}function Zi(t,e){return t.filter((t=>-1===Gi.indexOf(t.pos)&&t.box.axis===e))}function Qi(t,e){return t.sort(((t,i)=>{const s=e?i:t,n=e?t:i;return s.weight===n.weight?s.index-n.index:s.weight-n.weight}))}function ts(t,e){const i=function(t){const e={};for(const i of t){const{stack:t,pos:s,stackWeight:n}=i;if(!t||!Gi.includes(s))continue;const o=e[t]||(e[t]={count:0,placed:0,weight:0,size:0});o.count++,o.weight+=n}return e}(t),{vBoxMaxWidth:s,hBoxMaxHeight:n}=e;let o,a,r;for(o=0,a=t.length;o<a;++o){r=t[o];const{fullSize:a}=r.box,l=i[r.stack],h=l&&r.stackWeight/l.weight;r.horizontal?(r.width=h?h*s:a&&e.availableWidth,r.height=n):(r.width=s,r.height=h?h*n:a&&e.availableHeight)}return i}function es(t,e,i,s){return Math.max(t[i],e[i])+Math.max(t[s],e[s])}function is(t,e){t.top=Math.max(t.top,e.top),t.left=Math.max(t.left,e.left),t.bottom=Math.max(t.bottom,e.bottom),t.right=Math.max(t.right,e.right)}function ss(t,e,i,s){const{pos:n,box:a}=i,r=t.maxPadding;if(!o(n)){i.size&&(t[n]-=i.size);const e=s[i.stack]||{size:0,count:1};e.size=Math.max(e.size,i.horizontal?a.height:a.width),i.size=e.size/e.count,t[n]+=i.size}a.getPadding&&is(r,a.getPadding());const l=Math.max(0,e.outerWidth-es(r,t,"left","right")),h=Math.max(0,e.outerHeight-es(r,t,"top","bottom")),c=l!==t.w,d=h!==t.h;return t.w=l,t.h=h,i.horizontal?{same:c,other:d}:{same:d,other:c}}function ns(t,e){const i=e.maxPadding;function s(t){const s={left:0,top:0,right:0,bottom:0};return t.forEach((t=>{s[t]=Math.max(e[t],i[t])})),s}return s(t?["left","right"]:["top","bottom"])}function os(t,e,i,s){const n=[];let o,a,r,l,h,c;for(o=0,a=t.length,h=0;o<a;++o){r=t[o],l=r.box,l.update(r.width||e.w,r.height||e.h,ns(r.horizontal,e));const{same:a,other:d}=ss(e,i,r,s);h|=a&&n.length,c=c||d,l.fullSize||n.push(r)}return h&&os(n,e,i,s)||c}function as(t,e,i,s,n){t.top=i,t.left=e,t.right=e+s,t.bottom=i+n,t.width=s,t.height=n}function rs(t,e,i,s){const n=i.padding;let{x:o,y:a}=e;for(const r of t){const t=r.box,l=s[r.stack]||{count:1,placed:0,weight:1},h=r.stackWeight/l.weight||1;if(r.horizontal){const s=e.w*h,o=l.size||t.height;k(l.start)&&(a=l.start),t.fullSize?as(t,n.left,a,i.outerWidth-n.right-n.left,o):as(t,e.left+l.placed,a,s,o),l.start=a,l.placed+=s,a=t.bottom}else{const s=e.h*h,a=l.size||t.width;k(l.start)&&(o=l.start),t.fullSize?as(t,o,n.top,a,i.outerHeight-n.bottom-n.top):as(t,o,e.top+l.placed,a,s),l.start=o,l.placed+=s,o=t.right}}e.x=o,e.y=a}var ls={addBox(t,e){t.boxes||(t.boxes=[]),e.fullSize=e.fullSize||!1,e.position=e.position||"top",e.weight=e.weight||0,e._layers=e._layers||function(){return[{z:0,draw(t){e.draw(t)}}]},t.boxes.push(e)},removeBox(t,e){const i=t.boxes?t.boxes.indexOf(e):-1;-1!==i&&t.boxes.splice(i,1)},configure(t,e,i){e.fullSize=i.fullSize,e.position=i.position,e.weight=i.weight},update(t,e,i,s){if(!t)return;const n=ki(t.options.layout.padding),o=Math.max(e-n.width,0),a=Math.max(i-n.height,0),r=function(t){const e=function(t){const e=[];let i,s,n,o,a,r;for(i=0,s=(t||[]).length;i<s;++i)n=t[i],({position:o,options:{stack:a,stackWeight:r=1}}=n),e.push({index:i,box:n,pos:o,horizontal:n.isHorizontal(),weight:n.weight,stack:a&&o+a,stackWeight:r});return e}(t),i=Qi(e.filter((t=>t.box.fullSize)),!0),s=Qi(Ji(e,"left"),!0),n=Qi(Ji(e,"right")),o=Qi(Ji(e,"top"),!0),a=Qi(Ji(e,"bottom")),r=Zi(e,"x"),l=Zi(e,"y");return{fullSize:i,leftAndTop:s.concat(o),rightAndBottom:n.concat(l).concat(a).concat(r),chartArea:Ji(e,"chartArea"),vertical:s.concat(n).concat(l),horizontal:o.concat(a).concat(r)}}(t.boxes),l=r.vertical,h=r.horizontal;u(t.boxes,(t=>{"function"==typeof t.beforeLayout&&t.beforeLayout()}));const c=l.reduce(((t,e)=>e.box.options&&!1===e.box.options.display?t:t+1),0)||1,d=Object.freeze({outerWidth:e,outerHeight:i,padding:n,availableWidth:o,availableHeight:a,vBoxMaxWidth:o/2/c,hBoxMaxHeight:a/2}),f=Object.assign({},n);is(f,ki(s));const g=Object.assign({maxPadding:f,w:o,h:a,x:n.left,y:n.top},n),p=ts(l.concat(h),d);os(r.fullSize,g,d,p),os(l,g,d,p),os(h,g,d,p)&&os(l,g,d,p),function(t){const e=t.maxPadding;function i(i){const s=Math.max(e[i]-t[i],0);return t[i]+=s,s}t.y+=i("top"),t.x+=i("left"),i("right"),i("bottom")}(g),rs(r.leftAndTop,g,d,p),g.x+=g.w,g.y+=g.h,rs(r.rightAndBottom,g,d,p),t.chartArea={left:g.left,top:g.top,right:g.left+g.w,bottom:g.top+g.h,height:g.h,width:g.w},u(r.chartArea,(e=>{const i=e.box;Object.assign(i,t.chartArea),i.update(g.w,g.h,{left:0,top:0,right:0,bottom:0})}))}};class hs{acquireContext(t,e){}releaseContext(t){return!1}addEventListener(t,e,i){}removeEventListener(t,e,i){}getDevicePixelRatio(){return 1}getMaximumSize(t,e,i,s){return e=Math.max(0,e||t.width),i=i||t.height,{width:e,height:Math.max(0,s?Math.floor(e/s):i)}}isAttached(t){return!0}updateConfig(t){}}class cs extends hs{acquireContext(t){return t&&t.getContext&&t.getContext("2d")||null}updateConfig(t){t.options.animation=!1}}const ds="$chartjs",us={touchstart:"mousedown",touchmove:"mousemove",touchend:"mouseup",pointerenter:"mouseenter",pointerdown:"mousedown",pointermove:"mousemove",pointerup:"mouseup",pointerleave:"mouseout",pointerout:"mouseout"},fs=t=>null===t||""===t;const gs=!!Se&&{passive:!0};function ps(t,e,i){t&&t.canvas&&t.canvas.removeEventListener(e,i,gs)}function ms(t,e){for(const i of t)if(i===e||i.contains(e))return!0}function xs(t,e,i){const s=t.canvas,n=new MutationObserver((t=>{let e=!1;for(const i of t)e=e||ms(i.addedNodes,s),e=e&&!ms(i.removedNodes,s);e&&i()}));return n.observe(document,{childList:!0,subtree:!0}),n}function bs(t,e,i){const s=t.canvas,n=new MutationObserver((t=>{let e=!1;for(const i of t)e=e||ms(i.removedNodes,s),e=e&&!ms(i.addedNodes,s);e&&i()}));return n.observe(document,{childList:!0,subtree:!0}),n}const _s=new Map;let ys=0;function vs(){const t=window.devicePixelRatio;t!==ys&&(ys=t,_s.forEach(((e,i)=>{i.currentDevicePixelRatio!==t&&e()})))}function Ms(t,e,i){const s=t.canvas,n=s&&ge(s);if(!n)return;const o=ct(((t,e)=>{const s=n.clientWidth;i(t,e),s<n.clientWidth&&i()}),window),a=new ResizeObserver((t=>{const e=t[0],i=e.contentRect.width,s=e.contentRect.height;0===i&&0===s||o(i,s)}));return a.observe(n),function(t,e){_s.size||window.addEventListener("resize",vs),_s.set(t,e)}(t,o),a}function ws(t,e,i){i&&i.disconnect(),"resize"===e&&function(t){_s.delete(t),_s.size||window.removeEventListener("resize",vs)}(t)}function ks(t,e,i){const s=t.canvas,n=ct((e=>{null!==t.ctx&&i(function(t,e){const i=us[t.type]||t.type,{x:s,y:n}=ve(t,e);return{type:i,chart:e,native:t,x:void 0!==s?s:null,y:void 0!==n?n:null}}(e,t))}),t);return function(t,e,i){t&&t.addEventListener(e,i,gs)}(s,e,n),n}class Ss extends hs{acquireContext(t,e){const i=t&&t.getContext&&t.getContext("2d");return i&&i.canvas===t?(function(t,e){const i=t.style,s=t.getAttribute("height"),n=t.getAttribute("width");if(t[ds]={initial:{height:s,width:n,style:{display:i.display,height:i.height,width:i.width}}},i.display=i.display||"block",i.boxSizing=i.boxSizing||"border-box",fs(n)){const e=Pe(t,"width");void 0!==e&&(t.width=e)}if(fs(s))if(""===t.style.height)t.height=t.width/(e||2);else{const e=Pe(t,"height");void 0!==e&&(t.height=e)}}(t,e),i):null}releaseContext(t){const e=t.canvas;if(!e[ds])return!1;const i=e[ds].initial;["height","width"].forEach((t=>{const n=i[t];s(n)?e.removeAttribute(t):e.setAttribute(t,n)}));const n=i.style||{};return Object.keys(n).forEach((t=>{e.style[t]=n[t]})),e.width=e.width,delete e[ds],!0}addEventListener(t,e,i){this.removeEventListener(t,e);const s=t.$proxies||(t.$proxies={}),n={attach:xs,detach:bs,resize:Ms}[e]||ks;s[e]=n(t,e,i)}removeEventListener(t,e){const i=t.$proxies||(t.$proxies={}),s=i[e];if(!s)return;({attach:ws,detach:ws,resize:ws}[e]||ps)(t,e,s),i[e]=void 0}getDevicePixelRatio(){return window.devicePixelRatio}getMaximumSize(t,e,i,s){return we(t,e,i,s)}isAttached(t){const e=t&&ge(t);return!(!e||!e.isConnected)}}function Ps(t){return!fe()||"undefined"!=typeof OffscreenCanvas&&t instanceof OffscreenCanvas?cs:Ss}var Ds=Object.freeze({__proto__:null,BasePlatform:hs,BasicPlatform:cs,DomPlatform:Ss,_detectPlatform:Ps});const Cs="transparent",Os={boolean:(t,e,i)=>i>.5?e:t,color(t,e,i){const s=Qt(t||Cs),n=s.valid&&Qt(e||Cs);return n&&n.valid?n.mix(s,i).hexString():e},number:(t,e,i)=>t+(e-t)*i};class As{constructor(t,e,i,s){const n=e[i];s=Pi([t.to,s,n,t.from]);const o=Pi([t.from,n,s]);this._active=!0,this._fn=t.fn||Os[t.type||typeof o],this._easing=fi[t.easing]||fi.linear,this._start=Math.floor(Date.now()+(t.delay||0)),this._duration=this._total=Math.floor(t.duration),this._loop=!!t.loop,this._target=e,this._prop=i,this._from=o,this._to=s,this._promises=void 0}active(){return this._active}update(t,e,i){if(this._active){this._notify(!1);const s=this._target[this._prop],n=i-this._start,o=this._duration-n;this._start=i,this._duration=Math.floor(Math.max(o,t.duration)),this._total+=n,this._loop=!!t.loop,this._to=Pi([t.to,e,s,t.from]),this._from=Pi([t.from,s,e])}}cancel(){this._active&&(this.tick(Date.now()),this._active=!1,this._notify(!1))}tick(t){const e=t-this._start,i=this._duration,s=this._prop,n=this._from,o=this._loop,a=this._to;let r;if(this._active=n!==a&&(o||e<i),!this._active)return this._target[s]=a,void this._notify(!0);e<0?this._target[s]=n:(r=e/i%2,r=o&&r>1?2-r:r,r=this._easing(Math.min(1,Math.max(0,r))),this._target[s]=this._fn(n,a,r))}wait(){const t=this._promises||(this._promises=[]);return new Promise(((e,i)=>{t.push({res:e,rej:i})}))}_notify(t){const e=t?"res":"rej",i=this._promises||[];for(let t=0;t<i.length;t++)i[t][e]()}}class Ts{constructor(t,e){this._chart=t,this._properties=new Map,this.configure(e)}configure(t){if(!o(t))return;const e=Object.keys(ue.animation),i=this._properties;Object.getOwnPropertyNames(t).forEach((s=>{const a=t[s];if(!o(a))return;const r={};for(const t of e)r[t]=a[t];(n(a.properties)&&a.properties||[s]).forEach((t=>{t!==s&&i.has(t)||i.set(t,r)}))}))}_animateOptions(t,e){const i=e.options,s=function(t,e){if(!e)return;let i=t.options;if(!i)return void(t.options=e);i.$shared&&(t.options=i=Object.assign({},i,{$shared:!1,$animations:{}}));return i}(t,i);if(!s)return[];const n=this._createAnimations(s,i);return i.$shared&&function(t,e){const i=[],s=Object.keys(e);for(let e=0;e<s.length;e++){const n=t[s[e]];n&&n.active()&&i.push(n.wait())}return Promise.all(i)}(t.options.$animations,i).then((()=>{t.options=i}),(()=>{})),n}_createAnimations(t,e){const i=this._properties,s=[],n=t.$animations||(t.$animations={}),o=Object.keys(e),a=Date.now();let r;for(r=o.length-1;r>=0;--r){const l=o[r];if("$"===l.charAt(0))continue;if("options"===l){s.push(...this._animateOptions(t,e));continue}const h=e[l];let c=n[l];const d=i.get(l);if(c){if(d&&c.active()){c.update(d,h,a);continue}c.cancel()}d&&d.duration?(n[l]=c=new As(d,t,l,h),s.push(c)):t[l]=h}return s}update(t,e){if(0===this._properties.size)return void Object.assign(t,e);const i=this._createAnimations(t,e);return i.length?(bt.add(this._chart,i),!0):void 0}}function Ls(t,e){const i=t&&t.options||{},s=i.reverse,n=void 0===i.min?e:0,o=void 0===i.max?e:0;return{start:s?o:n,end:s?n:o}}function Es(t,e){const i=[],s=t._getSortedDatasetMetas(e);let n,o;for(n=0,o=s.length;n<o;++n)i.push(s[n].index);return i}function Rs(t,e,i,s={}){const n=t.keys,o="single"===s.mode;let r,l,h,c;if(null===e)return;let d=!1;for(r=0,l=n.length;r<l;++r){if(h=+n[r],h===i){if(d=!0,s.all)continue;break}c=t.values[h],a(c)&&(o||0===e||F(e)===F(c))&&(e+=c)}return d||s.all?e:0}function Is(t,e){const i=t&&t.options.stacked;return i||void 0===i&&void 0!==e.stack}function zs(t,e,i){const s=t[e]||(t[e]={});return s[i]||(s[i]={})}function Fs(t,e,i,s){for(const n of e.getMatchingVisibleMetas(s).reverse()){const e=t[n.index];if(i&&e>0||!i&&e<0)return n.index}return null}function Vs(t,e){const{chart:i,_cachedMeta:s}=t,n=i._stacks||(i._stacks={}),{iScale:o,vScale:a,index:r}=s,l=o.axis,h=a.axis,c=function(t,e,i){return`${t.id}.${e.id}.${i.stack||i.type}`}(o,a,s),d=e.length;let u;for(let t=0;t<d;++t){const i=e[t],{[l]:o,[h]:d}=i;u=(i._stacks||(i._stacks={}))[h]=zs(n,c,o),u[r]=d,u._top=Fs(u,a,!0,s.type),u._bottom=Fs(u,a,!1,s.type);(u._visualValues||(u._visualValues={}))[r]=d}}function Bs(t,e){const i=t.scales;return Object.keys(i).filter((t=>i[t].axis===e)).shift()}function Ws(t,e){const i=t.controller.index,s=t.vScale&&t.vScale.axis;if(s){e=e||t._parsed;for(const t of e){const e=t._stacks;if(!e||void 0===e[s]||void 0===e[s][i])return;delete e[s][i],void 0!==e[s]._visualValues&&void 0!==e[s]._visualValues[i]&&delete e[s]._visualValues[i]}}}const Ns=t=>"reset"===t||"none"===t,Hs=(t,e)=>e?t:Object.assign({},t);class js{static defaults={};static datasetElementType=null;static dataElementType=null;constructor(t,e){this.chart=t,this._ctx=t.ctx,this.index=e,this._cachedDataOpts={},this._cachedMeta=this.getMeta(),this._type=this._cachedMeta.type,this.options=void 0,this._parsing=!1,this._data=void 0,this._objectData=void 0,this._sharedOptions=void 0,this._drawStart=void 0,this._drawCount=void 0,this.enableOptionSharing=!1,this.supportsDecimation=!1,this.$context=void 0,this._syncList=[],this.datasetElementType=new.target.datasetElementType,this.dataElementType=new.target.dataElementType,this.initialize()}initialize(){const t=this._cachedMeta;this.configure(),this.linkScales(),t._stacked=Is(t.vScale,t),this.addElements(),this.options.fill&&!this.chart.isPluginEnabled("filler")&&console.warn("Tried to use the 'fill' option without the 'Filler' plugin enabled. Please import and register the 'Filler' plugin and make sure it is not disabled in the options")}updateIndex(t){this.index!==t&&Ws(this._cachedMeta),this.index=t}linkScales(){const t=this.chart,e=this._cachedMeta,i=this.getDataset(),s=(t,e,i,s)=>"x"===t?e:"r"===t?s:i,n=e.xAxisID=l(i.xAxisID,Bs(t,"x")),o=e.yAxisID=l(i.yAxisID,Bs(t,"y")),a=e.rAxisID=l(i.rAxisID,Bs(t,"r")),r=e.indexAxis,h=e.iAxisID=s(r,n,o,a),c=e.vAxisID=s(r,o,n,a);e.xScale=this.getScaleForId(n),e.yScale=this.getScaleForId(o),e.rScale=this.getScaleForId(a),e.iScale=this.getScaleForId(h),e.vScale=this.getScaleForId(c)}getDataset(){return this.chart.data.datasets[this.index]}getMeta(){return this.chart.getDatasetMeta(this.index)}getScaleForId(t){return this.chart.scales[t]}_getOtherScale(t){const e=this._cachedMeta;return t===e.iScale?e.vScale:e.iScale}reset(){this._update("reset")}_destroy(){const t=this._cachedMeta;this._data&&rt(this._data,this),t._stacked&&Ws(t)}_dataCheck(){const t=this.getDataset(),e=t.data||(t.data=[]),i=this._data;if(o(e)){const t=this._cachedMeta;this._data=function(t,e){const{iScale:i,vScale:s}=e,n="x"===i.axis?"x":"y",o="x"===s.axis?"x":"y",a=Object.keys(t),r=new Array(a.length);let l,h,c;for(l=0,h=a.length;l<h;++l)c=a[l],r[l]={[n]:c,[o]:t[c]};return r}(e,t)}else if(i!==e){if(i){rt(i,this);const t=this._cachedMeta;Ws(t),t._parsed=[]}e&&Object.isExtensible(e)&&at(e,this),this._syncList=[],this._data=e}}addElements(){const t=this._cachedMeta;this._dataCheck(),this.datasetElementType&&(t.dataset=new this.datasetElementType)}buildOrUpdateElements(t){const e=this._cachedMeta,i=this.getDataset();let s=!1;this._dataCheck();const n=e._stacked;e._stacked=Is(e.vScale,e),e.stack!==i.stack&&(s=!0,Ws(e),e.stack=i.stack),this._resyncElements(t),(s||n!==e._stacked)&&(Vs(this,e._parsed),e._stacked=Is(e.vScale,e))}configure(){const t=this.chart.config,e=t.datasetScopeKeys(this._type),i=t.getOptionScopes(this.getDataset(),e,!0);this.options=t.createResolver(i,this.getContext()),this._parsing=this.options.parsing,this._cachedDataOpts={}}parse(t,e){const{_cachedMeta:i,_data:s}=this,{iScale:a,_stacked:r}=i,l=a.axis;let h,c,d,u=0===t&&e===s.length||i._sorted,f=t>0&&i._parsed[t-1];if(!1===this._parsing)i._parsed=s,i._sorted=!0,d=s;else{d=n(s[t])?this.parseArrayData(i,s,t,e):o(s[t])?this.parseObjectData(i,s,t,e):this.parsePrimitiveData(i,s,t,e);const a=()=>null===c[l]||f&&c[l]<f[l];for(h=0;h<e;++h)i._parsed[h+t]=c=d[h],u&&(a()&&(u=!1),f=c);i._sorted=u}r&&Vs(this,d)}parsePrimitiveData(t,e,i,s){const{iScale:n,vScale:o}=t,a=n.axis,r=o.axis,l=n.getLabels(),h=n===o,c=new Array(s);let d,u,f;for(d=0,u=s;d<u;++d)f=d+i,c[d]={[a]:h||n.parse(l[f],f),[r]:o.parse(e[f],f)};return c}parseArrayData(t,e,i,s){const{xScale:n,yScale:o}=t,a=new Array(s);let r,l,h,c;for(r=0,l=s;r<l;++r)h=r+i,c=e[h],a[r]={x:n.parse(c[0],h),y:o.parse(c[1],h)};return a}parseObjectData(t,e,i,s){const{xScale:n,yScale:o}=t,{xAxisKey:a="x",yAxisKey:r="y"}=this._parsing,l=new Array(s);let h,c,d,u;for(h=0,c=s;h<c;++h)d=h+i,u=e[d],l[h]={x:n.parse(M(u,a),d),y:o.parse(M(u,r),d)};return l}getParsed(t){return this._cachedMeta._parsed[t]}getDataElement(t){return this._cachedMeta.data[t]}applyStack(t,e,i){const s=this.chart,n=this._cachedMeta,o=e[t.axis];return Rs({keys:Es(s,!0),values:e._stacks[t.axis]._visualValues},o,n.index,{mode:i})}updateRangeFromParsed(t,e,i,s){const n=i[e.axis];let o=null===n?NaN:n;const a=s&&i._stacks[e.axis];s&&a&&(s.values=a,o=Rs(s,n,this._cachedMeta.index)),t.min=Math.min(t.min,o),t.max=Math.max(t.max,o)}getMinMax(t,e){const i=this._cachedMeta,s=i._parsed,n=i._sorted&&t===i.iScale,o=s.length,r=this._getOtherScale(t),l=((t,e,i)=>t&&!e.hidden&&e._stacked&&{keys:Es(i,!0),values:null})(e,i,this.chart),h={min:Number.POSITIVE_INFINITY,max:Number.NEGATIVE_INFINITY},{min:c,max:d}=function(t){const{min:e,max:i,minDefined:s,maxDefined:n}=t.getUserBounds();return{min:s?e:Number.NEGATIVE_INFINITY,max:n?i:Number.POSITIVE_INFINITY}}(r);let u,f;function g(){f=s[u];const e=f[r.axis];return!a(f[t.axis])||c>e||d<e}for(u=0;u<o&&(g()||(this.updateRangeFromParsed(h,t,f,l),!n));++u);if(n)for(u=o-1;u>=0;--u)if(!g()){this.updateRangeFromParsed(h,t,f,l);break}return h}getAllParsedValues(t){const e=this._cachedMeta._parsed,i=[];let s,n,o;for(s=0,n=e.length;s<n;++s)o=e[s][t.axis],a(o)&&i.push(o);return i}getMaxOverflow(){return!1}getLabelAndValue(t){const e=this._cachedMeta,i=e.iScale,s=e.vScale,n=this.getParsed(t);return{label:i?""+i.getLabelForValue(n[i.axis]):"",value:s?""+s.getLabelForValue(n[s.axis]):""}}_update(t){const e=this._cachedMeta;this.update(t||"default"),e._clip=function(t){let e,i,s,n;return o(t)?(e=t.top,i=t.right,s=t.bottom,n=t.left):e=i=s=n=t,{top:e,right:i,bottom:s,left:n,disabled:!1===t}}(l(this.options.clip,function(t,e,i){if(!1===i)return!1;const s=Ls(t,i),n=Ls(e,i);return{top:n.end,right:s.end,bottom:n.start,left:s.start}}(e.xScale,e.yScale,this.getMaxOverflow())))}update(t){}draw(){const t=this._ctx,e=this.chart,i=this._cachedMeta,s=i.data||[],n=e.chartArea,o=[],a=this._drawStart||0,r=this._drawCount||s.length-a,l=this.options.drawActiveElementsOnTop;let h;for(i.dataset&&i.dataset.draw(t,n,a,r),h=a;h<a+r;++h){const e=s[h];e.hidden||(e.active&&l?o.push(e):e.draw(t,n))}for(h=0;h<o.length;++h)o[h].draw(t,n)}getStyle(t,e){const i=e?"active":"default";return void 0===t&&this._cachedMeta.dataset?this.resolveDatasetElementOptions(i):this.resolveDataElementOptions(t||0,i)}getContext(t,e,i){const s=this.getDataset();let n;if(t>=0&&t<this._cachedMeta.data.length){const e=this._cachedMeta.data[t];n=e.$context||(e.$context=function(t,e,i){return Ci(t,{active:!1,dataIndex:e,parsed:void 0,raw:void 0,element:i,index:e,mode:"default",type:"data"})}(this.getContext(),t,e)),n.parsed=this.getParsed(t),n.raw=s.data[t],n.index=n.dataIndex=t}else n=this.$context||(this.$context=function(t,e){return Ci(t,{active:!1,dataset:void 0,datasetIndex:e,index:e,mode:"default",type:"dataset"})}(this.chart.getContext(),this.index)),n.dataset=s,n.index=n.datasetIndex=this.index;return n.active=!!e,n.mode=i,n}resolveDatasetElementOptions(t){return this._resolveElementOptions(this.datasetElementType.id,t)}resolveDataElementOptions(t,e){return this._resolveElementOptions(this.dataElementType.id,e,t)}_resolveElementOptions(t,e="default",i){const s="active"===e,n=this._cachedDataOpts,o=t+"-"+e,a=n[o],r=this.enableOptionSharing&&k(i);if(a)return Hs(a,r);const l=this.chart.config,h=l.datasetElementScopeKeys(this._type,t),c=s?[`${t}Hover`,"hover",t,""]:[t,""],d=l.getOptionScopes(this.getDataset(),h),u=Object.keys(ue.elements[t]),f=l.resolveNamedOptions(d,u,(()=>this.getContext(i,s,e)),c);return f.$shared&&(f.$shared=r,n[o]=Object.freeze(Hs(f,r))),f}_resolveAnimations(t,e,i){const s=this.chart,n=this._cachedDataOpts,o=`animation-${e}`,a=n[o];if(a)return a;let r;if(!1!==s.options.animation){const s=this.chart.config,n=s.datasetAnimationScopeKeys(this._type,e),o=s.getOptionScopes(this.getDataset(),n);r=s.createResolver(o,this.getContext(t,i,e))}const l=new Ts(s,r&&r.animations);return r&&r._cacheable&&(n[o]=Object.freeze(l)),l}getSharedOptions(t){if(t.$shared)return this._sharedOptions||(this._sharedOptions=Object.assign({},t))}includeOptions(t,e){return!e||Ns(t)||this.chart._animationsDisabled}_getSharedOptions(t,e){const i=this.resolveDataElementOptions(t,e),s=this._sharedOptions,n=this.getSharedOptions(i),o=this.includeOptions(e,n)||n!==s;return this.updateSharedOptions(n,e,i),{sharedOptions:n,includeOptions:o}}updateElement(t,e,i,s){Ns(s)?Object.assign(t,i):this._resolveAnimations(e,s).update(t,i)}updateSharedOptions(t,e,i){t&&!Ns(e)&&this._resolveAnimations(void 0,e).update(t,i)}_setStyle(t,e,i,s){t.active=s;const n=this.getStyle(e,s);this._resolveAnimations(e,i,s).update(t,{options:!s&&this.getSharedOptions(n)||n})}removeHoverStyle(t,e,i){this._setStyle(t,i,"active",!1)}setHoverStyle(t,e,i){this._setStyle(t,i,"active",!0)}_removeDatasetHoverStyle(){const t=this._cachedMeta.dataset;t&&this._setStyle(t,void 0,"active",!1)}_setDatasetHoverStyle(){const t=this._cachedMeta.dataset;t&&this._setStyle(t,void 0,"active",!0)}_resyncElements(t){const e=this._data,i=this._cachedMeta.data;for(const[t,e,i]of this._syncList)this[t](e,i);this._syncList=[];const s=i.length,n=e.length,o=Math.min(n,s);o&&this.parse(0,o),n>s?this._insertElements(s,n-s,t):n<s&&this._removeElements(n,s-n)}_insertElements(t,e,i=!0){const s=this._cachedMeta,n=s.data,o=t+e;let a;const r=t=>{for(t.length+=e,a=t.length-1;a>=o;a--)t[a]=t[a-e]};for(r(n),a=t;a<o;++a)n[a]=new this.dataElementType;this._parsing&&r(s._parsed),this.parse(t,e),i&&this.updateElements(n,t,e,"reset")}updateElements(t,e,i,s){}_removeElements(t,e){const i=this._cachedMeta;if(this._parsing){const s=i._parsed.splice(t,e);i._stacked&&Ws(i,s)}i.data.splice(t,e)}_sync(t){if(this._parsing)this._syncList.push(t);else{const[e,i,s]=t;this[e](i,s)}this.chart._dataChanges.push([this.index,...t])}_onDataPush(){const t=arguments.length;this._sync(["_insertElements",this.getDataset().data.length-t,t])}_onDataPop(){this._sync(["_removeElements",this._cachedMeta.data.length-1,1])}_onDataShift(){this._sync(["_removeElements",0,1])}_onDataSplice(t,e){e&&this._sync(["_removeElements",t,e]);const i=arguments.length-2;i&&this._sync(["_insertElements",t,i])}_onDataUnshift(){this._sync(["_insertElements",0,arguments.length])}}class $s{static defaults={};static defaultRoutes=void 0;x;y;active=!1;options;$animations;tooltipPosition(t){const{x:e,y:i}=this.getProps(["x","y"],t);return{x:e,y:i}}hasValue(){return N(this.x)&&N(this.y)}getProps(t,e){const i=this.$animations;if(!e||!i)return this;const s={};return t.forEach((t=>{s[t]=i[t]&&i[t].active()?i[t]._to:this[t]})),s}}function Ys(t,e){const i=t.options.ticks,n=function(t){const e=t.options.offset,i=t._tickSize(),s=t._length/i+(e?0:1),n=t._maxLength/i;return Math.floor(Math.min(s,n))}(t),o=Math.min(i.maxTicksLimit||n,n),a=i.major.enabled?function(t){const e=[];let i,s;for(i=0,s=t.length;i<s;i++)t[i].major&&e.push(i);return e}(e):[],r=a.length,l=a[0],h=a[r-1],c=[];if(r>o)return function(t,e,i,s){let n,o=0,a=i[0];for(s=Math.ceil(s),n=0;n<t.length;n++)n===a&&(e.push(t[n]),o++,a=i[o*s])}(e,c,a,r/o),c;const d=function(t,e,i){const s=function(t){const e=t.length;let i,s;if(e<2)return!1;for(s=t[0],i=1;i<e;++i)if(t[i]-t[i-1]!==s)return!1;return s}(t),n=e.length/i;if(!s)return Math.max(n,1);const o=W(s);for(let t=0,e=o.length-1;t<e;t++){const e=o[t];if(e>n)return e}return Math.max(n,1)}(a,e,o);if(r>0){let t,i;const n=r>1?Math.round((h-l)/(r-1)):null;for(Us(e,c,d,s(n)?0:l-n,l),t=0,i=r-1;t<i;t++)Us(e,c,d,a[t],a[t+1]);return Us(e,c,d,h,s(n)?e.length:h+n),c}return Us(e,c,d),c}function Us(t,e,i,s,n){const o=l(s,0),a=Math.min(l(n,t.length),t.length);let r,h,c,d=0;for(i=Math.ceil(i),n&&(r=n-s,i=r/Math.floor(r/i)),c=o;c<0;)d++,c=Math.round(o+d*i);for(h=Math.max(o,0);h<a;h++)h===c&&(e.push(t[h]),d++,c=Math.round(o+d*i))}const Xs=(t,e,i)=>"top"===e||"left"===e?t[e]+i:t[e]-i,qs=(t,e)=>Math.min(e||t,t);function Ks(t,e){const i=[],s=t.length/e,n=t.length;let o=0;for(;o<n;o+=s)i.push(t[Math.floor(o)]);return i}function Gs(t,e,i){const s=t.ticks.length,n=Math.min(e,s-1),o=t._startPixel,a=t._endPixel,r=1e-6;let l,h=t.getPixelForTick(n);if(!(i&&(l=1===s?Math.max(h-o,a-h):0===e?(t.getPixelForTick(1)-h)/2:(h-t.getPixelForTick(n-1))/2,h+=n<e?l:-l,h<o-r||h>a+r)))return h}function Js(t){return t.drawTicks?t.tickLength:0}function Zs(t,e){if(!t.display)return 0;const i=Si(t.font,e),s=ki(t.padding);return(n(t.text)?t.text.length:1)*i.lineHeight+s.height}function Qs(t,e,i){let s=ut(t);return(i&&"right"!==e||!i&&"right"===e)&&(s=(t=>"left"===t?"right":"right"===t?"left":t)(s)),s}class tn extends $s{constructor(t){super(),this.id=t.id,this.type=t.type,this.options=void 0,this.ctx=t.ctx,this.chart=t.chart,this.top=void 0,this.bottom=void 0,this.left=void 0,this.right=void 0,this.width=void 0,this.height=void 0,this._margins={left:0,right:0,top:0,bottom:0},this.maxWidth=void 0,this.maxHeight=void 0,this.paddingTop=void 0,this.paddingBottom=void 0,this.paddingLeft=void 0,this.paddingRight=void 0,this.axis=void 0,this.labelRotation=void 0,this.min=void 0,this.max=void 0,this._range=void 0,this.ticks=[],this._gridLineItems=null,this._labelItems=null,this._labelSizes=null,this._length=0,this._maxLength=0,this._longestTextCache={},this._startPixel=void 0,this._endPixel=void 0,this._reversePixels=!1,this._userMax=void 0,this._userMin=void 0,this._suggestedMax=void 0,this._suggestedMin=void 0,this._ticksLength=0,this._borderValue=0,this._cache={},this._dataLimitsCached=!1,this.$context=void 0}init(t){this.options=t.setContext(this.getContext()),this.axis=t.axis,this._userMin=this.parse(t.min),this._userMax=this.parse(t.max),this._suggestedMin=this.parse(t.suggestedMin),this._suggestedMax=this.parse(t.suggestedMax)}parse(t,e){return t}getUserBounds(){let{_userMin:t,_userMax:e,_suggestedMin:i,_suggestedMax:s}=this;return t=r(t,Number.POSITIVE_INFINITY),e=r(e,Number.NEGATIVE_INFINITY),i=r(i,Number.POSITIVE_INFINITY),s=r(s,Number.NEGATIVE_INFINITY),{min:r(t,i),max:r(e,s),minDefined:a(t),maxDefined:a(e)}}getMinMax(t){let e,{min:i,max:s,minDefined:n,maxDefined:o}=this.getUserBounds();if(n&&o)return{min:i,max:s};const a=this.getMatchingVisibleMetas();for(let r=0,l=a.length;r<l;++r)e=a[r].controller.getMinMax(this,t),n||(i=Math.min(i,e.min)),o||(s=Math.max(s,e.max));return i=o&&i>s?s:i,s=n&&i>s?i:s,{min:r(i,r(s,i)),max:r(s,r(i,s))}}getPadding(){return{left:this.paddingLeft||0,top:this.paddingTop||0,right:this.paddingRight||0,bottom:this.paddingBottom||0}}getTicks(){return this.ticks}getLabels(){const t=this.chart.data;return this.options.labels||(this.isHorizontal()?t.xLabels:t.yLabels)||t.labels||[]}getLabelItems(t=this.chart.chartArea){return this._labelItems||(this._labelItems=this._computeLabelItems(t))}beforeLayout(){this._cache={},this._dataLimitsCached=!1}beforeUpdate(){d(this.options.beforeUpdate,[this])}update(t,e,i){const{beginAtZero:s,grace:n,ticks:o}=this.options,a=o.sampleSize;this.beforeUpdate(),this.maxWidth=t,this.maxHeight=e,this._margins=i=Object.assign({left:0,right:0,top:0,bottom:0},i),this.ticks=null,this._labelSizes=null,this._gridLineItems=null,this._labelItems=null,this.beforeSetDimensions(),this.setDimensions(),this.afterSetDimensions(),this._maxLength=this.isHorizontal()?this.width+i.left+i.right:this.height+i.top+i.bottom,this._dataLimitsCached||(this.beforeDataLimits(),this.determineDataLimits(),this.afterDataLimits(),this._range=Di(this,n,s),this._dataLimitsCached=!0),this.beforeBuildTicks(),this.ticks=this.buildTicks()||[],this.afterBuildTicks();const r=a<this.ticks.length;this._convertTicksToLabels(r?Ks(this.ticks,a):this.ticks),this.configure(),this.beforeCalculateLabelRotation(),this.calculateLabelRotation(),this.afterCalculateLabelRotation(),o.display&&(o.autoSkip||"auto"===o.source)&&(this.ticks=Ys(this,this.ticks),this._labelSizes=null,this.afterAutoSkip()),r&&this._convertTicksToLabels(this.ticks),this.beforeFit(),this.fit(),this.afterFit(),this.afterUpdate()}configure(){let t,e,i=this.options.reverse;this.isHorizontal()?(t=this.left,e=this.right):(t=this.top,e=this.bottom,i=!i),this._startPixel=t,this._endPixel=e,this._reversePixels=i,this._length=e-t,this._alignToPixels=this.options.alignToPixels}afterUpdate(){d(this.options.afterUpdate,[this])}beforeSetDimensions(){d(this.options.beforeSetDimensions,[this])}setDimensions(){this.isHorizontal()?(this.width=this.maxWidth,this.left=0,this.right=this.width):(this.height=this.maxHeight,this.top=0,this.bottom=this.height),this.paddingLeft=0,this.paddingTop=0,this.paddingRight=0,this.paddingBottom=0}afterSetDimensions(){d(this.options.afterSetDimensions,[this])}_callHooks(t){this.chart.notifyPlugins(t,this.getContext()),d(this.options[t],[this])}beforeDataLimits(){this._callHooks("beforeDataLimits")}determineDataLimits(){}afterDataLimits(){this._callHooks("afterDataLimits")}beforeBuildTicks(){this._callHooks("beforeBuildTicks")}buildTicks(){return[]}afterBuildTicks(){this._callHooks("afterBuildTicks")}beforeTickToLabelConversion(){d(this.options.beforeTickToLabelConversion,[this])}generateTickLabels(t){const e=this.options.ticks;let i,s,n;for(i=0,s=t.length;i<s;i++)n=t[i],n.label=d(e.callback,[n.value,i,t],this)}afterTickToLabelConversion(){d(this.options.afterTickToLabelConversion,[this])}beforeCalculateLabelRotation(){d(this.options.beforeCalculateLabelRotation,[this])}calculateLabelRotation(){const t=this.options,e=t.ticks,i=qs(this.ticks.length,t.ticks.maxTicksLimit),s=e.minRotation||0,n=e.maxRotation;let o,a,r,l=s;if(!this._isVisible()||!e.display||s>=n||i<=1||!this.isHorizontal())return void(this.labelRotation=s);const h=this._getLabelSizes(),c=h.widest.width,d=h.highest.height,u=Z(this.chart.width-c,0,this.maxWidth);o=t.offset?this.maxWidth/i:u/(i-1),c+6>o&&(o=u/(i-(t.offset?.5:1)),a=this.maxHeight-Js(t.grid)-e.padding-Zs(t.title,this.chart.options.font),r=Math.sqrt(c*c+d*d),l=Y(Math.min(Math.asin(Z((h.highest.height+6)/o,-1,1)),Math.asin(Z(a/r,-1,1))-Math.asin(Z(d/r,-1,1)))),l=Math.max(s,Math.min(n,l))),this.labelRotation=l}afterCalculateLabelRotation(){d(this.options.afterCalculateLabelRotation,[this])}afterAutoSkip(){}beforeFit(){d(this.options.beforeFit,[this])}fit(){const t={width:0,height:0},{chart:e,options:{ticks:i,title:s,grid:n}}=this,o=this._isVisible(),a=this.isHorizontal();if(o){const o=Zs(s,e.options.font);if(a?(t.width=this.maxWidth,t.height=Js(n)+o):(t.height=this.maxHeight,t.width=Js(n)+o),i.display&&this.ticks.length){const{first:e,last:s,widest:n,highest:o}=this._getLabelSizes(),r=2*i.padding,l=$(this.labelRotation),h=Math.cos(l),c=Math.sin(l);if(a){const e=i.mirror?0:c*n.width+h*o.height;t.height=Math.min(this.maxHeight,t.height+e+r)}else{const e=i.mirror?0:h*n.width+c*o.height;t.width=Math.min(this.maxWidth,t.width+e+r)}this._calculatePadding(e,s,c,h)}}this._handleMargins(),a?(this.width=this._length=e.width-this._margins.left-this._margins.right,this.height=t.height):(this.width=t.width,this.height=this._length=e.height-this._margins.top-this._margins.bottom)}_calculatePadding(t,e,i,s){const{ticks:{align:n,padding:o},position:a}=this.options,r=0!==this.labelRotation,l="top"!==a&&"x"===this.axis;if(this.isHorizontal()){const a=this.getPixelForTick(0)-this.left,h=this.right-this.getPixelForTick(this.ticks.length-1);let c=0,d=0;r?l?(c=s*t.width,d=i*e.height):(c=i*t.height,d=s*e.width):"start"===n?d=e.width:"end"===n?c=t.width:"inner"!==n&&(c=t.width/2,d=e.width/2),this.paddingLeft=Math.max((c-a+o)*this.width/(this.width-a),0),this.paddingRight=Math.max((d-h+o)*this.width/(this.width-h),0)}else{let i=e.height/2,s=t.height/2;"start"===n?(i=0,s=t.height):"end"===n&&(i=e.height,s=0),this.paddingTop=i+o,this.paddingBottom=s+o}}_handleMargins(){this._margins&&(this._margins.left=Math.max(this.paddingLeft,this._margins.left),this._margins.top=Math.max(this.paddingTop,this._margins.top),this._margins.right=Math.max(this.paddingRight,this._margins.right),this._margins.bottom=Math.max(this.paddingBottom,this._margins.bottom))}afterFit(){d(this.options.afterFit,[this])}isHorizontal(){const{axis:t,position:e}=this.options;return"top"===e||"bottom"===e||"x"===t}isFullSize(){return this.options.fullSize}_convertTicksToLabels(t){let e,i;for(this.beforeTickToLabelConversion(),this.generateTickLabels(t),e=0,i=t.length;e<i;e++)s(t[e].label)&&(t.splice(e,1),i--,e--);this.afterTickToLabelConversion()}_getLabelSizes(){let t=this._labelSizes;if(!t){const e=this.options.ticks.sampleSize;let i=this.ticks;e<i.length&&(i=Ks(i,e)),this._labelSizes=t=this._computeLabelSizes(i,i.length,this.options.ticks.maxTicksLimit)}return t}_computeLabelSizes(t,e,i){const{ctx:o,_longestTextCache:a}=this,r=[],l=[],h=Math.floor(e/qs(e,i));let c,d,f,g,p,m,x,b,_,y,v,M=0,w=0;for(c=0;c<e;c+=h){if(g=t[c].label,p=this._resolveTickFontOptions(c),o.font=m=p.string,x=a[m]=a[m]||{data:{},gc:[]},b=p.lineHeight,_=y=0,s(g)||n(g)){if(n(g))for(d=0,f=g.length;d<f;++d)v=g[d],s(v)||n(v)||(_=Ce(o,x.data,x.gc,_,v),y+=b)}else _=Ce(o,x.data,x.gc,_,g),y=b;r.push(_),l.push(y),M=Math.max(_,M),w=Math.max(y,w)}!function(t,e){u(t,(t=>{const i=t.gc,s=i.length/2;let n;if(s>e){for(n=0;n<s;++n)delete t.data[i[n]];i.splice(0,s)}}))}(a,e);const k=r.indexOf(M),S=l.indexOf(w),P=t=>({width:r[t]||0,height:l[t]||0});return{first:P(0),last:P(e-1),widest:P(k),highest:P(S),widths:r,heights:l}}getLabelForValue(t){return t}getPixelForValue(t,e){return NaN}getValueForPixel(t){}getPixelForTick(t){const e=this.ticks;return t<0||t>e.length-1?null:this.getPixelForValue(e[t].value)}getPixelForDecimal(t){this._reversePixels&&(t=1-t);const e=this._startPixel+t*this._length;return Q(this._alignToPixels?Ae(this.chart,e,0):e)}getDecimalForPixel(t){const e=(t-this._startPixel)/this._length;return this._reversePixels?1-e:e}getBasePixel(){return this.getPixelForValue(this.getBaseValue())}getBaseValue(){const{min:t,max:e}=this;return t<0&&e<0?e:t>0&&e>0?t:0}getContext(t){const e=this.ticks||[];if(t>=0&&t<e.length){const i=e[t];return i.$context||(i.$context=function(t,e,i){return Ci(t,{tick:i,index:e,type:"tick"})}(this.getContext(),t,i))}return this.$context||(this.$context=Ci(this.chart.getContext(),{scale:this,type:"scale"}))}_tickSize(){const t=this.options.ticks,e=$(this.labelRotation),i=Math.abs(Math.cos(e)),s=Math.abs(Math.sin(e)),n=this._getLabelSizes(),o=t.autoSkipPadding||0,a=n?n.widest.width+o:0,r=n?n.highest.height+o:0;return this.isHorizontal()?r*i>a*s?a/i:r/s:r*s<a*i?r/i:a/s}_isVisible(){const t=this.options.display;return"auto"!==t?!!t:this.getMatchingVisibleMetas().length>0}_computeGridLineItems(t){const e=this.axis,i=this.chart,s=this.options,{grid:n,position:a,border:r}=s,h=n.offset,c=this.isHorizontal(),d=this.ticks.length+(h?1:0),u=Js(n),f=[],g=r.setContext(this.getContext()),p=g.display?g.width:0,m=p/2,x=function(t){return Ae(i,t,p)};let b,_,y,v,M,w,k,S,P,D,C,O;if("top"===a)b=x(this.bottom),w=this.bottom-u,S=b-m,D=x(t.top)+m,O=t.bottom;else if("bottom"===a)b=x(this.top),D=t.top,O=x(t.bottom)-m,w=b+m,S=this.top+u;else if("left"===a)b=x(this.right),M=this.right-u,k=b-m,P=x(t.left)+m,C=t.right;else if("right"===a)b=x(this.left),P=t.left,C=x(t.right)-m,M=b+m,k=this.left+u;else if("x"===e){if("center"===a)b=x((t.top+t.bottom)/2+.5);else if(o(a)){const t=Object.keys(a)[0],e=a[t];b=x(this.chart.scales[t].getPixelForValue(e))}D=t.top,O=t.bottom,w=b+m,S=w+u}else if("y"===e){if("center"===a)b=x((t.left+t.right)/2);else if(o(a)){const t=Object.keys(a)[0],e=a[t];b=x(this.chart.scales[t].getPixelForValue(e))}M=b-m,k=M-u,P=t.left,C=t.right}const A=l(s.ticks.maxTicksLimit,d),T=Math.max(1,Math.ceil(d/A));for(_=0;_<d;_+=T){const t=this.getContext(_),e=n.setContext(t),s=r.setContext(t),o=e.lineWidth,a=e.color,l=s.dash||[],d=s.dashOffset,u=e.tickWidth,g=e.tickColor,p=e.tickBorderDash||[],m=e.tickBorderDashOffset;y=Gs(this,_,h),void 0!==y&&(v=Ae(i,y,o),c?M=k=P=C=v:w=S=D=O=v,f.push({tx1:M,ty1:w,tx2:k,ty2:S,x1:P,y1:D,x2:C,y2:O,width:o,color:a,borderDash:l,borderDashOffset:d,tickWidth:u,tickColor:g,tickBorderDash:p,tickBorderDashOffset:m}))}return this._ticksLength=d,this._borderValue=b,f}_computeLabelItems(t){const e=this.axis,i=this.options,{position:s,ticks:a}=i,r=this.isHorizontal(),l=this.ticks,{align:h,crossAlign:c,padding:d,mirror:u}=a,f=Js(i.grid),g=f+d,p=u?-d:g,m=-$(this.labelRotation),x=[];let b,_,y,v,M,w,k,S,P,D,C,O,A="middle";if("top"===s)w=this.bottom-p,k=this._getXAxisLabelAlignment();else if("bottom"===s)w=this.top+p,k=this._getXAxisLabelAlignment();else if("left"===s){const t=this._getYAxisLabelAlignment(f);k=t.textAlign,M=t.x}else if("right"===s){const t=this._getYAxisLabelAlignment(f);k=t.textAlign,M=t.x}else if("x"===e){if("center"===s)w=(t.top+t.bottom)/2+g;else if(o(s)){const t=Object.keys(s)[0],e=s[t];w=this.chart.scales[t].getPixelForValue(e)+g}k=this._getXAxisLabelAlignment()}else if("y"===e){if("center"===s)M=(t.left+t.right)/2-g;else if(o(s)){const t=Object.keys(s)[0],e=s[t];M=this.chart.scales[t].getPixelForValue(e)}k=this._getYAxisLabelAlignment(f).textAlign}"y"===e&&("start"===h?A="top":"end"===h&&(A="bottom"));const T=this._getLabelSizes();for(b=0,_=l.length;b<_;++b){y=l[b],v=y.label;const t=a.setContext(this.getContext(b));S=this.getPixelForTick(b)+a.labelOffset,P=this._resolveTickFontOptions(b),D=P.lineHeight,C=n(v)?v.length:1;const e=C/2,i=t.color,o=t.textStrokeColor,h=t.textStrokeWidth;let d,f=k;if(r?(M=S,"inner"===k&&(f=b===_-1?this.options.reverse?"left":"right":0===b?this.options.reverse?"right":"left":"center"),O="top"===s?"near"===c||0!==m?-C*D+D/2:"center"===c?-T.highest.height/2-e*D+D:-T.highest.height+D/2:"near"===c||0!==m?D/2:"center"===c?T.highest.height/2-e*D:T.highest.height-C*D,u&&(O*=-1),0===m||t.showLabelBackdrop||(M+=D/2*Math.sin(m))):(w=S,O=(1-C)*D/2),t.showLabelBackdrop){const e=ki(t.backdropPadding),i=T.heights[b],s=T.widths[b];let n=O-e.top,o=0-e.left;switch(A){case"middle":n-=i/2;break;case"bottom":n-=i}switch(k){case"center":o-=s/2;break;case"right":o-=s;break;case"inner":b===_-1?o-=s:b>0&&(o-=s/2)}d={left:o,top:n,width:s+e.width,height:i+e.height,color:t.backdropColor}}x.push({label:v,font:P,textOffset:O,options:{rotation:m,color:i,strokeColor:o,strokeWidth:h,textAlign:f,textBaseline:A,translation:[M,w],backdrop:d}})}return x}_getXAxisLabelAlignment(){const{position:t,ticks:e}=this.options;if(-$(this.labelRotation))return"top"===t?"left":"right";let i="center";return"start"===e.align?i="left":"end"===e.align?i="right":"inner"===e.align&&(i="inner"),i}_getYAxisLabelAlignment(t){const{position:e,ticks:{crossAlign:i,mirror:s,padding:n}}=this.options,o=t+n,a=this._getLabelSizes().widest.width;let r,l;return"left"===e?s?(l=this.right+n,"near"===i?r="left":"center"===i?(r="center",l+=a/2):(r="right",l+=a)):(l=this.right-o,"near"===i?r="right":"center"===i?(r="center",l-=a/2):(r="left",l=this.left)):"right"===e?s?(l=this.left+n,"near"===i?r="right":"center"===i?(r="center",l-=a/2):(r="left",l-=a)):(l=this.left+o,"near"===i?r="left":"center"===i?(r="center",l+=a/2):(r="right",l=this.right)):r="right",{textAlign:r,x:l}}_computeLabelArea(){if(this.options.ticks.mirror)return;const t=this.chart,e=this.options.position;return"left"===e||"right"===e?{top:0,left:this.left,bottom:t.height,right:this.right}:"top"===e||"bottom"===e?{top:this.top,left:0,bottom:this.bottom,right:t.width}:void 0}drawBackground(){const{ctx:t,options:{backgroundColor:e},left:i,top:s,width:n,height:o}=this;e&&(t.save(),t.fillStyle=e,t.fillRect(i,s,n,o),t.restore())}getLineWidthForValue(t){const e=this.options.grid;if(!this._isVisible()||!e.display)return 0;const i=this.ticks.findIndex((e=>e.value===t));if(i>=0){return e.setContext(this.getContext(i)).lineWidth}return 0}drawGrid(t){const e=this.options.grid,i=this.ctx,s=this._gridLineItems||(this._gridLineItems=this._computeGridLineItems(t));let n,o;const a=(t,e,s)=>{s.width&&s.color&&(i.save(),i.lineWidth=s.width,i.strokeStyle=s.color,i.setLineDash(s.borderDash||[]),i.lineDashOffset=s.borderDashOffset,i.beginPath(),i.moveTo(t.x,t.y),i.lineTo(e.x,e.y),i.stroke(),i.restore())};if(e.display)for(n=0,o=s.length;n<o;++n){const t=s[n];e.drawOnChartArea&&a({x:t.x1,y:t.y1},{x:t.x2,y:t.y2},t),e.drawTicks&&a({x:t.tx1,y:t.ty1},{x:t.tx2,y:t.ty2},{color:t.tickColor,width:t.tickWidth,borderDash:t.tickBorderDash,borderDashOffset:t.tickBorderDashOffset})}}drawBorder(){const{chart:t,ctx:e,options:{border:i,grid:s}}=this,n=i.setContext(this.getContext()),o=i.display?n.width:0;if(!o)return;const a=s.setContext(this.getContext(0)).lineWidth,r=this._borderValue;let l,h,c,d;this.isHorizontal()?(l=Ae(t,this.left,o)-o/2,h=Ae(t,this.right,a)+a/2,c=d=r):(c=Ae(t,this.top,o)-o/2,d=Ae(t,this.bottom,a)+a/2,l=h=r),e.save(),e.lineWidth=n.width,e.strokeStyle=n.color,e.beginPath(),e.moveTo(l,c),e.lineTo(h,d),e.stroke(),e.restore()}drawLabels(t){if(!this.options.ticks.display)return;const e=this.ctx,i=this._computeLabelArea();i&&Ie(e,i);const s=this.getLabelItems(t);for(const t of s){const i=t.options,s=t.font;Ne(e,t.label,0,t.textOffset,s,i)}i&&ze(e)}drawTitle(){const{ctx:t,options:{position:e,title:i,reverse:s}}=this;if(!i.display)return;const a=Si(i.font),r=ki(i.padding),l=i.align;let h=a.lineHeight/2;"bottom"===e||"center"===e||o(e)?(h+=r.bottom,n(i.text)&&(h+=a.lineHeight*(i.text.length-1))):h+=r.top;const{titleX:c,titleY:d,maxWidth:u,rotation:f}=function(t,e,i,s){const{top:n,left:a,bottom:r,right:l,chart:h}=t,{chartArea:c,scales:d}=h;let u,f,g,p=0;const m=r-n,x=l-a;if(t.isHorizontal()){if(f=ft(s,a,l),o(i)){const t=Object.keys(i)[0],s=i[t];g=d[t].getPixelForValue(s)+m-e}else g="center"===i?(c.bottom+c.top)/2+m-e:Xs(t,i,e);u=l-a}else{if(o(i)){const t=Object.keys(i)[0],s=i[t];f=d[t].getPixelForValue(s)-x+e}else f="center"===i?(c.left+c.right)/2-x+e:Xs(t,i,e);g=ft(s,r,n),p="left"===i?-E:E}return{titleX:f,titleY:g,maxWidth:u,rotation:p}}(this,h,e,l);Ne(t,i.text,0,0,a,{color:i.color,maxWidth:u,rotation:f,textAlign:Qs(l,e,s),textBaseline:"middle",translation:[c,d]})}draw(t){this._isVisible()&&(this.drawBackground(),this.drawGrid(t),this.drawBorder(),this.drawTitle(),this.drawLabels(t))}_layers(){const t=this.options,e=t.ticks&&t.ticks.z||0,i=l(t.grid&&t.grid.z,-1),s=l(t.border&&t.border.z,0);return this._isVisible()&&this.draw===tn.prototype.draw?[{z:i,draw:t=>{this.drawBackground(),this.drawGrid(t),this.drawTitle()}},{z:s,draw:()=>{this.drawBorder()}},{z:e,draw:t=>{this.drawLabels(t)}}]:[{z:e,draw:t=>{this.draw(t)}}]}getMatchingVisibleMetas(t){const e=this.chart.getSortedVisibleDatasetMetas(),i=this.axis+"AxisID",s=[];let n,o;for(n=0,o=e.length;n<o;++n){const o=e[n];o[i]!==this.id||t&&o.type!==t||s.push(o)}return s}_resolveTickFontOptions(t){return Si(this.options.ticks.setContext(this.getContext(t)).font)}_maxDigits(){const t=this._resolveTickFontOptions(0).lineHeight;return(this.isHorizontal()?this.width:this.height)/t}}class en{constructor(t,e,i){this.type=t,this.scope=e,this.override=i,this.items=Object.create(null)}isForType(t){return Object.prototype.isPrototypeOf.call(this.type.prototype,t.prototype)}register(t){const e=Object.getPrototypeOf(t);let i;(function(t){return"id"in t&&"defaults"in t})(e)&&(i=this.register(e));const s=this.items,n=t.id,o=this.scope+"."+n;if(!n)throw new Error("class does not have id: "+t);return n in s||(s[n]=t,function(t,e,i){const s=x(Object.create(null),[i?ue.get(i):{},ue.get(e),t.defaults]);ue.set(e,s),t.defaultRoutes&&function(t,e){Object.keys(e).forEach((i=>{const s=i.split("."),n=s.pop(),o=[t].concat(s).join("."),a=e[i].split("."),r=a.pop(),l=a.join(".");ue.route(o,n,l,r)}))}(e,t.defaultRoutes);t.descriptors&&ue.describe(e,t.descriptors)}(t,o,i),this.override&&ue.override(t.id,t.overrides)),o}get(t){return this.items[t]}unregister(t){const e=this.items,i=t.id,s=this.scope;i in e&&delete e[i],s&&i in ue[s]&&(delete ue[s][i],this.override&&delete re[i])}}class sn{constructor(){this.controllers=new en(js,"datasets",!0),this.elements=new en($s,"elements"),this.plugins=new en(Object,"plugins"),this.scales=new en(tn,"scales"),this._typedRegistries=[this.controllers,this.scales,this.elements]}add(...t){this._each("register",t)}remove(...t){this._each("unregister",t)}addControllers(...t){this._each("register",t,this.controllers)}addElements(...t){this._each("register",t,this.elements)}addPlugins(...t){this._each("register",t,this.plugins)}addScales(...t){this._each("register",t,this.scales)}getController(t){return this._get(t,this.controllers,"controller")}getElement(t){return this._get(t,this.elements,"element")}getPlugin(t){return this._get(t,this.plugins,"plugin")}getScale(t){return this._get(t,this.scales,"scale")}removeControllers(...t){this._each("unregister",t,this.controllers)}removeElements(...t){this._each("unregister",t,this.elements)}removePlugins(...t){this._each("unregister",t,this.plugins)}removeScales(...t){this._each("unregister",t,this.scales)}_each(t,e,i){[...e].forEach((e=>{const s=i||this._getRegistryForType(e);i||s.isForType(e)||s===this.plugins&&e.id?this._exec(t,s,e):u(e,(e=>{const s=i||this._getRegistryForType(e);this._exec(t,s,e)}))}))}_exec(t,e,i){const s=w(t);d(i["before"+s],[],i),e[t](i),d(i["after"+s],[],i)}_getRegistryForType(t){for(let e=0;e<this._typedRegistries.length;e++){const i=this._typedRegistries[e];if(i.isForType(t))return i}return this.plugins}_get(t,e,i){const s=e.get(t);if(void 0===s)throw new Error('"'+t+'" is not a registered '+i+".");return s}}var nn=new sn;class on{constructor(){this._init=void 0}notify(t,e,i,s){if("beforeInit"===e&&(this._init=this._createDescriptors(t,!0),this._notify(this._init,t,"install")),void 0===this._init)return;const n=s?this._descriptors(t).filter(s):this._descriptors(t),o=this._notify(n,t,e,i);return"afterDestroy"===e&&(this._notify(n,t,"stop"),this._notify(this._init,t,"uninstall"),this._init=void 0),o}_notify(t,e,i,s){s=s||{};for(const n of t){const t=n.plugin;if(!1===d(t[i],[e,s,n.options],t)&&s.cancelable)return!1}return!0}invalidate(){s(this._cache)||(this._oldCache=this._cache,this._cache=void 0)}_descriptors(t){if(this._cache)return this._cache;const e=this._cache=this._createDescriptors(t);return this._notifyStateChanges(t),e}_createDescriptors(t,e){const i=t&&t.config,s=l(i.options&&i.options.plugins,{}),n=function(t){const e={},i=[],s=Object.keys(nn.plugins.items);for(let t=0;t<s.length;t++)i.push(nn.getPlugin(s[t]));const n=t.plugins||[];for(let t=0;t<n.length;t++){const s=n[t];-1===i.indexOf(s)&&(i.push(s),e[s.id]=!0)}return{plugins:i,localIds:e}}(i);return!1!==s||e?function(t,{plugins:e,localIds:i},s,n){const o=[],a=t.getContext();for(const r of e){const e=r.id,l=an(s[e],n);null!==l&&o.push({plugin:r,options:rn(t.config,{plugin:r,local:i[e]},l,a)})}return o}(t,n,s,e):[]}_notifyStateChanges(t){const e=this._oldCache||[],i=this._cache,s=(t,e)=>t.filter((t=>!e.some((e=>t.plugin.id===e.plugin.id))));this._notify(s(e,i),t,"stop"),this._notify(s(i,e),t,"start")}}function an(t,e){return e||!1!==t?!0===t?{}:t:null}function rn(t,{plugin:e,local:i},s,n){const o=t.pluginScopeKeys(e),a=t.getOptionScopes(s,o);return i&&e.defaults&&a.push(e.defaults),t.createResolver(a,n,[""],{scriptable:!1,indexable:!1,allKeys:!0})}function ln(t,e){const i=ue.datasets[t]||{};return((e.datasets||{})[t]||{}).indexAxis||e.indexAxis||i.indexAxis||"x"}function hn(t){if("x"===t||"y"===t||"r"===t)return t}function cn(t,...e){if(hn(t))return t;for(const s of e){const e=s.axis||("top"===(i=s.position)||"bottom"===i?"x":"left"===i||"right"===i?"y":void 0)||t.length>1&&hn(t[0].toLowerCase());if(e)return e}var i;throw new Error(`Cannot determine type of '${t}' axis. Please provide 'axis' or 'position' option.`)}function dn(t,e,i){if(i[e+"AxisID"]===t)return{axis:e}}function un(t,e){const i=re[t.type]||{scales:{}},s=e.scales||{},n=ln(t.type,e),a=Object.create(null);return Object.keys(s).forEach((e=>{const r=s[e];if(!o(r))return console.error(`Invalid scale configuration for scale: ${e}`);if(r._proxy)return console.warn(`Ignoring resolver passed as options for scale: ${e}`);const l=cn(e,r,function(t,e){if(e.data&&e.data.datasets){const i=e.data.datasets.filter((e=>e.xAxisID===t||e.yAxisID===t));if(i.length)return dn(t,"x",i[0])||dn(t,"y",i[0])}return{}}(e,t),ue.scales[r.type]),h=function(t,e){return t===e?"_index_":"_value_"}(l,n),c=i.scales||{};a[e]=b(Object.create(null),[{axis:l},r,c[l],c[h]])})),t.data.datasets.forEach((i=>{const n=i.type||t.type,o=i.indexAxis||ln(n,e),r=(re[n]||{}).scales||{};Object.keys(r).forEach((t=>{const e=function(t,e){let i=t;return"_index_"===t?i=e:"_value_"===t&&(i="x"===e?"y":"x"),i}(t,o),n=i[e+"AxisID"]||e;a[n]=a[n]||Object.create(null),b(a[n],[{axis:e},s[n],r[t]])}))})),Object.keys(a).forEach((t=>{const e=a[t];b(e,[ue.scales[e.type],ue.scale])})),a}function fn(t){const e=t.options||(t.options={});e.plugins=l(e.plugins,{}),e.scales=un(t,e)}function gn(t){return(t=t||{}).datasets=t.datasets||[],t.labels=t.labels||[],t}const pn=new Map,mn=new Set;function xn(t,e){let i=pn.get(t);return i||(i=e(),pn.set(t,i),mn.add(i)),i}const bn=(t,e,i)=>{const s=M(e,i);void 0!==s&&t.add(s)};class _n{constructor(t){this._config=function(t){return(t=t||{}).data=gn(t.data),fn(t),t}(t),this._scopeCache=new Map,this._resolverCache=new Map}get platform(){return this._config.platform}get type(){return this._config.type}set type(t){this._config.type=t}get data(){return this._config.data}set data(t){this._config.data=gn(t)}get options(){return this._config.options}set options(t){this._config.options=t}get plugins(){return this._config.plugins}update(){const t=this._config;this.clearCache(),fn(t)}clearCache(){this._scopeCache.clear(),this._resolverCache.clear()}datasetScopeKeys(t){return xn(t,(()=>[[`datasets.${t}`,""]]))}datasetAnimationScopeKeys(t,e){return xn(`${t}.transition.${e}`,(()=>[[`datasets.${t}.transitions.${e}`,`transitions.${e}`],[`datasets.${t}`,""]]))}datasetElementScopeKeys(t,e){return xn(`${t}-${e}`,(()=>[[`datasets.${t}.elements.${e}`,`datasets.${t}`,`elements.${e}`,""]]))}pluginScopeKeys(t){const e=t.id;return xn(`${this.type}-plugin-${e}`,(()=>[[`plugins.${e}`,...t.additionalOptionScopes||[]]]))}_cachedScopes(t,e){const i=this._scopeCache;let s=i.get(t);return s&&!e||(s=new Map,i.set(t,s)),s}getOptionScopes(t,e,i){const{options:s,type:n}=this,o=this._cachedScopes(t,i),a=o.get(e);if(a)return a;const r=new Set;e.forEach((e=>{t&&(r.add(t),e.forEach((e=>bn(r,t,e)))),e.forEach((t=>bn(r,s,t))),e.forEach((t=>bn(r,re[n]||{},t))),e.forEach((t=>bn(r,ue,t))),e.forEach((t=>bn(r,le,t)))}));const l=Array.from(r);return 0===l.length&&l.push(Object.create(null)),mn.has(e)&&o.set(e,l),l}chartOptionScopes(){const{options:t,type:e}=this;return[t,re[e]||{},ue.datasets[e]||{},{type:e},ue,le]}resolveNamedOptions(t,e,i,s=[""]){const o={$shared:!0},{resolver:a,subPrefixes:r}=yn(this._resolverCache,t,s);let l=a;if(function(t,e){const{isScriptable:i,isIndexable:s}=Ye(t);for(const o of e){const e=i(o),a=s(o),r=(a||e)&&t[o];if(e&&(S(r)||vn(r))||a&&n(r))return!0}return!1}(a,e)){o.$shared=!1;l=$e(a,i=S(i)?i():i,this.createResolver(t,i,r))}for(const t of e)o[t]=l[t];return o}createResolver(t,e,i=[""],s){const{resolver:n}=yn(this._resolverCache,t,i);return o(e)?$e(n,e,void 0,s):n}}function yn(t,e,i){let s=t.get(e);s||(s=new Map,t.set(e,s));const n=i.join();let o=s.get(n);if(!o){o={resolver:je(e,i),subPrefixes:i.filter((t=>!t.toLowerCase().includes("hover")))},s.set(n,o)}return o}const vn=t=>o(t)&&Object.getOwnPropertyNames(t).some((e=>S(t[e])));const Mn=["top","bottom","left","right","chartArea"];function wn(t,e){return"top"===t||"bottom"===t||-1===Mn.indexOf(t)&&"x"===e}function kn(t,e){return function(i,s){return i[t]===s[t]?i[e]-s[e]:i[t]-s[t]}}function Sn(t){const e=t.chart,i=e.options.animation;e.notifyPlugins("afterRender"),d(i&&i.onComplete,[t],e)}function Pn(t){const e=t.chart,i=e.options.animation;d(i&&i.onProgress,[t],e)}function Dn(t){return fe()&&"string"==typeof t?t=document.getElementById(t):t&&t.length&&(t=t[0]),t&&t.canvas&&(t=t.canvas),t}const Cn={},On=t=>{const e=Dn(t);return Object.values(Cn).filter((t=>t.canvas===e)).pop()};function An(t,e,i){const s=Object.keys(t);for(const n of s){const s=+n;if(s>=e){const o=t[n];delete t[n],(i>0||s>e)&&(t[s+i]=o)}}}class Tn{static defaults=ue;static instances=Cn;static overrides=re;static registry=nn;static version="4.5.1";static getChart=On;static register(...t){nn.add(...t),Ln()}static unregister(...t){nn.remove(...t),Ln()}constructor(t,e){const s=this.config=new _n(e),n=Dn(t),o=On(n);if(o)throw new Error("Canvas is already in use. Chart with ID '"+o.id+"' must be destroyed before the canvas with ID '"+o.canvas.id+"' can be reused.");const a=s.createResolver(s.chartOptionScopes(),this.getContext());this.platform=new(s.platform||Ps(n)),this.platform.updateConfig(s);const r=this.platform.acquireContext(n,a.aspectRatio),l=r&&r.canvas,h=l&&l.height,c=l&&l.width;this.id=i(),this.ctx=r,this.canvas=l,this.width=c,this.height=h,this._options=a,this._aspectRatio=this.aspectRatio,this._layers=[],this._metasets=[],this._stacks=void 0,this.boxes=[],this.currentDevicePixelRatio=void 0,this.chartArea=void 0,this._active=[],this._lastEvent=void 0,this._listeners={},this._responsiveListeners=void 0,this._sortedMetasets=[],this.scales={},this._plugins=new on,this.$proxies={},this._hiddenIndices={},this.attached=!1,this._animationsDisabled=void 0,this.$context=void 0,this._doResize=dt((t=>this.update(t)),a.resizeDelay||0),this._dataChanges=[],Cn[this.id]=this,r&&l?(bt.listen(this,"complete",Sn),bt.listen(this,"progress",Pn),this._initialize(),this.attached&&this.update()):console.error("Failed to create chart: can't acquire context from the given item")}get aspectRatio(){const{options:{aspectRatio:t,maintainAspectRatio:e},width:i,height:n,_aspectRatio:o}=this;return s(t)?e&&o?o:n?i/n:null:t}get data(){return this.config.data}set data(t){this.config.data=t}get options(){return this._options}set options(t){this.config.options=t}get registry(){return nn}_initialize(){return this.notifyPlugins("beforeInit"),this.options.responsive?this.resize():ke(this,this.options.devicePixelRatio),this.bindEvents(),this.notifyPlugins("afterInit"),this}clear(){return Te(this.canvas,this.ctx),this}stop(){return bt.stop(this),this}resize(t,e){bt.running(this)?this._resizeBeforeDraw={width:t,height:e}:this._resize(t,e)}_resize(t,e){const i=this.options,s=this.canvas,n=i.maintainAspectRatio&&this.aspectRatio,o=this.platform.getMaximumSize(s,t,e,n),a=i.devicePixelRatio||this.platform.getDevicePixelRatio(),r=this.width?"resize":"attach";this.width=o.width,this.height=o.height,this._aspectRatio=this.aspectRatio,ke(this,a,!0)&&(this.notifyPlugins("resize",{size:o}),d(i.onResize,[this,o],this),this.attached&&this._doResize(r)&&this.render())}ensureScalesHaveIDs(){u(this.options.scales||{},((t,e)=>{t.id=e}))}buildOrUpdateScales(){const t=this.options,e=t.scales,i=this.scales,s=Object.keys(i).reduce(((t,e)=>(t[e]=!1,t)),{});let n=[];e&&(n=n.concat(Object.keys(e).map((t=>{const i=e[t],s=cn(t,i),n="r"===s,o="x"===s;return{options:i,dposition:n?"chartArea":o?"bottom":"left",dtype:n?"radialLinear":o?"category":"linear"}})))),u(n,(e=>{const n=e.options,o=n.id,a=cn(o,n),r=l(n.type,e.dtype);void 0!==n.position&&wn(n.position,a)===wn(e.dposition)||(n.position=e.dposition),s[o]=!0;let h=null;if(o in i&&i[o].type===r)h=i[o];else{h=new(nn.getScale(r))({id:o,type:r,ctx:this.ctx,chart:this}),i[h.id]=h}h.init(n,t)})),u(s,((t,e)=>{t||delete i[e]})),u(i,(t=>{ls.configure(this,t,t.options),ls.addBox(this,t)}))}_updateMetasets(){const t=this._metasets,e=this.data.datasets.length,i=t.length;if(t.sort(((t,e)=>t.index-e.index)),i>e){for(let t=e;t<i;++t)this._destroyDatasetMeta(t);t.splice(e,i-e)}this._sortedMetasets=t.slice(0).sort(kn("order","index"))}_removeUnreferencedMetasets(){const{_metasets:t,data:{datasets:e}}=this;t.length>e.length&&delete this._stacks,t.forEach(((t,i)=>{0===e.filter((e=>e===t._dataset)).length&&this._destroyDatasetMeta(i)}))}buildOrUpdateControllers(){const t=[],e=this.data.datasets;let i,s;for(this._removeUnreferencedMetasets(),i=0,s=e.length;i<s;i++){const s=e[i];let n=this.getDatasetMeta(i);const o=s.type||this.config.type;if(n.type&&n.type!==o&&(this._destroyDatasetMeta(i),n=this.getDatasetMeta(i)),n.type=o,n.indexAxis=s.indexAxis||ln(o,this.options),n.order=s.order||0,n.index=i,n.label=""+s.label,n.visible=this.isDatasetVisible(i),n.controller)n.controller.updateIndex(i),n.controller.linkScales();else{const e=nn.getController(o),{datasetElementType:s,dataElementType:a}=ue.datasets[o];Object.assign(e,{dataElementType:nn.getElement(a),datasetElementType:s&&nn.getElement(s)}),n.controller=new e(this,i),t.push(n.controller)}}return this._updateMetasets(),t}_resetElements(){u(this.data.datasets,((t,e)=>{this.getDatasetMeta(e).controller.reset()}),this)}reset(){this._resetElements(),this.notifyPlugins("reset")}update(t){const e=this.config;e.update();const i=this._options=e.createResolver(e.chartOptionScopes(),this.getContext()),s=this._animationsDisabled=!i.animation;if(this._updateScales(),this._checkEventBindings(),this._updateHiddenIndices(),this._plugins.invalidate(),!1===this.notifyPlugins("beforeUpdate",{mode:t,cancelable:!0}))return;const n=this.buildOrUpdateControllers();this.notifyPlugins("beforeElementsUpdate");let o=0;for(let t=0,e=this.data.datasets.length;t<e;t++){const{controller:e}=this.getDatasetMeta(t),i=!s&&-1===n.indexOf(e);e.buildOrUpdateElements(i),o=Math.max(+e.getMaxOverflow(),o)}o=this._minPadding=i.layout.autoPadding?o:0,this._updateLayout(o),s||u(n,(t=>{t.reset()})),this._updateDatasets(t),this.notifyPlugins("afterUpdate",{mode:t}),this._layers.sort(kn("z","_idx"));const{_active:a,_lastEvent:r}=this;r?this._eventHandler(r,!0):a.length&&this._updateHoverStyles(a,a,!0),this.render()}_updateScales(){u(this.scales,(t=>{ls.removeBox(this,t)})),this.ensureScalesHaveIDs(),this.buildOrUpdateScales()}_checkEventBindings(){const t=this.options,e=new Set(Object.keys(this._listeners)),i=new Set(t.events);P(e,i)&&!!this._responsiveListeners===t.responsive||(this.unbindEvents(),this.bindEvents())}_updateHiddenIndices(){const{_hiddenIndices:t}=this,e=this._getUniformDataChanges()||[];for(const{method:i,start:s,count:n}of e){An(t,s,"_removeElements"===i?-n:n)}}_getUniformDataChanges(){const t=this._dataChanges;if(!t||!t.length)return;this._dataChanges=[];const e=this.data.datasets.length,i=e=>new Set(t.filter((t=>t[0]===e)).map(((t,e)=>e+","+t.splice(1).join(",")))),s=i(0);for(let t=1;t<e;t++)if(!P(s,i(t)))return;return Array.from(s).map((t=>t.split(","))).map((t=>({method:t[1],start:+t[2],count:+t[3]})))}_updateLayout(t){if(!1===this.notifyPlugins("beforeLayout",{cancelable:!0}))return;ls.update(this,this.width,this.height,t);const e=this.chartArea,i=e.width<=0||e.height<=0;this._layers=[],u(this.boxes,(t=>{i&&"chartArea"===t.position||(t.configure&&t.configure(),this._layers.push(...t._layers()))}),this),this._layers.forEach(((t,e)=>{t._idx=e})),this.notifyPlugins("afterLayout")}_updateDatasets(t){if(!1!==this.notifyPlugins("beforeDatasetsUpdate",{mode:t,cancelable:!0})){for(let t=0,e=this.data.datasets.length;t<e;++t)this.getDatasetMeta(t).controller.configure();for(let e=0,i=this.data.datasets.length;e<i;++e)this._updateDataset(e,S(t)?t({datasetIndex:e}):t);this.notifyPlugins("afterDatasetsUpdate",{mode:t})}}_updateDataset(t,e){const i=this.getDatasetMeta(t),s={meta:i,index:t,mode:e,cancelable:!0};!1!==this.notifyPlugins("beforeDatasetUpdate",s)&&(i.controller._update(e),s.cancelable=!1,this.notifyPlugins("afterDatasetUpdate",s))}render(){!1!==this.notifyPlugins("beforeRender",{cancelable:!0})&&(bt.has(this)?this.attached&&!bt.running(this)&&bt.start(this):(this.draw(),Sn({chart:this})))}draw(){let t;if(this._resizeBeforeDraw){const{width:t,height:e}=this._resizeBeforeDraw;this._resizeBeforeDraw=null,this._resize(t,e)}if(this.clear(),this.width<=0||this.height<=0)return;if(!1===this.notifyPlugins("beforeDraw",{cancelable:!0}))return;const e=this._layers;for(t=0;t<e.length&&e[t].z<=0;++t)e[t].draw(this.chartArea);for(this._drawDatasets();t<e.length;++t)e[t].draw(this.chartArea);this.notifyPlugins("afterDraw")}_getSortedDatasetMetas(t){const e=this._sortedMetasets,i=[];let s,n;for(s=0,n=e.length;s<n;++s){const n=e[s];t&&!n.visible||i.push(n)}return i}getSortedVisibleDatasetMetas(){return this._getSortedDatasetMetas(!0)}_drawDatasets(){if(!1===this.notifyPlugins("beforeDatasetsDraw",{cancelable:!0}))return;const t=this.getSortedVisibleDatasetMetas();for(let e=t.length-1;e>=0;--e)this._drawDataset(t[e]);this.notifyPlugins("afterDatasetsDraw")}_drawDataset(t){const e=this.ctx,i={meta:t,index:t.index,cancelable:!0},s=Ni(this,t);!1!==this.notifyPlugins("beforeDatasetDraw",i)&&(s&&Ie(e,s),t.controller.draw(),s&&ze(e),i.cancelable=!1,this.notifyPlugins("afterDatasetDraw",i))}isPointInArea(t){return Re(t,this.chartArea,this._minPadding)}getElementsAtEventForMode(t,e,i,s){const n=Ki.modes[e];return"function"==typeof n?n(this,t,i,s):[]}getDatasetMeta(t){const e=this.data.datasets[t],i=this._metasets;let s=i.filter((t=>t&&t._dataset===e)).pop();return s||(s={type:null,data:[],dataset:null,controller:null,hidden:null,xAxisID:null,yAxisID:null,order:e&&e.order||0,index:t,_dataset:e,_parsed:[],_sorted:!1},i.push(s)),s}getContext(){return this.$context||(this.$context=Ci(null,{chart:this,type:"chart"}))}getVisibleDatasetCount(){return this.getSortedVisibleDatasetMetas().length}isDatasetVisible(t){const e=this.data.datasets[t];if(!e)return!1;const i=this.getDatasetMeta(t);return"boolean"==typeof i.hidden?!i.hidden:!e.hidden}setDatasetVisibility(t,e){this.getDatasetMeta(t).hidden=!e}toggleDataVisibility(t){this._hiddenIndices[t]=!this._hiddenIndices[t]}getDataVisibility(t){return!this._hiddenIndices[t]}_updateVisibility(t,e,i){const s=i?"show":"hide",n=this.getDatasetMeta(t),o=n.controller._resolveAnimations(void 0,s);k(e)?(n.data[e].hidden=!i,this.update()):(this.setDatasetVisibility(t,i),o.update(n,{visible:i}),this.update((e=>e.datasetIndex===t?s:void 0)))}hide(t,e){this._updateVisibility(t,e,!1)}show(t,e){this._updateVisibility(t,e,!0)}_destroyDatasetMeta(t){const e=this._metasets[t];e&&e.controller&&e.controller._destroy(),delete this._metasets[t]}_stop(){let t,e;for(this.stop(),bt.remove(this),t=0,e=this.data.datasets.length;t<e;++t)this._destroyDatasetMeta(t)}destroy(){this.notifyPlugins("beforeDestroy");const{canvas:t,ctx:e}=this;this._stop(),this.config.clearCache(),t&&(this.unbindEvents(),Te(t,e),this.platform.releaseContext(e),this.canvas=null,this.ctx=null),delete Cn[this.id],this.notifyPlugins("afterDestroy")}toBase64Image(...t){return this.canvas.toDataURL(...t)}bindEvents(){this.bindUserEvents(),this.options.responsive?this.bindResponsiveEvents():this.attached=!0}bindUserEvents(){const t=this._listeners,e=this.platform,i=(i,s)=>{e.addEventListener(this,i,s),t[i]=s},s=(t,e,i)=>{t.offsetX=e,t.offsetY=i,this._eventHandler(t)};u(this.options.events,(t=>i(t,s)))}bindResponsiveEvents(){this._responsiveListeners||(this._responsiveListeners={});const t=this._responsiveListeners,e=this.platform,i=(i,s)=>{e.addEventListener(this,i,s),t[i]=s},s=(i,s)=>{t[i]&&(e.removeEventListener(this,i,s),delete t[i])},n=(t,e)=>{this.canvas&&this.resize(t,e)};let o;const a=()=>{s("attach",a),this.attached=!0,this.resize(),i("resize",n),i("detach",o)};o=()=>{this.attached=!1,s("resize",n),this._stop(),this._resize(0,0),i("attach",a)},e.isAttached(this.canvas)?a():o()}unbindEvents(){u(this._listeners,((t,e)=>{this.platform.removeEventListener(this,e,t)})),this._listeners={},u(this._responsiveListeners,((t,e)=>{this.platform.removeEventListener(this,e,t)})),this._responsiveListeners=void 0}updateHoverStyle(t,e,i){const s=i?"set":"remove";let n,o,a,r;for("dataset"===e&&(n=this.getDatasetMeta(t[0].datasetIndex),n.controller["_"+s+"DatasetHoverStyle"]()),a=0,r=t.length;a<r;++a){o=t[a];const e=o&&this.getDatasetMeta(o.datasetIndex).controller;e&&e[s+"HoverStyle"](o.element,o.datasetIndex,o.index)}}getActiveElements(){return this._active||[]}setActiveElements(t){const e=this._active||[],i=t.map((({datasetIndex:t,index:e})=>{const i=this.getDatasetMeta(t);if(!i)throw new Error("No dataset found at index "+t);return{datasetIndex:t,element:i.data[e],index:e}}));!f(i,e)&&(this._active=i,this._lastEvent=null,this._updateHoverStyles(i,e))}notifyPlugins(t,e,i){return this._plugins.notify(this,t,e,i)}isPluginEnabled(t){return 1===this._plugins._cache.filter((e=>e.plugin.id===t)).length}_updateHoverStyles(t,e,i){const s=this.options.hover,n=(t,e)=>t.filter((t=>!e.some((e=>t.datasetIndex===e.datasetIndex&&t.index===e.index)))),o=n(e,t),a=i?t:n(t,e);o.length&&this.updateHoverStyle(o,s.mode,!1),a.length&&s.mode&&this.updateHoverStyle(a,s.mode,!0)}_eventHandler(t,e){const i={event:t,replay:e,cancelable:!0,inChartArea:this.isPointInArea(t)},s=e=>(e.options.events||this.options.events).includes(t.native.type);if(!1===this.notifyPlugins("beforeEvent",i,s))return;const n=this._handleEvent(t,e,i.inChartArea);return i.cancelable=!1,this.notifyPlugins("afterEvent",i,s),(n||i.changed)&&this.render(),this}_handleEvent(t,e,i){const{_active:s=[],options:n}=this,o=e,a=this._getActiveElements(t,s,i,o),r=D(t),l=function(t,e,i,s){return i&&"mouseout"!==t.type?s?e:t:null}(t,this._lastEvent,i,r);i&&(this._lastEvent=null,d(n.onHover,[t,a,this],this),r&&d(n.onClick,[t,a,this],this));const h=!f(a,s);return(h||e)&&(this._active=a,this._updateHoverStyles(a,s,e)),this._lastEvent=l,h}_getActiveElements(t,e,i,s){if("mouseout"===t.type)return[];if(!i)return e;const n=this.options.hover;return this.getElementsAtEventForMode(t,n.mode,n,s)}}function Ln(){return u(Tn.instances,(t=>t._plugins.invalidate()))}function En(){throw new Error("This method is not implemented: Check that a complete date adapter is provided.")}class Rn{static override(t){Object.assign(Rn.prototype,t)}options;constructor(t){this.options=t||{}}init(){}formats(){return En()}parse(){return En()}format(){return En()}add(){return En()}diff(){return En()}startOf(){return En()}endOf(){return En()}}var In={_date:Rn};function zn(t){const e=t.iScale,i=function(t,e){if(!t._cache.$bar){const i=t.getMatchingVisibleMetas(e);let s=[];for(let e=0,n=i.length;e<n;e++)s=s.concat(i[e].controller.getAllParsedValues(t));t._cache.$bar=lt(s.sort(((t,e)=>t-e)))}return t._cache.$bar}(e,t.type);let s,n,o,a,r=e._length;const l=()=>{32767!==o&&-32768!==o&&(k(a)&&(r=Math.min(r,Math.abs(o-a)||r)),a=o)};for(s=0,n=i.length;s<n;++s)o=e.getPixelForValue(i[s]),l();for(a=void 0,s=0,n=e.ticks.length;s<n;++s)o=e.getPixelForTick(s),l();return r}function Fn(t,e,i,s){return n(t)?function(t,e,i,s){const n=i.parse(t[0],s),o=i.parse(t[1],s),a=Math.min(n,o),r=Math.max(n,o);let l=a,h=r;Math.abs(a)>Math.abs(r)&&(l=r,h=a),e[i.axis]=h,e._custom={barStart:l,barEnd:h,start:n,end:o,min:a,max:r}}(t,e,i,s):e[i.axis]=i.parse(t,s),e}function Vn(t,e,i,s){const n=t.iScale,o=t.vScale,a=n.getLabels(),r=n===o,l=[];let h,c,d,u;for(h=i,c=i+s;h<c;++h)u=e[h],d={},d[n.axis]=r||n.parse(a[h],h),l.push(Fn(u,d,o,h));return l}function Bn(t){return t&&void 0!==t.barStart&&void 0!==t.barEnd}function Wn(t,e,i,s){let n=e.borderSkipped;const o={};if(!n)return void(t.borderSkipped=o);if(!0===n)return void(t.borderSkipped={top:!0,right:!0,bottom:!0,left:!0});const{start:a,end:r,reverse:l,top:h,bottom:c}=function(t){let e,i,s,n,o;return t.horizontal?(e=t.base>t.x,i="left",s="right"):(e=t.base<t.y,i="bottom",s="top"),e?(n="end",o="start"):(n="start",o="end"),{start:i,end:s,reverse:e,top:n,bottom:o}}(t);"middle"===n&&i&&(t.enableBorderRadius=!0,(i._top||0)===s?n=h:(i._bottom||0)===s?n=c:(o[Nn(c,a,r,l)]=!0,n=h)),o[Nn(n,a,r,l)]=!0,t.borderSkipped=o}function Nn(t,e,i,s){var n,o,a;return s?(a=i,t=Hn(t=(n=t)===(o=e)?a:n===a?o:n,i,e)):t=Hn(t,e,i),t}function Hn(t,e,i){return"start"===t?e:"end"===t?i:t}function jn(t,{inflateAmount:e},i){t.inflateAmount="auto"===e?1===i?.33:0:e}class $n extends js{static id="doughnut";static defaults={datasetElementType:!1,dataElementType:"arc",animation:{animateRotate:!0,animateScale:!1},animations:{numbers:{type:"number",properties:["circumference","endAngle","innerRadius","outerRadius","startAngle","x","y","offset","borderWidth","spacing"]}},cutout:"50%",rotation:0,circumference:360,radius:"100%",spacing:0,indexAxis:"r"};static descriptors={_scriptable:t=>"spacing"!==t,_indexable:t=>"spacing"!==t&&!t.startsWith("borderDash")&&!t.startsWith("hoverBorderDash")};static overrides={aspectRatio:1,plugins:{legend:{labels:{generateLabels(t){const e=t.data,{labels:{pointStyle:i,textAlign:s,color:n,useBorderRadius:o,borderRadius:a}}=t.legend.options;return e.labels.length&&e.datasets.length?e.labels.map(((e,r)=>{const l=t.getDatasetMeta(0).controller.getStyle(r);return{text:e,fillStyle:l.backgroundColor,fontColor:n,hidden:!t.getDataVisibility(r),lineDash:l.borderDash,lineDashOffset:l.borderDashOffset,lineJoin:l.borderJoinStyle,lineWidth:l.borderWidth,strokeStyle:l.borderColor,textAlign:s,pointStyle:i,borderRadius:o&&(a||l.borderRadius),index:r}})):[]}},onClick(t,e,i){i.chart.toggleDataVisibility(e.index),i.chart.update()}}}};constructor(t,e){super(t,e),this.enableOptionSharing=!0,this.innerRadius=void 0,this.outerRadius=void 0,this.offsetX=void 0,this.offsetY=void 0}linkScales(){}parse(t,e){const i=this.getDataset().data,s=this._cachedMeta;if(!1===this._parsing)s._parsed=i;else{let n,a,r=t=>+i[t];if(o(i[t])){const{key:t="value"}=this._parsing;r=e=>+M(i[e],t)}for(n=t,a=t+e;n<a;++n)s._parsed[n]=r(n)}}_getRotation(){return $(this.options.rotation-90)}_getCircumference(){return $(this.options.circumference)}_getRotationExtents(){let t=O,e=-O;for(let i=0;i<this.chart.data.datasets.length;++i)if(this.chart.isDatasetVisible(i)&&this.chart.getDatasetMeta(i).type===this._type){const s=this.chart.getDatasetMeta(i).controller,n=s._getRotation(),o=s._getCircumference();t=Math.min(t,n),e=Math.max(e,n+o)}return{rotation:t,circumference:e-t}}update(t){const e=this.chart,{chartArea:i}=e,s=this._cachedMeta,n=s.data,o=this.getMaxBorderWidth()+this.getMaxOffset(n)+this.options.spacing,a=Math.max((Math.min(i.width,i.height)-o)/2,0),r=Math.min(h(this.options.cutout,a),1),l=this._getRingWeight(this.index),{circumference:d,rotation:u}=this._getRotationExtents(),{ratioX:f,ratioY:g,offsetX:p,offsetY:m}=function(t,e,i){let s=1,n=1,o=0,a=0;if(e<O){const r=t,l=r+e,h=Math.cos(r),c=Math.sin(r),d=Math.cos(l),u=Math.sin(l),f=(t,e,s)=>J(t,r,l,!0)?1:Math.max(e,e*i,s,s*i),g=(t,e,s)=>J(t,r,l,!0)?-1:Math.min(e,e*i,s,s*i),p=f(0,h,d),m=f(E,c,u),x=g(C,h,d),b=g(C+E,c,u);s=(p-x)/2,n=(m-b)/2,o=-(p+x)/2,a=-(m+b)/2}return{ratioX:s,ratioY:n,offsetX:o,offsetY:a}}(u,d,r),x=(i.width-o)/f,b=(i.height-o)/g,_=Math.max(Math.min(x,b)/2,0),y=c(this.options.radius,_),v=(y-Math.max(y*r,0))/this._getVisibleDatasetWeightTotal();this.offsetX=p*y,this.offsetY=m*y,s.total=this.calculateTotal(),this.outerRadius=y-v*this._getRingWeightOffset(this.index),this.innerRadius=Math.max(this.outerRadius-v*l,0),this.updateElements(n,0,n.length,t)}_circumference(t,e){const i=this.options,s=this._cachedMeta,n=this._getCircumference();return e&&i.animation.animateRotate||!this.chart.getDataVisibility(t)||null===s._parsed[t]||s.data[t].hidden?0:this.calculateCircumference(s._parsed[t]*n/O)}updateElements(t,e,i,s){const n="reset"===s,o=this.chart,a=o.chartArea,r=o.options.animation,l=(a.left+a.right)/2,h=(a.top+a.bottom)/2,c=n&&r.animateScale,d=c?0:this.innerRadius,u=c?0:this.outerRadius,{sharedOptions:f,includeOptions:g}=this._getSharedOptions(e,s);let p,m=this._getRotation();for(p=0;p<e;++p)m+=this._circumference(p,n);for(p=e;p<e+i;++p){const e=this._circumference(p,n),i=t[p],o={x:l+this.offsetX,y:h+this.offsetY,startAngle:m,endAngle:m+e,circumference:e,outerRadius:u,innerRadius:d};g&&(o.options=f||this.resolveDataElementOptions(p,i.active?"active":s)),m+=e,this.updateElement(i,p,o,s)}}calculateTotal(){const t=this._cachedMeta,e=t.data;let i,s=0;for(i=0;i<e.length;i++){const n=t._parsed[i];null===n||isNaN(n)||!this.chart.getDataVisibility(i)||e[i].hidden||(s+=Math.abs(n))}return s}calculateCircumference(t){const e=this._cachedMeta.total;return e>0&&!isNaN(t)?O*(Math.abs(t)/e):0}getLabelAndValue(t){const e=this._cachedMeta,i=this.chart,s=i.data.labels||[],n=ne(e._parsed[t],i.options.locale);return{label:s[t]||"",value:n}}getMaxBorderWidth(t){let e=0;const i=this.chart;let s,n,o,a,r;if(!t)for(s=0,n=i.data.datasets.length;s<n;++s)if(i.isDatasetVisible(s)){o=i.getDatasetMeta(s),t=o.data,a=o.controller;break}if(!t)return 0;for(s=0,n=t.length;s<n;++s)r=a.resolveDataElementOptions(s),"inner"!==r.borderAlign&&(e=Math.max(e,r.borderWidth||0,r.hoverBorderWidth||0));return e}getMaxOffset(t){let e=0;for(let i=0,s=t.length;i<s;++i){const t=this.resolveDataElementOptions(i);e=Math.max(e,t.offset||0,t.hoverOffset||0)}return e}_getRingWeightOffset(t){let e=0;for(let i=0;i<t;++i)this.chart.isDatasetVisible(i)&&(e+=this._getRingWeight(i));return e}_getRingWeight(t){return Math.max(l(this.chart.data.datasets[t].weight,1),0)}_getVisibleDatasetWeightTotal(){return this._getRingWeightOffset(this.chart.data.datasets.length)||1}}class Yn extends js{static id="polarArea";static defaults={dataElementType:"arc",animation:{animateRotate:!0,animateScale:!0},animations:{numbers:{type:"number",properties:["x","y","startAngle","endAngle","innerRadius","outerRadius"]}},indexAxis:"r",startAngle:0};static overrides={aspectRatio:1,plugins:{legend:{labels:{generateLabels(t){const e=t.data;if(e.labels.length&&e.datasets.length){const{labels:{pointStyle:i,color:s}}=t.legend.options;return e.labels.map(((e,n)=>{const o=t.getDatasetMeta(0).controller.getStyle(n);return{text:e,fillStyle:o.backgroundColor,strokeStyle:o.borderColor,fontColor:s,lineWidth:o.borderWidth,pointStyle:i,hidden:!t.getDataVisibility(n),index:n}}))}return[]}},onClick(t,e,i){i.chart.toggleDataVisibility(e.index),i.chart.update()}}},scales:{r:{type:"radialLinear",angleLines:{display:!1},beginAtZero:!0,grid:{circular:!0},pointLabels:{display:!1},startAngle:0}}};constructor(t,e){super(t,e),this.innerRadius=void 0,this.outerRadius=void 0}getLabelAndValue(t){const e=this._cachedMeta,i=this.chart,s=i.data.labels||[],n=ne(e._parsed[t].r,i.options.locale);return{label:s[t]||"",value:n}}parseObjectData(t,e,i,s){return ii.bind(this)(t,e,i,s)}update(t){const e=this._cachedMeta.data;this._updateRadius(),this.updateElements(e,0,e.length,t)}getMinMax(){const t=this._cachedMeta,e={min:Number.POSITIVE_INFINITY,max:Number.NEGATIVE_INFINITY};return t.data.forEach(((t,i)=>{const s=this.getParsed(i).r;!isNaN(s)&&this.chart.getDataVisibility(i)&&(s<e.min&&(e.min=s),s>e.max&&(e.max=s))})),e}_updateRadius(){const t=this.chart,e=t.chartArea,i=t.options,s=Math.min(e.right-e.left,e.bottom-e.top),n=Math.max(s/2,0),o=(n-Math.max(i.cutoutPercentage?n/100*i.cutoutPercentage:1,0))/t.getVisibleDatasetCount();this.outerRadius=n-o*this.index,this.innerRadius=this.outerRadius-o}updateElements(t,e,i,s){const n="reset"===s,o=this.chart,a=o.options.animation,r=this._cachedMeta.rScale,l=r.xCenter,h=r.yCenter,c=r.getIndexAngle(0)-.5*C;let d,u=c;const f=360/this.countVisibleElements();for(d=0;d<e;++d)u+=this._computeAngle(d,s,f);for(d=e;d<e+i;d++){const e=t[d];let i=u,g=u+this._computeAngle(d,s,f),p=o.getDataVisibility(d)?r.getDistanceFromCenterForValue(this.getParsed(d).r):0;u=g,n&&(a.animateScale&&(p=0),a.animateRotate&&(i=g=c));const m={x:l,y:h,innerRadius:0,outerRadius:p,startAngle:i,endAngle:g,options:this.resolveDataElementOptions(d,e.active?"active":s)};this.updateElement(e,d,m,s)}}countVisibleElements(){const t=this._cachedMeta;let e=0;return t.data.forEach(((t,i)=>{!isNaN(this.getParsed(i).r)&&this.chart.getDataVisibility(i)&&e++})),e}_computeAngle(t,e,i){return this.chart.getDataVisibility(t)?$(this.resolveDataElementOptions(t,e).angle||i):0}}var Un=Object.freeze({__proto__:null,BarController:class extends js{static id="bar";static defaults={datasetElementType:!1,dataElementType:"bar",categoryPercentage:.8,barPercentage:.9,grouped:!0,animations:{numbers:{type:"number",properties:["x","y","base","width","height"]}}};static overrides={scales:{_index_:{type:"category",offset:!0,grid:{offset:!0}},_value_:{type:"linear",beginAtZero:!0}}};parsePrimitiveData(t,e,i,s){return Vn(t,e,i,s)}parseArrayData(t,e,i,s){return Vn(t,e,i,s)}parseObjectData(t,e,i,s){const{iScale:n,vScale:o}=t,{xAxisKey:a="x",yAxisKey:r="y"}=this._parsing,l="x"===n.axis?a:r,h="x"===o.axis?a:r,c=[];let d,u,f,g;for(d=i,u=i+s;d<u;++d)g=e[d],f={},f[n.axis]=n.parse(M(g,l),d),c.push(Fn(M(g,h),f,o,d));return c}updateRangeFromParsed(t,e,i,s){super.updateRangeFromParsed(t,e,i,s);const n=i._custom;n&&e===this._cachedMeta.vScale&&(t.min=Math.min(t.min,n.min),t.max=Math.max(t.max,n.max))}getMaxOverflow(){return 0}getLabelAndValue(t){const e=this._cachedMeta,{iScale:i,vScale:s}=e,n=this.getParsed(t),o=n._custom,a=Bn(o)?"["+o.start+", "+o.end+"]":""+s.getLabelForValue(n[s.axis]);return{label:""+i.getLabelForValue(n[i.axis]),value:a}}initialize(){this.enableOptionSharing=!0,super.initialize();this._cachedMeta.stack=this.getDataset().stack}update(t){const e=this._cachedMeta;this.updateElements(e.data,0,e.data.length,t)}updateElements(t,e,i,n){const o="reset"===n,{index:a,_cachedMeta:{vScale:r}}=this,l=r.getBasePixel(),h=r.isHorizontal(),c=this._getRuler(),{sharedOptions:d,includeOptions:u}=this._getSharedOptions(e,n);for(let f=e;f<e+i;f++){const e=this.getParsed(f),i=o||s(e[r.axis])?{base:l,head:l}:this._calculateBarValuePixels(f),g=this._calculateBarIndexPixels(f,c),p=(e._stacks||{})[r.axis],m={horizontal:h,base:i.base,enableBorderRadius:!p||Bn(e._custom)||a===p._top||a===p._bottom,x:h?i.head:g.center,y:h?g.center:i.head,height:h?g.size:Math.abs(i.size),width:h?Math.abs(i.size):g.size};u&&(m.options=d||this.resolveDataElementOptions(f,t[f].active?"active":n));const x=m.options||t[f].options;Wn(m,x,p,a),jn(m,x,c.ratio),this.updateElement(t[f],f,m,n)}}_getStacks(t,e){const{iScale:i}=this._cachedMeta,n=i.getMatchingVisibleMetas(this._type).filter((t=>t.controller.options.grouped)),o=i.options.stacked,a=[],r=this._cachedMeta.controller.getParsed(e),l=r&&r[i.axis],h=t=>{const e=t._parsed.find((t=>t[i.axis]===l)),n=e&&e[t.vScale.axis];if(s(n)||isNaN(n))return!0};for(const i of n)if((void 0===e||!h(i))&&((!1===o||-1===a.indexOf(i.stack)||void 0===o&&void 0===i.stack)&&a.push(i.stack),i.index===t))break;return a.length||a.push(void 0),a}_getStackCount(t){return this._getStacks(void 0,t).length}_getAxisCount(){return this._getAxis().length}getFirstScaleIdForIndexAxis(){const t=this.chart.scales,e=this.chart.options.indexAxis;return Object.keys(t).filter((i=>t[i].axis===e)).shift()}_getAxis(){const t={},e=this.getFirstScaleIdForIndexAxis();for(const i of this.chart.data.datasets)t[l("x"===this.chart.options.indexAxis?i.xAxisID:i.yAxisID,e)]=!0;return Object.keys(t)}_getStackIndex(t,e,i){const s=this._getStacks(t,i),n=void 0!==e?s.indexOf(e):-1;return-1===n?s.length-1:n}_getRuler(){const t=this.options,e=this._cachedMeta,i=e.iScale,s=[];let n,o;for(n=0,o=e.data.length;n<o;++n)s.push(i.getPixelForValue(this.getParsed(n)[i.axis],n));const a=t.barThickness;return{min:a||zn(e),pixels:s,start:i._startPixel,end:i._endPixel,stackCount:this._getStackCount(),scale:i,grouped:t.grouped,ratio:a?1:t.categoryPercentage*t.barPercentage}}_calculateBarValuePixels(t){const{_cachedMeta:{vScale:e,_stacked:i,index:n},options:{base:o,minBarLength:a}}=this,r=o||0,l=this.getParsed(t),h=l._custom,c=Bn(h);let d,u,f=l[e.axis],g=0,p=i?this.applyStack(e,l,i):f;p!==f&&(g=p-f,p=f),c&&(f=h.barStart,p=h.barEnd-h.barStart,0!==f&&F(f)!==F(h.barEnd)&&(g=0),g+=f);const m=s(o)||c?g:o;let x=e.getPixelForValue(m);if(d=this.chart.getDataVisibility(t)?e.getPixelForValue(g+p):x,u=d-x,Math.abs(u)<a){u=function(t,e,i){return 0!==t?F(t):(e.isHorizontal()?1:-1)*(e.min>=i?1:-1)}(u,e,r)*a,f===r&&(x-=u/2);const t=e.getPixelForDecimal(0),s=e.getPixelForDecimal(1),o=Math.min(t,s),h=Math.max(t,s);x=Math.max(Math.min(x,h),o),d=x+u,i&&!c&&(l._stacks[e.axis]._visualValues[n]=e.getValueForPixel(d)-e.getValueForPixel(x))}if(x===e.getPixelForValue(r)){const t=F(u)*e.getLineWidthForValue(r)/2;x+=t,u-=t}return{size:u,base:x,head:d,center:d+u/2}}_calculateBarIndexPixels(t,e){const i=e.scale,n=this.options,o=n.skipNull,a=l(n.maxBarThickness,1/0);let r,h;const c=this._getAxisCount();if(e.grouped){const i=o?this._getStackCount(t):e.stackCount,d="flex"===n.barThickness?function(t,e,i,s){const n=e.pixels,o=n[t];let a=t>0?n[t-1]:null,r=t<n.length-1?n[t+1]:null;const l=i.categoryPercentage;null===a&&(a=o-(null===r?e.end-e.start:r-o)),null===r&&(r=o+o-a);const h=o-(o-Math.min(a,r))/2*l;return{chunk:Math.abs(r-a)/2*l/s,ratio:i.barPercentage,start:h}}(t,e,n,i*c):function(t,e,i,n){const o=i.barThickness;let a,r;return s(o)?(a=e.min*i.categoryPercentage,r=i.barPercentage):(a=o*n,r=1),{chunk:a/n,ratio:r,start:e.pixels[t]-a/2}}(t,e,n,i*c),u="x"===this.chart.options.indexAxis?this.getDataset().xAxisID:this.getDataset().yAxisID,f=this._getAxis().indexOf(l(u,this.getFirstScaleIdForIndexAxis())),g=this._getStackIndex(this.index,this._cachedMeta.stack,o?t:void 0)+f;r=d.start+d.chunk*g+d.chunk/2,h=Math.min(a,d.chunk*d.ratio)}else r=i.getPixelForValue(this.getParsed(t)[i.axis],t),h=Math.min(a,e.min*e.ratio);return{base:r-h/2,head:r+h/2,center:r,size:h}}draw(){const t=this._cachedMeta,e=t.vScale,i=t.data,s=i.length;let n=0;for(;n<s;++n)null===this.getParsed(n)[e.axis]||i[n].hidden||i[n].draw(this._ctx)}},BubbleController:class extends js{static id="bubble";static defaults={datasetElementType:!1,dataElementType:"point",animations:{numbers:{type:"number",properties:["x","y","borderWidth","radius"]}}};static overrides={scales:{x:{type:"linear"},y:{type:"linear"}}};initialize(){this.enableOptionSharing=!0,super.initialize()}parsePrimitiveData(t,e,i,s){const n=super.parsePrimitiveData(t,e,i,s);for(let t=0;t<n.length;t++)n[t]._custom=this.resolveDataElementOptions(t+i).radius;return n}parseArrayData(t,e,i,s){const n=super.parseArrayData(t,e,i,s);for(let t=0;t<n.length;t++){const s=e[i+t];n[t]._custom=l(s[2],this.resolveDataElementOptions(t+i).radius)}return n}parseObjectData(t,e,i,s){const n=super.parseObjectData(t,e,i,s);for(let t=0;t<n.length;t++){const s=e[i+t];n[t]._custom=l(s&&s.r&&+s.r,this.resolveDataElementOptions(t+i).radius)}return n}getMaxOverflow(){const t=this._cachedMeta.data;let e=0;for(let i=t.length-1;i>=0;--i)e=Math.max(e,t[i].size(this.resolveDataElementOptions(i))/2);return e>0&&e}getLabelAndValue(t){const e=this._cachedMeta,i=this.chart.data.labels||[],{xScale:s,yScale:n}=e,o=this.getParsed(t),a=s.getLabelForValue(o.x),r=n.getLabelForValue(o.y),l=o._custom;return{label:i[t]||"",value:"("+a+", "+r+(l?", "+l:"")+")"}}update(t){const e=this._cachedMeta.data;this.updateElements(e,0,e.length,t)}updateElements(t,e,i,s){const n="reset"===s,{iScale:o,vScale:a}=this._cachedMeta,{sharedOptions:r,includeOptions:l}=this._getSharedOptions(e,s),h=o.axis,c=a.axis;for(let d=e;d<e+i;d++){const e=t[d],i=!n&&this.getParsed(d),u={},f=u[h]=n?o.getPixelForDecimal(.5):o.getPixelForValue(i[h]),g=u[c]=n?a.getBasePixel():a.getPixelForValue(i[c]);u.skip=isNaN(f)||isNaN(g),l&&(u.options=r||this.resolveDataElementOptions(d,e.active?"active":s),n&&(u.options.radius=0)),this.updateElement(e,d,u,s)}}resolveDataElementOptions(t,e){const i=this.getParsed(t);let s=super.resolveDataElementOptions(t,e);s.$shared&&(s=Object.assign({},s,{$shared:!1}));const n=s.radius;return"active"!==e&&(s.radius=0),s.radius+=l(i&&i._custom,n),s}},DoughnutController:$n,LineController:class extends js{static id="line";static defaults={datasetElementType:"line",dataElementType:"point",showLine:!0,spanGaps:!1};static overrides={scales:{_index_:{type:"category"},_value_:{type:"linear"}}};initialize(){this.enableOptionSharing=!0,this.supportsDecimation=!0,super.initialize()}update(t){const e=this._cachedMeta,{dataset:i,data:s=[],_dataset:n}=e,o=this.chart._animationsDisabled;let{start:a,count:r}=pt(e,s,o);this._drawStart=a,this._drawCount=r,mt(e)&&(a=0,r=s.length),i._chart=this.chart,i._datasetIndex=this.index,i._decimated=!!n._decimated,i.points=s;const l=this.resolveDatasetElementOptions(t);this.options.showLine||(l.borderWidth=0),l.segment=this.options.segment,this.updateElement(i,void 0,{animated:!o,options:l},t),this.updateElements(s,a,r,t)}updateElements(t,e,i,n){const o="reset"===n,{iScale:a,vScale:r,_stacked:l,_dataset:h}=this._cachedMeta,{sharedOptions:c,includeOptions:d}=this._getSharedOptions(e,n),u=a.axis,f=r.axis,{spanGaps:g,segment:p}=this.options,m=N(g)?g:Number.POSITIVE_INFINITY,x=this.chart._animationsDisabled||o||"none"===n,b=e+i,_=t.length;let y=e>0&&this.getParsed(e-1);for(let i=0;i<_;++i){const g=t[i],_=x?g:{};if(i<e||i>=b){_.skip=!0;continue}const v=this.getParsed(i),M=s(v[f]),w=_[u]=a.getPixelForValue(v[u],i),k=_[f]=o||M?r.getBasePixel():r.getPixelForValue(l?this.applyStack(r,v,l):v[f],i);_.skip=isNaN(w)||isNaN(k)||M,_.stop=i>0&&Math.abs(v[u]-y[u])>m,p&&(_.parsed=v,_.raw=h.data[i]),d&&(_.options=c||this.resolveDataElementOptions(i,g.active?"active":n)),x||this.updateElement(g,i,_,n),y=v}}getMaxOverflow(){const t=this._cachedMeta,e=t.dataset,i=e.options&&e.options.borderWidth||0,s=t.data||[];if(!s.length)return i;const n=s[0].size(this.resolveDataElementOptions(0)),o=s[s.length-1].size(this.resolveDataElementOptions(s.length-1));return Math.max(i,n,o)/2}draw(){const t=this._cachedMeta;t.dataset.updateControlPoints(this.chart.chartArea,t.iScale.axis),super.draw()}},PieController:class extends $n{static id="pie";static defaults={cutout:0,rotation:0,circumference:360,radius:"100%"}},PolarAreaController:Yn,RadarController:class extends js{static id="radar";static defaults={datasetElementType:"line",dataElementType:"point",indexAxis:"r",showLine:!0,elements:{line:{fill:"start"}}};static overrides={aspectRatio:1,scales:{r:{type:"radialLinear"}}};getLabelAndValue(t){const e=this._cachedMeta.vScale,i=this.getParsed(t);return{label:e.getLabels()[t],value:""+e.getLabelForValue(i[e.axis])}}parseObjectData(t,e,i,s){return ii.bind(this)(t,e,i,s)}update(t){const e=this._cachedMeta,i=e.dataset,s=e.data||[],n=e.iScale.getLabels();if(i.points=s,"resize"!==t){const e=this.resolveDatasetElementOptions(t);this.options.showLine||(e.borderWidth=0);const o={_loop:!0,_fullLoop:n.length===s.length,options:e};this.updateElement(i,void 0,o,t)}this.updateElements(s,0,s.length,t)}updateElements(t,e,i,s){const n=this._cachedMeta.rScale,o="reset"===s;for(let a=e;a<e+i;a++){const e=t[a],i=this.resolveDataElementOptions(a,e.active?"active":s),r=n.getPointPositionForValue(a,this.getParsed(a).r),l=o?n.xCenter:r.x,h=o?n.yCenter:r.y,c={x:l,y:h,angle:r.angle,skip:isNaN(l)||isNaN(h),options:i};this.updateElement(e,a,c,s)}}},ScatterController:class extends js{static id="scatter";static defaults={datasetElementType:!1,dataElementType:"point",showLine:!1,fill:!1};static overrides={interaction:{mode:"point"},scales:{x:{type:"linear"},y:{type:"linear"}}};getLabelAndValue(t){const e=this._cachedMeta,i=this.chart.data.labels||[],{xScale:s,yScale:n}=e,o=this.getParsed(t),a=s.getLabelForValue(o.x),r=n.getLabelForValue(o.y);return{label:i[t]||"",value:"("+a+", "+r+")"}}update(t){const e=this._cachedMeta,{data:i=[]}=e,s=this.chart._animationsDisabled;let{start:n,count:o}=pt(e,i,s);if(this._drawStart=n,this._drawCount=o,mt(e)&&(n=0,o=i.length),this.options.showLine){this.datasetElementType||this.addElements();const{dataset:n,_dataset:o}=e;n._chart=this.chart,n._datasetIndex=this.index,n._decimated=!!o._decimated,n.points=i;const a=this.resolveDatasetElementOptions(t);a.segment=this.options.segment,this.updateElement(n,void 0,{animated:!s,options:a},t)}else this.datasetElementType&&(delete e.dataset,this.datasetElementType=!1);this.updateElements(i,n,o,t)}addElements(){const{showLine:t}=this.options;!this.datasetElementType&&t&&(this.datasetElementType=this.chart.registry.getElement("line")),super.addElements()}updateElements(t,e,i,n){const o="reset"===n,{iScale:a,vScale:r,_stacked:l,_dataset:h}=this._cachedMeta,c=this.resolveDataElementOptions(e,n),d=this.getSharedOptions(c),u=this.includeOptions(n,d),f=a.axis,g=r.axis,{spanGaps:p,segment:m}=this.options,x=N(p)?p:Number.POSITIVE_INFINITY,b=this.chart._animationsDisabled||o||"none"===n;let _=e>0&&this.getParsed(e-1);for(let c=e;c<e+i;++c){const e=t[c],i=this.getParsed(c),p=b?e:{},y=s(i[g]),v=p[f]=a.getPixelForValue(i[f],c),M=p[g]=o||y?r.getBasePixel():r.getPixelForValue(l?this.applyStack(r,i,l):i[g],c);p.skip=isNaN(v)||isNaN(M)||y,p.stop=c>0&&Math.abs(i[f]-_[f])>x,m&&(p.parsed=i,p.raw=h.data[c]),u&&(p.options=d||this.resolveDataElementOptions(c,e.active?"active":n)),b||this.updateElement(e,c,p,n),_=i}this.updateSharedOptions(d,n,c)}getMaxOverflow(){const t=this._cachedMeta,e=t.data||[];if(!this.options.showLine){let t=0;for(let i=e.length-1;i>=0;--i)t=Math.max(t,e[i].size(this.resolveDataElementOptions(i))/2);return t>0&&t}const i=t.dataset,s=i.options&&i.options.borderWidth||0;if(!e.length)return s;const n=e[0].size(this.resolveDataElementOptions(0)),o=e[e.length-1].size(this.resolveDataElementOptions(e.length-1));return Math.max(s,n,o)/2}}});function Xn(t,e,i,s){const n=vi(t.options.borderRadius,["outerStart","outerEnd","innerStart","innerEnd"]);const o=(i-e)/2,a=Math.min(o,s*e/2),r=t=>{const e=(i-Math.min(o,t))*s/2;return Z(t,0,Math.min(o,e))};return{outerStart:r(n.outerStart),outerEnd:r(n.outerEnd),innerStart:Z(n.innerStart,0,a),innerEnd:Z(n.innerEnd,0,a)}}function qn(t,e,i,s){return{x:i+t*Math.cos(e),y:s+t*Math.sin(e)}}function Kn(t,e,i,s,n,o){const{x:a,y:r,startAngle:l,pixelMargin:h,innerRadius:c}=e,d=Math.max(e.outerRadius+s+i-h,0),u=c>0?c+s+i+h:0;let f=0;const g=n-l;if(s){const t=((c>0?c-s:0)+(d>0?d-s:0))/2;f=(g-(0!==t?g*t/(t+s):g))/2}const p=(g-Math.max(.001,g*d-i/C)/d)/2,m=l+p+f,x=n-p-f,{outerStart:b,outerEnd:_,innerStart:y,innerEnd:v}=Xn(e,u,d,x-m),M=d-b,w=d-_,k=m+b/M,S=x-_/w,P=u+y,D=u+v,O=m+y/P,A=x-v/D;if(t.beginPath(),o){const e=(k+S)/2;if(t.arc(a,r,d,k,e),t.arc(a,r,d,e,S),_>0){const e=qn(w,S,a,r);t.arc(e.x,e.y,_,S,x+E)}const i=qn(D,x,a,r);if(t.lineTo(i.x,i.y),v>0){const e=qn(D,A,a,r);t.arc(e.x,e.y,v,x+E,A+Math.PI)}const s=(x-v/u+(m+y/u))/2;if(t.arc(a,r,u,x-v/u,s,!0),t.arc(a,r,u,s,m+y/u,!0),y>0){const e=qn(P,O,a,r);t.arc(e.x,e.y,y,O+Math.PI,m-E)}const n=qn(M,m,a,r);if(t.lineTo(n.x,n.y),b>0){const e=qn(M,k,a,r);t.arc(e.x,e.y,b,m-E,k)}}else{t.moveTo(a,r);const e=Math.cos(k)*d+a,i=Math.sin(k)*d+r;t.lineTo(e,i);const s=Math.cos(S)*d+a,n=Math.sin(S)*d+r;t.lineTo(s,n)}t.closePath()}function Gn(t,e,i,s,n){const{fullCircles:o,startAngle:a,circumference:r,options:l}=e,{borderWidth:h,borderJoinStyle:c,borderDash:d,borderDashOffset:u,borderRadius:f}=l,g="inner"===l.borderAlign;if(!h)return;t.setLineDash(d||[]),t.lineDashOffset=u,g?(t.lineWidth=2*h,t.lineJoin=c||"round"):(t.lineWidth=h,t.lineJoin=c||"bevel");let p=e.endAngle;if(o){Kn(t,e,i,s,p,n);for(let e=0;e<o;++e)t.stroke();isNaN(r)||(p=a+(r%O||O))}g&&function(t,e,i){const{startAngle:s,pixelMargin:n,x:o,y:a,outerRadius:r,innerRadius:l}=e;let h=n/r;t.beginPath(),t.arc(o,a,r,s-h,i+h),l>n?(h=n/l,t.arc(o,a,l,i+h,s-h,!0)):t.arc(o,a,n,i+E,s-E),t.closePath(),t.clip()}(t,e,p),l.selfJoin&&p-a>=C&&0===f&&"miter"!==c&&function(t,e,i){const{startAngle:s,x:n,y:o,outerRadius:a,innerRadius:r,options:l}=e,{borderWidth:h,borderJoinStyle:c}=l,d=Math.min(h/a,G(s-i));if(t.beginPath(),t.arc(n,o,a-h/2,s+d/2,i-d/2),r>0){const e=Math.min(h/r,G(s-i));t.arc(n,o,r+h/2,i-e/2,s+e/2,!0)}else{const e=Math.min(h/2,a*G(s-i));if("round"===c)t.arc(n,o,e,i-C/2,s+C/2,!0);else if("bevel"===c){const a=2*e*e,r=-a*Math.cos(i+C/2)+n,l=-a*Math.sin(i+C/2)+o,h=a*Math.cos(s+C/2)+n,c=a*Math.sin(s+C/2)+o;t.lineTo(r,l),t.lineTo(h,c)}}t.closePath(),t.moveTo(0,0),t.rect(0,0,t.canvas.width,t.canvas.height),t.clip("evenodd")}(t,e,p),o||(Kn(t,e,i,s,p,n),t.stroke())}function Jn(t,e,i=e){t.lineCap=l(i.borderCapStyle,e.borderCapStyle),t.setLineDash(l(i.borderDash,e.borderDash)),t.lineDashOffset=l(i.borderDashOffset,e.borderDashOffset),t.lineJoin=l(i.borderJoinStyle,e.borderJoinStyle),t.lineWidth=l(i.borderWidth,e.borderWidth),t.strokeStyle=l(i.borderColor,e.borderColor)}function Zn(t,e,i){t.lineTo(i.x,i.y)}function Qn(t,e,i={}){const s=t.length,{start:n=0,end:o=s-1}=i,{start:a,end:r}=e,l=Math.max(n,a),h=Math.min(o,r),c=n<a&&o<a||n>r&&o>r;return{count:s,start:l,loop:e.loop,ilen:h<l&&!c?s+h-l:h-l}}function to(t,e,i,s){const{points:n,options:o}=e,{count:a,start:r,loop:l,ilen:h}=Qn(n,i,s),c=function(t){return t.stepped?Fe:t.tension||"monotone"===t.cubicInterpolationMode?Ve:Zn}(o);let d,u,f,{move:g=!0,reverse:p}=s||{};for(d=0;d<=h;++d)u=n[(r+(p?h-d:d))%a],u.skip||(g?(t.moveTo(u.x,u.y),g=!1):c(t,f,u,p,o.stepped),f=u);return l&&(u=n[(r+(p?h:0))%a],c(t,f,u,p,o.stepped)),!!l}function eo(t,e,i,s){const n=e.points,{count:o,start:a,ilen:r}=Qn(n,i,s),{move:l=!0,reverse:h}=s||{};let c,d,u,f,g,p,m=0,x=0;const b=t=>(a+(h?r-t:t))%o,_=()=>{f!==g&&(t.lineTo(m,g),t.lineTo(m,f),t.lineTo(m,p))};for(l&&(d=n[b(0)],t.moveTo(d.x,d.y)),c=0;c<=r;++c){if(d=n[b(c)],d.skip)continue;const e=d.x,i=d.y,s=0|e;s===u?(i<f?f=i:i>g&&(g=i),m=(x*m+e)/++x):(_(),t.lineTo(e,i),u=s,x=0,f=g=i),p=i}_()}function io(t){const e=t.options,i=e.borderDash&&e.borderDash.length;return!(t._decimated||t._loop||e.tension||"monotone"===e.cubicInterpolationMode||e.stepped||i)?eo:to}const so="function"==typeof Path2D;function no(t,e,i,s){so&&!e.options.segment?function(t,e,i,s){let n=e._path;n||(n=e._path=new Path2D,e.path(n,i,s)&&n.closePath()),Jn(t,e.options),t.stroke(n)}(t,e,i,s):function(t,e,i,s){const{segments:n,options:o}=e,a=io(e);for(const r of n)Jn(t,o,r.style),t.beginPath(),a(t,e,r,{start:i,end:i+s-1})&&t.closePath(),t.stroke()}(t,e,i,s)}class oo extends $s{static id="line";static defaults={borderCapStyle:"butt",borderDash:[],borderDashOffset:0,borderJoinStyle:"miter",borderWidth:3,capBezierPoints:!0,cubicInterpolationMode:"default",fill:!1,spanGaps:!1,stepped:!1,tension:0};static defaultRoutes={backgroundColor:"backgroundColor",borderColor:"borderColor"};static descriptors={_scriptable:!0,_indexable:t=>"borderDash"!==t&&"fill"!==t};constructor(t){super(),this.animated=!0,this.options=void 0,this._chart=void 0,this._loop=void 0,this._fullLoop=void 0,this._path=void 0,this._points=void 0,this._segments=void 0,this._decimated=!1,this._pointsUpdated=!1,this._datasetIndex=void 0,t&&Object.assign(this,t)}updateControlPoints(t,e){const i=this.options;if((i.tension||"monotone"===i.cubicInterpolationMode)&&!i.stepped&&!this._pointsUpdated){const s=i.spanGaps?this._loop:this._fullLoop;hi(this._points,i,t,s,e),this._pointsUpdated=!0}}set points(t){this._points=t,delete this._segments,delete this._path,this._pointsUpdated=!1}get points(){return this._points}get segments(){return this._segments||(this._segments=zi(this,this.options.segment))}first(){const t=this.segments,e=this.points;return t.length&&e[t[0].start]}last(){const t=this.segments,e=this.points,i=t.length;return i&&e[t[i-1].end]}interpolate(t,e){const i=this.options,s=t[e],n=this.points,o=Ii(this,{property:e,start:s,end:s});if(!o.length)return;const a=[],r=function(t){return t.stepped?pi:t.tension||"monotone"===t.cubicInterpolationMode?mi:gi}(i);let l,h;for(l=0,h=o.length;l<h;++l){const{start:h,end:c}=o[l],d=n[h],u=n[c];if(d===u){a.push(d);continue}const f=r(d,u,Math.abs((s-d[e])/(u[e]-d[e])),i.stepped);f[e]=t[e],a.push(f)}return 1===a.length?a[0]:a}pathSegment(t,e,i){return io(this)(t,this,e,i)}path(t,e,i){const s=this.segments,n=io(this);let o=this._loop;e=e||0,i=i||this.points.length-e;for(const a of s)o&=n(t,this,a,{start:e,end:e+i-1});return!!o}draw(t,e,i,s){const n=this.options||{};(this.points||[]).length&&n.borderWidth&&(t.save(),no(t,this,i,s),t.restore()),this.animated&&(this._pointsUpdated=!1,this._path=void 0)}}function ao(t,e,i,s){const n=t.options,{[i]:o}=t.getProps([i],s);return Math.abs(e-o)<n.radius+n.hitRadius}function ro(t,e){const{x:i,y:s,base:n,width:o,height:a}=t.getProps(["x","y","base","width","height"],e);let r,l,h,c,d;return t.horizontal?(d=a/2,r=Math.min(i,n),l=Math.max(i,n),h=s-d,c=s+d):(d=o/2,r=i-d,l=i+d,h=Math.min(s,n),c=Math.max(s,n)),{left:r,top:h,right:l,bottom:c}}function lo(t,e,i,s){return t?0:Z(e,i,s)}function ho(t){const e=ro(t),i=e.right-e.left,s=e.bottom-e.top,n=function(t,e,i){const s=t.options.borderWidth,n=t.borderSkipped,o=Mi(s);return{t:lo(n.top,o.top,0,i),r:lo(n.right,o.right,0,e),b:lo(n.bottom,o.bottom,0,i),l:lo(n.left,o.left,0,e)}}(t,i/2,s/2),a=function(t,e,i){const{enableBorderRadius:s}=t.getProps(["enableBorderRadius"]),n=t.options.borderRadius,a=wi(n),r=Math.min(e,i),l=t.borderSkipped,h=s||o(n);return{topLeft:lo(!h||l.top||l.left,a.topLeft,0,r),topRight:lo(!h||l.top||l.right,a.topRight,0,r),bottomLeft:lo(!h||l.bottom||l.left,a.bottomLeft,0,r),bottomRight:lo(!h||l.bottom||l.right,a.bottomRight,0,r)}}(t,i/2,s/2);return{outer:{x:e.left,y:e.top,w:i,h:s,radius:a},inner:{x:e.left+n.l,y:e.top+n.t,w:i-n.l-n.r,h:s-n.t-n.b,radius:{topLeft:Math.max(0,a.topLeft-Math.max(n.t,n.l)),topRight:Math.max(0,a.topRight-Math.max(n.t,n.r)),bottomLeft:Math.max(0,a.bottomLeft-Math.max(n.b,n.l)),bottomRight:Math.max(0,a.bottomRight-Math.max(n.b,n.r))}}}}function co(t,e,i,s){const n=null===e,o=null===i,a=t&&!(n&&o)&&ro(t,s);return a&&(n||tt(e,a.left,a.right))&&(o||tt(i,a.top,a.bottom))}function uo(t,e){t.rect(e.x,e.y,e.w,e.h)}function fo(t,e,i={}){const s=t.x!==i.x?-e:0,n=t.y!==i.y?-e:0,o=(t.x+t.w!==i.x+i.w?e:0)-s,a=(t.y+t.h!==i.y+i.h?e:0)-n;return{x:t.x+s,y:t.y+n,w:t.w+o,h:t.h+a,radius:t.radius}}var go=Object.freeze({__proto__:null,ArcElement:class extends $s{static id="arc";static defaults={borderAlign:"center",borderColor:"#fff",borderDash:[],borderDashOffset:0,borderJoinStyle:void 0,borderRadius:0,borderWidth:2,offset:0,spacing:0,angle:void 0,circular:!0,selfJoin:!1};static defaultRoutes={backgroundColor:"backgroundColor"};static descriptors={_scriptable:!0,_indexable:t=>"borderDash"!==t};circumference;endAngle;fullCircles;innerRadius;outerRadius;pixelMargin;startAngle;constructor(t){super(),this.options=void 0,this.circumference=void 0,this.startAngle=void 0,this.endAngle=void 0,this.innerRadius=void 0,this.outerRadius=void 0,this.pixelMargin=0,this.fullCircles=0,t&&Object.assign(this,t)}inRange(t,e,i){const s=this.getProps(["x","y"],i),{angle:n,distance:o}=X(s,{x:t,y:e}),{startAngle:a,endAngle:r,innerRadius:h,outerRadius:c,circumference:d}=this.getProps(["startAngle","endAngle","innerRadius","outerRadius","circumference"],i),u=(this.options.spacing+this.options.borderWidth)/2,f=l(d,r-a),g=J(n,a,r)&&a!==r,p=f>=O||g,m=tt(o,h+u,c+u);return p&&m}getCenterPoint(t){const{x:e,y:i,startAngle:s,endAngle:n,innerRadius:o,outerRadius:a}=this.getProps(["x","y","startAngle","endAngle","innerRadius","outerRadius"],t),{offset:r,spacing:l}=this.options,h=(s+n)/2,c=(o+a+l+r)/2;return{x:e+Math.cos(h)*c,y:i+Math.sin(h)*c}}tooltipPosition(t){return this.getCenterPoint(t)}draw(t){const{options:e,circumference:i}=this,s=(e.offset||0)/4,n=(e.spacing||0)/2,o=e.circular;if(this.pixelMargin="inner"===e.borderAlign?.33:0,this.fullCircles=i>O?Math.floor(i/O):0,0===i||this.innerRadius<0||this.outerRadius<0)return;t.save();const a=(this.startAngle+this.endAngle)/2;t.translate(Math.cos(a)*s,Math.sin(a)*s);const r=s*(1-Math.sin(Math.min(C,i||0)));t.fillStyle=e.backgroundColor,t.strokeStyle=e.borderColor,function(t,e,i,s,n){const{fullCircles:o,startAngle:a,circumference:r}=e;let l=e.endAngle;if(o){Kn(t,e,i,s,l,n);for(let e=0;e<o;++e)t.fill();isNaN(r)||(l=a+(r%O||O))}Kn(t,e,i,s,l,n),t.fill()}(t,this,r,n,o),Gn(t,this,r,n,o),t.restore()}},BarElement:class extends $s{static id="bar";static defaults={borderSkipped:"start",borderWidth:0,borderRadius:0,inflateAmount:"auto",pointStyle:void 0};static defaultRoutes={backgroundColor:"backgroundColor",borderColor:"borderColor"};constructor(t){super(),this.options=void 0,this.horizontal=void 0,this.base=void 0,this.width=void 0,this.height=void 0,this.inflateAmount=void 0,t&&Object.assign(this,t)}draw(t){const{inflateAmount:e,options:{borderColor:i,backgroundColor:s}}=this,{inner:n,outer:o}=ho(this),a=(r=o.radius).topLeft||r.topRight||r.bottomLeft||r.bottomRight?He:uo;var r;t.save(),o.w===n.w&&o.h===n.h||(t.beginPath(),a(t,fo(o,e,n)),t.clip(),a(t,fo(n,-e,o)),t.fillStyle=i,t.fill("evenodd")),t.beginPath(),a(t,fo(n,e)),t.fillStyle=s,t.fill(),t.restore()}inRange(t,e,i){return co(this,t,e,i)}inXRange(t,e){return co(this,t,null,e)}inYRange(t,e){return co(this,null,t,e)}getCenterPoint(t){const{x:e,y:i,base:s,horizontal:n}=this.getProps(["x","y","base","horizontal"],t);return{x:n?(e+s)/2:e,y:n?i:(i+s)/2}}getRange(t){return"x"===t?this.width/2:this.height/2}},LineElement:oo,PointElement:class extends $s{static id="point";parsed;skip;stop;static defaults={borderWidth:1,hitRadius:1,hoverBorderWidth:1,hoverRadius:4,pointStyle:"circle",radius:3,rotation:0};static defaultRoutes={backgroundColor:"backgroundColor",borderColor:"borderColor"};constructor(t){super(),this.options=void 0,this.parsed=void 0,this.skip=void 0,this.stop=void 0,t&&Object.assign(this,t)}inRange(t,e,i){const s=this.options,{x:n,y:o}=this.getProps(["x","y"],i);return Math.pow(t-n,2)+Math.pow(e-o,2)<Math.pow(s.hitRadius+s.radius,2)}inXRange(t,e){return ao(this,t,"x",e)}inYRange(t,e){return ao(this,t,"y",e)}getCenterPoint(t){const{x:e,y:i}=this.getProps(["x","y"],t);return{x:e,y:i}}size(t){let e=(t=t||this.options||{}).radius||0;e=Math.max(e,e&&t.hoverRadius||0);return 2*(e+(e&&t.borderWidth||0))}draw(t,e){const i=this.options;this.skip||i.radius<.1||!Re(this,e,this.size(i)/2)||(t.strokeStyle=i.borderColor,t.lineWidth=i.borderWidth,t.fillStyle=i.backgroundColor,Le(t,i,this.x,this.y))}getRange(){const t=this.options||{};return t.radius+t.hitRadius}}});function po(t,e,i,s){const n=t.indexOf(e);if(-1===n)return((t,e,i,s)=>("string"==typeof e?(i=t.push(e)-1,s.unshift({index:i,label:e})):isNaN(e)&&(i=null),i))(t,e,i,s);return n!==t.lastIndexOf(e)?i:n}function mo(t){const e=this.getLabels();return t>=0&&t<e.length?e[t]:t}function xo(t,e,{horizontal:i,minRotation:s}){const n=$(s),o=(i?Math.sin(n):Math.cos(n))||.001,a=.75*e*(""+t).length;return Math.min(e/o,a)}class bo extends tn{constructor(t){super(t),this.start=void 0,this.end=void 0,this._startValue=void 0,this._endValue=void 0,this._valueRange=0}parse(t,e){return s(t)||("number"==typeof t||t instanceof Number)&&!isFinite(+t)?null:+t}handleTickRangeOptions(){const{beginAtZero:t}=this.options,{minDefined:e,maxDefined:i}=this.getUserBounds();let{min:s,max:n}=this;const o=t=>s=e?s:t,a=t=>n=i?n:t;if(t){const t=F(s),e=F(n);t<0&&e<0?a(0):t>0&&e>0&&o(0)}if(s===n){let e=0===n?1:Math.abs(.05*n);a(n+e),t||o(s-e)}this.min=s,this.max=n}getTickLimit(){const t=this.options.ticks;let e,{maxTicksLimit:i,stepSize:s}=t;return s?(e=Math.ceil(this.max/s)-Math.floor(this.min/s)+1,e>1e3&&(console.warn(`scales.${this.id}.ticks.stepSize: ${s} would result generating up to ${e} ticks. Limiting to 1000.`),e=1e3)):(e=this.computeTickLimit(),i=i||11),i&&(e=Math.min(i,e)),e}computeTickLimit(){return Number.POSITIVE_INFINITY}buildTicks(){const t=this.options,e=t.ticks;let i=this.getTickLimit();i=Math.max(2,i);const n=function(t,e){const i=[],{bounds:n,step:o,min:a,max:r,precision:l,count:h,maxTicks:c,maxDigits:d,includeBounds:u}=t,f=o||1,g=c-1,{min:p,max:m}=e,x=!s(a),b=!s(r),_=!s(h),y=(m-p)/(d+1);let v,M,w,k,S=B((m-p)/g/f)*f;if(S<1e-14&&!x&&!b)return[{value:p},{value:m}];k=Math.ceil(m/S)-Math.floor(p/S),k>g&&(S=B(k*S/g/f)*f),s(l)||(v=Math.pow(10,l),S=Math.ceil(S*v)/v),"ticks"===n?(M=Math.floor(p/S)*S,w=Math.ceil(m/S)*S):(M=p,w=m),x&&b&&o&&H((r-a)/o,S/1e3)?(k=Math.round(Math.min((r-a)/S,c)),S=(r-a)/k,M=a,w=r):_?(M=x?a:M,w=b?r:w,k=h-1,S=(w-M)/k):(k=(w-M)/S,k=V(k,Math.round(k),S/1e3)?Math.round(k):Math.ceil(k));const P=Math.max(U(S),U(M));v=Math.pow(10,s(l)?P:l),M=Math.round(M*v)/v,w=Math.round(w*v)/v;let D=0;for(x&&(u&&M!==a?(i.push({value:a}),M<a&&D++,V(Math.round((M+D*S)*v)/v,a,xo(a,y,t))&&D++):M<a&&D++);D<k;++D){const t=Math.round((M+D*S)*v)/v;if(b&&t>r)break;i.push({value:t})}return b&&u&&w!==r?i.length&&V(i[i.length-1].value,r,xo(r,y,t))?i[i.length-1].value=r:i.push({value:r}):b&&w!==r||i.push({value:w}),i}({maxTicks:i,bounds:t.bounds,min:t.min,max:t.max,precision:e.precision,step:e.stepSize,count:e.count,maxDigits:this._maxDigits(),horizontal:this.isHorizontal(),minRotation:e.minRotation||0,includeBounds:!1!==e.includeBounds},this._range||this);return"ticks"===t.bounds&&j(n,this,"value"),t.reverse?(n.reverse(),this.start=this.max,this.end=this.min):(this.start=this.min,this.end=this.max),n}configure(){const t=this.ticks;let e=this.min,i=this.max;if(super.configure(),this.options.offset&&t.length){const s=(i-e)/Math.max(t.length-1,1)/2;e-=s,i+=s}this._startValue=e,this._endValue=i,this._valueRange=i-e}getLabelForValue(t){return ne(t,this.chart.options.locale,this.options.ticks.format)}}class _o extends bo{static id="linear";static defaults={ticks:{callback:ae.formatters.numeric}};determineDataLimits(){const{min:t,max:e}=this.getMinMax(!0);this.min=a(t)?t:0,this.max=a(e)?e:1,this.handleTickRangeOptions()}computeTickLimit(){const t=this.isHorizontal(),e=t?this.width:this.height,i=$(this.options.ticks.minRotation),s=(t?Math.sin(i):Math.cos(i))||.001,n=this._resolveTickFontOptions(0);return Math.ceil(e/Math.min(40,n.lineHeight/s))}getPixelForValue(t){return null===t?NaN:this.getPixelForDecimal((t-this._startValue)/this._valueRange)}getValueForPixel(t){return this._startValue+this.getDecimalForPixel(t)*this._valueRange}}const yo=t=>Math.floor(z(t)),vo=(t,e)=>Math.pow(10,yo(t)+e);function Mo(t){return 1===t/Math.pow(10,yo(t))}function wo(t,e,i){const s=Math.pow(10,i),n=Math.floor(t/s);return Math.ceil(e/s)-n}function ko(t,{min:e,max:i}){e=r(t.min,e);const s=[],n=yo(e);let o=function(t,e){let i=yo(e-t);for(;wo(t,e,i)>10;)i++;for(;wo(t,e,i)<10;)i--;return Math.min(i,yo(t))}(e,i),a=o<0?Math.pow(10,Math.abs(o)):1;const l=Math.pow(10,o),h=n>o?Math.pow(10,n):0,c=Math.round((e-h)*a)/a,d=Math.floor((e-h)/l/10)*l*10;let u=Math.floor((c-d)/Math.pow(10,o)),f=r(t.min,Math.round((h+d+u*Math.pow(10,o))*a)/a);for(;f<i;)s.push({value:f,major:Mo(f),significand:u}),u>=10?u=u<15?15:20:u++,u>=20&&(o++,u=2,a=o>=0?1:a),f=Math.round((h+d+u*Math.pow(10,o))*a)/a;const g=r(t.max,f);return s.push({value:g,major:Mo(g),significand:u}),s}class So extends tn{static id="logarithmic";static defaults={ticks:{callback:ae.formatters.logarithmic,major:{enabled:!0}}};constructor(t){super(t),this.start=void 0,this.end=void 0,this._startValue=void 0,this._valueRange=0}parse(t,e){const i=bo.prototype.parse.apply(this,[t,e]);if(0!==i)return a(i)&&i>0?i:null;this._zero=!0}determineDataLimits(){const{min:t,max:e}=this.getMinMax(!0);this.min=a(t)?Math.max(0,t):null,this.max=a(e)?Math.max(0,e):null,this.options.beginAtZero&&(this._zero=!0),this._zero&&this.min!==this._suggestedMin&&!a(this._userMin)&&(this.min=t===vo(this.min,0)?vo(this.min,-1):vo(this.min,0)),this.handleTickRangeOptions()}handleTickRangeOptions(){const{minDefined:t,maxDefined:e}=this.getUserBounds();let i=this.min,s=this.max;const n=e=>i=t?i:e,o=t=>s=e?s:t;i===s&&(i<=0?(n(1),o(10)):(n(vo(i,-1)),o(vo(s,1)))),i<=0&&n(vo(s,-1)),s<=0&&o(vo(i,1)),this.min=i,this.max=s}buildTicks(){const t=this.options,e=ko({min:this._userMin,max:this._userMax},this);return"ticks"===t.bounds&&j(e,this,"value"),t.reverse?(e.reverse(),this.start=this.max,this.end=this.min):(this.start=this.min,this.end=this.max),e}getLabelForValue(t){return void 0===t?"0":ne(t,this.chart.options.locale,this.options.ticks.format)}configure(){const t=this.min;super.configure(),this._startValue=z(t),this._valueRange=z(this.max)-z(t)}getPixelForValue(t){return void 0!==t&&0!==t||(t=this.min),null===t||isNaN(t)?NaN:this.getPixelForDecimal(t===this.min?0:(z(t)-this._startValue)/this._valueRange)}getValueForPixel(t){const e=this.getDecimalForPixel(t);return Math.pow(10,this._startValue+e*this._valueRange)}}function Po(t){const e=t.ticks;if(e.display&&t.display){const t=ki(e.backdropPadding);return l(e.font&&e.font.size,ue.font.size)+t.height}return 0}function Do(t,e,i,s,n){return t===s||t===n?{start:e-i/2,end:e+i/2}:t<s||t>n?{start:e-i,end:e}:{start:e,end:e+i}}function Co(t){const e={l:t.left+t._padding.left,r:t.right-t._padding.right,t:t.top+t._padding.top,b:t.bottom-t._padding.bottom},i=Object.assign({},e),s=[],o=[],a=t._pointLabels.length,r=t.options.pointLabels,l=r.centerPointLabels?C/a:0;for(let u=0;u<a;u++){const a=r.setContext(t.getPointLabelContext(u));o[u]=a.padding;const f=t.getPointPosition(u,t.drawingArea+o[u],l),g=Si(a.font),p=(h=t.ctx,c=g,d=n(d=t._pointLabels[u])?d:[d],{w:Oe(h,c.string,d),h:d.length*c.lineHeight});s[u]=p;const m=G(t.getIndexAngle(u)+l),x=Math.round(Y(m));Oo(i,e,m,Do(x,f.x,p.w,0,180),Do(x,f.y,p.h,90,270))}var h,c,d;t.setCenterPoint(e.l-i.l,i.r-e.r,e.t-i.t,i.b-e.b),t._pointLabelItems=function(t,e,i){const s=[],n=t._pointLabels.length,o=t.options,{centerPointLabels:a,display:r}=o.pointLabels,l={extra:Po(o)/2,additionalAngle:a?C/n:0};let h;for(let o=0;o<n;o++){l.padding=i[o],l.size=e[o];const n=Ao(t,o,l);s.push(n),"auto"===r&&(n.visible=To(n,h),n.visible&&(h=n))}return s}(t,s,o)}function Oo(t,e,i,s,n){const o=Math.abs(Math.sin(i)),a=Math.abs(Math.cos(i));let r=0,l=0;s.start<e.l?(r=(e.l-s.start)/o,t.l=Math.min(t.l,e.l-r)):s.end>e.r&&(r=(s.end-e.r)/o,t.r=Math.max(t.r,e.r+r)),n.start<e.t?(l=(e.t-n.start)/a,t.t=Math.min(t.t,e.t-l)):n.end>e.b&&(l=(n.end-e.b)/a,t.b=Math.max(t.b,e.b+l))}function Ao(t,e,i){const s=t.drawingArea,{extra:n,additionalAngle:o,padding:a,size:r}=i,l=t.getPointPosition(e,s+n+a,o),h=Math.round(Y(G(l.angle+E))),c=function(t,e,i){90===i||270===i?t-=e/2:(i>270||i<90)&&(t-=e);return t}(l.y,r.h,h),d=function(t){if(0===t||180===t)return"center";if(t<180)return"left";return"right"}(h),u=function(t,e,i){"right"===i?t-=e:"center"===i&&(t-=e/2);return t}(l.x,r.w,d);return{visible:!0,x:l.x,y:c,textAlign:d,left:u,top:c,right:u+r.w,bottom:c+r.h}}function To(t,e){if(!e)return!0;const{left:i,top:s,right:n,bottom:o}=t;return!(Re({x:i,y:s},e)||Re({x:i,y:o},e)||Re({x:n,y:s},e)||Re({x:n,y:o},e))}function Lo(t,e,i){const{left:n,top:o,right:a,bottom:r}=i,{backdropColor:l}=e;if(!s(l)){const i=wi(e.borderRadius),s=ki(e.backdropPadding);t.fillStyle=l;const h=n-s.left,c=o-s.top,d=a-n+s.width,u=r-o+s.height;Object.values(i).some((t=>0!==t))?(t.beginPath(),He(t,{x:h,y:c,w:d,h:u,radius:i}),t.fill()):t.fillRect(h,c,d,u)}}function Eo(t,e,i,s){const{ctx:n}=t;if(i)n.arc(t.xCenter,t.yCenter,e,0,O);else{let i=t.getPointPosition(0,e);n.moveTo(i.x,i.y);for(let o=1;o<s;o++)i=t.getPointPosition(o,e),n.lineTo(i.x,i.y)}}class Ro extends bo{static id="radialLinear";static defaults={display:!0,animate:!0,position:"chartArea",angleLines:{display:!0,lineWidth:1,borderDash:[],borderDashOffset:0},grid:{circular:!1},startAngle:0,ticks:{showLabelBackdrop:!0,callback:ae.formatters.numeric},pointLabels:{backdropColor:void 0,backdropPadding:2,display:!0,font:{size:10},callback:t=>t,padding:5,centerPointLabels:!1}};static defaultRoutes={"angleLines.color":"borderColor","pointLabels.color":"color","ticks.color":"color"};static descriptors={angleLines:{_fallback:"grid"}};constructor(t){super(t),this.xCenter=void 0,this.yCenter=void 0,this.drawingArea=void 0,this._pointLabels=[],this._pointLabelItems=[]}setDimensions(){const t=this._padding=ki(Po(this.options)/2),e=this.width=this.maxWidth-t.width,i=this.height=this.maxHeight-t.height;this.xCenter=Math.floor(this.left+e/2+t.left),this.yCenter=Math.floor(this.top+i/2+t.top),this.drawingArea=Math.floor(Math.min(e,i)/2)}determineDataLimits(){const{min:t,max:e}=this.getMinMax(!1);this.min=a(t)&&!isNaN(t)?t:0,this.max=a(e)&&!isNaN(e)?e:0,this.handleTickRangeOptions()}computeTickLimit(){return Math.ceil(this.drawingArea/Po(this.options))}generateTickLabels(t){bo.prototype.generateTickLabels.call(this,t),this._pointLabels=this.getLabels().map(((t,e)=>{const i=d(this.options.pointLabels.callback,[t,e],this);return i||0===i?i:""})).filter(((t,e)=>this.chart.getDataVisibility(e)))}fit(){const t=this.options;t.display&&t.pointLabels.display?Co(this):this.setCenterPoint(0,0,0,0)}setCenterPoint(t,e,i,s){this.xCenter+=Math.floor((t-e)/2),this.yCenter+=Math.floor((i-s)/2),this.drawingArea-=Math.min(this.drawingArea/2,Math.max(t,e,i,s))}getIndexAngle(t){return G(t*(O/(this._pointLabels.length||1))+$(this.options.startAngle||0))}getDistanceFromCenterForValue(t){if(s(t))return NaN;const e=this.drawingArea/(this.max-this.min);return this.options.reverse?(this.max-t)*e:(t-this.min)*e}getValueForDistanceFromCenter(t){if(s(t))return NaN;const e=t/(this.drawingArea/(this.max-this.min));return this.options.reverse?this.max-e:this.min+e}getPointLabelContext(t){const e=this._pointLabels||[];if(t>=0&&t<e.length){const i=e[t];return function(t,e,i){return Ci(t,{label:i,index:e,type:"pointLabel"})}(this.getContext(),t,i)}}getPointPosition(t,e,i=0){const s=this.getIndexAngle(t)-E+i;return{x:Math.cos(s)*e+this.xCenter,y:Math.sin(s)*e+this.yCenter,angle:s}}getPointPositionForValue(t,e){return this.getPointPosition(t,this.getDistanceFromCenterForValue(e))}getBasePosition(t){return this.getPointPositionForValue(t||0,this.getBaseValue())}getPointLabelPosition(t){const{left:e,top:i,right:s,bottom:n}=this._pointLabelItems[t];return{left:e,top:i,right:s,bottom:n}}drawBackground(){const{backgroundColor:t,grid:{circular:e}}=this.options;if(t){const i=this.ctx;i.save(),i.beginPath(),Eo(this,this.getDistanceFromCenterForValue(this._endValue),e,this._pointLabels.length),i.closePath(),i.fillStyle=t,i.fill(),i.restore()}}drawGrid(){const t=this.ctx,e=this.options,{angleLines:i,grid:s,border:n}=e,o=this._pointLabels.length;let a,r,l;if(e.pointLabels.display&&function(t,e){const{ctx:i,options:{pointLabels:s}}=t;for(let n=e-1;n>=0;n--){const e=t._pointLabelItems[n];if(!e.visible)continue;const o=s.setContext(t.getPointLabelContext(n));Lo(i,o,e);const a=Si(o.font),{x:r,y:l,textAlign:h}=e;Ne(i,t._pointLabels[n],r,l+a.lineHeight/2,a,{color:o.color,textAlign:h,textBaseline:"middle"})}}(this,o),s.display&&this.ticks.forEach(((t,e)=>{if(0!==e||0===e&&this.min<0){r=this.getDistanceFromCenterForValue(t.value);const i=this.getContext(e),a=s.setContext(i),l=n.setContext(i);!function(t,e,i,s,n){const o=t.ctx,a=e.circular,{color:r,lineWidth:l}=e;!a&&!s||!r||!l||i<0||(o.save(),o.strokeStyle=r,o.lineWidth=l,o.setLineDash(n.dash||[]),o.lineDashOffset=n.dashOffset,o.beginPath(),Eo(t,i,a,s),o.closePath(),o.stroke(),o.restore())}(this,a,r,o,l)}})),i.display){for(t.save(),a=o-1;a>=0;a--){const s=i.setContext(this.getPointLabelContext(a)),{color:n,lineWidth:o}=s;o&&n&&(t.lineWidth=o,t.strokeStyle=n,t.setLineDash(s.borderDash),t.lineDashOffset=s.borderDashOffset,r=this.getDistanceFromCenterForValue(e.reverse?this.min:this.max),l=this.getPointPosition(a,r),t.beginPath(),t.moveTo(this.xCenter,this.yCenter),t.lineTo(l.x,l.y),t.stroke())}t.restore()}}drawBorder(){}drawLabels(){const t=this.ctx,e=this.options,i=e.ticks;if(!i.display)return;const s=this.getIndexAngle(0);let n,o;t.save(),t.translate(this.xCenter,this.yCenter),t.rotate(s),t.textAlign="center",t.textBaseline="middle",this.ticks.forEach(((s,a)=>{if(0===a&&this.min>=0&&!e.reverse)return;const r=i.setContext(this.getContext(a)),l=Si(r.font);if(n=this.getDistanceFromCenterForValue(this.ticks[a].value),r.showLabelBackdrop){t.font=l.string,o=t.measureText(s.label).width,t.fillStyle=r.backdropColor;const e=ki(r.backdropPadding);t.fillRect(-o/2-e.left,-n-l.size/2-e.top,o+e.width,l.size+e.height)}Ne(t,s.label,0,-n,l,{color:r.color,strokeColor:r.textStrokeColor,strokeWidth:r.textStrokeWidth})})),t.restore()}drawTitle(){}}const Io={millisecond:{common:!0,size:1,steps:1e3},second:{common:!0,size:1e3,steps:60},minute:{common:!0,size:6e4,steps:60},hour:{common:!0,size:36e5,steps:24},day:{common:!0,size:864e5,steps:30},week:{common:!1,size:6048e5,steps:4},month:{common:!0,size:2628e6,steps:12},quarter:{common:!1,size:7884e6,steps:4},year:{common:!0,size:3154e7}},zo=Object.keys(Io);function Fo(t,e){return t-e}function Vo(t,e){if(s(e))return null;const i=t._adapter,{parser:n,round:o,isoWeekday:r}=t._parseOpts;let l=e;return"function"==typeof n&&(l=n(l)),a(l)||(l="string"==typeof n?i.parse(l,n):i.parse(l)),null===l?null:(o&&(l="week"!==o||!N(r)&&!0!==r?i.startOf(l,o):i.startOf(l,"isoWeek",r)),+l)}function Bo(t,e,i,s){const n=zo.length;for(let o=zo.indexOf(t);o<n-1;++o){const t=Io[zo[o]],n=t.steps?t.steps:Number.MAX_SAFE_INTEGER;if(t.common&&Math.ceil((i-e)/(n*t.size))<=s)return zo[o]}return zo[n-1]}function Wo(t,e,i){if(i){if(i.length){const{lo:s,hi:n}=et(i,e);t[i[s]>=e?i[s]:i[n]]=!0}}else t[e]=!0}function No(t,e,i){const s=[],n={},o=e.length;let a,r;for(a=0;a<o;++a)r=e[a],n[r]=a,s.push({value:r,major:!1});return 0!==o&&i?function(t,e,i,s){const n=t._adapter,o=+n.startOf(e[0].value,s),a=e[e.length-1].value;let r,l;for(r=o;r<=a;r=+n.add(r,1,s))l=i[r],l>=0&&(e[l].major=!0);return e}(t,s,n,i):s}class Ho extends tn{static id="time";static defaults={bounds:"data",adapters:{},time:{parser:!1,unit:!1,round:!1,isoWeekday:!1,minUnit:"millisecond",displayFormats:{}},ticks:{source:"auto",callback:!1,major:{enabled:!1}}};constructor(t){super(t),this._cache={data:[],labels:[],all:[]},this._unit="day",this._majorUnit=void 0,this._offsets={},this._normalized=!1,this._parseOpts=void 0}init(t,e={}){const i=t.time||(t.time={}),s=this._adapter=new In._date(t.adapters.date);s.init(e),b(i.displayFormats,s.formats()),this._parseOpts={parser:i.parser,round:i.round,isoWeekday:i.isoWeekday},super.init(t),this._normalized=e.normalized}parse(t,e){return void 0===t?null:Vo(this,t)}beforeLayout(){super.beforeLayout(),this._cache={data:[],labels:[],all:[]}}determineDataLimits(){const t=this.options,e=this._adapter,i=t.time.unit||"day";let{min:s,max:n,minDefined:o,maxDefined:r}=this.getUserBounds();function l(t){o||isNaN(t.min)||(s=Math.min(s,t.min)),r||isNaN(t.max)||(n=Math.max(n,t.max))}o&&r||(l(this._getLabelBounds()),"ticks"===t.bounds&&"labels"===t.ticks.source||l(this.getMinMax(!1))),s=a(s)&&!isNaN(s)?s:+e.startOf(Date.now(),i),n=a(n)&&!isNaN(n)?n:+e.endOf(Date.now(),i)+1,this.min=Math.min(s,n-1),this.max=Math.max(s+1,n)}_getLabelBounds(){const t=this.getLabelTimestamps();let e=Number.POSITIVE_INFINITY,i=Number.NEGATIVE_INFINITY;return t.length&&(e=t[0],i=t[t.length-1]),{min:e,max:i}}buildTicks(){const t=this.options,e=t.time,i=t.ticks,s="labels"===i.source?this.getLabelTimestamps():this._generate();"ticks"===t.bounds&&s.length&&(this.min=this._userMin||s[0],this.max=this._userMax||s[s.length-1]);const n=this.min,o=nt(s,n,this.max);return this._unit=e.unit||(i.autoSkip?Bo(e.minUnit,this.min,this.max,this._getLabelCapacity(n)):function(t,e,i,s,n){for(let o=zo.length-1;o>=zo.indexOf(i);o--){const i=zo[o];if(Io[i].common&&t._adapter.diff(n,s,i)>=e-1)return i}return zo[i?zo.indexOf(i):0]}(this,o.length,e.minUnit,this.min,this.max)),this._majorUnit=i.major.enabled&&"year"!==this._unit?function(t){for(let e=zo.indexOf(t)+1,i=zo.length;e<i;++e)if(Io[zo[e]].common)return zo[e]}(this._unit):void 0,this.initOffsets(s),t.reverse&&o.reverse(),No(this,o,this._majorUnit)}afterAutoSkip(){this.options.offsetAfterAutoskip&&this.initOffsets(this.ticks.map((t=>+t.value)))}initOffsets(t=[]){let e,i,s=0,n=0;this.options.offset&&t.length&&(e=this.getDecimalForValue(t[0]),s=1===t.length?1-e:(this.getDecimalForValue(t[1])-e)/2,i=this.getDecimalForValue(t[t.length-1]),n=1===t.length?i:(i-this.getDecimalForValue(t[t.length-2]))/2);const o=t.length<3?.5:.25;s=Z(s,0,o),n=Z(n,0,o),this._offsets={start:s,end:n,factor:1/(s+1+n)}}_generate(){const t=this._adapter,e=this.min,i=this.max,s=this.options,n=s.time,o=n.unit||Bo(n.minUnit,e,i,this._getLabelCapacity(e)),a=l(s.ticks.stepSize,1),r="week"===o&&n.isoWeekday,h=N(r)||!0===r,c={};let d,u,f=e;if(h&&(f=+t.startOf(f,"isoWeek",r)),f=+t.startOf(f,h?"day":o),t.diff(i,e,o)>1e5*a)throw new Error(e+" and "+i+" are too far apart with stepSize of "+a+" "+o);const g="data"===s.ticks.source&&this.getDataTimestamps();for(d=f,u=0;d<i;d=+t.add(d,a,o),u++)Wo(c,d,g);return d!==i&&"ticks"!==s.bounds&&1!==u||Wo(c,d,g),Object.keys(c).sort(Fo).map((t=>+t))}getLabelForValue(t){const e=this._adapter,i=this.options.time;return i.tooltipFormat?e.format(t,i.tooltipFormat):e.format(t,i.displayFormats.datetime)}format(t,e){const i=this.options.time.displayFormats,s=this._unit,n=e||i[s];return this._adapter.format(t,n)}_tickFormatFunction(t,e,i,s){const n=this.options,o=n.ticks.callback;if(o)return d(o,[t,e,i],this);const a=n.time.displayFormats,r=this._unit,l=this._majorUnit,h=r&&a[r],c=l&&a[l],u=i[e],f=l&&c&&u&&u.major;return this._adapter.format(t,s||(f?c:h))}generateTickLabels(t){let e,i,s;for(e=0,i=t.length;e<i;++e)s=t[e],s.label=this._tickFormatFunction(s.value,e,t)}getDecimalForValue(t){return null===t?NaN:(t-this.min)/(this.max-this.min)}getPixelForValue(t){const e=this._offsets,i=this.getDecimalForValue(t);return this.getPixelForDecimal((e.start+i)*e.factor)}getValueForPixel(t){const e=this._offsets,i=this.getDecimalForPixel(t)/e.factor-e.end;return this.min+i*(this.max-this.min)}_getLabelSize(t){const e=this.options.ticks,i=this.ctx.measureText(t).width,s=$(this.isHorizontal()?e.maxRotation:e.minRotation),n=Math.cos(s),o=Math.sin(s),a=this._resolveTickFontOptions(0).size;return{w:i*n+a*o,h:i*o+a*n}}_getLabelCapacity(t){const e=this.options.time,i=e.displayFormats,s=i[e.unit]||i.millisecond,n=this._tickFormatFunction(t,0,No(this,[t],this._majorUnit),s),o=this._getLabelSize(n),a=Math.floor(this.isHorizontal()?this.width/o.w:this.height/o.h)-1;return a>0?a:1}getDataTimestamps(){let t,e,i=this._cache.data||[];if(i.length)return i;const s=this.getMatchingVisibleMetas();if(this._normalized&&s.length)return this._cache.data=s[0].controller.getAllParsedValues(this);for(t=0,e=s.length;t<e;++t)i=i.concat(s[t].controller.getAllParsedValues(this));return this._cache.data=this.normalize(i)}getLabelTimestamps(){const t=this._cache.labels||[];let e,i;if(t.length)return t;const s=this.getLabels();for(e=0,i=s.length;e<i;++e)t.push(Vo(this,s[e]));return this._cache.labels=this._normalized?t:this.normalize(t)}normalize(t){return lt(t.sort(Fo))}}function jo(t,e,i){let s,n,o,a,r=0,l=t.length-1;i?(e>=t[r].pos&&e<=t[l].pos&&({lo:r,hi:l}=it(t,"pos",e)),({pos:s,time:o}=t[r]),({pos:n,time:a}=t[l])):(e>=t[r].time&&e<=t[l].time&&({lo:r,hi:l}=it(t,"time",e)),({time:s,pos:o}=t[r]),({time:n,pos:a}=t[l]));const h=n-s;return h?o+(a-o)*(e-s)/h:o}var $o=Object.freeze({__proto__:null,CategoryScale:class extends tn{static id="category";static defaults={ticks:{callback:mo}};constructor(t){super(t),this._startValue=void 0,this._valueRange=0,this._addedLabels=[]}init(t){const e=this._addedLabels;if(e.length){const t=this.getLabels();for(const{index:i,label:s}of e)t[i]===s&&t.splice(i,1);this._addedLabels=[]}super.init(t)}parse(t,e){if(s(t))return null;const i=this.getLabels();return((t,e)=>null===t?null:Z(Math.round(t),0,e))(e=isFinite(e)&&i[e]===t?e:po(i,t,l(e,t),this._addedLabels),i.length-1)}determineDataLimits(){const{minDefined:t,maxDefined:e}=this.getUserBounds();let{min:i,max:s}=this.getMinMax(!0);"ticks"===this.options.bounds&&(t||(i=0),e||(s=this.getLabels().length-1)),this.min=i,this.max=s}buildTicks(){const t=this.min,e=this.max,i=this.options.offset,s=[];let n=this.getLabels();n=0===t&&e===n.length-1?n:n.slice(t,e+1),this._valueRange=Math.max(n.length-(i?0:1),1),this._startValue=this.min-(i?.5:0);for(let i=t;i<=e;i++)s.push({value:i});return s}getLabelForValue(t){return mo.call(this,t)}configure(){super.configure(),this.isHorizontal()||(this._reversePixels=!this._reversePixels)}getPixelForValue(t){return"number"!=typeof t&&(t=this.parse(t)),null===t?NaN:this.getPixelForDecimal((t-this._startValue)/this._valueRange)}getPixelForTick(t){const e=this.ticks;return t<0||t>e.length-1?null:this.getPixelForValue(e[t].value)}getValueForPixel(t){return Math.round(this._startValue+this.getDecimalForPixel(t)*this._valueRange)}getBasePixel(){return this.bottom}},LinearScale:_o,LogarithmicScale:So,RadialLinearScale:Ro,TimeScale:Ho,TimeSeriesScale:class extends Ho{static id="timeseries";static defaults=Ho.defaults;constructor(t){super(t),this._table=[],this._minPos=void 0,this._tableRange=void 0}initOffsets(){const t=this._getTimestampsForTable(),e=this._table=this.buildLookupTable(t);this._minPos=jo(e,this.min),this._tableRange=jo(e,this.max)-this._minPos,super.initOffsets(t)}buildLookupTable(t){const{min:e,max:i}=this,s=[],n=[];let o,a,r,l,h;for(o=0,a=t.length;o<a;++o)l=t[o],l>=e&&l<=i&&s.push(l);if(s.length<2)return[{time:e,pos:0},{time:i,pos:1}];for(o=0,a=s.length;o<a;++o)h=s[o+1],r=s[o-1],l=s[o],Math.round((h+r)/2)!==l&&n.push({time:l,pos:o/(a-1)});return n}_generate(){const t=this.min,e=this.max;let i=super.getDataTimestamps();return i.includes(t)&&i.length||i.splice(0,0,t),i.includes(e)&&1!==i.length||i.push(e),i.sort(((t,e)=>t-e))}_getTimestampsForTable(){let t=this._cache.all||[];if(t.length)return t;const e=this.getDataTimestamps(),i=this.getLabelTimestamps();return t=e.length&&i.length?this.normalize(e.concat(i)):e.length?e:i,t=this._cache.all=t,t}getDecimalForValue(t){return(jo(this._table,t)-this._minPos)/this._tableRange}getValueForPixel(t){const e=this._offsets,i=this.getDecimalForPixel(t)/e.factor-e.end;return jo(this._table,i*this._tableRange+this._minPos,!0)}}});const Yo=["rgb(54, 162, 235)","rgb(255, 99, 132)","rgb(255, 159, 64)","rgb(255, 205, 86)","rgb(75, 192, 192)","rgb(153, 102, 255)","rgb(201, 203, 207)"],Uo=Yo.map((t=>t.replace("rgb(","rgba(").replace(")",", 0.5)")));function Xo(t){return Yo[t%Yo.length]}function qo(t){return Uo[t%Uo.length]}function Ko(t){let e=0;return(i,s)=>{const n=t.getDatasetMeta(s).controller;n instanceof $n?e=function(t,e){return t.backgroundColor=t.data.map((()=>Xo(e++))),e}(i,e):n instanceof Yn?e=function(t,e){return t.backgroundColor=t.data.map((()=>qo(e++))),e}(i,e):n&&(e=function(t,e){return t.borderColor=Xo(e),t.backgroundColor=qo(e),++e}(i,e))}}function Go(t){let e;for(e in t)if(t[e].borderColor||t[e].backgroundColor)return!0;return!1}var Jo={id:"colors",defaults:{enabled:!0,forceOverride:!1},beforeLayout(t,e,i){if(!i.enabled)return;const{data:{datasets:s},options:n}=t.config,{elements:o}=n,a=Go(s)||(r=n)&&(r.borderColor||r.backgroundColor)||o&&Go(o)||"rgba(0,0,0,0.1)"!==ue.borderColor||"rgba(0,0,0,0.1)"!==ue.backgroundColor;var r;if(!i.forceOverride&&a)return;const l=Ko(t);s.forEach(l)}};function Zo(t){if(t._decimated){const e=t._data;delete t._decimated,delete t._data,Object.defineProperty(t,"data",{configurable:!0,enumerable:!0,writable:!0,value:e})}}function Qo(t){t.data.datasets.forEach((t=>{Zo(t)}))}var ta={id:"decimation",defaults:{algorithm:"min-max",enabled:!1},beforeElementsUpdate:(t,e,i)=>{if(!i.enabled)return void Qo(t);const n=t.width;t.data.datasets.forEach(((e,o)=>{const{_data:a,indexAxis:r}=e,l=t.getDatasetMeta(o),h=a||e.data;if("y"===Pi([r,t.options.indexAxis]))return;if(!l.controller.supportsDecimation)return;const c=t.scales[l.xAxisID];if("linear"!==c.type&&"time"!==c.type)return;if(t.options.parsing)return;let{start:d,count:u}=function(t,e){const i=e.length;let s,n=0;const{iScale:o}=t,{min:a,max:r,minDefined:l,maxDefined:h}=o.getUserBounds();return l&&(n=Z(it(e,o.axis,a).lo,0,i-1)),s=h?Z(it(e,o.axis,r).hi+1,n,i)-n:i-n,{start:n,count:s}}(l,h);if(u<=(i.threshold||4*n))return void Zo(e);let f;switch(s(a)&&(e._data=h,delete e.data,Object.defineProperty(e,"data",{configurable:!0,enumerable:!0,get:function(){return this._decimated},set:function(t){this._data=t}})),i.algorithm){case"lttb":f=function(t,e,i,s,n){const o=n.samples||s;if(o>=i)return t.slice(e,e+i);const a=[],r=(i-2)/(o-2);let l=0;const h=e+i-1;let c,d,u,f,g,p=e;for(a[l++]=t[p],c=0;c<o-2;c++){let s,n=0,o=0;const h=Math.floor((c+1)*r)+1+e,m=Math.min(Math.floor((c+2)*r)+1,i)+e,x=m-h;for(s=h;s<m;s++)n+=t[s].x,o+=t[s].y;n/=x,o/=x;const b=Math.floor(c*r)+1+e,_=Math.min(Math.floor((c+1)*r)+1,i)+e,{x:y,y:v}=t[p];for(u=f=-1,s=b;s<_;s++)f=.5*Math.abs((y-n)*(t[s].y-v)-(y-t[s].x)*(o-v)),f>u&&(u=f,d=t[s],g=s);a[l++]=d,p=g}return a[l++]=t[h],a}(h,d,u,n,i);break;case"min-max":f=function(t,e,i,n){let o,a,r,l,h,c,d,u,f,g,p=0,m=0;const x=[],b=e+i-1,_=t[e].x,y=t[b].x-_;for(o=e;o<e+i;++o){a=t[o],r=(a.x-_)/y*n,l=a.y;const e=0|r;if(e===h)l<f?(f=l,c=o):l>g&&(g=l,d=o),p=(m*p+a.x)/++m;else{const i=o-1;if(!s(c)&&!s(d)){const e=Math.min(c,d),s=Math.max(c,d);e!==u&&e!==i&&x.push({...t[e],x:p}),s!==u&&s!==i&&x.push({...t[s],x:p})}o>0&&i!==u&&x.push(t[i]),x.push(a),h=e,m=0,f=g=l,c=d=u=o}}return x}(h,d,u,n);break;default:throw new Error(`Unsupported decimation algorithm '${i.algorithm}'`)}e._decimated=f}))},destroy(t){Qo(t)}};function ea(t,e,i,s){if(s)return;let n=e[t],o=i[t];return"angle"===t&&(n=G(n),o=G(o)),{property:t,start:n,end:o}}function ia(t,e,i){for(;e>t;e--){const t=i[e];if(!isNaN(t.x)&&!isNaN(t.y))break}return e}function sa(t,e,i,s){return t&&e?s(t[i],e[i]):t?t[i]:e?e[i]:0}function na(t,e){let i=[],s=!1;return n(t)?(s=!0,i=t):i=function(t,e){const{x:i=null,y:s=null}=t||{},n=e.points,o=[];return e.segments.forEach((({start:t,end:e})=>{e=ia(t,e,n);const a=n[t],r=n[e];null!==s?(o.push({x:a.x,y:s}),o.push({x:r.x,y:s})):null!==i&&(o.push({x:i,y:a.y}),o.push({x:i,y:r.y}))})),o}(t,e),i.length?new oo({points:i,options:{tension:0},_loop:s,_fullLoop:s}):null}function oa(t){return t&&!1!==t.fill}function aa(t,e,i){let s=t[e].fill;const n=[e];let o;if(!i)return s;for(;!1!==s&&-1===n.indexOf(s);){if(!a(s))return s;if(o=t[s],!o)return!1;if(o.visible)return s;n.push(s),s=o.fill}return!1}function ra(t,e,i){const s=function(t){const e=t.options,i=e.fill;let s=l(i&&i.target,i);void 0===s&&(s=!!e.backgroundColor);if(!1===s||null===s)return!1;if(!0===s)return"origin";return s}(t);if(o(s))return!isNaN(s.value)&&s;let n=parseFloat(s);return a(n)&&Math.floor(n)===n?function(t,e,i,s){"-"!==t&&"+"!==t||(i=e+i);if(i===e||i<0||i>=s)return!1;return i}(s[0],e,n,i):["origin","start","end","stack","shape"].indexOf(s)>=0&&s}function la(t,e,i){const s=[];for(let n=0;n<i.length;n++){const o=i[n],{first:a,last:r,point:l}=ha(o,e,"x");if(!(!l||a&&r))if(a)s.unshift(l);else if(t.push(l),!r)break}t.push(...s)}function ha(t,e,i){const s=t.interpolate(e,i);if(!s)return{};const n=s[i],o=t.segments,a=t.points;let r=!1,l=!1;for(let t=0;t<o.length;t++){const e=o[t],s=a[e.start][i],h=a[e.end][i];if(tt(n,s,h)){r=n===s,l=n===h;break}}return{first:r,last:l,point:s}}class ca{constructor(t){this.x=t.x,this.y=t.y,this.radius=t.radius}pathSegment(t,e,i){const{x:s,y:n,radius:o}=this;return e=e||{start:0,end:O},t.arc(s,n,o,e.end,e.start,!0),!i.bounds}interpolate(t){const{x:e,y:i,radius:s}=this,n=t.angle;return{x:e+Math.cos(n)*s,y:i+Math.sin(n)*s,angle:n}}}function da(t){const{chart:e,fill:i,line:s}=t;if(a(i))return function(t,e){const i=t.getDatasetMeta(e),s=i&&t.isDatasetVisible(e);return s?i.dataset:null}(e,i);if("stack"===i)return function(t){const{scale:e,index:i,line:s}=t,n=[],o=s.segments,a=s.points,r=function(t,e){const i=[],s=t.getMatchingVisibleMetas("line");for(let t=0;t<s.length;t++){const n=s[t];if(n.index===e)break;n.hidden||i.unshift(n.dataset)}return i}(e,i);r.push(na({x:null,y:e.bottom},s));for(let t=0;t<o.length;t++){const e=o[t];for(let t=e.start;t<=e.end;t++)la(n,a[t],r)}return new oo({points:n,options:{}})}(t);if("shape"===i)return!0;const n=function(t){const e=t.scale||{};if(e.getPointPositionForValue)return function(t){const{scale:e,fill:i}=t,s=e.options,n=e.getLabels().length,a=s.reverse?e.max:e.min,r=function(t,e,i){let s;return s="start"===t?i:"end"===t?e.options.reverse?e.min:e.max:o(t)?t.value:e.getBaseValue(),s}(i,e,a),l=[];if(s.grid.circular){const t=e.getPointPositionForValue(0,a);return new ca({x:t.x,y:t.y,radius:e.getDistanceFromCenterForValue(r)})}for(let t=0;t<n;++t)l.push(e.getPointPositionForValue(t,r));return l}(t);return function(t){const{scale:e={},fill:i}=t,s=function(t,e){let i=null;return"start"===t?i=e.bottom:"end"===t?i=e.top:o(t)?i=e.getPixelForValue(t.value):e.getBasePixel&&(i=e.getBasePixel()),i}(i,e);if(a(s)){const t=e.isHorizontal();return{x:t?s:null,y:t?null:s}}return null}(t)}(t);return n instanceof ca?n:na(n,s)}function ua(t,e,i){const s=da(e),{chart:n,index:o,line:a,scale:r,axis:l}=e,h=a.options,c=h.fill,d=h.backgroundColor,{above:u=d,below:f=d}=c||{},g=n.getDatasetMeta(o),p=Ni(n,g);s&&a.points.length&&(Ie(t,i),function(t,e){const{line:i,target:s,above:n,below:o,area:a,scale:r,clip:l}=e,h=i._loop?"angle":e.axis;t.save();let c=o;o!==n&&("x"===h?(fa(t,s,a.top),pa(t,{line:i,target:s,color:n,scale:r,property:h,clip:l}),t.restore(),t.save(),fa(t,s,a.bottom)):"y"===h&&(ga(t,s,a.left),pa(t,{line:i,target:s,color:o,scale:r,property:h,clip:l}),t.restore(),t.save(),ga(t,s,a.right),c=n));pa(t,{line:i,target:s,color:c,scale:r,property:h,clip:l}),t.restore()}(t,{line:a,target:s,above:u,below:f,area:i,scale:r,axis:l,clip:p}),ze(t))}function fa(t,e,i){const{segments:s,points:n}=e;let o=!0,a=!1;t.beginPath();for(const r of s){const{start:s,end:l}=r,h=n[s],c=n[ia(s,l,n)];o?(t.moveTo(h.x,h.y),o=!1):(t.lineTo(h.x,i),t.lineTo(h.x,h.y)),a=!!e.pathSegment(t,r,{move:a}),a?t.closePath():t.lineTo(c.x,i)}t.lineTo(e.first().x,i),t.closePath(),t.clip()}function ga(t,e,i){const{segments:s,points:n}=e;let o=!0,a=!1;t.beginPath();for(const r of s){const{start:s,end:l}=r,h=n[s],c=n[ia(s,l,n)];o?(t.moveTo(h.x,h.y),o=!1):(t.lineTo(i,h.y),t.lineTo(h.x,h.y)),a=!!e.pathSegment(t,r,{move:a}),a?t.closePath():t.lineTo(i,c.y)}t.lineTo(i,e.first().y),t.closePath(),t.clip()}function pa(t,e){const{line:i,target:s,property:n,color:o,scale:a,clip:r}=e,l=function(t,e,i){const s=t.segments,n=t.points,o=e.points,a=[];for(const t of s){let{start:s,end:r}=t;r=ia(s,r,n);const l=ea(i,n[s],n[r],t.loop);if(!e.segments){a.push({source:t,target:l,start:n[s],end:n[r]});continue}const h=Ii(e,l);for(const e of h){const s=ea(i,o[e.start],o[e.end],e.loop),r=Ri(t,n,s);for(const t of r)a.push({source:t,target:e,start:{[i]:sa(l,s,"start",Math.max)},end:{[i]:sa(l,s,"end",Math.min)}})}}return a}(i,s,n);for(const{source:e,target:h,start:c,end:d}of l){const{style:{backgroundColor:l=o}={}}=e,u=!0!==s;t.save(),t.fillStyle=l,ma(t,a,r,u&&ea(n,c,d)),t.beginPath();const f=!!i.pathSegment(t,e);let g;if(u){f?t.closePath():xa(t,s,d,n);const e=!!s.pathSegment(t,h,{move:f,reverse:!0});g=f&&e,g||xa(t,s,c,n)}t.closePath(),t.fill(g?"evenodd":"nonzero"),t.restore()}}function ma(t,e,i,s){const n=e.chart.chartArea,{property:o,start:a,end:r}=s||{};if("x"===o||"y"===o){let e,s,l,h;"x"===o?(e=a,s=n.top,l=r,h=n.bottom):(e=n.left,s=a,l=n.right,h=r),t.beginPath(),i&&(e=Math.max(e,i.left),l=Math.min(l,i.right),s=Math.max(s,i.top),h=Math.min(h,i.bottom)),t.rect(e,s,l-e,h-s),t.clip()}}function xa(t,e,i,s){const n=e.interpolate(i,s);n&&t.lineTo(n.x,n.y)}var ba={id:"filler",afterDatasetsUpdate(t,e,i){const s=(t.data.datasets||[]).length,n=[];let o,a,r,l;for(a=0;a<s;++a)o=t.getDatasetMeta(a),r=o.dataset,l=null,r&&r.options&&r instanceof oo&&(l={visible:t.isDatasetVisible(a),index:a,fill:ra(r,a,s),chart:t,axis:o.controller.options.indexAxis,scale:o.vScale,line:r}),o.$filler=l,n.push(l);for(a=0;a<s;++a)l=n[a],l&&!1!==l.fill&&(l.fill=aa(n,a,i.propagate))},beforeDraw(t,e,i){const s="beforeDraw"===i.drawTime,n=t.getSortedVisibleDatasetMetas(),o=t.chartArea;for(let e=n.length-1;e>=0;--e){const i=n[e].$filler;i&&(i.line.updateControlPoints(o,i.axis),s&&i.fill&&ua(t.ctx,i,o))}},beforeDatasetsDraw(t,e,i){if("beforeDatasetsDraw"!==i.drawTime)return;const s=t.getSortedVisibleDatasetMetas();for(let e=s.length-1;e>=0;--e){const i=s[e].$filler;oa(i)&&ua(t.ctx,i,t.chartArea)}},beforeDatasetDraw(t,e,i){const s=e.meta.$filler;oa(s)&&"beforeDatasetDraw"===i.drawTime&&ua(t.ctx,s,t.chartArea)},defaults:{propagate:!0,drawTime:"beforeDatasetDraw"}};const _a=(t,e)=>{let{boxHeight:i=e,boxWidth:s=e}=t;return t.usePointStyle&&(i=Math.min(i,e),s=t.pointStyleWidth||Math.min(s,e)),{boxWidth:s,boxHeight:i,itemHeight:Math.max(e,i)}};class ya extends $s{constructor(t){super(),this._added=!1,this.legendHitBoxes=[],this._hoveredItem=null,this.doughnutMode=!1,this.chart=t.chart,this.options=t.options,this.ctx=t.ctx,this.legendItems=void 0,this.columnSizes=void 0,this.lineWidths=void 0,this.maxHeight=void 0,this.maxWidth=void 0,this.top=void 0,this.bottom=void 0,this.left=void 0,this.right=void 0,this.height=void 0,this.width=void 0,this._margins=void 0,this.position=void 0,this.weight=void 0,this.fullSize=void 0}update(t,e,i){this.maxWidth=t,this.maxHeight=e,this._margins=i,this.setDimensions(),this.buildLabels(),this.fit()}setDimensions(){this.isHorizontal()?(this.width=this.maxWidth,this.left=this._margins.left,this.right=this.width):(this.height=this.maxHeight,this.top=this._margins.top,this.bottom=this.height)}buildLabels(){const t=this.options.labels||{};let e=d(t.generateLabels,[this.chart],this)||[];t.filter&&(e=e.filter((e=>t.filter(e,this.chart.data)))),t.sort&&(e=e.sort(((e,i)=>t.sort(e,i,this.chart.data)))),this.options.reverse&&e.reverse(),this.legendItems=e}fit(){const{options:t,ctx:e}=this;if(!t.display)return void(this.width=this.height=0);const i=t.labels,s=Si(i.font),n=s.size,o=this._computeTitleHeight(),{boxWidth:a,itemHeight:r}=_a(i,n);let l,h;e.font=s.string,this.isHorizontal()?(l=this.maxWidth,h=this._fitRows(o,n,a,r)+10):(h=this.maxHeight,l=this._fitCols(o,s,a,r)+10),this.width=Math.min(l,t.maxWidth||this.maxWidth),this.height=Math.min(h,t.maxHeight||this.maxHeight)}_fitRows(t,e,i,s){const{ctx:n,maxWidth:o,options:{labels:{padding:a}}}=this,r=this.legendHitBoxes=[],l=this.lineWidths=[0],h=s+a;let c=t;n.textAlign="left",n.textBaseline="middle";let d=-1,u=-h;return this.legendItems.forEach(((t,f)=>{const g=i+e/2+n.measureText(t.text).width;(0===f||l[l.length-1]+g+2*a>o)&&(c+=h,l[l.length-(f>0?0:1)]=0,u+=h,d++),r[f]={left:0,top:u,row:d,width:g,height:s},l[l.length-1]+=g+a})),c}_fitCols(t,e,i,s){const{ctx:n,maxHeight:o,options:{labels:{padding:a}}}=this,r=this.legendHitBoxes=[],l=this.columnSizes=[],h=o-t;let c=a,d=0,u=0,f=0,g=0;return this.legendItems.forEach(((t,o)=>{const{itemWidth:p,itemHeight:m}=function(t,e,i,s,n){const o=function(t,e,i,s){let n=t.text;n&&"string"!=typeof n&&(n=n.reduce(((t,e)=>t.length>e.length?t:e)));return e+i.size/2+s.measureText(n).width}(s,t,e,i),a=function(t,e,i){let s=t;"string"!=typeof e.text&&(s=va(e,i));return s}(n,s,e.lineHeight);return{itemWidth:o,itemHeight:a}}(i,e,n,t,s);o>0&&u+m+2*a>h&&(c+=d+a,l.push({width:d,height:u}),f+=d+a,g++,d=u=0),r[o]={left:f,top:u,col:g,width:p,height:m},d=Math.max(d,p),u+=m+a})),c+=d,l.push({width:d,height:u}),c}adjustHitBoxes(){if(!this.options.display)return;const t=this._computeTitleHeight(),{legendHitBoxes:e,options:{align:i,labels:{padding:s},rtl:n}}=this,o=Oi(n,this.left,this.width);if(this.isHorizontal()){let n=0,a=ft(i,this.left+s,this.right-this.lineWidths[n]);for(const r of e)n!==r.row&&(n=r.row,a=ft(i,this.left+s,this.right-this.lineWidths[n])),r.top+=this.top+t+s,r.left=o.leftForLtr(o.x(a),r.width),a+=r.width+s}else{let n=0,a=ft(i,this.top+t+s,this.bottom-this.columnSizes[n].height);for(const r of e)r.col!==n&&(n=r.col,a=ft(i,this.top+t+s,this.bottom-this.columnSizes[n].height)),r.top=a,r.left+=this.left+s,r.left=o.leftForLtr(o.x(r.left),r.width),a+=r.height+s}}isHorizontal(){return"top"===this.options.position||"bottom"===this.options.position}draw(){if(this.options.display){const t=this.ctx;Ie(t,this),this._draw(),ze(t)}}_draw(){const{options:t,columnSizes:e,lineWidths:i,ctx:s}=this,{align:n,labels:o}=t,a=ue.color,r=Oi(t.rtl,this.left,this.width),h=Si(o.font),{padding:c}=o,d=h.size,u=d/2;let f;this.drawTitle(),s.textAlign=r.textAlign("left"),s.textBaseline="middle",s.lineWidth=.5,s.font=h.string;const{boxWidth:g,boxHeight:p,itemHeight:m}=_a(o,d),x=this.isHorizontal(),b=this._computeTitleHeight();f=x?{x:ft(n,this.left+c,this.right-i[0]),y:this.top+c+b,line:0}:{x:this.left+c,y:ft(n,this.top+b+c,this.bottom-e[0].height),line:0},Ai(this.ctx,t.textDirection);const _=m+c;this.legendItems.forEach(((y,v)=>{s.strokeStyle=y.fontColor,s.fillStyle=y.fontColor;const M=s.measureText(y.text).width,w=r.textAlign(y.textAlign||(y.textAlign=o.textAlign)),k=g+u+M;let S=f.x,P=f.y;r.setWidth(this.width),x?v>0&&S+k+c>this.right&&(P=f.y+=_,f.line++,S=f.x=ft(n,this.left+c,this.right-i[f.line])):v>0&&P+_>this.bottom&&(S=f.x=S+e[f.line].width+c,f.line++,P=f.y=ft(n,this.top+b+c,this.bottom-e[f.line].height));if(function(t,e,i){if(isNaN(g)||g<=0||isNaN(p)||p<0)return;s.save();const n=l(i.lineWidth,1);if(s.fillStyle=l(i.fillStyle,a),s.lineCap=l(i.lineCap,"butt"),s.lineDashOffset=l(i.lineDashOffset,0),s.lineJoin=l(i.lineJoin,"miter"),s.lineWidth=n,s.strokeStyle=l(i.strokeStyle,a),s.setLineDash(l(i.lineDash,[])),o.usePointStyle){const a={radius:p*Math.SQRT2/2,pointStyle:i.pointStyle,rotation:i.rotation,borderWidth:n},l=r.xPlus(t,g/2);Ee(s,a,l,e+u,o.pointStyleWidth&&g)}else{const o=e+Math.max((d-p)/2,0),a=r.leftForLtr(t,g),l=wi(i.borderRadius);s.beginPath(),Object.values(l).some((t=>0!==t))?He(s,{x:a,y:o,w:g,h:p,radius:l}):s.rect(a,o,g,p),s.fill(),0!==n&&s.stroke()}s.restore()}(r.x(S),P,y),S=gt(w,S+g+u,x?S+k:this.right,t.rtl),function(t,e,i){Ne(s,i.text,t,e+m/2,h,{strikethrough:i.hidden,textAlign:r.textAlign(i.textAlign)})}(r.x(S),P,y),x)f.x+=k+c;else if("string"!=typeof y.text){const t=h.lineHeight;f.y+=va(y,t)+c}else f.y+=_})),Ti(this.ctx,t.textDirection)}drawTitle(){const t=this.options,e=t.title,i=Si(e.font),s=ki(e.padding);if(!e.display)return;const n=Oi(t.rtl,this.left,this.width),o=this.ctx,a=e.position,r=i.size/2,l=s.top+r;let h,c=this.left,d=this.width;if(this.isHorizontal())d=Math.max(...this.lineWidths),h=this.top+l,c=ft(t.align,c,this.right-d);else{const e=this.columnSizes.reduce(((t,e)=>Math.max(t,e.height)),0);h=l+ft(t.align,this.top,this.bottom-e-t.labels.padding-this._computeTitleHeight())}const u=ft(a,c,c+d);o.textAlign=n.textAlign(ut(a)),o.textBaseline="middle",o.strokeStyle=e.color,o.fillStyle=e.color,o.font=i.string,Ne(o,e.text,u,h,i)}_computeTitleHeight(){const t=this.options.title,e=Si(t.font),i=ki(t.padding);return t.display?e.lineHeight+i.height:0}_getLegendItemAt(t,e){let i,s,n;if(tt(t,this.left,this.right)&&tt(e,this.top,this.bottom))for(n=this.legendHitBoxes,i=0;i<n.length;++i)if(s=n[i],tt(t,s.left,s.left+s.width)&&tt(e,s.top,s.top+s.height))return this.legendItems[i];return null}handleEvent(t){const e=this.options;if(!function(t,e){if(("mousemove"===t||"mouseout"===t)&&(e.onHover||e.onLeave))return!0;if(e.onClick&&("click"===t||"mouseup"===t))return!0;return!1}(t.type,e))return;const i=this._getLegendItemAt(t.x,t.y);if("mousemove"===t.type||"mouseout"===t.type){const o=this._hoveredItem,a=(n=i,null!==(s=o)&&null!==n&&s.datasetIndex===n.datasetIndex&&s.index===n.index);o&&!a&&d(e.onLeave,[t,o,this],this),this._hoveredItem=i,i&&!a&&d(e.onHover,[t,i,this],this)}else i&&d(e.onClick,[t,i,this],this);var s,n}}function va(t,e){return e*(t.text?t.text.length:0)}var Ma={id:"legend",_element:ya,start(t,e,i){const s=t.legend=new ya({ctx:t.ctx,options:i,chart:t});ls.configure(t,s,i),ls.addBox(t,s)},stop(t){ls.removeBox(t,t.legend),delete t.legend},beforeUpdate(t,e,i){const s=t.legend;ls.configure(t,s,i),s.options=i},afterUpdate(t){const e=t.legend;e.buildLabels(),e.adjustHitBoxes()},afterEvent(t,e){e.replay||t.legend.handleEvent(e.event)},defaults:{display:!0,position:"top",align:"center",fullSize:!0,reverse:!1,weight:1e3,onClick(t,e,i){const s=e.datasetIndex,n=i.chart;n.isDatasetVisible(s)?(n.hide(s),e.hidden=!0):(n.show(s),e.hidden=!1)},onHover:null,onLeave:null,labels:{color:t=>t.chart.options.color,boxWidth:40,padding:10,generateLabels(t){const e=t.data.datasets,{labels:{usePointStyle:i,pointStyle:s,textAlign:n,color:o,useBorderRadius:a,borderRadius:r}}=t.legend.options;return t._getSortedDatasetMetas().map((t=>{const l=t.controller.getStyle(i?0:void 0),h=ki(l.borderWidth);return{text:e[t.index].label,fillStyle:l.backgroundColor,fontColor:o,hidden:!t.visible,lineCap:l.borderCapStyle,lineDash:l.borderDash,lineDashOffset:l.borderDashOffset,lineJoin:l.borderJoinStyle,lineWidth:(h.width+h.height)/4,strokeStyle:l.borderColor,pointStyle:s||l.pointStyle,rotation:l.rotation,textAlign:n||l.textAlign,borderRadius:a&&(r||l.borderRadius),datasetIndex:t.index}}),this)}},title:{color:t=>t.chart.options.color,display:!1,position:"center",text:""}},descriptors:{_scriptable:t=>!t.startsWith("on"),labels:{_scriptable:t=>!["generateLabels","filter","sort"].includes(t)}}};class wa extends $s{constructor(t){super(),this.chart=t.chart,this.options=t.options,this.ctx=t.ctx,this._padding=void 0,this.top=void 0,this.bottom=void 0,this.left=void 0,this.right=void 0,this.width=void 0,this.height=void 0,this.position=void 0,this.weight=void 0,this.fullSize=void 0}update(t,e){const i=this.options;if(this.left=0,this.top=0,!i.display)return void(this.width=this.height=this.right=this.bottom=0);this.width=this.right=t,this.height=this.bottom=e;const s=n(i.text)?i.text.length:1;this._padding=ki(i.padding);const o=s*Si(i.font).lineHeight+this._padding.height;this.isHorizontal()?this.height=o:this.width=o}isHorizontal(){const t=this.options.position;return"top"===t||"bottom"===t}_drawArgs(t){const{top:e,left:i,bottom:s,right:n,options:o}=this,a=o.align;let r,l,h,c=0;return this.isHorizontal()?(l=ft(a,i,n),h=e+t,r=n-i):("left"===o.position?(l=i+t,h=ft(a,s,e),c=-.5*C):(l=n-t,h=ft(a,e,s),c=.5*C),r=s-e),{titleX:l,titleY:h,maxWidth:r,rotation:c}}draw(){const t=this.ctx,e=this.options;if(!e.display)return;const i=Si(e.font),s=i.lineHeight/2+this._padding.top,{titleX:n,titleY:o,maxWidth:a,rotation:r}=this._drawArgs(s);Ne(t,e.text,0,0,i,{color:e.color,maxWidth:a,rotation:r,textAlign:ut(e.align),textBaseline:"middle",translation:[n,o]})}}var ka={id:"title",_element:wa,start(t,e,i){!function(t,e){const i=new wa({ctx:t.ctx,options:e,chart:t});ls.configure(t,i,e),ls.addBox(t,i),t.titleBlock=i}(t,i)},stop(t){const e=t.titleBlock;ls.removeBox(t,e),delete t.titleBlock},beforeUpdate(t,e,i){const s=t.titleBlock;ls.configure(t,s,i),s.options=i},defaults:{align:"center",display:!1,font:{weight:"bold"},fullSize:!0,padding:10,position:"top",text:"",weight:2e3},defaultRoutes:{color:"color"},descriptors:{_scriptable:!0,_indexable:!1}};const Sa=new WeakMap;var Pa={id:"subtitle",start(t,e,i){const s=new wa({ctx:t.ctx,options:i,chart:t});ls.configure(t,s,i),ls.addBox(t,s),Sa.set(t,s)},stop(t){ls.removeBox(t,Sa.get(t)),Sa.delete(t)},beforeUpdate(t,e,i){const s=Sa.get(t);ls.configure(t,s,i),s.options=i},defaults:{align:"center",display:!1,font:{weight:"normal"},fullSize:!0,padding:0,position:"top",text:"",weight:1500},defaultRoutes:{color:"color"},descriptors:{_scriptable:!0,_indexable:!1}};const Da={average(t){if(!t.length)return!1;let e,i,s=new Set,n=0,o=0;for(e=0,i=t.length;e<i;++e){const i=t[e].element;if(i&&i.hasValue()){const t=i.tooltipPosition();s.add(t.x),n+=t.y,++o}}if(0===o||0===s.size)return!1;return{x:[...s].reduce(((t,e)=>t+e))/s.size,y:n/o}},nearest(t,e){if(!t.length)return!1;let i,s,n,o=e.x,a=e.y,r=Number.POSITIVE_INFINITY;for(i=0,s=t.length;i<s;++i){const s=t[i].element;if(s&&s.hasValue()){const t=q(e,s.getCenterPoint());t<r&&(r=t,n=s)}}if(n){const t=n.tooltipPosition();o=t.x,a=t.y}return{x:o,y:a}}};function Ca(t,e){return e&&(n(e)?Array.prototype.push.apply(t,e):t.push(e)),t}function Oa(t){return("string"==typeof t||t instanceof String)&&t.indexOf("\n")>-1?t.split("\n"):t}function Aa(t,e){const{element:i,datasetIndex:s,index:n}=e,o=t.getDatasetMeta(s).controller,{label:a,value:r}=o.getLabelAndValue(n);return{chart:t,label:a,parsed:o.getParsed(n),raw:t.data.datasets[s].data[n],formattedValue:r,dataset:o.getDataset(),dataIndex:n,datasetIndex:s,element:i}}function Ta(t,e){const i=t.chart.ctx,{body:s,footer:n,title:o}=t,{boxWidth:a,boxHeight:r}=e,l=Si(e.bodyFont),h=Si(e.titleFont),c=Si(e.footerFont),d=o.length,f=n.length,g=s.length,p=ki(e.padding);let m=p.height,x=0,b=s.reduce(((t,e)=>t+e.before.length+e.lines.length+e.after.length),0);if(b+=t.beforeBody.length+t.afterBody.length,d&&(m+=d*h.lineHeight+(d-1)*e.titleSpacing+e.titleMarginBottom),b){m+=g*(e.displayColors?Math.max(r,l.lineHeight):l.lineHeight)+(b-g)*l.lineHeight+(b-1)*e.bodySpacing}f&&(m+=e.footerMarginTop+f*c.lineHeight+(f-1)*e.footerSpacing);let _=0;const y=function(t){x=Math.max(x,i.measureText(t).width+_)};return i.save(),i.font=h.string,u(t.title,y),i.font=l.string,u(t.beforeBody.concat(t.afterBody),y),_=e.displayColors?a+2+e.boxPadding:0,u(s,(t=>{u(t.before,y),u(t.lines,y),u(t.after,y)})),_=0,i.font=c.string,u(t.footer,y),i.restore(),x+=p.width,{width:x,height:m}}function La(t,e,i,s){const{x:n,width:o}=i,{width:a,chartArea:{left:r,right:l}}=t;let h="center";return"center"===s?h=n<=(r+l)/2?"left":"right":n<=o/2?h="left":n>=a-o/2&&(h="right"),function(t,e,i,s){const{x:n,width:o}=s,a=i.caretSize+i.caretPadding;return"left"===t&&n+o+a>e.width||"right"===t&&n-o-a<0||void 0}(h,t,e,i)&&(h="center"),h}function Ea(t,e,i){const s=i.yAlign||e.yAlign||function(t,e){const{y:i,height:s}=e;return i<s/2?"top":i>t.height-s/2?"bottom":"center"}(t,i);return{xAlign:i.xAlign||e.xAlign||La(t,e,i,s),yAlign:s}}function Ra(t,e,i,s){const{caretSize:n,caretPadding:o,cornerRadius:a}=t,{xAlign:r,yAlign:l}=i,h=n+o,{topLeft:c,topRight:d,bottomLeft:u,bottomRight:f}=wi(a);let g=function(t,e){let{x:i,width:s}=t;return"right"===e?i-=s:"center"===e&&(i-=s/2),i}(e,r);const p=function(t,e,i){let{y:s,height:n}=t;return"top"===e?s+=i:s-="bottom"===e?n+i:n/2,s}(e,l,h);return"center"===l?"left"===r?g+=h:"right"===r&&(g-=h):"left"===r?g-=Math.max(c,u)+n:"right"===r&&(g+=Math.max(d,f)+n),{x:Z(g,0,s.width-e.width),y:Z(p,0,s.height-e.height)}}function Ia(t,e,i){const s=ki(i.padding);return"center"===e?t.x+t.width/2:"right"===e?t.x+t.width-s.right:t.x+s.left}function za(t){return Ca([],Oa(t))}function Fa(t,e){const i=e&&e.dataset&&e.dataset.tooltip&&e.dataset.tooltip.callbacks;return i?t.override(i):t}const Va={beforeTitle:e,title(t){if(t.length>0){const e=t[0],i=e.chart.data.labels,s=i?i.length:0;if(this&&this.options&&"dataset"===this.options.mode)return e.dataset.label||"";if(e.label)return e.label;if(s>0&&e.dataIndex<s)return i[e.dataIndex]}return""},afterTitle:e,beforeBody:e,beforeLabel:e,label(t){if(this&&this.options&&"dataset"===this.options.mode)return t.label+": "+t.formattedValue||t.formattedValue;let e=t.dataset.label||"";e&&(e+=": ");const i=t.formattedValue;return s(i)||(e+=i),e},labelColor(t){const e=t.chart.getDatasetMeta(t.datasetIndex).controller.getStyle(t.dataIndex);return{borderColor:e.borderColor,backgroundColor:e.backgroundColor,borderWidth:e.borderWidth,borderDash:e.borderDash,borderDashOffset:e.borderDashOffset,borderRadius:0}},labelTextColor(){return this.options.bodyColor},labelPointStyle(t){const e=t.chart.getDatasetMeta(t.datasetIndex).controller.getStyle(t.dataIndex);return{pointStyle:e.pointStyle,rotation:e.rotation}},afterLabel:e,afterBody:e,beforeFooter:e,footer:e,afterFooter:e};function Ba(t,e,i,s){const n=t[e].call(i,s);return void 0===n?Va[e].call(i,s):n}class Wa extends $s{static positioners=Da;constructor(t){super(),this.opacity=0,this._active=[],this._eventPosition=void 0,this._size=void 0,this._cachedAnimations=void 0,this._tooltipItems=[],this.$animations=void 0,this.$context=void 0,this.chart=t.chart,this.options=t.options,this.dataPoints=void 0,this.title=void 0,this.beforeBody=void 0,this.body=void 0,this.afterBody=void 0,this.footer=void 0,this.xAlign=void 0,this.yAlign=void 0,this.x=void 0,this.y=void 0,this.height=void 0,this.width=void 0,this.caretX=void 0,this.caretY=void 0,this.labelColors=void 0,this.labelPointStyles=void 0,this.labelTextColors=void 0}initialize(t){this.options=t,this._cachedAnimations=void 0,this.$context=void 0}_resolveAnimations(){const t=this._cachedAnimations;if(t)return t;const e=this.chart,i=this.options.setContext(this.getContext()),s=i.enabled&&e.options.animation&&i.animations,n=new Ts(this.chart,s);return s._cacheable&&(this._cachedAnimations=Object.freeze(n)),n}getContext(){return this.$context||(this.$context=(t=this.chart.getContext(),e=this,i=this._tooltipItems,Ci(t,{tooltip:e,tooltipItems:i,type:"tooltip"})));var t,e,i}getTitle(t,e){const{callbacks:i}=e,s=Ba(i,"beforeTitle",this,t),n=Ba(i,"title",this,t),o=Ba(i,"afterTitle",this,t);let a=[];return a=Ca(a,Oa(s)),a=Ca(a,Oa(n)),a=Ca(a,Oa(o)),a}getBeforeBody(t,e){return za(Ba(e.callbacks,"beforeBody",this,t))}getBody(t,e){const{callbacks:i}=e,s=[];return u(t,(t=>{const e={before:[],lines:[],after:[]},n=Fa(i,t);Ca(e.before,Oa(Ba(n,"beforeLabel",this,t))),Ca(e.lines,Ba(n,"label",this,t)),Ca(e.after,Oa(Ba(n,"afterLabel",this,t))),s.push(e)})),s}getAfterBody(t,e){return za(Ba(e.callbacks,"afterBody",this,t))}getFooter(t,e){const{callbacks:i}=e,s=Ba(i,"beforeFooter",this,t),n=Ba(i,"footer",this,t),o=Ba(i,"afterFooter",this,t);let a=[];return a=Ca(a,Oa(s)),a=Ca(a,Oa(n)),a=Ca(a,Oa(o)),a}_createItems(t){const e=this._active,i=this.chart.data,s=[],n=[],o=[];let a,r,l=[];for(a=0,r=e.length;a<r;++a)l.push(Aa(this.chart,e[a]));return t.filter&&(l=l.filter(((e,s,n)=>t.filter(e,s,n,i)))),t.itemSort&&(l=l.sort(((e,s)=>t.itemSort(e,s,i)))),u(l,(e=>{const i=Fa(t.callbacks,e);s.push(Ba(i,"labelColor",this,e)),n.push(Ba(i,"labelPointStyle",this,e)),o.push(Ba(i,"labelTextColor",this,e))})),this.labelColors=s,this.labelPointStyles=n,this.labelTextColors=o,this.dataPoints=l,l}update(t,e){const i=this.options.setContext(this.getContext()),s=this._active;let n,o=[];if(s.length){const t=Da[i.position].call(this,s,this._eventPosition);o=this._createItems(i),this.title=this.getTitle(o,i),this.beforeBody=this.getBeforeBody(o,i),this.body=this.getBody(o,i),this.afterBody=this.getAfterBody(o,i),this.footer=this.getFooter(o,i);const e=this._size=Ta(this,i),a=Object.assign({},t,e),r=Ea(this.chart,i,a),l=Ra(i,a,r,this.chart);this.xAlign=r.xAlign,this.yAlign=r.yAlign,n={opacity:1,x:l.x,y:l.y,width:e.width,height:e.height,caretX:t.x,caretY:t.y}}else 0!==this.opacity&&(n={opacity:0});this._tooltipItems=o,this.$context=void 0,n&&this._resolveAnimations().update(this,n),t&&i.external&&i.external.call(this,{chart:this.chart,tooltip:this,replay:e})}drawCaret(t,e,i,s){const n=this.getCaretPosition(t,i,s);e.lineTo(n.x1,n.y1),e.lineTo(n.x2,n.y2),e.lineTo(n.x3,n.y3)}getCaretPosition(t,e,i){const{xAlign:s,yAlign:n}=this,{caretSize:o,cornerRadius:a}=i,{topLeft:r,topRight:l,bottomLeft:h,bottomRight:c}=wi(a),{x:d,y:u}=t,{width:f,height:g}=e;let p,m,x,b,_,y;return"center"===n?(_=u+g/2,"left"===s?(p=d,m=p-o,b=_+o,y=_-o):(p=d+f,m=p+o,b=_-o,y=_+o),x=p):(m="left"===s?d+Math.max(r,h)+o:"right"===s?d+f-Math.max(l,c)-o:this.caretX,"top"===n?(b=u,_=b-o,p=m-o,x=m+o):(b=u+g,_=b+o,p=m+o,x=m-o),y=b),{x1:p,x2:m,x3:x,y1:b,y2:_,y3:y}}drawTitle(t,e,i){const s=this.title,n=s.length;let o,a,r;if(n){const l=Oi(i.rtl,this.x,this.width);for(t.x=Ia(this,i.titleAlign,i),e.textAlign=l.textAlign(i.titleAlign),e.textBaseline="middle",o=Si(i.titleFont),a=i.titleSpacing,e.fillStyle=i.titleColor,e.font=o.string,r=0;r<n;++r)e.fillText(s[r],l.x(t.x),t.y+o.lineHeight/2),t.y+=o.lineHeight+a,r+1===n&&(t.y+=i.titleMarginBottom-a)}}_drawColorBox(t,e,i,s,n){const a=this.labelColors[i],r=this.labelPointStyles[i],{boxHeight:l,boxWidth:h}=n,c=Si(n.bodyFont),d=Ia(this,"left",n),u=s.x(d),f=l<c.lineHeight?(c.lineHeight-l)/2:0,g=e.y+f;if(n.usePointStyle){const e={radius:Math.min(h,l)/2,pointStyle:r.pointStyle,rotation:r.rotation,borderWidth:1},i=s.leftForLtr(u,h)+h/2,o=g+l/2;t.strokeStyle=n.multiKeyBackground,t.fillStyle=n.multiKeyBackground,Le(t,e,i,o),t.strokeStyle=a.borderColor,t.fillStyle=a.backgroundColor,Le(t,e,i,o)}else{t.lineWidth=o(a.borderWidth)?Math.max(...Object.values(a.borderWidth)):a.borderWidth||1,t.strokeStyle=a.borderColor,t.setLineDash(a.borderDash||[]),t.lineDashOffset=a.borderDashOffset||0;const e=s.leftForLtr(u,h),i=s.leftForLtr(s.xPlus(u,1),h-2),r=wi(a.borderRadius);Object.values(r).some((t=>0!==t))?(t.beginPath(),t.fillStyle=n.multiKeyBackground,He(t,{x:e,y:g,w:h,h:l,radius:r}),t.fill(),t.stroke(),t.fillStyle=a.backgroundColor,t.beginPath(),He(t,{x:i,y:g+1,w:h-2,h:l-2,radius:r}),t.fill()):(t.fillStyle=n.multiKeyBackground,t.fillRect(e,g,h,l),t.strokeRect(e,g,h,l),t.fillStyle=a.backgroundColor,t.fillRect(i,g+1,h-2,l-2))}t.fillStyle=this.labelTextColors[i]}drawBody(t,e,i){const{body:s}=this,{bodySpacing:n,bodyAlign:o,displayColors:a,boxHeight:r,boxWidth:l,boxPadding:h}=i,c=Si(i.bodyFont);let d=c.lineHeight,f=0;const g=Oi(i.rtl,this.x,this.width),p=function(i){e.fillText(i,g.x(t.x+f),t.y+d/2),t.y+=d+n},m=g.textAlign(o);let x,b,_,y,v,M,w;for(e.textAlign=o,e.textBaseline="middle",e.font=c.string,t.x=Ia(this,m,i),e.fillStyle=i.bodyColor,u(this.beforeBody,p),f=a&&"right"!==m?"center"===o?l/2+h:l+2+h:0,y=0,M=s.length;y<M;++y){for(x=s[y],b=this.labelTextColors[y],e.fillStyle=b,u(x.before,p),_=x.lines,a&&_.length&&(this._drawColorBox(e,t,y,g,i),d=Math.max(c.lineHeight,r)),v=0,w=_.length;v<w;++v)p(_[v]),d=c.lineHeight;u(x.after,p)}f=0,d=c.lineHeight,u(this.afterBody,p),t.y-=n}drawFooter(t,e,i){const s=this.footer,n=s.length;let o,a;if(n){const r=Oi(i.rtl,this.x,this.width);for(t.x=Ia(this,i.footerAlign,i),t.y+=i.footerMarginTop,e.textAlign=r.textAlign(i.footerAlign),e.textBaseline="middle",o=Si(i.footerFont),e.fillStyle=i.footerColor,e.font=o.string,a=0;a<n;++a)e.fillText(s[a],r.x(t.x),t.y+o.lineHeight/2),t.y+=o.lineHeight+i.footerSpacing}}drawBackground(t,e,i,s){const{xAlign:n,yAlign:o}=this,{x:a,y:r}=t,{width:l,height:h}=i,{topLeft:c,topRight:d,bottomLeft:u,bottomRight:f}=wi(s.cornerRadius);e.fillStyle=s.backgroundColor,e.strokeStyle=s.borderColor,e.lineWidth=s.borderWidth,e.beginPath(),e.moveTo(a+c,r),"top"===o&&this.drawCaret(t,e,i,s),e.lineTo(a+l-d,r),e.quadraticCurveTo(a+l,r,a+l,r+d),"center"===o&&"right"===n&&this.drawCaret(t,e,i,s),e.lineTo(a+l,r+h-f),e.quadraticCurveTo(a+l,r+h,a+l-f,r+h),"bottom"===o&&this.drawCaret(t,e,i,s),e.lineTo(a+u,r+h),e.quadraticCurveTo(a,r+h,a,r+h-u),"center"===o&&"left"===n&&this.drawCaret(t,e,i,s),e.lineTo(a,r+c),e.quadraticCurveTo(a,r,a+c,r),e.closePath(),e.fill(),s.borderWidth>0&&e.stroke()}_updateAnimationTarget(t){const e=this.chart,i=this.$animations,s=i&&i.x,n=i&&i.y;if(s||n){const i=Da[t.position].call(this,this._active,this._eventPosition);if(!i)return;const o=this._size=Ta(this,t),a=Object.assign({},i,this._size),r=Ea(e,t,a),l=Ra(t,a,r,e);s._to===l.x&&n._to===l.y||(this.xAlign=r.xAlign,this.yAlign=r.yAlign,this.width=o.width,this.height=o.height,this.caretX=i.x,this.caretY=i.y,this._resolveAnimations().update(this,l))}}_willRender(){return!!this.opacity}draw(t){const e=this.options.setContext(this.getContext());let i=this.opacity;if(!i)return;this._updateAnimationTarget(e);const s={width:this.width,height:this.height},n={x:this.x,y:this.y};i=Math.abs(i)<.001?0:i;const o=ki(e.padding),a=this.title.length||this.beforeBody.length||this.body.length||this.afterBody.length||this.footer.length;e.enabled&&a&&(t.save(),t.globalAlpha=i,this.drawBackground(n,t,s,e),Ai(t,e.textDirection),n.y+=o.top,this.drawTitle(n,t,e),this.drawBody(n,t,e),this.drawFooter(n,t,e),Ti(t,e.textDirection),t.restore())}getActiveElements(){return this._active||[]}setActiveElements(t,e){const i=this._active,s=t.map((({datasetIndex:t,index:e})=>{const i=this.chart.getDatasetMeta(t);if(!i)throw new Error("Cannot find a dataset at index "+t);return{datasetIndex:t,element:i.data[e],index:e}})),n=!f(i,s),o=this._positionChanged(s,e);(n||o)&&(this._active=s,this._eventPosition=e,this._ignoreReplayEvents=!0,this.update(!0))}handleEvent(t,e,i=!0){if(e&&this._ignoreReplayEvents)return!1;this._ignoreReplayEvents=!1;const s=this.options,n=this._active||[],o=this._getActiveElements(t,n,e,i),a=this._positionChanged(o,t),r=e||!f(o,n)||a;return r&&(this._active=o,(s.enabled||s.external)&&(this._eventPosition={x:t.x,y:t.y},this.update(!0,e))),r}_getActiveElements(t,e,i,s){const n=this.options;if("mouseout"===t.type)return[];if(!s)return e.filter((t=>this.chart.data.datasets[t.datasetIndex]&&void 0!==this.chart.getDatasetMeta(t.datasetIndex).controller.getParsed(t.index)));const o=this.chart.getElementsAtEventForMode(t,n.mode,n,i);return n.reverse&&o.reverse(),o}_positionChanged(t,e){const{caretX:i,caretY:s,options:n}=this,o=Da[n.position].call(this,t,e);return!1!==o&&(i!==o.x||s!==o.y)}}var Na={id:"tooltip",_element:Wa,positioners:Da,afterInit(t,e,i){i&&(t.tooltip=new Wa({chart:t,options:i}))},beforeUpdate(t,e,i){t.tooltip&&t.tooltip.initialize(i)},reset(t,e,i){t.tooltip&&t.tooltip.initialize(i)},afterDraw(t){const e=t.tooltip;if(e&&e._willRender()){const i={tooltip:e};if(!1===t.notifyPlugins("beforeTooltipDraw",{...i,cancelable:!0}))return;e.draw(t.ctx),t.notifyPlugins("afterTooltipDraw",i)}},afterEvent(t,e){if(t.tooltip){const i=e.replay;t.tooltip.handleEvent(e.event,i,e.inChartArea)&&(e.changed=!0)}},defaults:{enabled:!0,external:null,position:"average",backgroundColor:"rgba(0,0,0,0.8)",titleColor:"#fff",titleFont:{weight:"bold"},titleSpacing:2,titleMarginBottom:6,titleAlign:"left",bodyColor:"#fff",bodySpacing:2,bodyFont:{},bodyAlign:"left",footerColor:"#fff",footerSpacing:2,footerMarginTop:6,footerFont:{weight:"bold"},footerAlign:"left",padding:6,caretPadding:2,caretSize:5,cornerRadius:6,boxHeight:(t,e)=>e.bodyFont.size,boxWidth:(t,e)=>e.bodyFont.size,multiKeyBackground:"#fff",displayColors:!0,boxPadding:0,borderColor:"rgba(0,0,0,0)",borderWidth:0,animation:{duration:400,easing:"easeOutQuart"},animations:{numbers:{type:"number",properties:["x","y","width","height","caretX","caretY"]},opacity:{easing:"linear",duration:200}},callbacks:Va},defaultRoutes:{bodyFont:"font",footerFont:"font",titleFont:"font"},descriptors:{_scriptable:t=>"filter"!==t&&"itemSort"!==t&&"external"!==t,_indexable:!1,callbacks:{_scriptable:!1,_indexable:!1},animation:{_fallback:!1},animations:{_fallback:"animation"}},additionalOptionScopes:["interaction"]};return Tn.register(Un,$o,go,t),Tn.helpers={...Hi},Tn._adapters=In,Tn.Animation=As,Tn.Animations=Ts,Tn.animator=bt,Tn.controllers=nn.controllers.items,Tn.DatasetController=js,Tn.Element=$s,Tn.elements=go,Tn.Interaction=Ki,Tn.layouts=ls,Tn.platforms=Ds,Tn.Scale=tn,Tn.Ticks=ae,Object.assign(Tn,Un,$o,go,t,Ds),Tn.Chart=Tn,Tn}));
return module.exports;
})();
/* END LOCAL CHART.JS */
// Component-local XSS protection: never reads from or publishes a global helper.
const _esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

// Provenance: ha-tools-shared shared/ha-tools-card-layout.js 1.0.3 SHA256 23dc9e1be8262e1f655f74cdb2d1e1de19738d269f8810832cf1f5a31af2a9a5
// HA_CARD_LAYOUT_START
// HA Tools card layout DB1 1.0.3 (ha-tools-shared shared/ha-tools-card-layout.js):
// variants, sections grid, appearance, tap/hold/double actions, small-card
// summary rendering, full-card dialog, ha-form editor schema and guarded
// registration. Vendored inside each consumer's closure, never a window API.
//
// Contract for consumers (one card):
//   const L = createCardLayoutV1();
//   setConfig(raw)      { this._raw = raw; this._layout = L.normalizeCardLayoutConfig(raw, SPEC); }
//   getGridOptions()    { return L.cardGridOptions(this._layout, SPEC); }
//   getCardSize()       { return L.cardSize(this._layout, SPEC); }
//   render small        root.innerHTML = `<style>${L.layoutCss}</style>` +
//                         L.renderSummary(this._layout, SPEC.summary(hass, this._layout), esc);
//                       L.bindCardActions(root.querySelector('[data-hat-open]'), {
//                         tap: () => L.fireTapAction(this, L.tapAction(this._layout), {tagName, config: L.fullConfigFor(this._raw), hass}),
//                         hold: ..., doubleTap: ... });
//   full card         reads showTitle(config): false inside the full-card dialog, where
//                       only the card's own title text is hidden (actions, status stay).
//   `variant` absent (normalized.variant === null) means the tool's own legacy
//   rendering and SPEC.fullGrid: existing YAML must render exactly as before.
//   Persist the raw config; the normalized object is runtime-only.
function createCardLayoutV1() {
  // Not named VERSION: frontend publish checks take a plugin's own version from
  // a version constant of that name in the asset, and this module is vendored into plugins.
  const LAYOUT_VERSION = '1.0.3';
  const VARIANTS = ['button', 'tile', 'compact', 'full'];
  const TAP_KINDS = ['full', 'more-info', 'navigate'];
  const GESTURE_KINDS = ['none', 'full', 'more-info', 'navigate'];
  const APPEARANCES = ['card', 'flat', 'pill'];
  const ACCENTS = ['state', 'theme'];
  const STATES = ['ok', 'warn', 'error', 'idle'];
  const BOOLEANS = ['show_header', 'show_help', 'show_support', 'show_icon', 'show_name', 'show_state'];
  const MAX_QUICK_ACTIONS = 3;
  const BASE_DEFAULTS = {show_header:true, show_help:true, show_support:true, show_icon:true, show_name:true,
    show_state:true, appearance:'card', accent:'state', tap_target:'full', hold_action:'none', double_tap_action:'none'};
  const GRID = {
    button: {columns:6, rows:1, min_columns:3, min_rows:1, max_rows:1},
    tile: {columns:6, rows:1, min_columns:3, min_rows:1, max_rows:2},
    compact: {columns:12, rows:'auto', min_rows:2, min_columns:6},
  };
  const DEFAULT_FULL_GRID = {columns:12, min_rows:3, min_columns:6};
  // Shared by layoutCss and estimateRows: every text line is nowrap+ellipsis
  // and actions never wrap, so heights do not depend on the card width.
  const METRICS = {row:56, gap:8, pad:8, icon:36, line:20, small:16, action:36, lineGap:4};
  // Button and tile wider than 140 px follow Bubble Card's button (measured on
  // a live dashboard): 42 px icon circle, 24 px glyph, 10 px to the text, 13/18
  // name, 12/18 state at 70 % opacity, 16 px after the text.
  const BUTTON = {icon:42, glyph:24, textGap:10, name:13, state:12, line:18, end:16, stateOpacity:0.7};
  const ENTITY_ID = /^[a-z0-9_]+\.[a-z0-9_]+$/;
  const ICON = /^[a-z0-9-]+:[a-z0-9-]+$/;
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const copy = value => Array.isArray(value) ? value.map(copy) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, copy(v)])) : value;
  const label = (value, language) => {
    if (value && typeof value === 'object') return String(String(language).startsWith('pl') ? value.pl ?? value.en ?? '' : value.en ?? value.pl ?? '');
    return value == null ? '' : String(value);
  };
  const validPath = value => typeof value === 'string' && value.length <= 512 && /^\/(?!\/)[^\s\\\u0000-\u001f\u007f]*$/.test(value);

  // ---- spec ---------------------------------------------------------------
  function checkSpec(spec = {}) {
    if (!spec || typeof spec !== 'object') throw new TypeError('card layout spec must be an object');
    const tabs = spec.tabs || [];
    if (!Array.isArray(tabs) || new Set(tabs).size !== tabs.length || tabs.some(id => typeof id !== 'string' || !id)) throw new TypeError('spec.tabs must be unique tab ids');
    if (spec.defaultTab !== undefined && !tabs.includes(spec.defaultTab)) throw new TypeError('spec.defaultTab must be one of spec.tabs');
    const variants = spec.variants || VARIANTS;
    if (!Array.isArray(variants) || !variants.length || variants.some(v => !VARIANTS.includes(v))) throw new TypeError('spec.variants must be a subset of ' + VARIANTS.join(', '));
    const quick = spec.quickActions || [];
    if (!Array.isArray(quick) || new Set(quick.map(a => a?.id)).size !== quick.length || quick.some(a => typeof a?.id !== 'string' || !a.id)) throw new TypeError('spec.quickActions must have unique ids');
    for (const [key, scope] of Object.entries(spec.scope || {})) {
      if (!['entity', 'area', 'select', 'text'].includes(scope?.selector)) throw new TypeError(`spec.scope.${key}.selector must be entity / area / select / text`);
      if (scope.selector === 'select' && !Array.isArray(scope.options)) throw new TypeError(`spec.scope.${key}.options must be a list`);
    }
    return {tabs, variants, quick, defaults:{...BASE_DEFAULTS, ...(spec.defaults || {})}, lenient:new Set(spec.lenientKeys || [])};
  }
  const defaultQuickActions = s => s.quick.filter(a => a.default === true).map(a => a.id).slice(0, MAX_QUICK_ACTIONS);
  const defaultTabFor = (spec, visible) => spec.defaultTab !== undefined && visible.includes(spec.defaultTab) ? spec.defaultTab : visible[0];

  // ---- normalization ------------------------------------------------------
  // Throws only for keys this module introduces. Keys listed in
  // spec.lenientKeys existed in the tool before DB1: an invalid value falls
  // back to the default exactly as the tool tolerated it. `title` never throws.
  function normalizeCardLayoutConfig(config, spec = {}) {
    if (config === undefined) config = {};
    if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Invalid configuration: expected an object');
    const s = checkSpec(spec);
    const out = {...config};
    const fail = (key, message) => { if (!s.lenient.has(key)) throw new Error(`${key}: ${message}`); return undefined; };
    const given = key => own(config, key) && config[key] !== undefined;

    // Variant. compact:true is the legacy flag; spec.legacyCompact keeps the
    // tool's old compact rendering (variant stays null, config.compact passes through).
    let variant = null;
    if (given('variant')) {
      variant = s.variants.includes(config.variant) ? config.variant : fail('variant', `expected one of ${s.variants.join(' / ')}`) ?? null;
    } else if (config.compact === true && !spec.legacyCompact && s.variants.includes('compact')) variant = 'compact';
    out.variant = variant;

    for (const key of BOOLEANS) out[key] = given(key) ? (typeof config[key] === 'boolean' ? config[key] : fail(key, 'expected true or false') ?? s.defaults[key]) : s.defaults[key];
    out.appearance = given('appearance') ? (APPEARANCES.includes(config.appearance) ? config.appearance : fail('appearance', 'expected card / flat / pill') ?? s.defaults.appearance) : s.defaults.appearance;
    out.accent = given('accent') ? (ACCENTS.includes(config.accent) ? config.accent : fail('accent', 'expected state / theme') ?? s.defaults.accent) : s.defaults.accent;
    if (given('icon') && !(typeof config.icon === 'string' && ICON.test(config.icon))) { fail('icon', 'expected an icon such as mdi:shield'); delete out.icon; }
    if (given('name') && typeof config.name !== 'string') { fail('name', 'expected text'); delete out.name; }
    if (given('title') && typeof config.title !== 'string' && typeof config.title !== 'number') delete out.title;

    // Entity and path used by tap/hold/double. spec.entityKey names a legacy
    // key (EO: `entity`) read when tap_entity is absent.
    const entity = given('tap_entity') ? config.tap_entity : spec.entityKey && given(spec.entityKey) ? config[spec.entityKey] : undefined;
    out.tap_entity = null;
    if (entity !== undefined) {
      if (typeof entity === 'string' && ENTITY_ID.test(entity)) out.tap_entity = entity;
      else if (given('tap_entity')) fail('tap_entity', 'expected an entity id such as sensor.example');
    }
    out.navigation_path = null;
    if (given('navigation_path')) {
      if (validPath(config.navigation_path)) out.navigation_path = config.navigation_path;
      else fail('navigation_path', 'expected a Home Assistant path starting with a single /');
    }
    const gesture = (key, kinds) => {
      if (!given(key)) return s.defaults[key];
      let value = config[key];
      if (typeof value === 'string' && value.startsWith('/') && kinds === TAP_KINDS) {
        // DH/Baby shipped `tap_target: /panel` before DB1.
        return validPath(value) ? {action:'navigate', navigation_path:value} : fail(key, 'path must start with a single /') ?? s.defaults[key];
      }
      if (typeof value === 'string' && spec.tapAliases && own(spec.tapAliases, value)) value = spec.tapAliases[value];
      if (typeof value === 'string') return kinds.includes(value) ? value : fail(key, `expected one of ${kinds.join(' / ')}`) ?? s.defaults[key];
      if (value && typeof value === 'object' && !Array.isArray(value) && kinds.includes(value.action)) {
        if (value.entity !== undefined && !(typeof value.entity === 'string' && ENTITY_ID.test(value.entity))) return fail(key, 'entity must be an entity id') ?? s.defaults[key];
        if (value.navigation_path !== undefined && !validPath(value.navigation_path)) return fail(key, 'navigation_path must start with a single /') ?? s.defaults[key];
        return {...value};
      }
      return fail(key, `expected one of ${kinds.join(' / ')}`) ?? s.defaults[key];
    };
    out.tap_target = gesture('tap_target', TAP_KINDS);
    out.hold_action = gesture('hold_action', GESTURE_KINDS);
    out.double_tap_action = gesture('double_tap_action', GESTURE_KINDS);
    for (const key of ['tap_target', 'hold_action', 'double_tap_action']) {
      const kind = typeof out[key] === 'string' ? out[key] : out[key].action;
      if (kind === 'more-info' && !(out[key].entity || out.tap_entity)) fail(key, 'more-info needs tap_entity');
      if (kind === 'navigate' && !(out[key].navigation_path || out.navigation_path)) fail(key, 'navigate needs navigation_path');
    }

    // Tabs exist only for tools that declare them; otherwise the keys pass through.
    if (s.tabs.length) {
      let visible = s.tabs;
      if (given('tabs')) {
        const tabs = config.tabs;
        if (Array.isArray(tabs) && tabs.length && new Set(tabs).size === tabs.length && tabs.every(id => s.tabs.includes(id))) visible = [...tabs];
        else fail('tabs', `expected a non-empty list of unique tabs from ${s.tabs.join(', ')}`);
      }
      out.tabs = visible;
      out.default_tab = defaultTabFor(spec, visible);
      if (given('default_tab')) {
        if (visible.includes(config.default_tab)) out.default_tab = config.default_tab;
        else fail('default_tab', `must be one of the visible tabs (${visible.join(', ')})`);
      }
    }

    if (s.quick.length) {
      out.quick_actions = defaultQuickActions(s);
      if (given('quick_actions')) {
        const ids = config.quick_actions, known = s.quick.map(a => a.id);
        if (Array.isArray(ids) && ids.length <= MAX_QUICK_ACTIONS && new Set(ids).size === ids.length && ids.every(id => known.includes(id))) out.quick_actions = [...ids];
        else fail('quick_actions', `expected up to ${MAX_QUICK_ACTIONS} unique actions from ${known.join(', ')}`);
      }
    }

    for (const [key, scope] of Object.entries(spec.scope || {})) {
      if (!given(key)) continue;
      const value = config[key], list = Array.isArray(value) ? value : [value];
      const ok = (scope.multiple ? Array.isArray(value) : !Array.isArray(value)) && list.every(item =>
        scope.selector === 'entity' ? typeof item === 'string' && ENTITY_ID.test(item) && (!scope.domain || item.startsWith(scope.domain + '.'))
          : scope.selector === 'select' ? scope.options.some(option => (option?.value ?? option) === item)
            : typeof item === 'string' && item.length > 0);
      // A lenient (pre-DB1) scope key keeps the tool's own handling of its value.
      if (!ok) fail(key, `invalid ${scope.selector}${scope.multiple ? ' list' : ''}`);
    }
    return out;
  }

  // ---- grid ---------------------------------------------------------------
  function cardGridOptions(normalized, spec = {}, state = {}) {
    const variant = normalized?.variant ?? null;
    if (state.expanded !== true && GRID[variant]) return {...GRID[variant]};
    if (variant === null && normalized?.compact === true && spec.legacyCompact?.grid) return {...spec.legacyCompact.grid};
    return {...(spec.fullGrid || DEFAULT_FULL_GRID)};
  }
  function cardSize(normalized, spec = {}, state = {}) {
    const variant = normalized?.variant ?? null;
    if (state.expanded !== true && (variant === 'button' || variant === 'tile')) return 1;
    if (state.expanded !== true && variant === 'compact') return spec.compactCardSize ?? 3;
    if (variant === null && normalized?.compact === true && spec.legacyCompact?.cardSize) return spec.legacyCompact.cardSize;
    return spec.fullCardSize ?? 6;
  }
  // Rows the small variant needs in a sections grid (56 px rows, 8 px gaps).
  function estimateRows(variant, shape = {}) {
    const m = METRICS;
    let height;
    if (variant === 'button' || variant === 'tile') height = m.row;
    else if (variant === 'compact') {
      height = m.pad * 2 + m.icon;
      if (shape.secondary) height += m.lineGap + m.line;
      if (Math.min(shape.actions || 0, MAX_QUICK_ACTIONS) > 0) height += m.lineGap + m.action;
    } else return null;
    return Math.max(1, Math.ceil((height + m.gap) / (m.row + m.gap)));
  }

  // ---- actions ------------------------------------------------------------
  // Descriptor: {kind:'open-full'|'more-info'|'navigate'|'none', entityId?, path?}
  function tapAction(normalized, which = 'tap') {
    const key = which === 'hold' ? 'hold_action' : which === 'double_tap' ? 'double_tap_action' : 'tap_target';
    const value = normalized?.[key] ?? (key === 'tap_target' ? 'full' : 'none');
    const kind = typeof value === 'string' ? value : value?.action;
    if (kind === 'more-info') {
      const entityId = value?.entity || normalized.tap_entity;
      return entityId ? {kind:'more-info', entityId} : {kind:'none'};
    }
    if (kind === 'navigate') {
      const path = value?.navigation_path || normalized.navigation_path;
      return validPath(path) ? {kind:'navigate', path} : {kind:'none'};
    }
    if (kind === 'full') return {kind:'open-full'};
    return {kind:'none'};
  }
  // Dispatches HA's own frontend events; never calls services. Returns true
  // when handled. 'open-full' needs fullCard = {tagName, config, hass?, title?, language?};
  // the dialog title is the small card's name, title or tool name (displayNameFor).
  function fireTapAction(host, descriptor, fullCard) {
    const win = host?.ownerDocument?.defaultView || (typeof window !== 'undefined' ? window : null);
    if (!win || !descriptor) return false;
    const Custom = win.CustomEvent || (typeof CustomEvent !== 'undefined' ? CustomEvent : null);
    if (descriptor.kind === 'more-info' && typeof descriptor.entityId === 'string' && ENTITY_ID.test(descriptor.entityId)) {
      host.dispatchEvent(new Custom('hass-more-info', {detail:{entityId:descriptor.entityId}, bubbles:true, composed:true}));
      return true;
    }
    if (descriptor.kind === 'navigate' && validPath(descriptor.path)) {
      win.history.pushState(null, '', descriptor.path);
      win.dispatchEvent(new Custom('location-changed', {detail:{replace:false}}));
      return true;
    }
    if (descriptor.kind === 'open-full' && fullCard?.tagName) return !!openFullCardDialog(host, fullCard.tagName, fullCard.config, fullCard);
    return false;
  }
  // Pointer, click and keyboard (Enter/Space) on the [data-hat-open] element.
  // Without a doubleTap handler a tap fires immediately.
  function bindCardActions(element, handlers = {}, options = {}) {
    const holdMs = options.holdMs ?? 500, doubleMs = options.doubleMs ?? 250;
    let holdTimer = null, tapTimer = null, held = false;
    const clearHold = () => { if (holdTimer !== null) clearTimeout(holdTimer); holdTimer = null; };
    const tap = () => {
      if (!handlers.doubleTap) { handlers.tap?.(); return; }
      if (tapTimer !== null) { clearTimeout(tapTimer); tapTimer = null; handlers.doubleTap(); return; }
      tapTimer = setTimeout(() => { tapTimer = null; handlers.tap?.(); }, doubleMs);
    };
    const down = event => {
      if (!handlers.hold || (event.button !== undefined && event.button !== 0)) return;
      held = false; clearHold();
      holdTimer = setTimeout(() => { holdTimer = null; held = true; handlers.hold(); }, holdMs);
    };
    const click = event => { clearHold(); if (held) { held = false; event.preventDefault?.(); return; } tap(); };
    const key = event => {
      if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault?.(); handlers.tap?.();
    };
    const menu = event => { if (handlers.hold) event.preventDefault?.(); };
    const listeners = [['pointerdown', down], ['pointerup', clearHold], ['pointercancel', clearHold], ['pointerleave', clearHold], ['click', click], ['keydown', key], ['contextmenu', menu]];
    for (const [type, fn] of listeners) element.addEventListener(type, fn);
    return () => { clearHold(); if (tapTimer !== null) clearTimeout(tapTimer); tapTimer = null; for (const [type, fn] of listeners) element.removeEventListener(type, fn); };
  }
  // The config given to the full card inside the dialog: same tool settings,
  // full layout, no small-card keys (prevents a dialog opening a dialog).
  // The dialog header already shows the title, so show_title: false asks the
  // card to hide only its own title text; its header actions and status stay.
  // show_header is never set here: an explicit value in the YAML passes through.
  // A card that ignores show_title shows the title twice, which is harmless.
  function fullConfigFor(config = {}) {
    const out = copy(config);
    for (const key of ['compact', 'tap_target', 'tap_entity', 'navigation_path', 'hold_action', 'double_tap_action', 'appearance', 'accent', 'show_icon', 'show_name', 'show_state', 'icon', 'name', 'quick_actions']) delete out[key];
    out.variant = 'full';
    out.show_title = config?.show_title === true;
    return out;
  }
  // Whether a card shows its own title text (false only for show_title: false).
  const showTitle = config => config?.show_title !== false;
  // The full-card dialog title of a small card: its `name`, then its `title`,
  // then the tool's name, as renderSummary writes it on the [data-hat-open]
  // element; '' when absent.
  function displayNameFor(host) {
    const el = host?.shadowRoot?.querySelector?.('[data-hat-open][data-hat-name]');
    return el ? el.getAttribute('data-hat-name') || '' : '';
  }

  // ---- full card dialog ---------------------------------------------------
  const DIALOG_TAG = 'ha-tools-full-card-dialog-v1';
  // Behaviour revision of the dialog element. A window defines the element
  // once; when an older bundle defined it first, this copy uses its own tag
  // (DIALOG_TAG-r<revision>) instead of the older behaviour.
  const DIALOG_REVISION = 2;
  const DIALOG_CSS = `:host{position:fixed;inset:0;z-index:8;pointer-events:none}
dialog{pointer-events:auto;box-sizing:border-box;inline-size:min(calc(100vw - 32px),960px);max-inline-size:none;max-block-size:calc(100dvh - 32px);padding:0;border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--divider-color,#e0e0e0));border-radius:var(--ha-dialog-border-radius,var(--ha-card-border-radius,12px));background:var(--ha-dialog-surface-background,var(--card-background-color,#fff));color:var(--primary-text-color,#212121);overflow:hidden;display:flex;flex-direction:column}
dialog:not([open]){display:none}
dialog::backdrop{background:var(--ha-dialog-scrim-color,var(--dialog-backdrop-color,rgba(0,0,0,.32)))}
header{display:flex;align-items:center;gap:8px;padding:8px 8px 8px 16px;border-block-end:1px solid var(--divider-color,#e0e0e0)}
h2{flex:1;min-inline-size:0;margin:0;font-size:18px;line-height:24px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
button{display:grid;place-items:center;inline-size:44px;block-size:44px;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;font:inherit;cursor:pointer}
button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}
.body{overflow:auto;overscroll-behavior:contain;padding:8px;min-block-size:0}
[data-hat-guard]{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;opacity:0}
@media (max-width:599px){dialog{inline-size:100vw;block-size:100dvh;max-block-size:100dvh;margin:0;border:0;border-radius:0}}`;
  // Sequential focus order of a subtree, across open shadow roots and slots
  // (flat tree order). Hidden, disabled and inert elements are skipped.
  function tabbableElements(root) {
    const out = [];
    const visible = el => typeof el.checkVisibility === 'function' ? el.checkVisibility({visibilityProperty:true, checkVisibilityCSS:true}) : el.getClientRects?.().length > 0;
    const tabbable = el => el.tabIndex >= 0 && el.disabled !== true && !el.matches?.(':disabled') && !el.inert && !el.hasAttribute?.('data-hat-guard') && visible(el);
    const children = node => {
      if (node.shadowRoot) return [...node.shadowRoot.children];
      if (node.localName === 'slot' && typeof node.assignedElements === 'function') {
        const assigned = node.assignedElements({flatten:true});
        if (assigned.length) return assigned;
      }
      return [...(node.children || [])];
    };
    const visit = node => { for (const el of children(node)) { if (el.inert) continue; if (tabbable(el)) out.push(el); visit(el); } };
    visit(root);
    return out;
  }
  // Where Tab / Shift+Tab must move focus so it never leaves the modal dialog;
  // null lets the browser move it. `inside` = focus is in the dialog,
  // `active` = the deepest focused element, `list` = tabbableElements(dialog).
  function tabTrapTarget({shift = false, inside = true, active = null, list = []} = {}) {
    if (!list.length) return null;
    const first = list[0], last = list[list.length - 1];
    if (!inside) return shift ? last : first;
    if (!shift && active === last) return first;
    if (shift && active === first) return last;
    return null;
  }
  // Where focus goes when the dialog closes: the opener while it is still in
  // the page; after the small card re-rendered (opener replaced), the
  // [data-hat-open] element of the same card, then the card itself.
  function returnTarget(opener, host) {
    if (opener?.isConnected) return opener;
    if (!host?.isConnected) return null;
    const open = host.shadowRoot?.querySelector?.('[data-hat-open]');
    return open?.isConnected ? open : host;
  }
  // Focused elements from the document down through open shadow roots.
  function activeChain(doc) {
    const chain = [];
    for (let a = doc.activeElement; a; a = a.shadowRoot?.activeElement) chain.push(a);
    return chain;
  }
  // True when `el` sits inside an open modal <dialog> other than `own`.
  function inOtherModal(el, own) {
    for (let n = el; n; n = n.parentNode || n.host) if (n !== own && n.localName === 'dialog' && n.matches?.(':modal')) return true;
    return false;
  }
  // Defined once per window, whichever bundle loads first.
  function defineFullCardDialog(win) {
    const existing = win.customElements.get(DIALOG_TAG);
    if (existing && (existing.haToolsRevision || 0) >= DIALOG_REVISION) return DIALOG_TAG;
    const tag = existing ? `${DIALOG_TAG}-r${DIALOG_REVISION}` : DIALOG_TAG;
    if (win.customElements.get(tag)) return tag;
    win.customElements.define(tag, class extends win.HTMLElement {
      static get haToolsRevision() { return DIALOG_REVISION; }
      open({tagName, config, hass, title, language, opener, host}) {
        const doc = this.ownerDocument, view = doc.defaultView, pl = String(language || '').startsWith('pl');
        const root = this.shadowRoot || this.attachShadow({mode:'open'});
        root.innerHTML = `<style>${DIALOG_CSS}</style><dialog aria-labelledby="t" aria-modal="true"><header><h2 id="t"></h2><button type="button" data-close autofocus><ha-icon icon="mdi:close" aria-hidden="true"></ha-icon></button></header><div class="body"></div><span data-hat-guard tabindex="0" aria-hidden="true"></span></dialog>`;
        root.querySelector('h2').textContent = title ? String(title) : '';
        const close = root.querySelector('[data-close]');
        close.setAttribute('aria-label', pl ? 'Zamknij' : 'Close');
        const card = doc.createElement(tagName);
        card.setConfig(copy(config || {}));
        if (hass) card.hass = hass;
        root.querySelector('.body').append(card);
        this._card = card; this._opener = opener || null; this._host = host || null;
        this._id = Math.random().toString(36).slice(2);
        this._popstate = () => { if (view.history.state?.haToolsFullCard !== this._id) this.close(true); };
        const dialog = root.querySelector('dialog');
        dialog.addEventListener('cancel', event => { event.preventDefault(); this.close(); });
        close.addEventListener('click', () => this.close());
        // Focus trap: Tab after the last control and Shift+Tab before the close
        // button wrap around, so focus never reaches the page or browser chrome.
        // A dialog Home Assistant opens on top (more-info from a row in the
        // full card) keeps its own focus; ours resumes when it closes.
        this._keydown = event => {
          if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
          const chain = activeChain(doc), active = chain[chain.length - 1] || null, inside = chain.includes(this);
          if (!inside && inOtherModal(active, dialog)) return;
          const target = tabTrapTarget({shift:event.shiftKey, inside, active, list:tabbableElements(dialog)});
          if (target) { event.preventDefault(); target.focus(); }
        };
        this._lastFocus = null;
        dialog.addEventListener('focusin', event => { this._lastFocus = event.composedPath()[0] || null; });
        this._dialogClosed = () => setTimeout(() => {
          if (!this._id) return;
          const chain = activeChain(doc), active = chain[chain.length - 1] || null;
          if (chain.includes(this) || inOtherModal(active, dialog)) return;
          (this._lastFocus?.isConnected ? this._lastFocus : close).focus({preventScroll:true});
        }, 0);
        // Navigation from inside the full card leaves the dialog behind.
        this._href = view.location.href;
        this._location = () => { if (view.location.href !== this._href) this.close(true); };
        root.querySelector('[data-hat-guard]').addEventListener('focus', () => close.focus());
        doc.addEventListener('keydown', this._keydown, true);
        view.history.pushState({...(view.history.state || {}), haToolsFullCard:this._id}, '', view.location.href);
        view.addEventListener('popstate', this._popstate);
        view.addEventListener('location-changed', this._location);
        view.addEventListener('dialog-closed', this._dialogClosed);
        dialog.showModal();
        this._setBackground(true);
        if (root.activeElement !== close) close.focus();
        return this;
      }
      // The page behind the modal is inert and hidden from assistive technology
      // while it is open; only what this dialog changed is restored. Mounted in
      // Home Assistant's root, that is the branch holding the page and the
      // opener plus the other body children; HA's own dialogs mounted beside
      // it stay usable, so more-info opened from the full card works.
      _backgroundTargets() {
        const doc = this.ownerDocument, mount = this.parentNode;
        const skip = el => el === this || el.inert || ['script', 'style', 'link', 'template', 'meta'].includes(el.localName);
        if (!mount || mount === doc.body) return [...doc.body.children].filter(el => !skip(el));
        let branch = null;
        for (let n = this._opener; n; n = n.parentNode || n.host) if (n.parentNode === mount) { branch = n; break; }
        return [...[...mount.children].filter(el => !skip(el) && (el === branch || el.localName === 'home-assistant-main')),
          ...[...doc.body.children].filter(el => el !== mount.host && !skip(el))];
      }
      _setBackground(hidden) {
        if (hidden) {
          this._background = [];
          for (const el of this._backgroundTargets()) {
            this._background.push([el, el.getAttribute('aria-hidden')]);
            el.inert = true; el.setAttribute('aria-hidden', 'true');
          }
          return;
        }
        for (const [el, aria] of this._background || []) {
          el.inert = false;
          if (aria === null) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', aria);
        }
        this._background = [];
      }
      set hass(value) { if (this._card) this._card.hass = value; }
      get card() { return this._card || null; }
      disconnectedCallback() { if (this._id) this.close(true); }
      close(fromHistory = false) {
        if (!this._id) return;
        const doc = this.ownerDocument, view = doc.defaultView, id = this._id;
        this._id = null;
        view.removeEventListener('popstate', this._popstate);
        view.removeEventListener('location-changed', this._location);
        view.removeEventListener('dialog-closed', this._dialogClosed);
        doc.removeEventListener('keydown', this._keydown, true);
        this._setBackground(false);
        this.shadowRoot?.querySelector('dialog')?.close();
        if (!fromHistory && view.history.state?.haToolsFullCard === id) view.history.back();
        this.remove();
        returnTarget(this._opener, this._host)?.focus({preventScroll:true});
        this.dispatchEvent(new view.CustomEvent('closed'));
      }
    });
    return tag;
  }
  const openDialogs = new WeakMap();
  // Native <dialog>.showModal() plus a focus trap and an inert page behind it:
  // Tab wraps inside, Esc and browser back close it, focus returns to the
  // opener, full-screen sheet below 600 px. Forward hass with handle.hass = hass.
  // Mounted where Home Assistant mounts its own dialogs (the home-assistant
  // shadow root; document.body elsewhere), so the frontend events of the full
  // card (hass-more-info, hass-action, show-dialog, hass-notification,
  // context-request ...) reach HA's root listeners on their normal path.
  // The title is the small card's name, then its title, then the tool's name
  // (displayNameFor), then options.title, then the config's title.
  function openFullCardDialog(host, tagName, fullConfig, options = {}) {
    const doc = host.ownerDocument, win = doc.defaultView;
    const current = openDialogs.get(host);
    if (current?.isConnected) return current;
    const element = doc.createElement(defineFullCardDialog(win));
    const ha = doc.querySelector('home-assistant');
    (ha?.shadowRoot || doc.body).append(element);
    const opener = options.opener || host.shadowRoot?.activeElement || host;
    try {
      element.open({tagName, config:fullConfig, hass:options.hass ?? host.hass ?? host._hass,
        title:displayNameFor(host) || options.title || fullConfig?.title, language:options.language ?? (host.hass ?? host._hass)?.language, opener, host});
    } catch (error) { element.remove(); throw error; }
    openDialogs.set(host, element);
    element.addEventListener('closed', () => { if (openDialogs.get(host) === element) openDialogs.delete(host); });
    return element;
  }

  // ---- appearance and small-card rendering --------------------------------
  // Inline custom properties for the .hat-l root. Theme and card-mod users
  // override --ha-tools-* on the card host; defaults produce no overrides.
  function appearanceVars(normalized = {}) {
    const vars = {};
    if (normalized.appearance === 'pill') vars['--hat-l-radius'] = 'var(--ha-tools-card-radius,999px)';
    if (normalized.appearance === 'flat') {
      vars['--hat-l-bg'] = 'var(--ha-tools-card-background,transparent)';
      vars['--hat-l-border'] = 'var(--ha-tools-card-border,none)';
      vars['--hat-l-shadow'] = 'var(--ha-tools-card-box-shadow,none)';
    }
    if (normalized.accent === 'theme') {
      vars['--hat-l-accent'] = 'var(--ha-tools-accent,var(--primary-color,#03a9f4))';
      vars['--hat-l-glyph'] = 'var(--hat-l-accent)';
    }
    return vars;
  }
  const styleAttr = vars => Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';');
  const m = METRICS, b = BUTTON;
  const layoutCss = `.hat-l{container-type:inline-size;box-sizing:border-box;min-inline-size:0;block-size:100%;overflow:hidden;font:inherit;color:var(--primary-text-color,#212121);
--hat-l-state:var(--secondary-text-color,#727272);
--hat-l-bg:var(--ha-tools-card-background,var(--ha-card-background,var(--card-background-color,#fff)));
--hat-l-border:var(--ha-tools-card-border,var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--divider-color,#e0e0e0)));
--hat-l-radius:var(--ha-tools-card-radius,var(--ha-card-border-radius,12px));
--hat-l-shadow:var(--ha-tools-card-box-shadow,var(--bubble-button-box-shadow,var(--bubble-box-shadow,var(--ha-card-box-shadow,none))));
--hat-l-pill-h:var(--ha-tools-pill-height,${m.row}px);
--hat-l-accent:var(--ha-tools-accent,var(--hat-l-state));
--hat-l-icon-bg:var(--ha-tools-icon-background,var(--bubble-button-icon-background-color,var(--bubble-icon-background-color,var(--secondary-background-color,#e5e5e5))));
--hat-l-glyph:var(--ha-tools-icon-color,var(--bubble-icon-color,var(--primary-text-color,#212121)));
background:var(--hat-l-bg);border:var(--hat-l-border);border-radius:var(--hat-l-radius);box-shadow:var(--hat-l-shadow);display:flex;align-items:center;gap:8px;padding:0 ${m.pad}px}
.hat-l[data-state=ok]{--hat-l-state:var(--success-color,#43a047)}
.hat-l[data-state=warn]{--hat-l-state:var(--warning-color,#ffa600)}
.hat-l[data-state=error]{--hat-l-state:var(--error-color,#db4437)}
.hat-l[data-state=idle]{--hat-l-state:var(--disabled-text-color,var(--secondary-text-color,#727272))}
.hat-l[data-state=warn],.hat-l[data-state=error]{--hat-l-glyph:var(--hat-l-accent)}
.hat-l[data-variant=button]{block-size:var(--hat-l-pill-h)}
.hat-l-main{flex:1 1 auto;min-inline-size:0;display:flex;align-items:center;gap:${b.textGap}px;align-self:stretch;cursor:pointer;border-radius:inherit;outline:none;-webkit-tap-highlight-color:transparent;user-select:none}
.hat-l-main:focus-visible,.hat-l button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}
.hat-l-icon{flex:none;display:grid;place-items:center;inline-size:${m.icon}px;block-size:${m.icon}px;border-radius:50%;color:var(--hat-l-accent);background:color-mix(in srgb,var(--hat-l-accent) 18%,transparent);--mdc-icon-size:22px}
.hat-l-text{flex:1 1 auto;min-inline-size:0;display:grid}
.hat-l-name,.hat-l-line,.hat-l-secondary{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-inline-size:0}
.hat-l-name{font-size:14px;line-height:${m.line}px;font-weight:500}
.hat-l-line{font-size:12px;line-height:${m.small}px;color:var(--secondary-text-color,#727272)}
.hat-l-value{font-weight:600;color:var(--primary-text-color,#212121)}
.hat-l[data-variant=button] .hat-l-icon,.hat-l[data-variant=tile] .hat-l-icon{inline-size:${b.icon}px;block-size:${b.icon}px;--mdc-icon-size:${b.glyph}px;color:var(--hat-l-glyph);background:var(--hat-l-icon-bg)}
.hat-l[data-variant=button] .hat-l-text,.hat-l[data-variant=tile] .hat-l-text{padding-inline-end:${b.end - m.pad}px}
.hat-l[data-variant=button] .hat-l-name,.hat-l[data-variant=tile] .hat-l-name{font-size:${b.name}px;line-height:${b.line}px;font-weight:600}
.hat-l[data-variant=button] .hat-l-line,.hat-l[data-variant=tile] .hat-l-line{font-size:${b.state}px;line-height:${b.line}px;color:var(--primary-text-color,#212121);opacity:${b.stateOpacity}}
.hat-l[data-variant=button] .hat-l-value,.hat-l[data-variant=tile] .hat-l-value{font-weight:400;color:inherit}
.hat-l-line .hat-l-secondary::before{content:" · "}
.hat-l-actions{flex:none;display:flex;flex-wrap:nowrap;gap:4px;min-inline-size:0}
.hat-l-actions button{display:inline-flex;align-items:center;justify-content:center;gap:6px;block-size:${m.action}px;min-inline-size:${m.action}px;padding:0 8px;border:0;border-radius:var(--ha-tools-action-radius,999px);background:color-mix(in srgb,var(--hat-l-accent) 14%,transparent);color:var(--primary-text-color,#212121);font:inherit;font-size:13px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;--mdc-icon-size:20px}
.hat-l-actions button:disabled{opacity:.5;cursor:default}
.hat-l[data-variant=button] .hat-l-actions button{padding:0;inline-size:${m.action}px;border-radius:50%}
.hat-l[data-variant=button] .hat-l-action-label{display:none}
.hat-l[data-variant=compact]{display:grid;grid-template-columns:minmax(0,1fr);align-content:start;gap:${m.lineGap}px;padding:${m.pad}px}
.hat-l[data-variant=compact] .hat-l-main{align-self:auto;block-size:${m.icon}px}
.hat-l[data-variant=compact] .hat-l-text{grid-template-columns:minmax(0,1fr) auto;column-gap:8px;align-items:baseline}
.hat-l[data-variant=compact] .hat-l-line{font-size:14px;line-height:${m.line}px;text-align:end}
.hat-l-summary{font-size:13px;line-height:${m.line}px;color:var(--secondary-text-color,#727272);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hat-l[data-variant=compact] .hat-l-actions button{flex:1 1 0;min-inline-size:0}
@container (max-width:239px){.hat-l[data-variant=button] .hat-l-actions,.hat-l[data-variant=tile] .hat-l-actions,.hat-l[data-variant=button] .hat-l-line .hat-l-secondary,.hat-l[data-variant=tile] .hat-l-line .hat-l-secondary{display:none}.hat-l-action-label{display:none}}
@container (max-width:140px){.hat-l-name,.hat-l-line .hat-l-secondary,.hat-l[data-variant=button] .hat-l-actions,.hat-l[data-variant=tile] .hat-l-actions{display:none}.hat-l-main{gap:6px}.hat-l[data-variant=button] .hat-l-icon,.hat-l[data-variant=tile] .hat-l-icon{inline-size:${m.icon}px;block-size:${m.icon}px;--mdc-icon-size:22px}.hat-l[data-variant=button] .hat-l-text,.hat-l[data-variant=tile] .hat-l-text{padding-inline-end:0}.hat-l[data-variant=button] .hat-l-line,.hat-l[data-variant=tile] .hat-l-line{line-height:${m.small}px}}
@container (max-width:90px){.hat-l-icon{display:none}}`;

  function sanitizeSummary(summary = {}) {
    const text = value => value == null ? '' : typeof value === 'string' ? value : typeof value === 'number' && Number.isFinite(value) ? String(value) : '';
    return {
      icon: typeof summary.icon === 'string' && ICON.test(summary.icon) ? summary.icon : 'mdi:information-outline',
      name: text(summary.name), value: text(summary.value), secondary: text(summary.secondary),
      state: STATES.includes(summary.state) ? summary.state : 'idle',
      actions: (Array.isArray(summary.actions) ? summary.actions : []).filter(a => a && typeof a.id === 'string' && a.id)
        .map(a => ({id:a.id, label:text(a.label) || a.id, icon:typeof a.icon === 'string' && ICON.test(a.icon) ? a.icon : '', disabled:a.disabled === true})),
    };
  }
  // Renders the button / tile / compact surface from one tool summary.
  // `esc` must escape & < > " ' (the tool's own HTML escaper). The
  // [data-hat-open] element is role=button tabindex=0: the consumer binds
  // bindCardActions() (click, hold, double tap, Enter and Space) to it, and
  // delegated clicks on [data-hat-action] buttons run quick actions.
  function renderSummary(normalized, summary, esc) {
    if (typeof esc !== 'function') throw new TypeError('renderSummary needs an HTML escape function');
    const n = normalized || {}, s = sanitizeSummary(summary);
    const variant = ['button', 'tile', 'compact'].includes(n.variant) ? n.variant : 'tile';
    const icon = typeof n.icon === 'string' && ICON.test(n.icon) ? n.icon : s.icon;
    const name = typeof n.name === 'string' && n.name ? n.name : s.name;
    // Dialog title: the card's name, then its title, then the tool's name.
    const title = (typeof n.title === 'string' || typeof n.title === 'number') ? String(n.title) : '';
    const dialogName = typeof n.name === 'string' && n.name ? n.name : title || s.name;
    const showIcon = n.show_icon !== false, showName = n.show_name !== false, showState = n.show_state !== false;
    const limit = variant === 'tile' ? 1 : MAX_QUICK_ACTIONS;
    const allowed = Array.isArray(n.quick_actions) ? n.quick_actions : null;
    const actions = (allowed ? allowed.map(id => s.actions.find(a => a.id === id)).filter(Boolean) : s.actions).slice(0, limit);
    const spoken = [name, s.value, s.secondary].filter(Boolean).join(', ');
    const style = styleAttr(appearanceVars(n));
    const line = showState && (s.value || s.secondary) ? `<span class="hat-l-line">${s.value ? `<span class="hat-l-value">${esc(s.value)}</span>` : ''}${s.secondary && variant !== 'compact' ? `<span class="hat-l-secondary">${esc(s.secondary)}</span>` : ''}</span>` : '';
    const main = `<div class="hat-l-main" role="button" tabindex="0" data-hat-open data-hat-name="${esc(dialogName)}" aria-label="${esc(spoken || name || icon)}">`
      + (showIcon ? `<span class="hat-l-icon" aria-hidden="true"><ha-icon icon="${esc(icon)}"></ha-icon></span>` : '')
      + `<span class="hat-l-text">${showName && name ? `<span class="hat-l-name">${esc(name)}</span>` : ''}${line}</span></div>`;
    const summaryRow = variant === 'compact' && showState && s.secondary ? `<div class="hat-l-summary">${esc(s.secondary)}</div>` : '';
    const buttons = actions.length ? `<div class="hat-l-actions">${actions.map(a => `<button type="button" data-hat-action="${esc(a.id)}" aria-label="${esc(a.label)}"${variant === 'button' ? ` title="${esc(a.label)}"` : ''}${a.disabled ? ' disabled' : ''}>${a.icon ? `<ha-icon icon="${esc(a.icon)}" aria-hidden="true"></ha-icon>` : ''}<span class="hat-l-action-label">${esc(a.label)}</span></button>`).join('')}</div>` : '';
    return `<div class="hat-l" data-variant="${variant}" data-appearance="${esc(APPEARANCES.includes(n.appearance) ? n.appearance : 'card')}" data-state="${s.state}"${style ? ` style="${esc(style)}"` : ''}>${main}${summaryRow}${buttons}</div>`;
  }
  // The original DB1 tile API: one value, one secondary line, one action.
  function tileMarkup({icon, name, value, secondary, state, actionLabel} = {}, esc) {
    return renderSummary({variant:'tile'}, {icon, name, value, secondary, state, actions:actionLabel ? [{id:'primary', label:actionLabel}] : []}, esc);
  }
  // Calls spec.summary(hass, normalized) and renders it; a throwing summary
  // renders an idle surface instead of breaking the dashboard.
  function renderCardSummary(spec, hass, normalized, esc) {
    let summary;
    try { summary = typeof spec?.summary === 'function' ? spec.summary(hass, normalized) : null; } catch (_) { summary = null; }
    return renderSummary(normalized, summary || {state:'idle'}, esc);
  }

  // ---- editor ---------------------------------------------------------------
  const LABELS = {
    title:['Title', 'Tytuł'], variant:['Card size', 'Rozmiar karty'], appearance_group:['Appearance', 'Wygląd'],
    interactions_group:['Interactions', 'Interakcje'], content_group:['Content', 'Zawartość'],
    appearance:['Style', 'Styl'], accent:['Colour', 'Kolor'], icon:['Icon', 'Ikona'], name:['Name', 'Nazwa'],
    show_icon:['Show icon', 'Pokaż ikonę'], show_name:['Show name', 'Pokaż nazwę'], show_state:['Show state', 'Pokaż stan'],
    show_header:['Show header', 'Pokaż nagłówek'], show_help:['Show help', 'Pokaż pomoc'], show_support:['Show support (administrator)', 'Pokaż wsparcie (administrator)'],
    tap_target:['Tap action', 'Akcja dotknięcia'], hold_action:['Hold action', 'Akcja przytrzymania'], double_tap_action:['Double tap action', 'Akcja podwójnego dotknięcia'],
    tap_entity:['Entity for details', 'Encja do szczegółów'], navigation_path:['Navigation path', 'Ścieżka widoku'],
    tabs:['Visible tabs', 'Widoczne zakładki'], default_tab:['First tab', 'Pierwsza zakładka'], quick_actions:['Quick actions (max 3)', 'Szybkie akcje (maks. 3)'],
  };
  const OPTION_LABELS = {
    button:['Button', 'Przycisk'], tile:['Tile', 'Kafelek'], compact:['Compact', 'Kompaktowa'], full:['Full', 'Pełna'],
    card:['Card', 'Karta'], flat:['Flat (no background)', 'Płaska (bez tła)'], pill:['Pill', 'Pigułka'],
    state:['By state', 'Według stanu'], theme:['Theme colour', 'Kolor motywu'],
    none:['Nothing', 'Nic'], 'more-info':['Entity details', 'Szczegóły encji'], navigate:['Open view', 'Otwórz widok'],
  };
  const OPTION_LABEL_FULL_ACTION = ['Open full card', 'Otwórz pełną kartę'];
  function editorLabels(language = 'en') {
    const i = String(language).startsWith('pl') ? 1 : 0;
    return Object.fromEntries(Object.entries(LABELS).map(([k, v]) => [k, v[i]]));
  }
  // ha-form schema. Pass {config} to hide fields that do not apply (entity
  // only for more-info, path only for navigate); omit it for the full list.
  function editorSchema(spec = {}, options = {}) {
    const s = checkSpec(spec), language = options.language || 'en', i = String(language).startsWith('pl') ? 1 : 0;
    const config = options.config, opt = id => ({value:id, label:OPTION_LABELS[id][i]});
    const action = id => id === 'full' ? {value:'full', label:OPTION_LABEL_FULL_ACTION[i]} : opt(id);
    const select = (ids, make = opt, extra = {}) => ({select:{mode:'dropdown', options:ids.map(make), ...extra}});
    const kinds = config ? ['tap_target', 'hold_action', 'double_tap_action'].map(k => typeof config[k] === 'string' ? config[k] : config[k]?.action) : null;
    const content = [{name:'title', selector:{text:{}}}];
    if (s.tabs.length) {
      const tabOptions = s.tabs.map(id => ({value:id, label:label(spec.tabLabels?.[id] ?? id, language)}));
      const visible = config && Array.isArray(config.tabs) && config.tabs.length ? tabOptions.filter(o => config.tabs.includes(o.value)) : tabOptions;
      content.push({name:'tabs', selector:{select:{multiple:true, mode:'list', options:tabOptions}}}, {name:'default_tab', selector:{select:{mode:'dropdown', options:visible}}});
    }
    for (const [key, scope] of Object.entries(spec.scope || {})) {
      const selector = scope.selector === 'entity' ? {entity:{multiple:!!scope.multiple, ...(scope.domain ? {filter:{domain:scope.domain}} : {})}}
        : scope.selector === 'area' ? {area:{multiple:!!scope.multiple}}
          : scope.selector === 'select' ? {select:{multiple:!!scope.multiple, mode:'dropdown', options:scope.options.map(o => typeof o === 'object' ? {value:o.value, label:label(o.label ?? o.value, language)} : {value:o, label:String(o)})}}
            : {text:{}};
      content.push({name:key, selector});
    }
    if (s.quick.length) content.push({name:'quick_actions', selector:{select:{multiple:true, mode:'list', options:s.quick.map(a => ({value:a.id, label:label(a.label ?? a.id, language)}))}}});
    content.push({name:'show_header', selector:{boolean:{}}}, {name:'show_help', selector:{boolean:{}}}, {name:'show_support', selector:{boolean:{}}});
    const appearance = [
      {name:'appearance', selector:select(APPEARANCES)}, {name:'accent', selector:select(ACCENTS)},
      {name:'icon', selector:{icon:{}}}, {name:'name', selector:{text:{}}},
      {name:'show_icon', selector:{boolean:{}}}, {name:'show_name', selector:{boolean:{}}}, {name:'show_state', selector:{boolean:{}}},
    ];
    const interactions = [
      {name:'tap_target', selector:select(TAP_KINDS, action)},
      {name:'hold_action', selector:select(GESTURE_KINDS, action)},
      {name:'double_tap_action', selector:select(GESTURE_KINDS, action)},
    ];
    if (!kinds || kinds.includes('more-info')) interactions.push({name:'tap_entity', selector:{entity:{}}});
    if (!kinds || kinds.includes('navigate')) interactions.push({name:'navigation_path', selector:{navigation:{}}});
    return [
      {name:'variant', selector:select(s.variants)},
      {name:'content_group', type:'expandable', flatten:true, schema:content},
      {name:'appearance_group', type:'expandable', flatten:true, schema:appearance},
      {name:'interactions_group', type:'expandable', flatten:true, schema:interactions},
    ];
  }
  const fieldNames = schema => schema.flatMap(item => item.type === 'expandable' ? fieldNames(item.schema) : [item.name]);
  // HA getConfigForm() result (HA 2025.2+): {schema, computeLabel, assertConfig}.
  function configForm(spec = {}, options = {}) {
    const labels = editorLabels(options.language);
    return {schema:editorSchema(spec, options), computeLabel:item => labels[item.name] ?? item.name,
      assertConfig:config => { normalizeCardLayoutConfig(config, spec); }};
  }
  // Applies an ha-form value-changed value to the stored config and removes
  // every DB1 key that equals its default, so YAML stays minimal. Keys the
  // form does not own (type, tool options, unknown legacy keys) are kept.
  function mergeEditorValue(config = {}, value = {}, spec = {}) {
    const s = checkSpec(spec), out = {...config}, owned = fieldNames(editorSchema(spec));
    for (const key of owned) {
      if (own(value, key) && value[key] !== undefined && value[key] !== null && value[key] !== '') out[key] = copy(value[key]);
      else delete out[key];
    }
    for (const [key, item] of Object.entries(value)) if (!owned.includes(key) && item !== undefined) out[key] = copy(item);
    // A chosen size wins over legacy compact:true at render time, so compact is kept:
    // clearing the size brings the card back to its earlier layout. Only a pure
    // alias (variant compact on a tool without legacy compact rendering) is dropped.
    if (out.variant === 'compact' && !spec.legacyCompact) delete out.compact;
    for (const key of [...BOOLEANS, 'appearance', 'accent', 'tap_target', 'hold_action', 'double_tap_action']) if (own(out, key) && out[key] === s.defaults[key]) delete out[key];
    const kinds = ['tap_target', 'hold_action', 'double_tap_action'].map(k => typeof out[k] === 'string' ? out[k] : out[k]?.action ?? (k === 'tap_target' ? 'full' : 'none'));
    if (!kinds.includes('more-info')) delete out.tap_entity;
    if (!kinds.includes('navigate')) delete out.navigation_path;
    if (s.tabs.length) {
      const visible = Array.isArray(out.tabs) && out.tabs.length ? out.tabs : s.tabs;
      if (Array.isArray(out.tabs) && (!out.tabs.length || (out.tabs.length === s.tabs.length && out.tabs.every((id, n) => id === s.tabs[n])))) delete out.tabs;
      if (own(out, 'default_tab') && (out.default_tab === defaultTabFor(spec, visible) || !visible.includes(out.default_tab))) delete out.default_tab;
    }
    if (Array.isArray(out.quick_actions)) {
      const fallback = defaultQuickActions(s);
      if (out.quick_actions.length === fallback.length && out.quick_actions.every((id, n) => id === fallback[n])) delete out.quick_actions;
    }
    for (const key of Object.keys(spec.scope || {})) if (Array.isArray(out[key]) && !out[key].length) delete out[key];
    return out;
  }

  // ---- registration -------------------------------------------------------
  // A resource loaded twice (HACS + manual, two dashboards) must not throw.
  function registerCardOnce(win, tag, ctor, customCardEntry) {
    let defined = false, listed = false;
    if (!win.customElements.get(tag)) { win.customElements.define(tag, ctor); defined = true; }
    if (customCardEntry) {
      if (!Array.isArray(win.customCards)) win.customCards = [];
      if (!win.customCards.some(card => card && card.type === customCardEntry.type)) { win.customCards.push({...customCardEntry}); listed = true; }
    }
    return {defined, listed};
  }

  return {
    VERSION:LAYOUT_VERSION, VARIANTS, METRICS, BUTTON_METRICS:copy(BUTTON), GRID:copy(GRID), DIALOG_TAG, DIALOG_REVISION, layoutCss, tileCss:layoutCss,
    normalizeCardLayoutConfig, cardGridOptions, cardSize, estimateRows,
    tapAction, fireTapAction, bindCardActions, fullConfigFor, showTitle, displayNameFor, defineFullCardDialog, openFullCardDialog, tabbableElements, tabTrapTarget, returnTarget,
    appearanceVars, renderSummary, renderCardSummary, tileMarkup,
    editorSchema, editorLabels, configForm, mergeEditorValue, registerCardOnce,
  };
}
// HA_CARD_LAYOUT_END

/* ===== Versioned, privacy-safe Home Assistant trace contract ===== */
const AA_TRACE_SOURCE = 'home_assistant.trace_ws_v1';
const AA_TRACE_MAX_BYTES = 2 * 1024 * 1024;
const AA_TRACE_MAX_DEPTH = 16;
const AA_TRACE_MAX_STRING_BYTES = 4096;
const AA_TRACE_MAX_OBJECT_FIELDS = 128;
const AA_TRACE_MAX_ARRAY = 4096;
const AA_TRACE_MAX_PATHS = 512;
const AA_TRACE_MAX_ELEMENTS = 4096;
const AA_TRACE_MAX_SELECTED_RUNS = 100;
const AA_TRACE_MAX_GLOBAL_RUNS = 5000;
const AA_TRACE_BANNED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const AA_TRACE_LIST_FIELDS = new Set([
  'last_step', 'run_id', 'state', 'script_execution', 'timestamp', 'domain',
  'item_id', 'not_triggered', 'error', 'trigger'
]);
const AA_TRACE_FULL_FIELDS = new Set([
  ...AA_TRACE_LIST_FIELDS, 'trace', 'config', 'blueprint_inputs', 'context'
]);
const AA_TRACE_LEGACY_FIELDS = new Set([
  'last_step', 'run_id', 'state', 'script_execution', 'timestamp', 'domain',
  'item_id', 'not_triggered', 'error', 'trigger', 'path'
]);
const AA_TRACE_ELEMENT_FIELDS = new Set([
  'path', 'timestamp', 'child_id', 'changed_variables', 'error',
  'template_errors', 'result'
]);
const AA_TRACE_PATH_PATTERN = /^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/;
const AA_TRACE_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/;

function _aaTraceObservedAt(value) {
  if (_aaParseTimestamp(value) !== null) return value;
  return new Date().toISOString();
}

function _aaTraceCapability(status, observedAt, evidence, data) {
  const result = {
    status,
    source: AA_TRACE_SOURCE,
    observed_at: _aaTraceObservedAt(observedAt),
    evidence: evidence || {}
  };
  if (data !== undefined) result.data = data;
  return result;
}

function _aaUtf8Bytes(value, maxBytes = Infinity) {
  let bytes = 0;
  for (let index = 0; index < value.length; index += 1) {
    const codeUnit = value.charCodeAt(index);
    if (codeUnit <= 0x7f) bytes += 1;
    else if (codeUnit <= 0x7ff) bytes += 2;
    else if (codeUnit >= 0xd800 && codeUnit <= 0xdbff) {
      const low = value.charCodeAt(index + 1);
      if (!(low >= 0xdc00 && low <= 0xdfff)) return Infinity;
      bytes += 4;
      index += 1;
    } else if (codeUnit >= 0xdc00 && codeUnit <= 0xdfff) {
      return Infinity;
    } else bytes += 3;
    if (bytes > maxBytes) return Infinity;
  }
  return bytes;
}

function _aaIsPlainObject(value) {
  try {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const proto = Reflect.getPrototypeOf(value);
    if (proto === null) return true;
    if (Reflect.getPrototypeOf(proto) !== null) return false;
    const constructorDescriptor = Reflect.getOwnPropertyDescriptor(proto, 'constructor');
    return Boolean(
      constructorDescriptor && 'value' in constructorDescriptor
      && typeof constructorDescriptor.value === 'function'
      && constructorDescriptor.value.name === 'Object'
    );
  } catch (_error) {
    return false;
  }
}

function _aaInspectTracePayload(value, options = {}) {
  const maxBytes = options.maxBytes || AA_TRACE_MAX_BYTES;
  const maxRootArray = options.maxRootArray || AA_TRACE_MAX_ARRAY;
  const wideObject = options.wideObject || null;
  const wideObjectMaxFields = options.wideObjectMaxFields || AA_TRACE_MAX_OBJECT_FIELDS;
  let bytes = 0;
  const seen = new WeakSet();

  const addBytes = amount => {
    bytes += amount;
    if (!Number.isFinite(bytes) || bytes > maxBytes) throw new Error('trace_payload_limit');
  };

  const visit = (current, depth) => {
    if (depth > AA_TRACE_MAX_DEPTH) throw new Error('trace_depth_limit');
    if (current === null) { addBytes(4); return; }
    if (typeof current === 'string') {
      const length = _aaUtf8Bytes(current, AA_TRACE_MAX_STRING_BYTES);
      if (length > AA_TRACE_MAX_STRING_BYTES) throw new Error('trace_string_limit');
      addBytes(length + 2);
      return;
    }
    if (typeof current === 'number') {
      if (!Number.isFinite(current)) throw new Error('trace_non_finite_number');
      addBytes(16);
      return;
    }
    if (typeof current === 'boolean') { addBytes(5); return; }
    if (typeof current !== 'object') throw new Error('trace_invalid_type');
    if (seen.has(current)) throw new Error('trace_cycle');
    seen.add(current);

    if (Array.isArray(current)) {
      const arrayLimit = depth === 0 ? maxRootArray : AA_TRACE_MAX_ARRAY;
      if (current.length > arrayLimit) throw new Error('trace_array_limit');
      const ownKeys = Reflect.ownKeys(current);
      for (const key of ownKeys) {
        if (key === 'length') continue;
        if (typeof key !== 'string' || !/^\d+$/.test(key)) throw new Error('trace_array_property');
        const descriptor = Reflect.getOwnPropertyDescriptor(current, key);
        if (!descriptor || !descriptor.enumerable || !('value' in descriptor)) throw new Error('trace_accessor');
      }
      addBytes(2);
      for (let index = 0; index < current.length; index += 1) {
        const descriptor = Reflect.getOwnPropertyDescriptor(current, String(index));
        if (!descriptor || !('value' in descriptor)) throw new Error('trace_sparse_array');
        visit(descriptor.value, depth + 1);
      }
      seen.delete(current);
      return;
    }

    if (!_aaIsPlainObject(current)) throw new Error('trace_non_plain_object');
    const ownKeys = Reflect.ownKeys(current);
    const objectLimit = current === wideObject ? wideObjectMaxFields : AA_TRACE_MAX_OBJECT_FIELDS;
    if (ownKeys.length > objectLimit) throw new Error('trace_object_fields_limit');
    addBytes(2);
    for (const key of ownKeys) {
      if (typeof key !== 'string' || AA_TRACE_BANNED_KEYS.has(key)) throw new Error('trace_banned_key');
      const keyBytes = _aaUtf8Bytes(key, AA_TRACE_MAX_STRING_BYTES);
      if (keyBytes > AA_TRACE_MAX_STRING_BYTES) throw new Error('trace_key_limit');
      addBytes(keyBytes + 2);
      const descriptor = Reflect.getOwnPropertyDescriptor(current, key);
      if (!descriptor || !descriptor.enumerable || !('value' in descriptor)) throw new Error('trace_accessor');
      visit(descriptor.value, depth + 1);
    }
    seen.delete(current);
  };

  try {
    visit(value, 0);
    return { ok: true, bytes };
  } catch (_error) {
    return { ok: false, bytes };
  }
}

function _aaHasOnlyFields(value, allowed) {
  return Reflect.ownKeys(value).every(key => typeof key === 'string' && allowed.has(key));
}

function _aaParseTimestamp(value) {
  if (typeof value !== 'string' || !AA_TRACE_TIMESTAMP_PATTERN.test(value)) return null;
  const milliseconds = Date.parse(value);
  return Number.isFinite(milliseconds) ? milliseconds : null;
}

function _aaCompareText(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

function _aaValidateRunTimestamp(timestamp, state) {
  if (!_aaIsPlainObject(timestamp) || !_aaHasOnlyFields(timestamp, new Set(['start', 'finish']))) return null;
  const start = _aaParseTimestamp(timestamp.start);
  const finish = timestamp.finish === null ? null : _aaParseTimestamp(timestamp.finish);
  if (start === null || (timestamp.finish !== null && finish === null)) return null;
  if (state === 'stopped' && finish === null) return null;
  if (finish !== null && finish < start) return null;
  return { start, finish };
}

function _aaValidateRunIdentity(value, expectedItemId, global = false) {
  if (typeof value.run_id !== 'string' || !value.run_id) return null;
  if (value.domain !== 'automation') return null;
  if (typeof value.item_id !== 'string' || !value.item_id) return null;
  if (!global && value.item_id !== expectedItemId) return null;
  if (value.state !== 'running' && value.state !== 'stopped') return null;
  if (value.script_execution !== null && typeof value.script_execution !== 'string') return null;
  const timestamp = _aaValidateRunTimestamp(value.timestamp, value.state);
  return timestamp ? { timestamp } : null;
}

function _aaNormalizeListChecked(payload, options = {}) {
  const observedAt = options.observedAt;
  const expectedItemId = options.expectedItemId;
  const global = options.global === true;
  const maxRuns = global ? AA_TRACE_MAX_GLOBAL_RUNS : AA_TRACE_MAX_SELECTED_RUNS;
  const inspection = _aaInspectTracePayload(payload, { maxRootArray: maxRuns });
  if (!inspection.ok || !Array.isArray(payload) || payload.length > maxRuns
    || (!global && typeof expectedItemId !== 'string')) {
    return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/list', error_code: 'malformed' });
  }
  const runs = [];
  for (const value of payload) {
    if (!_aaIsPlainObject(value) || !_aaHasOnlyFields(value, AA_TRACE_LIST_FIELDS)) {
      return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/list', error_code: 'malformed' });
    }
    const identity = _aaValidateRunIdentity(value, expectedItemId, global);
    if (!identity) return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/list', error_code: 'malformed' });
    if (value.not_triggered !== undefined && typeof value.not_triggered !== 'boolean') {
      return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/list', error_code: 'malformed' });
    }
    runs.push({
      run_id: value.run_id,
      item_id: value.item_id,
      run_state: value.state,
      script_execution: value.script_execution,
      kind: value.not_triggered === true ? 'non_execution' : 'execution',
      started_at: value.timestamp.start,
      finished_at: value.timestamp.finish,
      run_duration_ms: identity.timestamp.finish === null
        ? null : identity.timestamp.finish - identity.timestamp.start
    });
  }
  runs.sort((left, right) => {
    const timeDelta = _aaParseTimestamp(right.started_at) - _aaParseTimestamp(left.started_at);
    return timeDelta || _aaCompareText(left.run_id, right.run_id);
  });
  const status = runs.length ? 'available' : 'no_data';
  return _aaTraceCapability(status, observedAt, {
    endpoint: 'trace/list',
    schema: 'ha-trace-list-v1',
    run_count: runs.length
  }, { runs });
}

function _aaNormalizeList(payload, options = {}) {
  try {
    return _aaNormalizeListChecked(payload, options);
  } catch (_error) {
    return _aaTraceCapability('malformed', options.observedAt, {
      endpoint: 'trace/list', error_code: 'malformed'
    });
  }
}

function _aaTraceElementStatus(value) {
  if (Object.hasOwn(value, 'error') || (Array.isArray(value.template_errors) && value.template_errors.length)) return 'error';
  if (_aaIsPlainObject(value.changed_variables) && Reflect.ownKeys(value.changed_variables).length) return 'changed';
  if (value.result === false) return 'skipped';
  return 'pass';
}

function _aaNormalizeFullChecked(payload, options = {}) {
  const observedAt = options.observedAt;
  const expectedItemId = options.expectedItemId;
  if (!_aaIsPlainObject(payload) || typeof expectedItemId !== 'string') {
    return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
  }
  const isV1 = Object.hasOwn(payload, 'trace');
  const isLegacy = Object.hasOwn(payload, 'path');
  if (isV1 === isLegacy) return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
  const traceDescriptor = isV1 ? Reflect.getOwnPropertyDescriptor(payload, 'trace') : null;
  const wideObject = traceDescriptor && 'value' in traceDescriptor ? traceDescriptor.value : null;
  const inspection = _aaInspectTracePayload(payload, {
    wideObject,
    wideObjectMaxFields: AA_TRACE_MAX_PATHS
  });
  if (!inspection.ok) {
    return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
  }
  const allowed = isV1 ? AA_TRACE_FULL_FIELDS : AA_TRACE_LEGACY_FIELDS;
  if (!_aaHasOnlyFields(payload, allowed)) {
    return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
  }
  const identity = _aaValidateRunIdentity(payload, expectedItemId);
  if (!identity) return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
  if (payload.not_triggered !== undefined && typeof payload.not_triggered !== 'boolean') {
    return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
  }

  const rawNodes = [];
  if (isV1) {
    if (!_aaIsPlainObject(payload.trace)) return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
    const paths = Reflect.ownKeys(payload.trace);
    if (paths.length > AA_TRACE_MAX_PATHS) return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
    for (const path of paths) {
      if (typeof path !== 'string' || !AA_TRACE_PATH_PATTERN.test(path)) {
        return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
      }
      const values = payload.trace[path];
      if (!Array.isArray(values)) return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
      for (let ordinal = 0; ordinal < values.length; ordinal += 1) {
        if (rawNodes.length >= AA_TRACE_MAX_ELEMENTS) {
          return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
        }
        rawNodes.push({ value: values[ordinal], path, ordinal });
      }
    }
  } else {
    if (!Array.isArray(payload.path)) return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
    const ordinalByPath = new Map();
    for (const value of payload.path) {
      if (rawNodes.length >= AA_TRACE_MAX_ELEMENTS) {
        return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
      }
      const path = value?.path;
      const ordinal = ordinalByPath.get(path) || 0;
      ordinalByPath.set(path, ordinal + 1);
      rawNodes.push({ value, path, ordinal });
    }
  }
  if (rawNodes.length > AA_TRACE_MAX_ELEMENTS) return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });

  const nodes = [];
  for (const raw of rawNodes) {
    const value = raw.value;
    if (!_aaIsPlainObject(value) || !_aaHasOnlyFields(value, AA_TRACE_ELEMENT_FIELDS)) {
      return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
    }
    if (value.path !== raw.path || !AA_TRACE_PATH_PATTERN.test(raw.path)) {
      return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
    }
    const timestamp = _aaParseTimestamp(value.timestamp);
    if (timestamp === null || timestamp < identity.timestamp.start
      || (identity.timestamp.finish !== null && timestamp > identity.timestamp.finish)) {
      return _aaTraceCapability('malformed', observedAt, { endpoint: 'trace/get', error_code: 'malformed' });
    }
    nodes.push({
      path: raw.path,
      ordinal: raw.ordinal,
      status: _aaTraceElementStatus(value),
      offset_ms: timestamp - identity.timestamp.start,
      _timestamp: timestamp
    });
  }
  nodes.sort((left, right) => left._timestamp - right._timestamp
    || _aaCompareText(left.path, right.path) || left.ordinal - right.ordinal);
  for (const node of nodes) delete node._timestamp;
  const schema = isV1 ? 'ha-trace-v1' : 'ha-trace-legacy-path-v0';
  return _aaTraceCapability('available', observedAt, {
    endpoint: 'trace/get',
    schema,
    node_count: nodes.length,
    run_state: payload.state
  }, {
    run_id: payload.run_id,
    item_id: payload.item_id,
    run_state: payload.state,
    kind: payload.not_triggered === true ? 'non_execution' : 'execution',
    run_duration_ms: identity.timestamp.finish === null
      ? null : identity.timestamp.finish - identity.timestamp.start,
    nodes
  });
}

function _aaNormalizeFull(payload, options = {}) {
  try {
    return _aaNormalizeFullChecked(payload, options);
  } catch (_error) {
    return _aaTraceCapability('malformed', options.observedAt, {
      endpoint: 'trace/get', error_code: 'malformed'
    });
  }
}

function _aaClassifyTraceError(error, options = {}) {
  let code = null;
  if (error && (typeof error === 'object' || typeof error === 'function')) {
    try {
      const descriptor = Reflect.getOwnPropertyDescriptor(error, 'code');
      if (descriptor && 'value' in descriptor && typeof descriptor.value === 'string') code = descriptor.value;
    } catch (_ignored) { /* Uninspectable errors remain unavailable. */ }
  }
  const status = code === 'unauthorized' ? 'permission_denied'
    : code === 'not_found' ? 'no_data' : 'unavailable';
  return _aaTraceCapability(status, options.observedAt, {
    endpoint: options.endpoint || 'trace',
    error_code: code === 'unauthorized' || code === 'not_found' ? code : 'unavailable'
  });
}

function _aaAbortedCapability(endpoint, observedAt) {
  return _aaTraceCapability('aborted', observedAt, { endpoint, error_code: 'aborted' });
}

function _aaIsAbortMarker(error) {
  if (!_aaIsPlainObject(error)) return false;
  try {
    const descriptor = Reflect.getOwnPropertyDescriptor(error, '__aaTraceAborted');
    return Boolean(descriptor && 'value' in descriptor && descriptor.value === true);
  } catch (_ignored) {
    return false;
  }
}

function _aaAbortRace(promise, signal) {
  if (!signal) return Promise.resolve(promise);
  if (signal.aborted) return Promise.reject({ __aaTraceAborted: true });
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = callback => value => {
      if (settled) return;
      settled = true;
      signal.removeEventListener('abort', onAbort);
      callback(value);
    };
    const onAbort = finish(reject);
    signal.addEventListener('abort', onAbort, { once: true });
    Promise.resolve(promise).then(finish(resolve), finish(reject));
  }).catch(error => {
    if (signal.aborted) throw { __aaTraceAborted: true };
    throw error;
  });
}

function _aaRoleCapability(hass, endpoint, observedAt) {
  if (!hass || !hass.user || typeof hass.user.is_admin !== 'boolean') {
    return _aaTraceCapability('unknown_role', observedAt, { endpoint, error_code: 'unknown_role' });
  }
  if (hass.user.is_admin !== true) {
    return _aaTraceCapability('permission_denied', observedAt, { endpoint, error_code: 'admin_required' });
  }
  return null;
}

async function _aaRequestTraceList(options = {}) {
  const endpoint = 'trace/list';
  const denied = _aaRoleCapability(options.hass, endpoint, options.observedAt);
  if (denied) return denied;
  if (options.signal?.aborted) return _aaAbortedCapability(endpoint, options.observedAt);
  try {
    const request = { type: 'trace/list', domain: 'automation' };
    if (options.global !== true) request.item_id = options.itemId;
    const payload = await _aaAbortRace(options.hass.callWS(request), options.signal);
    if (options.signal?.aborted) return _aaAbortedCapability(endpoint, options.observedAt);
    return _aaNormalizeList(payload, {
      expectedItemId: options.itemId,
      observedAt: options.observedAt,
      global: options.global === true
    });
  } catch (error) {
    if (options.signal?.aborted || _aaIsAbortMarker(error)) {
      return _aaAbortedCapability(endpoint, options.observedAt);
    }
    return _aaClassifyTraceError(error, { endpoint, observedAt: options.observedAt });
  }
}

async function _aaRequestServerSummary(options = {}) {
  const endpoint = 'ha_automation_analyzer/summary';
  const denied = _aaRoleCapability(options.hass, endpoint, options.observedAt);
  if (denied) return denied;
  if (options.signal?.aborted) return _aaAbortedCapability(endpoint, options.observedAt);
  try {
    const result = await _aaAbortRace(options.hass.callWS({ type: endpoint }), options.signal);
    if (options.signal?.aborted) return _aaAbortedCapability(endpoint, options.observedAt);
    const count = value => Number.isInteger(value) && value >= 0 && value <= AA_TRACE_MAX_GLOBAL_RUNS;
    const byAutomation = result?.by_automation;
    const daily = result?.daily_counts;
    const durations = result?.durations_ms;
    const truncated = result?.truncated === true;
    if (result?.truncated !== undefined && typeof result.truncated !== 'boolean') {
      return _aaTraceCapability('malformed', options.observedAt, { endpoint, error_code: 'malformed' });
    }
    const totalRuns = truncated ? result.total_run_count : result?.run_count;
    if (truncated && !(Number.isInteger(totalRuns) && totalRuns > result.run_count
      && Number.isInteger(result.run_limit) && result.run_limit >= result.run_count)) {
      return _aaTraceCapability('malformed', options.observedAt, { endpoint, error_code: 'malformed' });
    }
    if (result?.schema !== 'aa-trace-summary-v1' || !count(result.run_count)
      || !count(result.execution_count) || result.execution_count > result.run_count
      || !_aaIsPlainObject(byAutomation) || Object.keys(byAutomation).length > AA_TRACE_MAX_GLOBAL_RUNS
      || !Array.isArray(daily) || daily.length !== 14
      || !Array.isArray(durations) || durations.length > AA_TRACE_MAX_GLOBAL_RUNS
      || !durations.every(value => Number.isInteger(value) && value >= 0 && value < 300000)
      || !daily.every(row => _aaIsPlainObject(row) && /^\d{4}-\d{2}-\d{2}$/.test(row.date) && count(row.count))
      || !Object.entries(byAutomation).every(([id, row]) => typeof id === 'string' && id.length > 0 && id.length <= 255
        && _aaIsPlainObject(row) && count(row.trace_count) && count(row.today_count) && count(row.error_count)
        && row.today_count <= row.trace_count && row.error_count <= row.trace_count
        && (row.avg_execution_ms === null || Number.isInteger(row.avg_execution_ms) && row.avg_execution_ms >= 0 && row.avg_execution_ms < 300000))) {
      return _aaTraceCapability('malformed', options.observedAt, { endpoint, error_code: 'malformed' });
    }
    return {
      status: result.execution_count ? 'available' : 'no_data',
      source: 'home_assistant.aa_trace_summary_v1',
      observed_at: _aaTraceObservedAt(options.observedAt),
      evidence: { endpoint, schema: result.schema, run_count: result.run_count, truncated, total_run_count: totalRuns, run_limit: truncated ? result.run_limit : null },
      data: { summary: result }
    };
  } catch (error) {
    if (options.signal?.aborted || _aaIsAbortMarker(error)) return _aaAbortedCapability(endpoint, options.observedAt);
    return _aaClassifyTraceError(error, { endpoint, observedAt: options.observedAt });
  }
}

async function _aaRequestFullTrace(options = {}) {
  const endpoint = 'trace/get';
  const denied = _aaRoleCapability(options.hass, endpoint, options.observedAt);
  if (denied) return denied;
  if (options.signal?.aborted) return _aaAbortedCapability(endpoint, options.observedAt);
  try {
    const payload = await _aaAbortRace(options.hass.callWS({
      type: 'trace/get', domain: 'automation', item_id: options.itemId, run_id: options.runId
    }), options.signal);
    if (options.signal?.aborted) return _aaAbortedCapability(endpoint, options.observedAt);
    return _aaNormalizeFull(payload, {
      expectedItemId: options.itemId,
      observedAt: options.observedAt
    });
  } catch (error) {
    if (options.signal?.aborted || _aaIsAbortMarker(error)) {
      return _aaAbortedCapability(endpoint, options.observedAt);
    }
    return _aaClassifyTraceError(error, { endpoint, observedAt: options.observedAt });
  }
}

async function _aaRequestLatestTrace(options = {}) {
  const listed = await _aaRequestTraceList(options);
  if (listed.status !== 'available') return listed;
  const latest = listed.data.runs.find(run => run.kind === 'execution');
  if (!latest) return _aaTraceCapability('no_data', options.observedAt, {
    endpoint: 'trace/get', error_code: 'no_execution_trace'
  });
  if (options.signal?.aborted) return _aaAbortedCapability('trace/get', options.observedAt);
  return _aaRequestFullTrace({ ...options, runId: latest.run_id });
}

function _aaIsNormalizedRunSummary(run) {
  return _aaIsPlainObject(run)
    && _aaHasOnlyFields(run, new Set([
      'run_id', 'item_id', 'run_state', 'script_execution', 'kind',
      'started_at', 'finished_at', 'run_duration_ms'
    ]))
    && typeof run.run_id === 'string' && Boolean(run.run_id)
    && typeof run.item_id === 'string' && Boolean(run.item_id)
    && (run.run_state === 'running' || run.run_state === 'stopped')
    && (run.script_execution === null || typeof run.script_execution === 'string')
    && (run.kind === 'execution' || run.kind === 'non_execution')
    && _aaParseTimestamp(run.started_at) !== null
    && (run.finished_at === null || _aaParseTimestamp(run.finished_at) !== null)
    && (run.run_duration_ms === null
      || (Number.isFinite(run.run_duration_ms) && run.run_duration_ms >= 0));
}

function _aaPaginateTraceRuns(runs, options = {}) {
  const observedAt = options.observedAt;
  let validRuns = false;
  try {
    validRuns = _aaInspectTracePayload(runs, { maxRootArray: AA_TRACE_MAX_GLOBAL_RUNS }).ok
      && Array.isArray(runs) && runs.length <= AA_TRACE_MAX_GLOBAL_RUNS
      && runs.every(_aaIsNormalizedRunSummary);
  } catch (_error) {}
  if (!validRuns || !Number.isInteger(options.limit)
    || options.limit < 1 || options.limit > 50) {
    return _aaTraceCapability('malformed', observedAt, { endpoint: 'local/page', error_code: 'malformed' });
  }
  let offset = 0;
  if (options.cursor !== null && options.cursor !== undefined) {
    const match = /^aatc1\.(0|[1-9]\d*)$/.exec(options.cursor);
    if (!match) return _aaTraceCapability('malformed', observedAt, { endpoint: 'local/page', error_code: 'invalid_cursor' });
    offset = Number(match[1]);
    if (!Number.isSafeInteger(offset) || offset >= runs.length) {
      return _aaTraceCapability('malformed', observedAt, { endpoint: 'local/page', error_code: 'invalid_cursor' });
    }
  }
  const items = runs.slice(offset, offset + options.limit);
  const nextOffset = offset + items.length;
  const nextCursor = nextOffset < runs.length ? `aatc1.${nextOffset}` : null;
  return _aaTraceCapability('available', observedAt, {
    endpoint: 'local/page', schema: 'aatc1', item_count: items.length
  }, { items, next_cursor: nextCursor });
}

function _aaIsComparableTraceData(data) {
  if (!_aaIsPlainObject(data) || !_aaInspectTracePayload(data).ok
    || !_aaHasOnlyFields(data, new Set([
      'run_id', 'item_id', 'run_state', 'kind', 'run_duration_ms', 'nodes'
    ]))
    || typeof data.run_id !== 'string' || !data.run_id
    || typeof data.item_id !== 'string' || !data.item_id
    || (data.run_state !== 'running' && data.run_state !== 'stopped')
    || (data.kind !== 'execution' && data.kind !== 'non_execution')
    || !(data.run_duration_ms === null
      || (Number.isFinite(data.run_duration_ms) && data.run_duration_ms >= 0))
    || !Array.isArray(data.nodes)) return false;
  return data.nodes.every(node => _aaIsPlainObject(node)
    && _aaHasOnlyFields(node, new Set(['path', 'ordinal', 'status', 'offset_ms']))
    && typeof node.path === 'string' && AA_TRACE_PATH_PATTERN.test(node.path)
    && Number.isInteger(node.ordinal) && node.ordinal >= 0
    && ['pass', 'error', 'changed', 'skipped'].includes(node.status)
    && Number.isFinite(node.offset_ms) && node.offset_ms >= 0);
}

function _aaCompareTraceRuns(baseline, current, options = {}) {
  const observedAt = options.observedAt;
  if (!_aaIsComparableTraceData(baseline) || !_aaIsComparableTraceData(current)) {
    return _aaTraceCapability('malformed', observedAt, { endpoint: 'local/compare', error_code: 'malformed' });
  }
  if (baseline.kind !== 'execution' || current.kind !== 'execution') {
    return _aaTraceCapability('no_data', observedAt, {
      endpoint: 'local/compare', error_code: 'non_execution_trace'
    });
  }
  const minimumDelta = Number.isFinite(options.minimumDeltaMs) ? Math.max(0, options.minimumDeltaMs) : 20;
  const minimumRatio = Number.isFinite(options.minimumRatio) ? Math.max(1, options.minimumRatio) : 1.25;
  const baselineByKey = new Map(baseline.nodes.map(node => [`${node.path}#${node.ordinal}`, node]));
  const currentByKey = new Map(current.nodes.map(node => [`${node.path}#${node.ordinal}`, node]));
  const categories = { added: [], removed: [], reached_later: [], reached_earlier: [], unchanged: [] };
  const allKeys = [...new Set([...baselineByKey.keys(), ...currentByKey.keys()])].sort((leftKey, rightKey) => {
    const left = baselineByKey.get(leftKey) || currentByKey.get(leftKey);
    const right = baselineByKey.get(rightKey) || currentByKey.get(rightKey);
    return _aaCompareText(left.path, right.path) || left.ordinal - right.ordinal;
  });
  for (const key of allKeys) {
    const before = baselineByKey.get(key);
    const after = currentByKey.get(key);
    if (!before) { categories.added.push({ path: after.path, ordinal: after.ordinal }); continue; }
    if (!after) { categories.removed.push({ path: before.path, ordinal: before.ordinal }); continue; }
    const delta = after.offset_ms - before.offset_ms;
    const ratio = before.offset_ms === 0 ? (after.offset_ms === 0 ? 1 : Infinity) : after.offset_ms / before.offset_ms;
    const item = { path: after.path, ordinal: after.ordinal, delta_ms: delta };
    if (delta >= minimumDelta && ratio >= minimumRatio) categories.reached_later.push(item);
    else if (delta <= -minimumDelta && (ratio <= 1 / minimumRatio || after.offset_ms === 0)) categories.reached_earlier.push(item);
    else categories.unchanged.push(item);
  }
  let runClassification = 'unchanged';
  let runDelta = null;
  if (baseline.run_duration_ms !== null && current.run_duration_ms !== null) {
    runDelta = current.run_duration_ms - baseline.run_duration_ms;
    const ratio = baseline.run_duration_ms === 0
      ? (current.run_duration_ms === 0 ? 1 : Infinity)
      : current.run_duration_ms / baseline.run_duration_ms;
    if (runDelta >= minimumDelta && ratio >= minimumRatio) runClassification = 'slower';
    else if (runDelta <= -minimumDelta && (ratio <= 1 / minimumRatio || current.run_duration_ms === 0)) runClassification = 'faster';
  }
  return _aaTraceCapability('available', observedAt, {
    endpoint: 'local/compare', schema: 'ha-trace-comparison-v1', node_count: allKeys.length
  }, {
    run: { classification: runClassification, delta_ms: runDelta },
    nodes: categories
  });
}

function _aaIsDiagnosticTraceCapability(capability) {
  if (!_aaIsPlainObject(capability) || !_aaInspectTracePayload(capability).ok
    || !_aaHasOnlyFields(capability, new Set(['status', 'source', 'observed_at', 'evidence', 'data']))
    || capability.status !== 'available' || capability.source !== AA_TRACE_SOURCE
    || !_aaIsPlainObject(capability.evidence)
    || !_aaHasOnlyFields(capability.evidence, new Set(['endpoint', 'schema', 'node_count', 'run_state']))
    || capability.evidence.endpoint !== 'trace/get'
    || (capability.evidence.schema !== 'ha-trace-v1'
      && capability.evidence.schema !== 'ha-trace-legacy-path-v0')
    || !_aaIsPlainObject(capability.data)
    || !_aaHasOnlyFields(capability.data, new Set([
      'run_id', 'item_id', 'run_state', 'kind', 'run_duration_ms', 'nodes'
    ]))
    || typeof capability.data.run_id !== 'string' || !capability.data.run_id
    || typeof capability.data.item_id !== 'string' || !capability.data.item_id
    || (capability.data.run_state !== 'running' && capability.data.run_state !== 'stopped')
    || (capability.data.kind !== 'execution' && capability.data.kind !== 'non_execution')
    || !(capability.data.run_duration_ms === null
      || (Number.isFinite(capability.data.run_duration_ms) && capability.data.run_duration_ms >= 0))
    || !Array.isArray(capability.data.nodes)) return false;
  return capability.data.nodes.every(node => _aaIsPlainObject(node)
    && _aaHasOnlyFields(node, new Set(['path', 'ordinal', 'status', 'offset_ms']))
    && typeof node.path === 'string' && AA_TRACE_PATH_PATTERN.test(node.path)
    && Number.isInteger(node.ordinal) && node.ordinal >= 0
    && ['pass', 'error', 'changed', 'skipped'].includes(node.status)
    && Number.isFinite(node.offset_ms) && node.offset_ms >= 0);
}

function _aaIsDiagnosticComparison(comparison) {
  if (comparison === null || comparison === undefined) return true;
  if (!_aaIsPlainObject(comparison) || !_aaInspectTracePayload(comparison).ok
    || !_aaHasOnlyFields(comparison, new Set(['status', 'source', 'observed_at', 'evidence', 'data']))
    || comparison.status !== 'available' || comparison.source !== AA_TRACE_SOURCE
    || !_aaIsPlainObject(comparison.evidence)
    || !_aaHasOnlyFields(comparison.evidence, new Set(['endpoint', 'schema', 'node_count']))
    || comparison.evidence.endpoint !== 'local/compare'
    || comparison.evidence.schema !== 'ha-trace-comparison-v1'
    || !_aaIsPlainObject(comparison.data)
    || !_aaHasOnlyFields(comparison.data, new Set(['run', 'nodes']))
    || !_aaIsPlainObject(comparison.data.run)
    || !_aaHasOnlyFields(comparison.data.run, new Set(['classification', 'delta_ms']))
    || !['slower', 'faster', 'unchanged'].includes(comparison.data.run.classification)
    || !(comparison.data.run.delta_ms === null || Number.isFinite(comparison.data.run.delta_ms))
    || !_aaIsPlainObject(comparison.data.nodes)
    || !_aaHasOnlyFields(comparison.data.nodes, new Set([
      'added', 'removed', 'reached_later', 'reached_earlier', 'unchanged'
    ]))) return false;
  return ['added', 'removed', 'reached_later', 'reached_earlier', 'unchanged'].every(category => {
    const values = comparison.data.nodes[category];
    return Array.isArray(values) && values.every(node => _aaIsPlainObject(node)
      && _aaHasOnlyFields(node, new Set(['path', 'ordinal', 'delta_ms']))
      && typeof node.path === 'string' && AA_TRACE_PATH_PATTERN.test(node.path)
      && Number.isInteger(node.ordinal) && node.ordinal >= 0
      && (!Object.hasOwn(node, 'delta_ms') || Number.isFinite(node.delta_ms)));
  });
}

function _aaBuildDiagnostic(options = {}) {
  const capability = options.capability;
  const comparison = options.comparison;
  let valid = false;
  try {
    valid = _aaIsDiagnosticTraceCapability(capability) && _aaIsDiagnosticComparison(comparison);
  } catch (_error) {
    valid = false;
  }
  const data = valid ? capability.data : null;
  if (!data) {
    return { schema: 'ha-automation-analyzer-diagnostic-v1', generated_at: _aaTraceObservedAt(options.generatedAt), status: 'unavailable' };
  }
  const diagnostic = {
    schema: 'ha-automation-analyzer-diagnostic-v1',
    generated_at: _aaTraceObservedAt(options.generatedAt),
    capability: {
      status: capability.status,
      source: capability.source,
      schema: capability.evidence?.schema || null
    },
    run: {
      alias: 'run_001',
      state: data.run_state,
      kind: data.kind,
      duration_ms: data.run_duration_ms,
      nodes: data.nodes.map(node => ({
        path: node.path,
        ordinal: node.ordinal,
        status: node.status,
        offset_ms: node.offset_ms
      }))
    }
  };
  if (comparison?.status === 'available') {
    diagnostic.comparison = {
      run: {
        classification: comparison.data.run.classification,
        delta_ms: comparison.data.run.delta_ms
      },
      nodes: Object.fromEntries(
        ['added', 'removed', 'reached_later', 'reached_earlier', 'unchanged'].map(category => [
          category,
          comparison.data.nodes[category].map(node => ({
            path: node.path,
            ordinal: node.ordinal,
            ...(Object.hasOwn(node, 'delta_ms') ? { delta_ms: node.delta_ms } : {})
          }))
        ])
      )
    };
  }
  return diagnostic;
}

function _aaDownloadDiagnostic(diagnostic, adapters = {}) {
  const windowAdapter = adapters.window || window;
  const documentAdapter = adapters.document || document;
  const payload = JSON.stringify(diagnostic, null, 2) + '\n';
  const blob = new windowAdapter.Blob([payload], { type: 'application/json' });
  const url = windowAdapter.URL.createObjectURL(blob);
  try {
    const anchor = documentAdapter.createElement('a');
    anchor.href = url;
    anchor.download = 'ha-automation-analyzer-diagnostic.json';
    anchor.rel = 'noopener';
    anchor.click();
  } finally {
    windowAdapter.URL.revokeObjectURL(url);
  }
}

const AA_TRACE_CONTRACT = Object.freeze({
  normalizeList: _aaNormalizeList,
  normalizeFull: _aaNormalizeFull,
  paginate: _aaPaginateTraceRuns,
  compare: _aaCompareTraceRuns,
  classifyError: _aaClassifyTraceError,
  requestList: _aaRequestTraceList,
  requestFull: _aaRequestFullTrace,
  requestLatest: _aaRequestLatestTrace,
  buildDiagnostic: _aaBuildDiagnostic,
  downloadDiagnostic: _aaDownloadDiagnostic
});

/* ===== HA Tools split — inline shared infrastructure ===== */
// Bento Design System CSS (inline copy — keeps tool standalone)
const HA_AUTOMATION_ANALYZER_BENTO_CSS = `
/* ═══════════════════════════════════════════════
   HA Tools — Bento Design System v2.0 (Premium)
   ═══════════════════════════════════════════════ */

/* keyboard a11y */
:focus-visible { outline: 2px solid var(--bento-primary, #6366f1); outline-offset: 2px; border-radius: 3px; }

:host {
  /* Brand palette — diamond top, gradient-friendly */
  --bento-primary: #6366f1;
  --bento-primary-2: #8b5cf6;
  --bento-primary-3: #ec4899;
  --bento-primary-hover: #4f46e5;
  --bento-primary-light: rgba(99, 102, 241, 0.08);
  --bento-primary-glow: rgba(99, 102, 241, 0.35);
  --bento-success: #10B981;
  --bento-success-light: rgba(16, 185, 129, 0.10);
  --bento-success-border: rgba(16, 185, 129, 0.25);
  --bento-error: #EF4444;
  --bento-error-light: rgba(239, 68, 68, 0.10);
  --bento-error-border: rgba(239, 68, 68, 0.25);
  --bento-warning: #F59E0B;
  --bento-warning-light: rgba(245, 158, 11, 0.10);
  --bento-warning-border: rgba(245, 158, 11, 0.25);
  --bento-info: #06b6d4;
  --bento-info-light: rgba(6, 182, 212, 0.10);
  --bento-info-border: rgba(6, 182, 212, 0.25);

  /* Theme */
  --bento-bg:     var(--primary-background-color, #fafaf9);
  --bento-bg-2:   var(--card-background-color, #f5f5f4);
  --bento-card:   var(--card-background-color, #ffffff);
  --bento-glass:  rgba(255, 255, 255, 0.7);
  --bento-border: var(--divider-color, #e7e5e4);
  --bento-border-strong: rgba(0, 0, 0, 0.08);
  --bento-text:           var(--primary-text-color,   #0c0a09);
  --bento-text-secondary: var(--secondary-text-color, #57534e);
  --bento-text-muted:     var(--disabled-text-color,  #a8a29e);

  /* Radii */
  --bento-radius-xs: 8px;
  --bento-radius-sm: 12px;
  --bento-radius-md: 18px;
  --bento-radius-lg: 24px;
  --bento-radius-pill: 999px;

  /* Shadows — modern, layered */
  --bento-shadow-sm: 0 1px 2px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.02);
  --bento-shadow-md: 0 4px 12px rgba(0,0,0,0.05), 0 2px 6px rgba(0,0,0,0.03);
  --bento-shadow-lg: 0 24px 48px -12px rgba(0,0,0,0.10), 0 12px 24px -8px rgba(0,0,0,0.05);
  --bento-shadow-glow: 0 0 0 1px rgba(99,102,241,0.15), 0 8px 32px -8px rgba(99,102,241,0.25);

  /* Gradients */
  --bento-grad-primary: linear-gradient(135deg, #6366f1, #8b5cf6);
  --bento-grad-rainbow: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%);
  --bento-grad-success: linear-gradient(135deg, #10b981, #34d399);
  --bento-grad-error:   linear-gradient(135deg, #ef4444, #f87171);
  --bento-grad-warning: linear-gradient(135deg, #f59e0b, #fbbf24);

  /* Motion */
  --bento-trans-fast: 0.15s cubic-bezier(0.4, 0, 0.2, 1);
  --bento-trans:      0.25s cubic-bezier(0.4, 0, 0.2, 1);
  --bento-trans-slow: 0.4s cubic-bezier(0.4, 0, 0.2, 1);

  /* Typography */
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif;
  font-feature-settings: "cv11" 1, "ss01" 1;
  letter-spacing: -0.01em;
  display: block;
  color: var(--bento-text);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* ── Dark mode ───────────────────────────────── */
:host(.bento-dark) {
    --bento-bg:     var(--primary-background-color, #0a0a0f);
    --bento-bg-2:   var(--card-background-color,    #111119);
    --bento-card:   var(--card-background-color,    #16161f);
    --bento-glass:  rgba(22, 22, 31, 0.7);
    --bento-border: var(--divider-color,            #27272f);
    --bento-border-strong: rgba(255, 255, 255, 0.08);
    --bento-text:           var(--primary-text-color,   #fafaf9);
    --bento-text-secondary: var(--secondary-text-color, #d6d3d1);
    --bento-text-muted:     var(--disabled-text-color,  #78716c);
    --bento-primary:        #818cf8;
    --bento-primary-2:      #a78bfa;
    --bento-primary-3:      #f472b6;
    --bento-primary-light:  rgba(129, 140, 248, 0.12);
    --bento-primary-glow:   rgba(129, 140, 248, 0.45);
    --bento-success: #34d399;
    --bento-success-light:  rgba(52, 211, 153, 0.12);
    --bento-success-border: rgba(52, 211, 153, 0.30);
    --bento-error:   #f87171;
    --bento-error-light:    rgba(248, 113, 113, 0.12);
    --bento-error-border:   rgba(248, 113, 113, 0.30);
    --bento-warning: #fbbf24;
    --bento-warning-light:  rgba(251, 191, 36, 0.12);
    --bento-warning-border: rgba(251, 191, 36, 0.30);
    --bento-info:    #22d3ee;
    --bento-info-light:     rgba(34, 211, 238, 0.12);
    --bento-info-border:    rgba(34, 211, 238, 0.30);
    --bento-shadow-sm: 0 1px 2px rgba(0,0,0,0.4);
    --bento-shadow-md: 0 4px 12px rgba(0,0,0,0.4), 0 2px 6px rgba(0,0,0,0.2);
    --bento-shadow-lg: 0 24px 48px -12px rgba(0,0,0,0.6), 0 12px 24px -8px rgba(0,0,0,0.3);
    --bento-shadow-glow: 0 0 0 1px rgba(129,140,248,0.2), 0 8px 32px -8px rgba(129,140,248,0.5);
    --bento-grad-primary: linear-gradient(135deg, #818cf8, #a78bfa);
    --bento-grad-rainbow: linear-gradient(135deg, #818cf8, #a78bfa 50%, #f472b6);
    color-scheme: dark !important;
  }
:host(.bento-dark) .card, :host(.bento-dark) .card-container, :host(.bento-dark) .main-card, :host(.bento-dark) .panel-card {
    background: var(--bento-card) !important; color: var(--bento-text) !important; border-color: var(--bento-border) !important;
  }
:host(.bento-dark) input, :host(.bento-dark) select, :host(.bento-dark) textarea { background: var(--bento-bg-2); color: var(--bento-text); border-color: var(--bento-border); }
:host(.bento-dark) table th { background: var(--bento-bg-2); color: var(--bento-text-secondary); border-color: var(--bento-border); }
:host(.bento-dark) table td { color: var(--bento-text); border-color: var(--bento-border); }
:host(.bento-dark) pre, :host(.bento-dark) code { background: #1e1e2e !important; color: #e2e8f0 !important; }

/* ── Reset & motion preferences ──────────────── */
* { box-sizing: border-box; }
@media (prefers-reduced-motion: reduce) { * { animation-duration: 0s !important; transition-duration: 0s !important; } }

/* ── Main Card Wrapper ───────────────────────── */
.card {
  background: var(--bento-card);
  border: 1px solid var(--bento-border);
  border-radius: var(--bento-radius-md);
  box-shadow: var(--bento-shadow-md);
  color: var(--bento-text);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  position: relative;
  transition: box-shadow var(--bento-trans), border-color var(--bento-trans);
}

/* ── Header ──────────────────────────────────── */
.header {
  padding: 20px 24px 0;
  display: flex; align-items: center; gap: 12px;
}
.header-icon { font-size: 24px; }
.header-title {
  font-size: 18px; font-weight: 700; letter-spacing: -0.02em;
  color: var(--bento-text);
}
.header-badge {
  margin-left: auto;
  background: var(--bento-grad-primary); color: #fff;
  font-size: 11px; padding: 4px 10px; border-radius: var(--bento-radius-pill);
  font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase;
  box-shadow: 0 4px 14px -2px var(--bento-primary-glow);
}
.content { padding: 20px 24px 24px; }

/* ── Tabs (modern pill style) ────────────────── */
.tabs, .tab-bar, .tab-nav, .tab-header {
  display: flex !important; gap: 4px !important;
  padding: 4px !important;
  background: var(--bento-bg-2) !important;
  border-radius: var(--bento-radius-pill) !important;
  margin-bottom: 20px !important;
  overflow: visible !important;
  -webkit-overflow-scrolling: touch !important;
  flex-wrap: wrap !important; border-bottom: 0 !important;
  width: 100%; max-width: 100%; box-sizing: border-box;
}
.tab, .tab-btn, .tab-button, .dtab {
  padding: 8px 16px !important;
  border: none !important; background: transparent !important; cursor: pointer !important;
  font-size: 13px !important; font-weight: 600 !important;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, system-ui, sans-serif !important;
  color: var(--bento-text-secondary) !important;
  border-radius: var(--bento-radius-pill) !important;
  margin-bottom: 0 !important;
  transition: all var(--bento-trans) !important;
  white-space: nowrap !important; flex: 1 1 auto !important; text-align: center !important; min-height: 40px !important;
  letter-spacing: -0.005em !important;
}
.tab:hover, .tab-btn:hover, .tab-button:hover, .dtab:hover {
  color: var(--bento-text) !important;
  background: var(--bento-card) !important;
}
.tab.active, .tab-btn.active, .tab-button.active, .dtab.active {
  background: var(--bento-card) !important;
  color: var(--bento-primary) !important;
  box-shadow: var(--bento-shadow-sm) !important;
  font-weight: 700 !important;
}
.tab-content { display: block; }
.tab-content.active { animation: bentoFadeIn 0.35s cubic-bezier(0.4, 0, 0.2, 1); }
@keyframes bentoFadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ── Stat / KPI cards (premium) ──────────────── */
.stat-card, .stat-item, .metric-card, .kpi-card {
  background: var(--bento-bg-2) !important;
  border: 1px solid var(--bento-border) !important;
  border-radius: var(--bento-radius-sm) !important;
  padding: 18px !important;
  text-align: left !important;
  transition: transform var(--bento-trans), box-shadow var(--bento-trans), border-color var(--bento-trans);
  position: relative; overflow: hidden;
}
.stat-card::before, .metric-card::before, .kpi-card::before {
  content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
  background: var(--bento-grad-primary);
  opacity: 0; transition: opacity var(--bento-trans);
}
.stat-card:hover, .stat-item:hover, .metric-card:hover, .kpi-card:hover {
  transform: translateY(-2px); box-shadow: var(--bento-shadow-lg); border-color: var(--bento-primary-light);
}
.stat-card:hover::before, .metric-card:hover::before, .kpi-card:hover::before { opacity: 1; }
.stat-icon { font-size: 22px; margin-bottom: 6px; opacity: 0.85; }
.stat-value, .stat-val, .metric-value, .kpi-val {
  font-size: 26px; font-weight: 800; line-height: 1.1;
  letter-spacing: -0.02em; color: var(--bento-text);
  font-feature-settings: "tnum" 1;
}
.stat-label, .stat-lbl, .metric-label, .kpi-lbl {
  font-size: 11px; color: var(--bento-text-secondary);
  margin-top: 4px; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600;
}
.stat-num {
  font-size: 24px; font-weight: 800; color: var(--bento-primary);
  font-feature-settings: "tnum" 1; letter-spacing: -0.02em;
}
.stat-sub { font-size: 12px; color: var(--bento-text-muted); font-weight: 500; }

/* ── Overview grid ───────────────────────────── */
.overview-grid, .stats-grid, .summary-grid, .stat-cards, .kpi-grid, .metrics-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px; margin-bottom: 20px;
}

/* ── Section headers ─────────────────────────── */
.section-header, .section-title {
  display: flex; align-items: center; justify-content: space-between;
  position: relative; padding-left: 12px;
  font-size: 12px; font-weight: 700; color: var(--bento-text-secondary);
  text-transform: uppercase; letter-spacing: 0.08em;
  margin: 16px 0 10px;
}
.section-header::before, .section-title::before {
  content: ""; width: 4px; height: 4px; border-radius: 50%; background: var(--bento-primary);
  position: absolute; left: 0; top: 50%; transform: translateY(-50%); flex-shrink: 0;
}

/* ── Loading / Empty / Info ──────────────────── */
.loading-bar {
  height: 3px; border-radius: var(--bento-radius-pill);
  background: linear-gradient(90deg, var(--bento-primary), var(--bento-primary-2), transparent);
  background-size: 200% 100%;
  animation: bentoLoad 1.5s linear infinite; margin-bottom: 12px;
}
@keyframes bentoLoad { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

.empty-state, .no-data, .no-results {
  text-align: center; color: var(--bento-text-secondary);
  padding: 40px 20px; font-size: 14px;
  background: var(--bento-bg-2); border-radius: var(--bento-radius-md);
  border: 1px dashed var(--bento-border);
}
.info-note, .tip-box {
  font-size: 13px; color: var(--bento-text-secondary);
  background: var(--bento-primary-light);
  border-radius: var(--bento-radius-sm); padding: 12px 14px;
  border-left: 3px solid var(--bento-primary); margin-top: 12px;
  line-height: 1.55;
}
.last-updated {
  font-size: 11px; color: var(--bento-text-muted);
  text-align: right; margin-top: 12px; font-feature-settings: "tnum" 1;
}

/* ── Buttons (premium) ───────────────────────── */
.refresh-btn {
  background: var(--bento-bg-2); border: 1px solid var(--bento-border);
  border-radius: var(--bento-radius-pill); padding: 6px 14px;
  font-size: 12px; color: var(--bento-text-secondary);
  cursor: pointer; font-weight: 600; transition: all var(--bento-trans);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, system-ui, sans-serif;
}
.refresh-btn:hover {
  background: var(--bento-card); color: var(--bento-primary);
  border-color: var(--bento-primary); transform: translateY(-1px);
  box-shadow: var(--bento-shadow-sm);
}
.toggle-btn, .action-btn {
  background: var(--bento-grad-primary); border: none;
  border-radius: var(--bento-radius-xs); padding: 8px 16px;
  font-size: 13px; color: #fff; cursor: pointer; font-weight: 600;
  transition: all var(--bento-trans); font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, system-ui, sans-serif;
  letter-spacing: -0.005em;
  box-shadow: 0 4px 12px -2px var(--bento-primary-glow);
}
.toggle-btn:hover, .action-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px -4px var(--bento-primary-glow);
}
.send-btn, .btn-primary {
  width: 100%;
  background: var(--bento-grad-primary); color: #fff;
  border: none; border-radius: var(--bento-radius-sm);
  padding: 12px 20px; font-size: 14px; font-weight: 700;
  cursor: pointer; font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, system-ui, sans-serif;
  letter-spacing: -0.01em;
  transition: all var(--bento-trans);
  box-shadow: 0 4px 14px -2px var(--bento-primary-glow);
}
.send-btn:hover, .btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px -6px var(--bento-primary-glow);
}
.send-btn:active, .btn-primary:active { transform: translateY(0); }
.send-btn:disabled, .btn-primary:disabled {
  opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: none;
}

/* ── Badges / Status (modern pill) ───────────── */
.badge, .status-badge, .tag, .chip {
  padding: 4px 12px; border-radius: var(--bento-radius-pill);
  font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; gap: 5px;
  letter-spacing: 0.04em; text-transform: uppercase;
  border: 1px solid;
}
.badge-ok, .badge-success { background: var(--bento-success-light); color: var(--bento-success); border-color: var(--bento-success-border); }
.badge-er, .badge-error   { background: var(--bento-error-light);   color: var(--bento-error);   border-color: var(--bento-error-border); }
.badge-warn, .badge-warning { background: var(--bento-warning-light); color: var(--bento-warning); border-color: var(--bento-warning-border); }
.badge-info { background: var(--bento-info-light); color: var(--bento-info); border-color: var(--bento-info-border); }

.count-badge {
  font-size: 11px; font-weight: 700; padding: 3px 10px;
  border-radius: var(--bento-radius-pill); display: inline-flex; align-items: center;
  font-feature-settings: "tnum" 1;
}
.error-badge { background: var(--bento-error-light); color: var(--bento-error); border: 1px solid var(--bento-error-border); }
.warn-badge  { background: var(--bento-warning-light); color: var(--bento-warning); border: 1px solid var(--bento-warning-border); }
.info-badge  { background: var(--bento-primary-light); color: var(--bento-primary); border: 1px solid var(--bento-border); }
.ok-badge    { background: var(--bento-success-light); color: var(--bento-success); border: 1px solid var(--bento-success-border); }

/* ── Tables (modern) ─────────────────────────── */
table { width: 100%; border-collapse: separate; border-spacing: 0; }
th {
  background: var(--bento-bg-2); color: var(--bento-text-secondary);
  font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
  padding: 12px 16px; text-align: left;
  border-bottom: 1px solid var(--bento-border);
}
th:first-child { border-top-left-radius: var(--bento-radius-sm); }
th:last-child  { border-top-right-radius: var(--bento-radius-sm); }
td {
  padding: 14px 16px; border-bottom: 1px solid var(--bento-border);
  color: var(--bento-text); font-size: 13px;
}
tr { transition: background var(--bento-trans-fast); }
tr:hover td { background: var(--bento-primary-light); }
tr:last-child td { border-bottom: 0; }

/* ── Forms / Inputs ──────────────────────────── */
input, select, textarea {
  padding: 10px 14px; border: 1.5px solid var(--bento-border);
  border-radius: var(--bento-radius-xs);
  background: var(--bento-card); color: var(--bento-text);
  font-size: 14px; font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, system-ui, sans-serif;
  transition: all var(--bento-trans); outline: none;
  letter-spacing: -0.005em;
}
input:focus, select:focus, textarea:focus {
  border-color: var(--bento-primary);
  box-shadow: 0 0 0 4px var(--bento-primary-light);
}
input::placeholder, textarea::placeholder { color: var(--bento-text-muted); }

/* ── Code blocks ─────────────────────────────── */
code {
  background: var(--bento-bg-2); padding: 2px 6px;
  border-radius: 4px; font-size: 12px;
  font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
  border: 1px solid var(--bento-border);
}
pre {
  background: #1e1e2e; color: #e2e8f0;
  padding: 16px; border-radius: var(--bento-radius-sm);
  font-size: 12.5px; overflow-x: auto; line-height: 1.65;
  white-space: pre-wrap; word-break: break-word;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  box-shadow: var(--bento-shadow-md);
}

/* ── Grid layouts ────────────────────────────── */
.schedule-grid, .send-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
}
.schedule-card, .send-card, .info-card {
  background: var(--bento-bg-2); border: 1px solid var(--bento-border);
  border-radius: var(--bento-radius-sm); padding: 16px;
  transition: all var(--bento-trans);
}
.schedule-card:hover, .send-card:hover, .info-card:hover {
  border-color: var(--bento-primary-light); transform: translateY(-1px);
  box-shadow: var(--bento-shadow-md);
}

/* ── Log entries ─────────────────────────────── */
.log-entry {
  display: flex; flex-wrap: wrap; align-items: flex-start;
  gap: 4px 8px; padding: 10px 12px;
  border-radius: var(--bento-radius-sm); margin-bottom: 6px;
  font-size: 12.5px; min-width: 0; overflow: hidden;
  border: 1px solid transparent; transition: all var(--bento-trans-fast);
}
.error-entry { background: var(--bento-error-light); border-color: var(--bento-error-border); }
.warn-entry  { background: var(--bento-warning-light); border-color: var(--bento-warning-border); }
.log-time { color: var(--bento-text-muted); font-feature-settings: "tnum" 1; flex-shrink: 0; font-family: "JetBrains Mono", monospace; }
.log-domain {
  font-weight: 700; flex-shrink: 1; min-width: 0; max-width: 100%;
  overflow: hidden; text-overflow: ellipsis; word-break: break-all;
}
.error-domain { color: var(--bento-error); }
.warn-domain  { color: var(--bento-warning); }
.log-msg {
  color: var(--bento-text-secondary); flex-basis: 100%;
  word-break: break-word; overflow-wrap: anywhere;
  white-space: pre-wrap; min-width: 0; line-height: 1.55;
}

/* ── Send status ─────────────────────────────── */
.send-status {
  padding: 12px 16px; border-radius: var(--bento-radius-sm);
  margin-top: 14px; font-size: 13px; font-weight: 600;
  text-align: center; letter-spacing: -0.005em;
  border: 1px solid;
}
.send-status.sending { background: var(--bento-primary-light); color: var(--bento-primary); border-color: var(--bento-border); }
.send-status.success { background: var(--bento-success-light); color: var(--bento-success); border-color: var(--bento-success-border); }
.send-status.error   { background: var(--bento-error-light);   color: var(--bento-error);   border-color: var(--bento-error-border); }

/* ── Scrollbar ───────────────────────────────── */
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--bento-border); border-radius: var(--bento-radius-pill); border: 2px solid transparent; background-clip: content-box; }
::-webkit-scrollbar-thumb:hover { background: var(--bento-text-muted); background-clip: content-box; }

/* ── Animations ──────────────────────────────── */
@keyframes bentoSpin  { to { transform: rotate(360deg); } }
@keyframes bentoPulse { 0%,100% { opacity: 1; } 50% { opacity: .5; } }
@keyframes bentoSlideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes bentoStaggerIn { from { opacity: 0; transform: translateY(12px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }

/* Apply stagger to grids of stat-cards */
.stats-grid > *, .overview-grid > *, .summary-grid > * {
  animation: bentoStaggerIn 0.35s cubic-bezier(0.4, 0, 0.2, 1) both;
}
.stats-grid > *:nth-child(1)  { animation-delay: 0.02s; }
.stats-grid > *:nth-child(2)  { animation-delay: 0.06s; }
.stats-grid > *:nth-child(3)  { animation-delay: 0.10s; }
.stats-grid > *:nth-child(4)  { animation-delay: 0.14s; }
.stats-grid > *:nth-child(5)  { animation-delay: 0.18s; }
.stats-grid > *:nth-child(6)  { animation-delay: 0.22s; }

/* ── Mobile — 768 px ─────────────────────────── */
@media (max-width: 768px) {
  .content { padding: 16px; }
  .header { padding: 16px 16px 0; }
  .tabs { gap: 2px !important; padding: 3px !important; }
  .tab, .tab-button, .tab-btn { padding: 6px 12px !important; font-size: 12px !important; }
  .overview-grid, .stats-grid, .summary-grid, .stat-cards, .kpi-grid, .metrics-grid {
    grid-template-columns: repeat(2, 1fr); gap: 10px;
  }
  .stat-value, .stat-val, .kpi-val, .metric-val { font-size: 22px; }
  .stat-label, .stat-lbl, .kpi-lbl, .metric-lbl { font-size: 10px; }
  .send-grid, .schedule-grid { grid-template-columns: 1fr; }
  .log-entry { flex-wrap: wrap; gap: 2px 6px; padding: 8px 10px; }
  .log-domain { max-width: 60%; font-size: 11.5px; }
  .log-msg { flex-basis: 100%; max-width: 100%; font-size: 11.5px; }
  pre { padding: 12px; font-size: 11.5px; }
  h2 { font-size: 18px; }
  h3 { font-size: 15px; }
  table { font-size: 12.5px; }
  th, td { padding: 10px 12px; }
}
@media (max-width: 480px) {
  .tabs { gap: 1px !important; padding: 2px !important; }
  .tab, .tab-button, .tab-btn { padding: 5px 10px !important; font-size: 11px !important; }
  .overview-grid, .stats-grid, .summary-grid { grid-template-columns: 1fr 1fr; }
  .stat-value, .stat-val, .kpi-val { font-size: 18px; }
}
`;
// Card-owned first-run guidance and support footer. Never mutates document or foreign cards.
const _LOCAL_INTRO_KEY = 'ha-intro-dismissed-ha-automation-analyzer';
const _LOCAL_INTRO = {
  headline: 'Surface slow / failing / suspicious automations.',
  steps: ['Overview shows total + health score + top failing.', 'Performance tab ranks by avg runtime.', 'Optimization tab suggests improvements (loops, redundant triggers).']
};
const _LOCAL_INTRO_PL = {
  headline: 'Sprawdź wolne automatyzacje i błędy.',
  steps: ['Przegląd pokazuje liczbę automatyzacji, ocenę i najczęstsze błędy.', 'Wydajność porządkuje automatyzacje według średniego czasu wykonania.', 'Optymalizacja wskazuje możliwe usprawnienia, w tym pętle i zbędne wyzwalacze.']
};
const _LOCAL_SUPPORT_KEY = 'ha-automation-analyzer-support-dismissed';
// Same native-handler navigation pattern as Trace Viewer; card width owns the switch.
function _aaBindNavigation(card, restoreFocus) {
  const root = card.shadowRoot, nav = root.querySelector('.tabs');
  if (!nav) return;
  const group = card.ownerDocument.createElement('div');
  group.className = 'aa-tab-picker';
  const label = card.ownerDocument.createElement('label');
  label.htmlFor = 'aa-tab-picker'; label.textContent = card._lang === 'pl' ? 'Zakładka' : 'Tab';
  const select = card.ownerDocument.createElement('select'); select.id = 'aa-tab-picker';
  const buttons = Array.from(nav.querySelectorAll('.tab-btn[data-tab]'));
  for (const button of buttons) {
    const option = card.ownerDocument.createElement('option');
    option.value = button.dataset.tab; option.textContent = button.textContent.trim(); select.append(option);
  }
  select.value = card.currentTab;
  group.append(label, select); nav.before(group);
  select.addEventListener('change', () => {
    const button = Array.from(root.querySelectorAll('.tab-btn[data-tab]'))
      .find(item => item.dataset.tab === select.value && !item.disabled);
    button?.click();
  });
  const applyWidth = width => {
    const currentNav = root.querySelector('.tabs'), picker = root.querySelector('.aa-tab-picker');
    if (!card.isConnected || !currentNav || !picker) return;
    const currentSelect = picker.querySelector('select'), active = root.activeElement;
    const narrow = width > 0 && width < 280;
    const fromTab = currentNav.contains(active), fromPicker = active === currentSelect;
    currentNav.hidden = narrow; picker.hidden = !narrow;
    if (narrow && fromTab) currentSelect.focus({ preventScroll: true });
    else if (!narrow && fromPicker) currentNav.querySelector('.tab-btn.active')?.focus({ preventScroll: true });
  };
  if (typeof ResizeObserver === 'function') {
    if (!card._aaNavObserver) {
      card._aaNavObserver = new ResizeObserver(entries => {
        const entry = entries.find(item => item.target === card);
        if (!entry || !card.isConnected) return;
        card._aaNavWidth = entry.contentRect.width; applyWidth(card._aaNavWidth);
      });
      card._aaNavObserver.observe(card);
    }
    const measured = card.getBoundingClientRect().width;
    if (measured > 0) card._aaNavWidth = measured;
    applyWidth(card._aaNavWidth || 900);
  } else { nav.hidden = false; group.hidden = false; }
  if (restoreFocus) {
    if (nav.hidden) select.focus({ preventScroll: true });
    else nav.querySelector('.tab-btn.active')?.focus({ preventScroll: true });
  }
}

// Shared family touch-target and focus rules, scoped to this card/editor.
const _AA_LAST_UPDATED_MARK = '\u0000aa-last-updated\u0000';
const _AA_CONTROL_CSS = `
:host button,:host summary,:host a[href],:host [role=button],
:host input:not([type=checkbox]):not([type=radio]),:host select,:host textarea {
  box-sizing:border-box;min-height:44px !important;min-width:44px !important;max-width:100%;
}
:host button,:host summary,:host a[href] { white-space:normal;overflow-wrap:break-word; }
:host a[href] { display:inline-flex;align-items:center; }
:host label:has(input[type=checkbox]) { min-height:44px !important;min-width:44px;display:flex;align-items:center;gap:8px;cursor:pointer; }
:host input[type=checkbox] { width:18px;height:18px;flex:none; }
:host :is(button,summary,a,input,select,textarea,[role=button]):focus-visible {
  outline:3px solid var(--bento-primary,var(--primary-color,#1769aa)) !important;outline-offset:2px;
}
.intro-banner { padding-right:68px !important; }
.aa-tab-picker { display:flex;flex-direction:column;gap:6px;margin-bottom:16px; }
.aa-tab-picker select { width:100%;font:inherit;padding:8px;color:var(--bento-text);background:var(--bento-card);border:1px solid var(--bento-border);border-radius:8px; }
.aa-tab-picker[hidden],.tabs[hidden] { display:none !important; }
.tabs { flex-wrap:wrap !important;overflow:visible !important;max-width:100%; }
.tabs .tab-btn { white-space:nowrap;flex:0 0 auto;max-width:100%; }
.auto-item,.auto-item-full { min-height:44px; }
.auto-item { flex-wrap:wrap; }
.auto-item .auto-name { flex:1 1 160px;min-width:0;max-width:100%;white-space:normal;overflow-wrap:break-word; }
.tl-control-group { min-width:0;max-width:100%; }
.tl-select-bar select { width:100%; }
.trace-stats-control { flex-wrap:wrap; }
.trace-stats-copy { flex-basis:180px; }
.trace-notice-global > div { min-width:0;overflow-wrap:break-word; }
`;

// 5.3.0 (S1b): rows of the automation list keep their height inside the
// scrolling list, names use the row width and, on narrow cards, the name and
// every wrapped line of details start at the same edge after the state dot.
const _AA_LIST_CSS_V53 = `
.auto-list-full > .auto-item-full { flex-shrink:0; }
.auto-item-full .auto-name { max-width:none; }
@container (max-width: 500px) {
  .auto-item-full { position:relative; row-gap:2px; padding-inline-start:calc(var(--aa-space-3) + 16px); }
  .auto-item-full .auto-state-dot { position:absolute; inset-inline-start:var(--aa-space-3); top:14px; }
  .auto-item-full .auto-name { flex-basis:100%; }
}
`;

// 5.3.1: in a narrow card the search field takes its own row, so its
// placeholder ("Search automations…", "Szukaj automatyzacji…") is never cut.
const _AA_FILTER_CSS_V531 = `
@container (max-width: 500px) {
  .filter-bar input[type="text"] { flex:1 1 100%; min-width:0; }
}
`;

function _aaShapeNodesV53(nodes) {
  return nodes.filter(node => node.nodeType === 3 || (node.nodeType === 1 && !node.classList.contains('aa-tab-picker')));
}
function _aaSameShapeV53(liveNodes, freshNodes, patches) {
  const live = _aaShapeNodesV53(liveNodes), fresh = _aaShapeNodesV53(freshNodes);
  if (live.length !== fresh.length) return false;
  for (let index = 0; index < live.length; index += 1) {
    const a = live[index], b = fresh[index];
    if (a.nodeType !== b.nodeType) return false;
    if (a.nodeType === 3) {
      if (a.data !== b.data) patches.push([a, b.data]);
      continue;
    }
    if (a.tagName !== b.tagName) return false;
    if (a.tagName === 'CANVAS') {
      if (a.id !== b.id) return false;
      continue;
    }
    const ignoreHidden = a.classList.contains('tabs');
    const names = element => element.getAttributeNames().filter(name => !(ignoreHidden && name === 'hidden'));
    const aNames = names(a), bNames = names(b);
    if (aNames.length !== bNames.length || bNames.some(name => a.getAttribute(name) !== b.getAttribute(name))) return false;
    if (a.tagName === 'STYLE') {
      if (a.textContent !== b.textContent) return false;
      continue;
    }
    if (!_aaSameShapeV53(Array.from(a.childNodes), Array.from(b.childNodes), patches)) return false;
  }
  return true;
}

const _LOCAL_DONATE_HTML = '<div class="donate-section" data-source="own-card" style="margin:8px 0 0;padding:4px 0;background:none;border:0;box-shadow:none;min-height:0;display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex-direction:row;justify-content:flex-start;text-align:left"><a href="https://buymeacoffee.com/macsiem" target="_blank" rel="noopener noreferrer" style="font-size:11px;color:var(--secondary-text-color,#64748b);font-weight:400;text-decoration:underline">Optional support for HA Tools</a><button type="button" class="support-dismiss" aria-label="Dismiss support link" style="margin-left:auto;padding:2px 6px;min-height:0;line-height:1;border:0;background:none;color:var(--secondary-text-color,#64748b);cursor:pointer">×</button></div>';
function _renderLocalSupport(lang = 'en') {
  return lang === 'pl' ? _LOCAL_DONATE_HTML.replace('Optional support for HA Tools', 'Opcjonalne wsparcie HA Tools').replace('Dismiss support link', 'Ukryj odnośnik wsparcia') : _LOCAL_DONATE_HTML;
}
function _localSupportDismissed() { try { return localStorage.getItem(_LOCAL_SUPPORT_KEY) === '1'; } catch (_) { return false; } }
function _bindLocalSupportDismiss(root) { root.querySelector('.support-dismiss')?.addEventListener('click', () => { try { localStorage.setItem(_LOCAL_SUPPORT_KEY, '1'); } catch (_) {} root.querySelector('.donate-section[data-source="own-card"]')?.remove(); }); }
function _localIntroDismissed() {
  try { return localStorage.getItem(_LOCAL_INTRO_KEY) === '1'; } catch(e) { return false; }
}
function _renderLocalIntro(lang = 'en') {
  if (_localIntroDismissed()) return '';
  const intro = lang === 'pl' ? _LOCAL_INTRO_PL : _LOCAL_INTRO;
  const dismiss = lang === 'pl' ? 'Ukryj wskazówki' : 'Dismiss';
  const steps = intro.steps.map(step => '<li>' + _esc(step) + '</li>').join('');
  return '<div class="intro-banner" data-intro="ha-automation-analyzer">'
    + '<button class="intro-dismiss" type="button" title="' + dismiss + '" aria-label="' + dismiss + '">✕</button>'
    + '<div class="intro-headline">💡 ' + _esc(intro.headline) + '</div>'
    + '<ol class="intro-steps">' + steps + '</ol>'
    + '</div>';
}
function _bindLocalIntroDismiss(root) {
  const button = root && root.querySelector('.intro-banner[data-intro="ha-automation-analyzer"] .intro-dismiss');
  if (!button) return;
  button.addEventListener('click', event => {
    event.stopPropagation();
    try { localStorage.setItem(_LOCAL_INTRO_KEY, '1'); } catch(e) {}
    button.closest('.intro-banner')?.remove();
  });
}
/* ============================================================ */

const _AA_CONFIG_CONCURRENCY = 6;
const _AA_CONFIG_CACHE_TTL_MS = 10 * 60 * 1000;

// ===== Card sizes (5.3.0) =====
// button / tile / compact / full from the shared layout module. Without
// `variant` the full card renders exactly as in 5.2.
const AA_LAYOUT_API = createCardLayoutV1();
const AA_TAG = 'ha-automation-analyzer';
const AA_DOMAIN = 'ha_automation_analyzer';
const AA_TABS = ['overview', 'performance', 'optimization', 'timeline'];
const AA_FULL_GRID = { columns: 12, min_columns: 6 };
const AA_SMALL_VARIANTS = ['button', 'tile', 'compact'];
const AA_LAYOUT_KEYS = ['variant', 'tabs', 'default_tab', 'show_header', 'show_help', 'show_support', 'show_icon', 'show_name', 'show_state',
  'appearance', 'accent', 'icon', 'name', 'tap_target', 'tap_entity', 'navigation_path', 'hold_action', 'double_tap_action', 'quick_actions'];
const AA_LAYOUT = {
  tabs: AA_TABS, defaultTab: 'overview',
  tabLabels: { overview: { en: 'Automations', pl: 'Automatyzacje' }, performance: { en: 'Performance', pl: 'Wydajność' },
    optimization: { en: 'Optimization', pl: 'Optymalizacja' }, timeline: { en: 'Timeline', pl: 'Oś czasu' } },
  quickActions: [{ id: 'refresh', label: { en: 'Refresh analysis', pl: 'Odśwież analizę' }, default: true }],
  // Keys read before 5.3 keep their tolerant fallbacks and never throw.
  lenientKeys: ['title', 'show_disabled', 'auto_refresh', 'default_tab', 'show_support', 'compact'],
  // compact was never an Automation Analyzer option: compact: true without a size keeps the full card.
  legacyCompact: { grid: { ...AA_FULL_GRID }, cardSize: 8 },
  fullGrid: AA_FULL_GRID, fullCardSize: 8, compactCardSize: 3,
  summary: hass => aaSummary(hass),
};
// 5.3.1: the small surface uses the dashboard font, like Bubble Card's button.
const AA_SMALL_CSS = `:host{display:block;block-size:100%;font-family:inherit}
[data-aa-small]{block-size:100%}
.hat-l-line.aa-line{display:flex;align-items:baseline}
.aa-line .hat-l-value{flex:0 1 auto;min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.aa-parts{display:flex;flex-wrap:wrap;align-content:flex-start;overflow:hidden;min-inline-size:0}
.hat-l-line .aa-parts{flex:1 1 0;block-size:16px}
.hat-l-summary.aa-parts{block-size:20px}
.hat-l-line .hat-l-secondary.aa-parts::before{content:none}
.aa-part{flex:0 1 auto;min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hat-l-line .aa-part::before,.aa-part+.aa-part::before{content:"·";padding-inline:.35em}
.aa-v-short{display:none;align-items:center;gap:2px;font-weight:600;color:var(--hat-l-state);--mdc-icon-size:16px}
.aa-v-short ha-icon{display:none}
@container (max-width:140px){.hat-l-line .hat-l-value{display:none}.aa-v-short{display:inline-flex}}
@container (max-width:90px){.aa-v-short ha-icon{display:inline-flex}}`;
const aaLanguage = hass => String(hass?.language || hass?.locale?.language || '').startsWith('pl') ? 'pl' : 'en';
const aaCount = state => {
  if (!state || typeof state.state !== 'string' || !/^\d+$/.test(state.state)) return null;
  const value = Number(state.state);
  return Number.isSafeInteger(value) ? value : null;
};
const aaIsoTime = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(Date.parse(value)) ? value : null;

// Automation Analyzer entities, found by platform and translation_key (never
// by entity_id). Cached per entity registry object.
const AA_ENTITY_KEYS = {
  withErrors: ['sensor', 'automations_with_errors'], stale: ['sensor', 'stale_automations'],
  unavailable: ['sensor', 'unavailable_automations'], total: ['sensor', 'total_automations'],
  lastAnalysis: ['sensor', 'last_analysis'], problem: ['binary_sensor', 'automation_problems'],
};
const aaEntityIndex = new WeakMap();
function aaEntities(hass) {
  const registry = hass?.entities;
  if (!registry || typeof registry !== 'object') return null;
  let index = aaEntityIndex.get(registry);
  if (!index) {
    const own = Object.values(registry).filter(item => item && item.platform === AA_DOMAIN && typeof item.entity_id === 'string');
    index = {};
    for (const [name, [domain, key]] of Object.entries(AA_ENTITY_KEYS)) {
      index[name] = own.find(item => item.translation_key === key && item.entity_id.startsWith(domain + '.'))?.entity_id || null;
    }
    aaEntityIndex.set(registry, index);
  }
  return index;
}

// Counts every household member can read: the integration's sensors or,
// without them, the automation entity states. Never a WebSocket call.
// Three separate meanings, each automation counted once in each:
// errors = automations that ended with an error in 24 h (traces, so only the
// integration knows it; null otherwise), unavailable = unavailable or unknown,
// stale = enabled and not triggered for 30 days (information only).
function aaSummaryData(hass, now = Date.now()) {
  const states = hass?.states || {};
  const index = aaEntities(hass);
  if (index) {
    const read = id => id ? aaCount(states[id]) : null;
    const errors = read(index.withErrors), unavailable = read(index.unavailable);
    if (errors !== null || unavailable !== null) {
      return { source: 'entities', errors, unavailable, stale: read(index.stale), total: read(index.total),
        checked: index.lastAnalysis ? aaIsoTime(states[index.lastAnalysis]?.state) : null };
    }
  }
  let total = 0, unavailable = 0, stale = 0;
  for (const entityId in states) {
    if (!entityId.startsWith('automation.')) continue;
    const entity = states[entityId];
    total += 1;
    if (entity?.state === 'unavailable' || entity?.state === 'unknown') { unavailable += 1; continue; }
    if (entity?.state !== 'on') continue;
    const last = Date.parse(entity.attributes?.last_triggered || '');
    if (!Number.isFinite(last) || now - last > 30 * 86400000) stale += 1;
  }
  return { source: 'states', errors: null, unavailable, stale, total, checked: null };
}
function aaPlural(count, pl, forms) {
  if (!pl) return `${count} ${count === 1 ? forms[0] : forms[1]}`;
  const few = count % 10 >= 2 && count % 10 <= 4 && !(count % 100 >= 12 && count % 100 <= 14);
  return `${count} ${count === 1 ? forms[0] : few ? forms[1] : forms[2]}`;
}
// Clock of the last analysis in the user's HA time settings; a date is added
// when it is more than 20 hours away.
function aaClock(hass, stamp, now = Date.now()) {
  const date = new Date(stamp);
  if (!Number.isFinite(date.getTime())) return '';
  const options = { hour: '2-digit', minute: '2-digit' };
  const format = hass?.locale?.time_format;
  if (format === '12') options.hourCycle = 'h12';
  else if (format === '24') options.hourCycle = 'h23';
  if (Math.abs(now - date.getTime()) > 20 * 3600000) { options.day = 'numeric'; options.month = 'short'; }
  const zone = hass?.locale?.time_zone === 'local' ? null : hass?.config?.time_zone;
  const language = hass?.locale?.language || hass?.language || 'en';
  for (const attempt of [{ ...options, ...(zone ? { timeZone: zone } : {}) }, options]) {
    try { return new Intl.DateTimeFormat(language, attempt).format(date); } catch (_) { /* next attempt */ }
  }
  return '';
}
const AA_WORDS = {
  en: { name: 'Automations', loading: 'Loading…', none: 'No automations', noData: 'No data',
    withErrors: n => `${n} with errors`, noErrors: 'No errors', errors24: n => `${n} with errors in the last 24 h`,
    noErrors24: 'no errors in the last 24 h', unknown24: 'no error data for the last 24 h',
    unavailable: n => `${n} unavailable`, stale: n => `${n} not run in 30 days`, staleSpoken: n => `${n} not run in 30 days`,
    total: n => aaPlural(n, false, ['automation', 'automations']), checked: 'checked' },
  pl: { name: 'Automatyzacje', loading: 'Wczytywanie…', none: 'Brak automatyzacji', noData: 'Brak danych',
    withErrors: n => `${n} z błędami`, noErrors: 'Bez błędów', errors24: n => `${n} z błędami w ostatnich 24 h`,
    noErrors24: 'bez błędów w ostatnich 24 h', unknown24: 'brak danych o błędach z ostatnich 24 h',
    unavailable: n => aaPlural(n, true, ['niedostępna', 'niedostępne', 'niedostępnych']),
    stale: n => `${n} bez uruchomienia 30 dni`, staleSpoken: n => `${n} bez uruchomienia od 30 dni`,
    total: n => aaPlural(n, true, ['automatyzacja', 'automatyzacje', 'automatyzacji']), checked: 'sprawdzono' },
};
// One summary for the button, tile and compact sizes. The value is the number
// of automations with errors in 24 h, never added to the unavailable ones.
// red = errors, amber = unavailable, not run in 30 days never changes the
// state. `detail` is the full breakdown (aria-label and tooltip); `short` is
// the narrow (<=140 px) value: the number in the state colour.
function aaSummary(hass, options = {}) {
  const pl = aaLanguage(hass) === 'pl';
  const w = AA_WORDS[pl ? 'pl' : 'en'];
  const name = w.name;
  const actions = Array.isArray(options.actions) ? options.actions : [];
  if (!hass?.states) return { icon: 'mdi:robot-outline', name, value: w.loading, secondary: '', state: 'idle', actions: [], detail: w.loading, short: { text: '…', icon: '' } };
  const data = aaSummaryData(hass);
  if (data.source === 'states' && !data.total) return { icon: 'mdi:robot-off-outline', name, value: w.none, secondary: '', state: 'idle', actions, detail: w.none, short: { text: '0', icon: '' } };
  const count = value => Number.isSafeInteger(value) && value > 0 ? value : 0;
  const errors = data.errors, unavailable = count(data.unavailable), stale = count(data.stale);
  let value, valueIsUnavailable = false;
  if (Number.isSafeInteger(errors)) value = errors > 0 ? w.withErrors(errors) : w.noErrors;
  else if (unavailable > 0) { value = w.unavailable(unavailable); valueIsUnavailable = true; }
  else if (Number.isSafeInteger(data.total)) value = w.total(data.total);
  else value = w.noData;
  const clock = data.checked ? aaClock(hass, data.checked) : '';
  const parts = [];
  if (unavailable > 0 && !valueIsUnavailable) parts.push(w.unavailable(unavailable));
  if (stale > 0) parts.push(w.stale(stale));
  if (clock) parts.push(`${w.checked} ${clock}`);
  const spokenParts = [Number.isSafeInteger(errors) ? (errors > 0 ? w.errors24(errors) : w.noErrors24) : w.unknown24];
  if (unavailable > 0) spokenParts.push(w.unavailable(unavailable));
  if (stale > 0) spokenParts.push(w.staleSpoken(stale));
  if (clock) spokenParts.push(`${w.checked} ${clock}`);
  const state = errors > 0 ? 'error' : unavailable > 0 ? 'warn' : value === w.noData ? 'idle' : 'ok';
  const icon = state === 'error' ? 'mdi:robot-confused-outline' : state === 'warn' ? 'mdi:robot-outline' : state === 'idle' ? 'mdi:robot-off-outline' : 'mdi:robot-happy-outline';
  const short = state === 'error' ? { text: String(errors), icon: 'mdi:alert-circle' }
    : state === 'warn' ? { text: String(unavailable), icon: 'mdi:alert' }
      : state === 'ok' ? { text: 'OK', icon: 'mdi:check-circle' } : { text: '—', icon: '' };
  return { icon, name, value, secondary: parts.join(' · '), parts, state, actions, detail: spokenParts.join(', '), short };
}
// Decorates the module's summary markup: the full breakdown as aria-label and
// tooltip, the secondary parts as separate items (a part that does not fit is
// dropped whole, from the right) and the narrow value.
function aaDecorateSmall(host, summary, name) {
  const open = host.querySelector('[data-hat-open]');
  const label = `${name || summary.name}: ${summary.detail}`;
  if (open) { open.setAttribute('aria-label', label); open.setAttribute('title', label); }
  const doc = host.ownerDocument;
  const fill = (node, parts) => {
    if (!node || !parts.length) return;
    node.classList.add('aa-parts');
    node.replaceChildren(...parts.map(part => { const span = doc.createElement('span'); span.className = 'aa-part'; span.textContent = part; return span; }));
  };
  const line = host.querySelector('.hat-l-line');
  const secondary = line?.querySelector('.hat-l-secondary');
  if (secondary) { line.classList.add('aa-line'); fill(secondary, summary.parts); }
  fill(host.querySelector('.hat-l-summary'), summary.parts);
  const valueNode = line?.querySelector('.hat-l-value');
  if (valueNode && summary.short) {
    const short = doc.createElement('span');
    short.className = 'aa-v-short';
    short.setAttribute('aria-hidden', 'true');
    if (summary.short.icon) { const icon = doc.createElement('ha-icon'); icon.setAttribute('icon', summary.short.icon); short.append(icon); }
    short.append(doc.createTextNode(summary.short.text));
    valueNode.after(short);
  }
}

// HA_PANEL_TOOLBAR_START
// HA Tools panel toolbar 1.0.0: self-contained, no dependencies; copy as is.
// A sidebar panel registered with panel_custom (embed_iframe: false) receives
// hass, narrow and panel from Home Assistant but no header of its own. On a
// phone (narrow) or with the sidebar hidden, Home Assistant's own panels show
// a toolbar with ha-menu-button and the title; this adds the same toolbar and
// leaves the wide layout untouched. Usage in the panel element:
//   this._toolbar = createPanelToolbar();
//   set panel(v) / set narrow(v) / set hass(v): store the value, then sync;
//   after every render that replaces the shadow root's content: sync again.
//   sync: this._toolbar.sync(this.shadowRoot, { hass, narrow, panel, title })
// Cards (no panel property) never get a toolbar.
const createPanelToolbar = () => {
  const CSS = '.hat-panel-toolbar{display:flex;align-items:center;box-sizing:border-box;' +
    'height:calc(var(--header-height,56px) + var(--safe-area-inset-top,0px));padding:var(--safe-area-inset-top,0px) 12px 0;' +
    'position:sticky;top:0;z-index:4;font-size:20px;font-weight:400;' +
    'background:var(--app-header-background-color,var(--primary-color));color:var(--app-header-text-color,var(--text-primary-color,#fff));' +
    'border-bottom:var(--app-header-border-bottom,none)}' +
    '.hat-panel-toolbar .hat-panel-title{margin-inline-start:24px;flex:1;min-width:0;line-height:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
  let bar = null, menu = null, heading = null;
  return {
    sync(root, { hass, narrow, panel, title } = {}) {
      const wanted = !!root && !!panel && !!hass && (narrow === true || hass.dockedSidebar === 'always_hidden');
      if (!wanted) { if (bar?.parentNode) bar.remove(); return false; }
      if (!bar) {
        const doc = root.ownerDocument || document;
        bar = doc.createElement('div');
        bar.className = 'hat-panel-toolbar';
        const style = doc.createElement('style');
        style.textContent = CSS;
        menu = doc.createElement('ha-menu-button');
        heading = doc.createElement('div');
        heading.className = 'hat-panel-title';
        bar.append(style, menu, heading);
      }
      menu.hass = hass;
      menu.narrow = narrow === true;
      const text = String(title || panel.title || '');
      if (heading.textContent !== text) heading.textContent = text;
      if (root.firstChild !== bar) root.prepend(bar);
      return true;
    },
  };
};
// HA_PANEL_TOOLBAR_END

// 5.3.1: durations read the way people say them, in the Home Assistant number
// format: milliseconds only below one second ("850 ms"), then seconds with one
// decimal ("38,1 s"), from one minute minutes and seconds ("2 min 5 s"), from
// one hour hours and minutes. The number and its unit never break apart.
const AA_NUMBER_LOCALES = { comma_decimal: 'en-US', decimal_comma: 'de-DE', space_comma: 'fr-FR' };
function aaNumberLocale(hass) {
  const format = hass?.locale?.number_format;
  if (format === 'system') return undefined;
  if (AA_NUMBER_LOCALES[format]) return AA_NUMBER_LOCALES[format];
  return hass?.locale?.language || hass?.language || undefined;
}
function aaDuration(ms, hass, { signed = false } = {}) {
  if (typeof ms !== 'number' || !Number.isFinite(ms)) return '';
  const locale = aaNumberLocale(hass);
  const number = (value, digits) => {
    const options = { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: hass?.locale?.number_format !== 'none' };
    try { return new Intl.NumberFormat(locale, options).format(value); } catch (_) { return new Intl.NumberFormat('en-US', options).format(value); }
  };
  const sign = ms < 0 ? '\u2212' : signed && ms > 0 ? '+' : '';
  const abs = Math.abs(ms), unit = (value, name) => `${value}\u00a0${name}`;
  if (Math.round(abs) < 1000) return sign + unit(number(Math.round(abs), 0), 'ms');
  if (Math.round(abs / 100) < 600) return sign + unit(number(Math.round(abs / 100) / 10, 1), 's');
  const seconds = Math.round(abs / 1000), hours = Math.floor(seconds / 3600), minutes = Math.floor(seconds % 3600 / 60), rest = seconds % 60;
  if (hours) return sign + unit(number(hours, 0), 'h') + (minutes ? ' ' + unit(number(minutes, 0), 'min') : '');
  return sign + unit(number(minutes, 0), 'min') + (rest ? ' ' + unit(number(rest, 0), 's') : '');
}

class HAAutomationAnalyzer extends HTMLElement {
  constructor() {
    super();
    this._lang = (navigator.language || '').startsWith('pl') ? 'pl' : 'en';
    this.attachShadow({ mode: "open" });
    this.config = {};
    this._hass = null;
    this._toolId = this.tagName.toLowerCase().replace('ha-', '');
    this.currentTab = "overview";
    this.automationStats = new Map();
    this.executionTimes = [];
    this.triggerTypes = new Map();
    this.failedAutomations = new Map();
    this.disabledAutomations = [];
    this.unavailableAutomations = [];
    this._showOnlyUnavailable = false;
    this._charts = {};
    this._chartJsLoaded = false;
    this._isLoading = true;
    this._lastUpdated = null;
    this._lastRenderTime = 0;
    this._renderScheduled = false;
    this._renderTimer = null;
    this._refreshTimer = null;
    this._firstHassRender = false;
    this._loadingInProgress = false;
    this._lifecycleEpoch = 0;
    this._activeLoadToken = null;
    this._activeTimelineToken = null;
    this._activeTraceStatsToken = null;
    this._pendingLoad = false;
    this._suppressTimelineAutoFetch = false;
    this._traceNoticeDismissed = false;
    this._loadingPhase = "";
    this._filterText = "";
    this._sortBy = "lastTriggered";
    this._sortDir = "desc";
    this._timeRange = "all";
    // Pagination for optimization tab
    this._currentPage = {};
    this._pageSize = 15;
    // Timeline tab state
    this._selectedTimelineId = null;   // entity id (automation.xxx)
    this._timelineData = null;         // fetched trace object
    this._timelineError = null;        // error string or null
    this._timelineLoading = false;     // true while fetching
    this._timelineRuns = [];
    this._timelineSelectedRunId = null;
    this._timelineBaselineRunId = null;
    this._timelineBaselineData = null;
    this._timelineComparison = null;
    this._timelineCompareLoading = false;
    this._timelinePageCursor = null;
    this._timelinePageSize = 20;
    // Trace summaries are admin-only; integration summaries can refresh automatically.
    this._traceStatsCapability = null;
    this._traceStatsCache = null;
    this._traceStatsTimer = null;
    this._traceStatsLoading = false;
    this._traceStatsBaseMetrics = null;
    this._lastHassConnection = null;
    this._lastTraceRole = 'unknown';
    this._lastTraceUserId = null;
    this._lastAutomationSetSignature = '';
    // Session generation changes only when the connection, the user role, or the set of
    // automations changes. Ordinary state updates create new hass objects many times per
    // second on real installations and must not cancel in-flight work (issue #2).
    this._sessionGeneration = 0;
    this._configCache = new Map();
    this._configCacheAt = 0;
    this._configAccess = 'unknown';
    this._diagnosticRevisionV3 = 0;
    this._diagnosticPartsV3 = null;
    this._diagnosticDialogV3 = null;
    this._diagnosticBlockedCapabilityV3 = null;
    this._diagnosticBrowserOnlineV3 = navigator.onLine !== false;
    this._diagnosticConnectionOnlineV3 = true;
    this._diagnosticEventConnectionV3 = null;
    this._diagnosticNetworkHandlerV3 = event => {
      if (event.type === 'offline') this._diagnosticBrowserOnlineV3 = false;
      if (event.type === 'online') this._diagnosticBrowserOnlineV3 = true;
      if (event.type === 'disconnected') this._diagnosticConnectionOnlineV3 = false;
      if (event.type === 'ready') this._diagnosticConnectionOnlineV3 = true;
      // Reconnection alone never confirms an old retained trace.
      this._diagnosticBlockedCapabilityV3 = this._timelineData?.capability || null;
      this._syncDiagnosticContextV3();
    };
    this._diagnosticConnectionHandlersV3 = { ready: () => this._diagnosticNetworkHandlerV3({ type: 'ready' }),
      disconnected: () => this._diagnosticNetworkHandlerV3({ type: 'disconnected' }) };
    // panel_custom supplies hass directly, so initialize the same defaults as Lovelace.
    this.setConfig({});
  }

  setConfig(config) {
    // DB1 keys (variant, appearance, tabs, ...) are validated by the shared
    // layout module and may throw; keys read before 5.3 never throw.
    const safeConfig = config && typeof config === 'object' && !Array.isArray(config) ? config : {};
    const layout = AA_LAYOUT_API.normalizeCardLayoutConfig(safeConfig, AA_LAYOUT);
    const wasSmall = this._isSmall();
    const wasAutoRefreshEnabled = this.config?.auto_refresh !== false;
    const previousShowDisabled = this.config?.show_disabled;
    const previousDefaultTab = this.config?.default_tab;
    this._raw = safeConfig;
    this._layout = layout;
    // Runtime config: the analyzer options plus the card layout keys given in
    // YAML. Unknown keys stay only in the raw config.
    this.config = {
      ...Object.fromEntries(AA_LAYOUT_KEYS.filter(key => safeConfig[key] !== undefined).map(key => [key, safeConfig[key]])),
      title: typeof safeConfig.title === 'string' ? safeConfig.title : "Automation Analyzer",
      show_disabled: typeof safeConfig.show_disabled === 'boolean' ? safeConfig.show_disabled : true,
      auto_refresh: typeof safeConfig.auto_refresh === 'boolean' ? safeConfig.auto_refresh : true,
      default_tab: layout.default_tab,
      show_support: safeConfig.show_support !== false
    };
    if (previousDefaultTab !== this.config.default_tab || !layout.tabs.includes(this.currentTab)) this.currentTab = this.config.default_tab;
    if (wasSmall !== this._isSmall() && this.isConnected) {
      // A size change between the small summary and the full card restarts the card.
      this.disconnectedCallback();
      this._renderedMode = null;
      this.connectedCallback();
      if (this._hass) this.render();
      return;
    }
    if (this._isSmall()) {
      if (this._hass) this.render();
      return;
    }
    if (((!wasAutoRefreshEnabled && this.config.auto_refresh) ||
         (previousShowDisabled !== undefined && previousShowDisabled !== this.config.show_disabled)) && this.isConnected && this._hass) {
      if (this._renderTimer) clearTimeout(this._renderTimer);
      this._renderTimer = null;
      this._renderScheduled = false;
      if (this._loadingInProgress) {
        this._activeLoadToken = null;
        this._pendingLoad = true;
      } else {
        this._loadAndRender();
      }
    }
    if (!this.config.auto_refresh && this._traceStatsTimer) {
      clearTimeout(this._traceStatsTimer);
      this._traceStatsTimer = null;
    }
    if (!this.config.auto_refresh && this._activeTraceStatsToken?.automatic) {
      this._activeTraceStatsToken.controller.abort();
      this._activeTraceStatsToken = null;
      this._traceStatsLoading = false;
    }
    if (this._hass) this.render();
  }

  set hass(hass) {
    if (this._isSmall()) {
      // Small sizes read entity states only: no analysis and no WebSocket call.
      this._hass = hass;
      if (hass?.language) this._lang = hass.language.startsWith('pl') ? 'pl' : 'en';
      if (this._fullDialog?.isConnected) this._fullDialog.hass = hass; else this._fullDialog = null;
      if (hass && this.isConnected) this._renderSmall();
      return;
    }
    // Theme luminance reads computed CSS. Only a new HA themes object (or a
    // first connection, see connectedCallback) can change it; ordinary state
    // pushes reuse the same themes reference and must not force style reads.
    if (!this._themeAppliedV52 || this._hass?.themes !== hass?.themes
      || this._hass?.selectedTheme !== hass?.selectedTheme) this._applyThemeV52(hass);

    const previousLanguage = this._lang;
    if (hass?.language) this._lang = hass.language.startsWith('pl') ? 'pl' : 'en';
    const languageChanged = previousLanguage !== this._lang;
    const nextTraceTimezone = this._aaCalendarZoneV3(hass);
    const traceTimezoneChanged = this._lastTraceTimezoneV3 !== nextTraceTimezone;
    const previousHass = this._hass;
    const hassChanged = previousHass !== hass;
    const nextConnection = hass?.connection || null;
    const nextRole = hass?.user && typeof hass.user.is_admin === 'boolean'
      ? (hass.user.is_admin ? 'admin' : 'non_admin') : 'unknown';
    const nextUserId = typeof hass?.user?.id === 'string' ? hass.user.id : null;
    let nextAutomationSetSignature = '';
    try {
      nextAutomationSetSignature = this._automationSetSignatureV52(hass?.states);
    } catch (_error) {}
    const traceSnapshotChanged = !previousHass
      || this._lastHassConnection !== nextConnection
      || this._lastTraceRole !== nextRole
      || this._lastTraceUserId !== nextUserId
      || this._lastAutomationSetSignature !== nextAutomationSetSignature;
    if (traceSnapshotChanged) {
      this._sessionGeneration += 1;
      this._configCache.clear();
      this._configCacheAt = 0;
      this._configAccess = nextRole === 'admin' ? 'unknown' : 'admin_required';
      this.triggerTypes.clear();
      for (const stats of this.automationStats.values()) {
        stats.totalActions = null;
        stats.conditions = null;
        stats.triggerTypes = [];
        stats.primaryTrigger = 'unknown';
      }
    }
    const hasTimelineState = Boolean(
      this._activeTimelineToken || this._timelineLoading || this._timelineData
      || this._timelineError || this._selectedTimelineId
    );
    this._hass = hass;
    this._listenDiagnosticConnectionV3(hass?.connection);
    if (traceSnapshotChanged || traceTimezoneChanged) this._invalidateTraceStatistics();
    this._lastTraceTimezoneV3 = nextTraceTimezone;
    this._lastHassConnection = nextConnection;
    this._lastTraceRole = nextRole;
    this._lastTraceUserId = nextUserId;
    this._lastAutomationSetSignature = nextAutomationSetSignature;
    let timelineInvalidated = false;
    if (traceSnapshotChanged && hasTimelineState) {
      this._abortTimelinePipeline();
      this._timelineLoading = false;
      this._timelineData = null;
      this._timelineError = null;
      this._selectedTimelineId = null;
      this._resetTimelineRunState();
      this._suppressTimelineAutoFetch = true;
      timelineInvalidated = true;
    }
    if (!hass || !this.isConnected) return;
    if (timelineInvalidated || traceSnapshotChanged || traceTimezoneChanged || languageChanged) this._rerenderContent();
    if (hassChanged && traceSnapshotChanged && this._loadingInProgress) {
      this._activeLoadToken = null;
      this._pendingLoad = true;
      return;
    }
    const now = Date.now();
    if (!this._firstHassRender) {
      this._firstHassRender = true;
      this._loadAndRender();
      return;
    }
    // Respect this card's own explicit auto_refresh configuration.
    if (!this._isAutoRefreshEnabled()) {
      return;
    }
    if (timelineInvalidated || this._suppressTimelineAutoFetch) {
      if (this._renderTimer) clearTimeout(this._renderTimer);
      this._renderTimer = null;
      this._renderScheduled = false;
      this._loadAndRender();
      return;
    }
    if (now - (this._lastRenderTime || 0) < 30000) {
      if (!this._renderScheduled) {
        this._renderScheduled = true;
        this._renderTimer = setTimeout(() => {
          this._renderTimer = null;
          if (!this.isConnected) return;
          this._renderScheduled = false;
          if (this._isAutoRefreshEnabled()) this._loadAndRender();
        }, 30000 - (now - (this._lastRenderTime || 0)));
      }
      return;
    }
    this._loadAndRender();
  }

  get hass() { return this._hass; }

  _applyThemeV52(hass) {
    this._themeAppliedV52 = this.isConnected;
    try {
      const style = this.isConnected ? getComputedStyle(this) : null;
      var _bg = style ? (style.getPropertyValue('--card-background-color') || style.getPropertyValue('--primary-background-color') || '').trim() : '';
      var _d = false;
      if (_bg) {
        var _h, _r, _g, _b, _m;
        if (_bg.charAt(0) === '#') { _h = _bg.slice(1); if (_h.length === 3) _h = _h.replace(/(.)/g, '$1$1'); _r = parseInt(_h.slice(0,2),16); _g = parseInt(_h.slice(2,4),16); _b = parseInt(_h.slice(4,6),16); }
        else { _m = _bg.match(/[\d.]+/g); if (_m) { _r = +_m[0]; _g = +_m[1]; _b = +_m[2]; } }
        if (_r != null) _d = (0.2126*_r + 0.7152*_g + 0.0722*_b) / 255 < 0.5;
      } else if (hass && hass.themes) { _d = !!hass.themes.darkMode; }
      this.classList.toggle('bento-dark', _d);
    } catch (e) {}
  }

  // The automation set (entity ids and their config ids) changes rarely, while
  // hass.states is replaced on every state push. Compare cached automation
  // entity objects by reference and scan keys without allocating; rebuild the
  // sorted signature only when an automation was added, removed or re-keyed.
  _automationSetSignatureV52(states) {
    if (!states) {
      this._aaAutomationEntitiesV52 = new Map();
      this._aaAutomationSignatureV52 = '';
      return '';
    }
    const cache = this._aaAutomationEntitiesV52;
    let changed = !cache;
    if (!changed) {
      for (const [entityId, cached] of cache) {
        const entity = states[entityId];
        if (entity === cached.entity) continue;
        if (!entity || (entity.attributes?.id || '') !== cached.configId) { changed = true; break; }
        cached.entity = entity;
      }
    }
    if (!changed) {
      let count = 0;
      for (const entityId in states) {
        if (entityId.charCodeAt(0) !== 97 || !entityId.startsWith('automation.')) continue;
        count += 1;
        if (!cache.has(entityId)) { changed = true; break; }
      }
      if (count !== cache.size) changed = true;
    }
    if (!changed) return this._aaAutomationSignatureV52;
    const next = new Map();
    for (const entityId in states) {
      if (!entityId.startsWith('automation.')) continue;
      const entity = states[entityId];
      next.set(entityId, { entity, configId: entity?.attributes?.id || '' });
    }
    this._aaAutomationEntitiesV52 = next;
    this._aaAutomationSignatureV52 = Array.from(next, ([entityId, item]) => `${entityId}\u0000${item.configId}`)
      .sort()
      .join('\u0001');
    return this._aaAutomationSignatureV52;
  }

  // Automation entries of the given hass from the cached automation id list.
  _automationEntriesV52(hass) {
    const states = hass?.states;
    if (!states) return [];
    this._automationSetSignatureV52(states);
    const entries = [];
    for (const entityId of this._aaAutomationEntitiesV52.keys()) {
      const entity = states[entityId];
      if (entity) entries.push([entityId, entity]);
    }
    return entries;
  }

  connectedCallback() {
    if (this._isSmall()) {
      if (this._hass) this._renderSmall();
      return;
    }
    if (this._hass) this._applyThemeV52(this._hass);
    window.addEventListener('offline', this._diagnosticNetworkHandlerV3);
    window.addEventListener('online', this._diagnosticNetworkHandlerV3);
    this._diagnosticBrowserOnlineV3 = navigator.onLine !== false;
    this._listenDiagnosticConnectionV3(this._hass?.connection);
    this._lifecycleEpoch += 1;
    const epoch = this._lifecycleEpoch;
    this._activeLoadToken = null;
    this._abortTimelinePipeline();
    this._invalidateTraceStatistics();
    this._pendingLoad = false;
    this._suppressTimelineAutoFetch = false;
    this._loadingInProgress = false;
    this._firstHassRender = false;
    this._lastRenderTime = 0;
    queueMicrotask(() => {
      if (!this.isConnected || this._lifecycleEpoch !== epoch || !this._hass || this._firstHassRender) return;
      this._firstHassRender = true;
      this._loadAndRender();
    });
  }

  get _t() {
    const T = {
      pl: {
        title: 'Analizator Automatyzacji',
        loading: 'Wczytywanie...',
        noData: 'Brak danych',
        error: 'B\u0142\u0105d',
        refresh: 'Od\u015Bwie\u017C',
        automations: 'Automatyzacje',
        enabled: 'Aktywne',
        disabled: 'Nieaktywne',
        total: 'Razem',
        triggers: 'Wyzwalacze',
        actions: 'Akcje',
        conditions: 'Warunki',
        lastTriggered: 'Ostatnie uruchomienie',
        never: 'Nigdy',
        errorCountRecent: 'b\u0142\u0105d(y) w ostatnich uruchomieniach',
        justNow: 'przed chwil\u0105',
        excellent: 'Doskona\u0142y',
        good: 'Dobry',
        needsImprovement: 'Wymaga poprawy',
        noAutomationsMatching: 'Brak automatyzacji pasuj\u0105cych do filtr\u00f3w',
        totalLabel: '\u0141\u0105cznie',
        active: 'Aktywnych',
        disabledLabel: 'Wy\u0142\u0105czonych',
        unavailableBanner: 'automatyzacji ma stan niedostępny lub nieznany. Same stany nie wskazują przyczyny. Sprawdź Ustawienia → Naprawy i log Home Assistanta.',
        showUnavailable: 'Pokaż niedostępne',
        showAllAutomations: 'Pokaż wszystkie',
        errorsLabel: 'B\u0142\u0119dy w trasach',
        searchPlaceholder: 'Szukaj automatyzacji\u2026',
        runsTodayOption: 'Zachowane dzi\u015B',
        executionTime: 'Czas wykonania',
        descendingAscending: 'Malej\u0105co/Rosn\u0105co',
        allTime: 'Ca\u0142y czas',
        today: 'Dzi\u015B',
        mostActiveTodayTitle: 'Aktywno\u015B\u0107 zachowanych tras',
        executionTimeDistribution: 'Rozk\u0142ad czas\u00f3w wykonania',
        noExecutionTimeData: 'Brak danych o czasach wykonania \u2014 zbyt ma\u0142o uruchomie\u0144 z pe\u0142nymi danymi',
        noTriggerData: 'Brak danych o wyzwalaczach \u2014 konfiguracja automatyzacji niedost\u0119pna',
        noConfiguredTriggers: 'Brak skonfigurowanych wyzwalaczy',
        triggerConfigAdminRequired: 'Dane o wyzwalaczach: konfiguracja wymaga uprawnień administratora',
        errorBadge: 'b\u0142\u0105d',
        disabledBadge: 'wy\u0142\u0105czona',
        enableButton: 'W\u0142\u0105cz',
        noFailedAutomations: 'Brak nieudanych automatyzacji',
        noDisabledAutomations: 'Brak wy\u0142\u0105czonych automatyzacji',
        allRecent: 'Wszystkie automatyzacje by\u0142y ostatnio aktywne',
        withErrors: 'Z b\u0142\u0119dami',
        automationsWithErrors: 'Automatyzacje z b\u0142\u0119dami',
        disabledAutomations: 'Wy\u0142\u0105czone automatyzacje',
        tracesNotice: 'Domy\u015blnie HA przechowuje tylko <strong>5 ostatnich tras</strong> na automatyzacj\u0119. Trasy s\u0105 <strong>czyszczone po restarcie</strong> HA. Limit mo\u017cesz zwi\u0119kszy\u0107 przez <code>stored_traces</code> w konfiguracji automatyzacji.',
        tracesNoticeDetail: '\u2139\uFE0F Trace s\u0105 dost\u0119pne tylko dla administratora Home Assistanta i pozostaj\u0105 lokalnie w przegl\u0105darce.',
        closeButton: 'Zamknij',
        loadingData: '\u0141adowanie danych...',
        fetchingTraces: 'Pobieranie tras wykonania...',
        never: 'nigdy',
        minutesAgo: 'm temu',
        minutesAgoEn: 'm ago',
        hoursAgoSuffix: 'h temu',
        hoursAgoSuffixEn: 'h ago',
        daysAgoSuffix: 'd temu',
        daysAgoSuffixEn: 'd ago',
        secondsAgo: 's temu',
        secondsAgoEn: 's ago',
        todayCount: 'Zachowane uruchomienia dzi\u015B',
        averageTime: '\u015Aredni czas',
        todayRunsOption: 'Zachowane dzi\u015B',
        todayRunsOptionEn: 'Retained today',
        noFailedLabel: '\u2705 Brak b\u0142\u0119d\u00f3w w zachowanych trasach',
        noDisabledLabel: '\u2705 Brak wy\u0142\u0105czonych automatyzacji',
        noStaleLabel: '\u2705 Wszystkie automatyzacje by\u0142y ostatnio aktywne',
        sevenDays: '7 dni',
        fourteenDays: '14 dni',
        thirtyDays: '30 dni',
        name: 'Nazwa',
        state: 'Stan',
        descending: 'Malejąco',
        ascending: 'Rosnąco',
        dailyExecutions: 'Zachowane wykonania (14 dni)',
        noDailyTraceData: 'Wczytaj statystyki tras, aby zobaczy\u0107 zachowane wykonania z ostatnich 14 dni.',
        noTraceOptimizationData: 'Wczytaj statystyki tras, aby oceni\u0107 czasy i b\u0142\u0119dy w zachowanych wykonaniach.',
        noRetainedActivityData: 'Wczytaj statystyki tras w zak\u0142adce Wydajno\u015B\u0107 lub Optymalizacja, aby por\u00f3wna\u0107 zachowane wykonania.',
        systemHealthScope: 'Na podstawie stan\u00f3w i dost\u0119pnych danych',
        statistics: 'Statystyki',
        avgTimeLabel: '\u015Ar. zachowanego wykonania',
        withTimeData: 'Zachowanych zako\u0144czonych',
        retainedRuns: 'Zachowane wykonania',
        triggerTypes: 'Typ\u00f3w wyzwalaczy',
        noSlowAutomations: '\u2705 Brak wolnych automatyzacji w zachowanych trasach',
        noFailedAutomations2: '\u2705 Brak nieudanych automatyzacji',
        slowAutomationsTitle: '\u26A0\uFE0F Wolne zachowane wykonania (&gt;800ms)',
        failedAutomationsTitle: '\u274C B\u0142\u0119dy w zachowanych trasach',
        disabledAutomationsTitle: '\u23F8\uFE0F Wy\u0142\u0105czone automatyzacje',
        inactiveAutomationsTitle: '\uD83D\uDCA4 Nieaktywne automatyzacje (&gt;30 dni)',
        slowStat: 'Wolnych (&gt;800ms)',
        withErrorsStat: 'Z b\u0142\u0119dami',
        disabledStat: 'Wy\u0142\u0105czonych',
        inactiveStat: 'Nieaktywnych (&gt;30d)',
        lastUpdated: 'Ostatnia aktualizacja: ',
        automations: 'automatyzacji',
        tabOverview: 'Przegl\u0105d',
        tabPerformance: 'Wydajno\u015B\u0107',
        tabOptimization: 'Optymalizacja',
        phaseLoadingAutomations: 'Wczytywanie automatyzacji...',
        phaseLoadingMetadata: 'Pobieranie metadanych...',
        phaseLoadingTraces: 'Pobieranie tras wykonania...',
        phaseReadingStates: 'Odczytywanie stan\u00f3w automatyzacji...',
        phaseLoadingConfig: 'Pobieranie konfiguracji automatyzacji...',
        systemHealth: 'Stan systemu automatyzacji',
        triggerTypesTitle: 'Typy wyzwalaczy',
        tabTimeline: 'Oś czasu',
        timelineTitle: 'Linia czasu automatyzacji',
        timelineSelectPrompt: 'Wybierz automatyzację, aby zobaczyć jej ostatnią trasę wykonania.',
        timelineLoadError: 'Nie można pobrać danych trasy.',
        timelineNoTrace: 'Brak zachowanej trasy dla tej automatyzacji.',
        timelineLoading: 'Pobieranie trasy…',
        timelinePass: 'OK',
        timelineFail: 'Błąd',
        timelineSkipped: 'Pominięto',
        timelineChanged: 'Zmieniono',
        timelineLastTriggered: 'Ostatnie uruchomienie',
        timelineTracingTip: 'Uruchom automatyzację lub zwiększ stored_traces w jej konfiguracji, aby zachować więcej przebiegów.',
        timelineRun: 'Wykonanie',
        timelineBaseline: 'Wykonanie bazowe',
        timelineCompare: 'Porównaj',
        timelineComparing: 'Porównywanie…',
        timelineExport: 'Eksport diagnostyczny',
        traceStatsLoad: 'Wczytaj statystyki tras',
        traceStatsReload: 'Odśwież statystyki tras',
        traceStatsLoading: 'Wczytywanie statystyk tras…',
        traceStatsHint: 'Po zainstalowaniu integracji statystyki tras są odświeżane automatycznie dla administratora, gdy odświeżanie jest włączone.',
        traceStatsLoaded: 'Wczytano podsumowania tras',
        traceStatsTruncated: 'Przechowywanych jest {total} tras; statystyki obejmują {shown} najnowszych.',
        traceStatsNoData: 'Home Assistant nie przechowuje obecnie żadnych podsumowań tras.',
        traceStatsAdmin: 'Statystyki tras wymagają konta administratora Home Assistanta.',
      },
      en: {
        title: 'Automation Analyzer',
        loading: 'Loading...',
        noData: 'No data',
        error: 'Error',
        refresh: 'Refresh',
        automations: 'Automations',
        enabled: 'Enabled',
        disabled: 'Disabled',
        total: 'Total',
        triggers: 'Triggers',
        actions: 'Actions',
        conditions: 'Conditions',
        lastTriggered: 'Last triggered',
        never: 'Never',
        errorCountRecent: 'error(s) in recent runs',
        justNow: 'just now',
        excellent: 'Excellent',
        good: 'Good',
        needsImprovement: 'Needs improvement',
        noAutomationsMatching: 'No automations matching filters',
        totalLabel: 'Total',
        active: 'Active',
        disabledLabel: 'Disabled',
        unavailableBanner: 'automations have an unavailable or unknown state. State data does not identify the cause. Check Settings → Repairs and the Home Assistant log.',
        showUnavailable: 'Show unavailable',
        showAllAutomations: 'Show all',
        errorsLabel: 'Trace errors',
        searchPlaceholder: 'Search automations\u2026',
        runsTodayOption: 'Retained today',
        executionTime: 'Execution time',
        descendingAscending: 'Descending/Ascending',
        allTime: 'All time',
        today: 'Today',
        mostActiveTodayTitle: 'Retained trace activity',
        executionTimeDistribution: 'Execution time distribution',
        noExecutionTimeData: 'No execution time data \u2014 too few runs with complete data',
        noTriggerData: 'No trigger data \u2014 automation configuration unavailable',
        noConfiguredTriggers: 'No configured triggers',
        triggerConfigAdminRequired: 'Trigger data: configuration requires administrator access',
        errorBadge: 'error',
        disabledBadge: 'disabled',
        enableButton: 'Enable',
        noFailedAutomations: 'No failed automations',
        noDisabledAutomations: 'No disabled automations',
        allRecent: 'All automations were recently active',
        withErrors: 'With errors',
        automationsWithErrors: 'Automations with errors',
        disabledAutomations: 'Disabled automations',
        tracesNotice: 'By default HA stores only the <strong>last 5 traces</strong> per automation. Traces are <strong>cleared on restart</strong>. You can increase the limit with <code>stored_traces</code> in the automation configuration.',
        tracesNoticeDetail: '\u2139\uFE0F Traces require a Home Assistant administrator and remain local to your browser.',
        closeButton: 'Close',
        loadingData: 'Loading data...',
        fetchingTraces: 'Fetching execution traces...',
        never: 'never',
        minutesAgo: 'm ago',
        minutesAgoEn: 'm ago',
        hoursAgoSuffix: 'h ago',
        hoursAgoSuffixEn: 'h ago',
        daysAgoSuffix: 'd ago',
        daysAgoSuffixEn: 'd ago',
        secondsAgo: 's ago',
        secondsAgoEn: 's ago',
        todayCount: 'Retained runs today',
        averageTime: 'Average time',
        todayRunsOption: 'Retained today',
        todayRunsOptionEn: 'Retained today',
        noFailedLabel: '\u2705 No errors in retained traces',
        noDisabledLabel: '\u2705 No disabled automations',
        noStaleLabel: '\u2705 All automations were recently active',
        sevenDays: '7 days',
        fourteenDays: '14 days',
        thirtyDays: '30 days',
        name: 'Name',
        state: 'State',
        descending: 'Descending',
        ascending: 'Ascending',
        dailyExecutions: 'Retained executions (14 days)',
        noDailyTraceData: 'Load trace statistics to see retained executions from the last 14 days.',
        noTraceOptimizationData: 'Load trace statistics to evaluate timings and errors in retained executions.',
        noRetainedActivityData: 'Load trace statistics in Performance or Optimization to compare retained executions.',
        systemHealthScope: 'Based on states and available data',
        statistics: 'Statistics',
        avgTimeLabel: 'Avg. retained run',
        withTimeData: 'Retained completed',
        retainedRuns: 'Retained runs',
        triggerTypes: 'Trigger types',
        noSlowAutomations: '\u2705 No slow automations in retained traces',
        noFailedAutomations2: '\u2705 No failed automations',
        slowAutomationsTitle: '\u26A0\uFE0F Slow retained executions (&gt;800ms)',
        failedAutomationsTitle: '\u274C Errors in retained traces',
        disabledAutomationsTitle: '\u23F8\uFE0F Disabled automations',
        inactiveAutomationsTitle: '\uD83D\uDCA4 Inactive automations (&gt;30 days)',
        slowStat: 'Slow (&gt;800ms)',
        withErrorsStat: 'With errors',
        disabledStat: 'Disabled',
        inactiveStat: 'Inactive (&gt;30d)',
        lastUpdated: 'Last updated: ',
        automations: 'automations',
        tabOverview: 'Overview',
        tabPerformance: 'Performance',
        tabOptimization: 'Optimization',
        phaseLoadingAutomations: 'Loading automations...',
        phaseLoadingMetadata: 'Fetching metadata...',
        phaseLoadingTraces: 'Fetching execution traces...',
        phaseReadingStates: 'Reading automation states...',
        phaseLoadingConfig: 'Fetching automation configuration...',
        systemHealth: 'Automation system health',
        triggerTypesTitle: 'Trigger Types',
        tabTimeline: 'Timeline',
        timelineTitle: 'Automation trace timeline',
        timelineSelectPrompt: 'Select an automation to view its latest trace.',
        timelineLoadError: 'Could not fetch trace data.',
        timelineNoTrace: 'No retained trace is available for this automation.',
        timelineLoading: 'Fetching trace…',
        timelinePass: 'Pass',
        timelineFail: 'Error',
        timelineSkipped: 'Skipped',
        timelineChanged: 'Changed',
        timelineLastTriggered: 'Last triggered',
        timelineTracingTip: 'Run the automation or increase stored_traces in its configuration to retain more runs.',
        timelineRun: 'Run',
        timelineBaseline: 'Baseline run',
        timelineCompare: 'Compare',
        timelineComparing: 'Comparing…',
        timelineExport: 'Diagnostic export',
        traceStatsLoad: 'Load trace statistics',
        traceStatsReload: 'Refresh trace statistics',
        traceStatsLoading: 'Loading trace statistics…',
        traceStatsHint: 'With the integration installed, trace statistics refresh automatically for administrators when auto refresh is enabled.',
        traceStatsLoaded: 'Trace summaries loaded',
        traceStatsTruncated: 'Home Assistant keeps {total} runs; statistics cover the {shown} most recent.',
        traceStatsNoData: 'Home Assistant does not currently retain any trace summaries.',
        traceStatsAdmin: 'Trace statistics require a Home Assistant administrator account.',
      },
    };
    return T[this._lang] || T.en;
  }

  _sanitize(s) { try { return decodeURIComponent(escape(s)); } catch(e) { return s; } }

  _isAutoRefreshEnabled() {
    return this.config?.auto_refresh !== false;
  }

  _isLifecycleActive(epoch, hass, generation) {
    if (!this.isConnected || this._lifecycleEpoch !== epoch || !hass || !this._hass) return false;
    if (generation !== undefined && generation !== this._sessionGeneration) return false;
    // A new hass object for the same connection and user is the same session.
    return (hass.connection || null) === (this._hass.connection || null)
      && (hass.user?.id ?? null) === (this._hass.user?.id ?? null);
  }

  _isLoadActive(token) {
    return Boolean(token) && this._activeLoadToken === token
      && this._isLifecycleActive(token.epoch, token.hass, token.generation);
  }

  async _loadAndRender(options = {}) {
    if (this._isSmall() || this._loadingInProgress || !this.isConnected || !this._hass) return;
    const token = { epoch: this._lifecycleEpoch, hass: this._hass, generation: this._sessionGeneration };
    this._activeLoadToken = token;
    this._pendingLoad = false;
    this._loadingInProgress = true;
    // Stale-while-revalidate: once data is shown, a refresh keeps it on screen,
    // shows no spinner or toast and repaints once, only if the result differs.
    const background = options.explicit !== true && this.automationStats.size > 0;
    if (!background) {
      this._isLoading = true;
      this.render(); // Show loading spinner immediately (fixes blank page)
    }
    try {
      await this.updateAutomationData(token, { background });
      if (!this._isLoadActive(token)) return;
      if (background) this._renderIfChangedV52();
      else this.render();
      this._lastRenderTime = Date.now();
      this._scheduleTraceStatistics(0);
    } finally {
      if (token.epoch === this._lifecycleEpoch) {
        if (this._activeLoadToken === token) this._activeLoadToken = null;
        this._loadingInProgress = false;
        if (!this._pendingLoad) this._loadingPhase = "";
        if (this._pendingLoad && this.isConnected) {
          this._pendingLoad = false;
          queueMicrotask(() => this._loadAndRender());
        }
      }
    }
  }

  async _loadChartJS() {
    if (this._chartJsLoaded) return AAChart;
    if (document.createElement('canvas').getContext('2d')) {
      this._chartJsLoaded = true;
      return AAChart;
    }
    this.shadowRoot.querySelectorAll('canvas').forEach(canvas => {
      canvas.closest('.canvas-wrap')?.classList.add('chart-unavailable-wrap');
      canvas.closest('.card')?.classList.add('chart-unavailable-card');
      const fallback = document.createElement('div');
      fallback.className = 'chart-unavailable';
      fallback.setAttribute('role', 'status');
      fallback.textContent = 'Chart unavailable — numeric analysis remains available.';
      canvas.replaceWith(fallback);
    });
    return null;
  }

  async _getAllAutomationConfigs(automations, loadToken = null) {
    const hass = loadToken?.hass || this._hass;
    const inactive = () => loadToken && !this._isLoadActive(loadToken);
    if (!hass || typeof hass.callWS !== 'function' || !Array.isArray(automations)) return [];
    // automation/config is an admin-only Home Assistant command. Non-admin users keep the
    // state-based statistics and see trigger details as unavailable instead of an error.
    if (hass.user?.is_admin !== true) {
      this._configAccess = 'admin_required';
      return [];
    }
    const now = Date.now();
    if (now - this._configCacheAt > _AA_CONFIG_CACHE_TTL_MS) this._configCache.clear();
    const pending = automations
      .map(([entityId]) => entityId)
      .filter(entityId => !this._configCache.has(entityId));
    let failures = 0;
    let cursor = 0;
    const worker = async () => {
      while (cursor < pending.length) {
        const entityId = pending[cursor++];
        if (inactive()) return;
        try {
          const result = await hass.callWS({ type: 'automation/config', entity_id: entityId });
          if (inactive()) return;
          const config = result && typeof result === 'object' ? result.config : null;
          // Retain only metadata used by the card, never raw automation payloads.
          let metadata = null;
          if (config && typeof config === 'object') {
            const parsed = this._parseAutomationConfig(config);
            metadata = {
              id: typeof config.id === 'string' ? config.id : null,
              totalActions: parsed.actions.length,
              conditions: parsed.conditions.length,
              triggerTypes: this._getTriggerTypes(parsed.triggers),
            };
          }
          this._configCache.set(entityId, metadata);
        } catch (_error) {
          if (inactive()) return;
          failures += 1;
          this._configCache.set(entityId, null);
        }
      }
    };
    const workers = [];
    for (let i = 0; i < Math.min(_AA_CONFIG_CONCURRENCY, pending.length); i += 1) workers.push(worker());
    await Promise.all(workers);
    if (inactive()) return [];
    if (pending.length > 0) this._configCacheAt = now;
    this._configAccess = automations.every(([entityId]) => this._configCache.get(entityId))
      ? 'available' : 'unavailable';
    if (failures > 0) console.warn('[ha-automation-analyzer] automation_config_partial', failures);
    const configs = [];
    for (const [entityId] of automations) {
      const config = this._configCache.get(entityId);
      if (config) configs.push({ ...config, __entityId: entityId });
    }
    return configs;
  }

  _parseAutomationConfig(configObj) {
    if (!configObj) return { triggers: [], actions: [], conditions: [] };
    const triggerRaw = configObj.trigger || configObj.triggers;
    const actionRaw = configObj.action || configObj.actions;
    const conditionRaw = configObj.condition || configObj.conditions;
    const triggers = triggerRaw ? (Array.isArray(triggerRaw) ? triggerRaw : [triggerRaw]) : [];
    const actions = actionRaw ? (Array.isArray(actionRaw) ? actionRaw : [actionRaw]) : [];
    const conditions = conditionRaw ? (Array.isArray(conditionRaw) ? conditionRaw : [conditionRaw]) : [];
    return { triggers, actions, conditions };
  }

  _getTriggerTypes(triggers) {
    const types = new Set();
    triggers.forEach(trigger => {
      if (trigger && typeof trigger === "object") {
        const type = trigger.platform || trigger.trigger;
        if (typeof type === "string" && type) types.add(type);
      }
    });
    return Array.from(types);
  }

  _calculateHealthScore() {
    if (this.automationStats.size === 0) return 0;
    const total = this.automationStats.size;
    const disabled = this.disabledAutomations.length;
    const unavailable = this.unavailableAutomations.length;
    const failed = this.failedAutomations.size;
    const slow = Array.from(this.automationStats.values()).filter(a => typeof a.avgExecutionTime === "number" && a.avgExecutionTime > 800).length;
    const stale = Array.from(this.automationStats.values()).filter(a => {
      if (!a.lastTriggered || a.state === "off") return false;
      const daysSince = (Date.now() - a.lastTriggered.getTime()) / (1000 * 60 * 60 * 24);
      return daysSince > 30;
    }).length;
    let score = 100;
    score -= (disabled / total) * 15;
    // Unavailable automations cannot run at all; any of them caps the score below "Excellent".
    if (unavailable > 0) score = Math.min(score - (unavailable / total) * 40, 74);
    score -= (failed / total) * 25;
    score -= (slow / total) * 10;
    score -= (stale / total) * 5;
    return Math.max(0, Math.round(score));
  }

  async updateAutomationData(loadToken = null, options = {}) {
    const hass = loadToken?.hass || this._hass;
    const inactive = () => loadToken && !this._isLoadActive(loadToken);
    const background = options.background === true;
    if (inactive()) return;
    if (!hass || !hass.states) {
      if (!inactive()) this._isLoading = false;
      return;
    }
    if (!background) {
      this._isLoading = true;
      this._loadingPhase = this._t.phaseReadingStates;
    }
    try {
      const automations = this._automationEntriesV52(hass);
      const configurable = automations.filter(([, entity]) => entity.state !== "unavailable" && entity.state !== "unknown");
      // A background refresh fetches first and then swaps all values in one
      // synchronous step, so no paint in between sees half-rebuilt statistics.
      const prefetchedConfigs = background ? await this._getAllAutomationConfigs(configurable, loadToken) : null;
      if (inactive()) return;
      this._fetchError = null;
      // A routine state/config refresh does not revoke an administrator's explicit
      // trace request. Rebuild the base values, then reapply that retained result.
      // Session, role and automation-set changes invalidate it in the hass setter.
      const retainedTraceStatistics = this._traceStatsCapability;
      this._restoreTraceStatisticsBase();
      this.automationStats.clear();
      this.triggerTypes.clear();
      this.failedAutomations.clear();
      this.disabledAutomations = [];
      this.unavailableAutomations = [];
      this.executionTimes = [];

      // --- Phase 1: Instant pass using hass states only (ZERO API calls) ---
      const automationMeta = [];
      for (const [id, entity] of automations) {
        const name = this._sanitize(entity.attributes?.friendly_name || id.replace("automation.", ""));
        const isDisabled = entity.state === "off";
        if (isDisabled && !this.config.show_disabled) continue;
        // State data identifies unavailability, but cannot diagnose its cause.
        const isUnavailable = entity.state === "unavailable" || entity.state === "unknown";
        if (isUnavailable) {
          this.unavailableAutomations.push({ id, name, automationId: entity.attributes?.id || id.replace("automation.", "") });
        }

        const internalId = entity.attributes?.id || id.replace("automation.", "");

        if (isDisabled) {
          this.disabledAutomations.push({ id, name, automationId: internalId });
        }

        const lastTriggered = entity.attributes?.last_triggered
          ? new Date(entity.attributes.last_triggered)
          : null;

        this.automationStats.set(id, {
          id, automationId: internalId, name,
          state: entity.state, lastTriggered,
          todayCount: 0, avgExecutionTime: "N/A",
          totalActions: 0, conditions: 0,
          triggerTypes: [], primaryTrigger: "unknown",
          isFailed: false, traceCount: 0
        });

        automationMeta.push({ id, entity, name, internalId, isDisabled, lastTriggered });
      }

      this._isLoading = false;
      this._lastUpdated = new Date();
      this._suppressTimelineAutoFetch = false;
      this._applyTraceStatistics(retainedTraceStatistics);
      let allConfigs = prefetchedConfigs;
      if (!background) {
        // First load: show basic stats immediately (no API calls made yet),
        // with the configuration phase announced in an overlay toast.
        this._loadingPhase = this._t.phaseLoadingConfig;
        this.render();
        // --- Phase 2: Fetch automation configs (enriches trigger types) ---
        allConfigs = await this._getAllAutomationConfigs(configurable, loadToken);
        if (inactive()) return;
      }
      const configByEntityId = new Map();
      for (const [entityId, entity] of automations) {
        const direct = allConfigs.find(c => c.__entityId === entityId);
        if (direct) { configByEntityId.set(entityId, direct); continue; }
        const attrId = entity.attributes?.id;
        if (attrId) {
          const found = allConfigs.find(c => c.id === attrId);
          if (found) { configByEntityId.set(entityId, found); continue; }
        }
        const friendlyName = entity.attributes?.friendly_name;
        if (friendlyName) {
          const found = allConfigs.find(c => c.alias === this._sanitize(friendlyName));
          if (found) { configByEntityId.set(entityId, found); continue; }
        }
        const slug = entityId.replace("automation.", "");
        const found = allConfigs.find(c => c.id === slug);
        if (found) { configByEntityId.set(entityId, found); }
      }

      // Enrich automationStats with config data
      this.triggerTypes.clear();
      for (const a of automationMeta) {
        const configObj = configByEntityId.get(a.id);
        const existing = this.automationStats.get(a.id);
        if (existing && configObj) {
          const triggerTypesList = configObj.triggerTypes;
          existing.automationId = configObj.id || existing.automationId;
          existing.totalActions = configObj.totalActions;
          existing.conditions = configObj.conditions;
          existing.triggerTypes = triggerTypesList;
          existing.primaryTrigger = triggerTypesList[0] || "unknown";
          a.internalId = existing.automationId;
          triggerTypesList.forEach(type => {
            this.triggerTypes.set(type, (this.triggerTypes.get(type) || 0) + 1);
          });
        }
      }
      this._applyTraceStatistics(retainedTraceStatistics);
      // The caller paints the enriched result once.
      this._loadingPhase = "";
      this._lastUpdated = new Date();
    } catch (_error) {
      if (inactive()) return;
      this._fetchError = this._lang === 'pl'
        ? 'Nie można wczytać danych automatyzacji.' : 'Could not load automation data.';
      console.error('[ha-automation-analyzer] automation_data_unavailable');
    } finally {
      if (!inactive()) this._isLoading = false;
    }
  }

  getTopAutomations(count = 5) {
    const all = Array.from(this.automationStats.values()).filter(a => a.state === "on");
    // Primary sort: todayCount, secondary: traceCount, tertiary: most recently triggered
    return all.sort((a, b) => {
      if (b.todayCount !== a.todayCount) return b.todayCount - a.todayCount;
      if (b.traceCount !== a.traceCount) return b.traceCount - a.traceCount;
      const aTime = a.lastTriggered ? a.lastTriggered.getTime() : 0;
      const bTime = b.lastTriggered ? b.lastTriggered.getTime() : 0;
      return bTime - aTime;
    }).slice(0, count);
  }

  getRecentlyTriggered(count = 10) {
    return Array.from(this.automationStats.values())
      .filter(a => a.lastTriggered && a.state === "on")
      .sort((a, b) => b.lastTriggered.getTime() - a.lastTriggered.getTime())
      .slice(0, count);
  }

  getStaleAutomations(daysThreshold = 30) {
    const now = Date.now();
    return Array.from(this.automationStats.values())
      .filter(a => {
        if (a.state === "off") return false;
        if (!a.lastTriggered) return true;
        return (now - a.lastTriggered.getTime()) / (1000 * 60 * 60 * 24) > daysThreshold;
      })
      .sort((a, b) => {
        const aTime = a.lastTriggered ? a.lastTriggered.getTime() : 0;
        const bTime = b.lastTriggered ? b.lastTriggered.getTime() : 0;
        return aTime - bTime;
      });
  }

  getExecutionDistribution() {
    const distribution = { "0-100ms": 0, "100-500ms": 0, "500-1s": 0, "1-5s": 0, "5s+": 0 };
    this.executionTimes.forEach(time => {
      if (time < 100) distribution["0-100ms"]++;
      else if (time < 500) distribution["100-500ms"]++;
      else if (time < 1000) distribution["500-1s"]++;
      else if (time < 5000) distribution["1-5s"]++;
      else distribution["5s+"]++;
    });
    return distribution;
  }

  getTriggerTypeData() {
    return Array.from(this.triggerTypes.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);
  }

  getOptimizationData() {
    const slow = Array.from(this.automationStats.values())
      .filter(a => typeof a.avgExecutionTime === "number" && a.avgExecutionTime > 800)
      .sort((a, b) => b.avgExecutionTime - a.avgExecutionTime);
    const failed = Array.from(this.failedAutomations.entries())
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => a.name.localeCompare(b.name));
    const disabled = this.disabledAutomations.slice();
    const stale = this.getStaleAutomations();
    return { slow, failed, disabled, stale };
  }

  _getComputedColors() {
    const style = getComputedStyle(this);
    const dark = this.classList.contains('bento-dark');
    return {
      primary: style.getPropertyValue("--primary-color").trim() || "#3B82F6",
      secondary: style.getPropertyValue("--secondary-text-color").trim() || (dark ? "#94a3b8" : "#64748b"),
      error: style.getPropertyValue("--error-color").trim() || "#EF4444",
      success: style.getPropertyValue("--success-color").trim() || "#10B981",
      warning: style.getPropertyValue("--warning-color").trim() || "#F59E0B",
      textPrimary: style.getPropertyValue("--primary-text-color").trim() || "#1e293b",
      border: style.getPropertyValue("--divider-color").trim() || "#e0e0e0",
      cardBg: style.getPropertyValue("--card-background-color").trim() || (dark ? "#16213e" : "#ffffff"),
      accent: style.getPropertyValue("--accent-color").trim() || "#3B82F6"
    };
  }

  _formatDateTime(date, options = {}) {
    const locale = this._hass?.locale || {};
    const timeZone = this._aaCalendarZoneV3();
    const hour12 = locale.time_format === '12' ? true : locale.time_format === '24' ? false : undefined;
    return date.toLocaleString(this._hass?.language || locale.language || (this._lang === 'pl' ? 'pl-PL' : 'en-US'), { ...options, timeZone, hour12 });
  }

  _formatLastUpdated() {
    if (!this._lastUpdated) return this._t.never;
    const diff = Date.now() - this._lastUpdated;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const suffix = this._lang === 'pl' ? this._t.secondsAgo : this._t.secondsAgoEn;
    const minuteSuffix = this._lang === 'pl' ? this._t.minutesAgo : this._t.minutesAgoEn;
    if (seconds < 60) return `${seconds}${suffix}`;
    if (minutes < 60) return `${minutes}${minuteSuffix}`;
    return this._formatDateTime(this._lastUpdated, { hour: "2-digit", minute: "2-digit" });
  }

  _formatTimeSince(date) {
    if (!date) return this._t.never;
    const diff = Date.now() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);
    const minuteSuffix = this._lang === 'pl' ? this._t.minutesAgo : this._t.minutesAgoEn;
    const hourSuffix = this._lang === 'pl' ? this._t.hoursAgoSuffix : this._t.hoursAgoSuffixEn;
    const daySuffix = this._lang === 'pl' ? this._t.daysAgoSuffix : this._t.daysAgoSuffixEn;
    if (mins < 1) return this._t.justNow;
    if (mins < 60) return `${mins}${minuteSuffix}`;
    if (hours < 24) return `${hours}${hourSuffix}`;
    if (days < 7) return `${days}${daySuffix}`;
    return this._formatDateTime(date, { day: "numeric", month: "short" });
  }

  _navigateToAutomation(automationId) {
    if (typeof automationId !== 'string' || !automationId) return;
    const path = `/config/automation/edit/${encodeURIComponent(automationId)}`;
    // Method 1: HA frontend navigate (works in dashboard cards)
    if (this._hass && typeof this._hass.navigate === "function") {
      this._hass.navigate(path);
      return;
    }
    // Method 2: fire Home Assistant's location-changed event.
    try {
      const event = new CustomEvent("location-changed", { detail: { replace: false } });
      window.history.pushState(null, "", path);
      window.dispatchEvent(event);
      return;
    } catch (_error) {
      console.warn('[ha-automation-analyzer] navigation_unavailable');
    }
    // Method 3: Direct URL change (last resort)
    window.location.href = path;
  }

  async _toggleAutomation(entityId, enable) {
    if (!this._hass) return;
    // 5.3.1: enabling or disabling an automation is an administrator action.
    if (this._hass.user?.is_admin !== true) return;
    const epoch = this._lifecycleEpoch;
    const generation = this._sessionGeneration;
    const hass = this._hass;
    const previousEntity = hass.states?.[entityId];
    const previousState = previousEntity?.state;
    try {
      await hass.callService("automation", enable ? "turn_on" : "turn_off", {
        entity_id: entityId
      });
      if (!this._isLifecycleActive(epoch, hass, generation)) return;
      // Service acceptance is not state evidence. Only a new HA entity snapshot
      // with the requested transition confirms the currently observed state.
      const observedEntity = this._hass.states?.[entityId];
      const confirmed = observedEntity !== previousEntity
        && previousState === (enable ? 'off' : 'on')
        && observedEntity?.state === (enable ? 'on' : 'off');
      const message = this._lang === 'pl'
        ? confirmed
          ? (enable ? 'Zaobserwowano włączoną automatyzację.' : 'Zaobserwowano wyłączoną automatyzację.')
          : (enable ? 'Przyjęto żądanie włączenia automatyzacji; jej stan nie został jeszcze potwierdzony.'
            : 'Przyjęto żądanie wyłączenia automatyzacji; jej stan nie został jeszcze potwierdzony.')
        : confirmed
          ? (enable ? 'Observed automation state: enabled.' : 'Observed automation state: disabled.')
          : (enable ? 'Enable request accepted; the automation state is not yet confirmed.'
            : 'Disable request accepted; the automation state is not yet confirmed.');
      this._toast(message, confirmed ? 'success' : 'unconfirmed');
      // Refresh data after toggle
      if (this._refreshTimer) clearTimeout(this._refreshTimer);
      this._refreshTimer = setTimeout(() => {
        this._refreshTimer = null;
        if (this._isLifecycleActive(epoch, hass, generation)) this._loadAndRender();
      }, 1000);
    } catch (_error) {
      if (!this._isLifecycleActive(epoch, hass, generation)) return;
      console.error('[ha-automation-analyzer] automation_toggle_failed');
      // Never read backend text or invoke a code getter. Unknown failures can
      // happen after the service executed, so they cannot prove rejection.
      let rejected = false;
      try {
        const descriptor = _error && typeof _error === 'object'
          ? Reflect.getOwnPropertyDescriptor(_error, 'code') : null;
        rejected = !!descriptor && 'value' in descriptor
          && ['unauthorized', 'service_not_found', 'invalid_format'].includes(descriptor.value);
      } catch (_ignored) {}
      const message = this._lang === 'pl'
        ? rejected ? 'Żądanie zmiany stanu automatyzacji zostało odrzucone.'
          : 'Nie potwierdzono zmiany stanu automatyzacji. Sprawdź jej stan przed ponowieniem.'
        : rejected ? 'The automation state change request was rejected.'
          : 'The automation state change was not confirmed. Check its state before trying again.';
      this._toast(message, rejected ? 'error' : 'unconfirmed');
    }
  }

  _toast(message, outcome = 'unconfirmed') {
    try {
      const result = createUiV3({ language: this._lang }).status(outcome);
      this.dispatchEvent(new CustomEvent("hass-notification", {
        detail: { message: `${result.icon} ${result.label} — ${message}` },
        bubbles: true,
        composed: true,
      }));
    } catch (e) {}
  }

  _isTimelineActive(token) {
    return Boolean(token) && this._activeTimelineToken === token
      && this._isLifecycleActive(token.epoch, token.hass, token.generation);
  }

  _resetTimelineRunState() {
    this._timelineRuns = [];
    this._timelineSelectedRunId = null;
    this._timelineBaselineRunId = null;
    this._timelineBaselineData = null;
    this._timelineComparison = null;
    this._timelineCompareLoading = false;
    this._timelinePageCursor = null;
  }

  _abortTimelinePipeline() {
    const token = this._activeTimelineToken;
    if (token?.controller && !token.controller.signal.aborted) token.controller.abort();
    this._activeTimelineToken = null;
    this._timelineCompareLoading = false;
  }

  _timelineMessage(status) {
    if (status === 'permission_denied' || status === 'unknown_role') {
      return this._lang === 'pl'
        ? 'Dostęp do tras wymaga konta administratora Home Assistanta.'
        : 'Automation traces require a Home Assistant administrator account.';
    }
    if (status === 'malformed') {
      return this._lang === 'pl'
        ? 'Home Assistant zwrócił nieobsługiwany format trasy. Dane zostały bezpiecznie odrzucone.'
        : 'Home Assistant returned an unsupported trace format. The data was safely rejected.';
    }
    if (status === 'no_data') return this._t.timelineNoTrace;
    return this._t.timelineLoadError;
  }

  _newTimelineToken() {
    this._abortTimelinePipeline();
    const token = {
      epoch: this._lifecycleEpoch,
      hass: this._hass,
      generation: this._sessionGeneration,
      controller: new AbortController()
    };
    if (!this._isLifecycleActive(token.epoch, token.hass)) return null;
    this._activeTimelineToken = token;
    return token;
  }

  async _fetchTimeline(entityId, requestedRunId = null) {
    const token = this._newTimelineToken();
    if (!token) return;
    const stats = this.automationStats.get(entityId);
    const automationId = (stats && stats.automationId) ? stats.automationId : entityId.replace('automation.', '');
    this._timelineLoading = true;
    this._timelineData = null;
    this._timelineError = null;
    this._resetTimelineRunState();
    this.render();

    try {
      const listed = await _aaRequestTraceList({
        hass: token.hass,
        itemId: automationId,
        signal: token.controller.signal
      });
      if (!this._isTimelineActive(token)) return;
      if (listed.status !== 'available') {
        if (listed.status === 'no_data') this._timelineData = { empty: true, capability: listed, entityId, stats };
        else if (listed.status !== 'aborted') this._timelineError = listed.status;
        return;
      }
      this._timelineRuns = listed.data.runs.filter(run => run.kind === 'execution');
      const selected = this._timelineRuns.find(run => run.run_id === requestedRunId)
        || this._timelineRuns[0];
      if (!selected) {
        this._timelineData = { empty: true, capability: listed, entityId, stats };
        return;
      }
      this._timelineSelectedRunId = selected.run_id;
      const capability = await _aaRequestFullTrace({
        hass: token.hass,
        itemId: automationId,
        runId: selected.run_id,
        signal: token.controller.signal
      });
      if (!this._isTimelineActive(token)) return;
      if (capability.status === 'available') {
        this._timelineData = { capability, trace: capability.data, summary: selected, entityId, stats };
      } else if (capability.status === 'no_data') {
        this._timelineData = { empty: true, capability, entityId, stats };
      } else if (capability.status !== 'aborted') this._timelineError = capability.status;
    } finally {
      if (this._isTimelineActive(token)) {
        this._activeTimelineToken = null;
        this._timelineLoading = false;
        this.render();
      }
    }
  }

  async _fetchTimelineRun(entityId, runId) {
    const token = this._newTimelineToken();
    if (!token) return;
    const stats = this.automationStats.get(entityId);
    const automationId = stats?.automationId || entityId.replace('automation.', '');
    const summary = this._timelineRuns.find(run => run.run_id === runId);
    if (!summary) {
      this._activeTimelineToken = null;
      this._timelineError = 'no_data';
      this.render();
      return;
    }
    this._timelineLoading = true;
    this._timelineError = null;
    this._timelineData = null;
    this._timelineSelectedRunId = runId;
    this._timelineBaselineRunId = null;
    this._timelineBaselineData = null;
    this._timelineComparison = null;
    this.render();
    try {
      const capability = await _aaRequestFullTrace({
        hass: token.hass,
        itemId: automationId,
        runId,
        signal: token.controller.signal
      });
      if (!this._isTimelineActive(token)) return;
      if (capability.status === 'available') {
        this._timelineData = { capability, trace: capability.data, summary, entityId, stats };
      } else if (capability.status === 'no_data') {
        this._timelineData = { empty: true, capability, entityId, stats };
      } else if (capability.status !== 'aborted') this._timelineError = capability.status;
    } finally {
      if (this._isTimelineActive(token)) {
        this._activeTimelineToken = null;
        this._timelineLoading = false;
        this.render();
      }
    }
  }

  async _compareTimelineRuns() {
    const entityId = this._selectedTimelineId;
    const baselineRunId = this._timelineBaselineRunId;
    const currentCapability = this._timelineData?.capability;
    if (!entityId || !baselineRunId || currentCapability?.status !== 'available'
      || baselineRunId === this._timelineSelectedRunId) return;
    const token = this._newTimelineToken();
    if (!token) return;
    const comparisonFocused = this.shadowRoot.activeElement?.id === 'tl-compare-btn';
    const stats = this.automationStats.get(entityId);
    const automationId = stats?.automationId || entityId.replace('automation.', '');
    this._timelineCompareLoading = true;
    this._timelineComparison = null;
    this.render();
    if (comparisonFocused) this.shadowRoot.getElementById('tl-comparison-result')?.focus({ preventScroll: true });
    try {
      const baseline = await _aaRequestFullTrace({
        hass: token.hass,
        itemId: automationId,
        runId: baselineRunId,
        signal: token.controller.signal
      });
      if (!this._isTimelineActive(token)) return;
      this._timelineBaselineData = baseline.status === 'available' ? baseline : null;
      this._timelineComparison = baseline.status === 'available'
        ? _aaCompareTraceRuns(baseline.data, currentCapability.data)
        : baseline;
    } finally {
      if (this._isTimelineActive(token)) {
        this._activeTimelineToken = null;
        this._timelineCompareLoading = false;
        this.render();
      }
    }
  }

  _listenDiagnosticConnectionV3(connection) {
    if (connection === this._diagnosticEventConnectionV3) return;
    for (const type of ['ready', 'disconnected']) this._diagnosticEventConnectionV3?.removeEventListener?.(type, this._diagnosticConnectionHandlersV3[type]);
    this._diagnosticEventConnectionV3 = connection || null;
    this._diagnosticConnectionOnlineV3 = connection?.connected !== false;
    for (const type of ['ready', 'disconnected']) connection?.addEventListener?.(type, this._diagnosticConnectionHandlersV3[type]);
  }

  _syncDiagnosticContextV3(notify = true) {
    const hass = this._hass;
    const connected = this.isConnected && !!hass && navigator.onLine !== false
      && this._diagnosticBrowserOnlineV3 && this._diagnosticConnectionOnlineV3
      && hass.connection?.connected !== false && hass.connection?.socket?.readyState !== 3;
    const parts = [hass?.connection, hass?.user?.id, hass?.user?.is_admin, this._sessionGeneration,
      this._timelineData?.capability, this._timelineComparison, this._timelineSelectedRunId,
      this._timelineLoading, this._timelineCompareLoading, connected, this._lang, this._diagnosticBlockedCapabilityV3];
    if (!this._diagnosticPartsV3 || parts.some((value, i) => value !== this._diagnosticPartsV3[i])) {
      this._diagnosticPartsV3 = parts;
      this._diagnosticRevisionV3++;
      if (notify) this._diagnosticDialogV3?.contextChanged();
    }
    return connected;
  }

  _diagnosticContextV3() {
    const connected = this._syncDiagnosticContextV3(false);
    const capability = this._timelineData?.capability;
    return {
      role: this._hass?.user?.is_admin === true ? 'admin' : 'not-admin',
      userId: this._hass?.user?.id || 'unknown',
      connectionId: 'analyzer-session-' + this._sessionGeneration,
      datasetId: 'normalized-timeline-diagnostic', revision: this._diagnosticRevisionV3,
      connected, canExport: this._hass?.user?.is_admin === true && !!this._hass?.user?.id,
      sourceConfirmed: !!capability && capability !== this._diagnosticBlockedCapabilityV3
        && !this._timelineLoading && !this._timelineCompareLoading && _aaIsDiagnosticTraceCapability(capability)
    };
  }

  _diagnosticPayloadV3() {
    const context = this._diagnosticContextV3();
    if (!context.connected || !context.canExport || !context.sourceConfirmed) return { status: 'no_data', serialized: '' };
    const diagnostic = _aaBuildDiagnostic({ capability: this._timelineData.capability,
      comparison: this._timelineComparison?.status === 'available' ? this._timelineComparison : null,
      generatedAt: this._timelineData.capability.observed_at });
    if (diagnostic.status === 'unavailable') return { status: 'no_data', serialized: '' };
    const pl = this._lang === 'pl';
    const included = [pl ? 'Anonimowy stan wykonania, zmierzone czasy i ścieżki kroków' : 'Anonymous run state, measured times and step paths'];
    if (diagnostic.comparison) included.push(pl ? 'Porównanie dwóch wybranych tras' : 'Comparison of the two selected traces');
    const excluded = [pl ? 'Identyfikatory i nazwy automatyzacji, tras, osób oraz urządzeń' : 'Automation, run, person and device IDs and names',
      pl ? 'Tokeny, użytkownicy, adresy, zmienne, komunikaty i surowa konfiguracja' : 'Tokens, users, addresses, variables, messages and raw configuration'];
    const sourceLimit = pl ? 'Tylko zachowane kroki wybranej trasy. Retencja HA może pomijać historię; brak czasu pozostaje null. Ten raport zawsze pomija pola identyfikujące, również po zaznaczeniu opcji prywatnych.'
      : 'Only retained steps of the selected trace. HA retention may omit history; missing duration stays null. This report always excludes identifying fields, including when private fields are requested.';
    const status = diagnostic.run.duration_ms === null || diagnostic.run.state === 'running' ? 'partial' : 'success';
    const payload = { ...diagnostic, status, included, excluded, sourceLimit };
    return { serialized: JSON.stringify(payload, null, 2) + '\n', status, confirmed: true, sourceConfirmed: true, included, excluded, sourceLimit };
  }

  async _downloadDiagnosticV3({ blob, filename, context, signal }) {
    const currentIntent = () => {
      const current = this._diagnosticContextV3();
      return !signal.aborted && current.connected && current.canExport && current.sourceConfirmed
        && ['role', 'userId', 'connectionId', 'datasetId', 'revision'].every(key => context[key] === current[key]);
    };
    if (!currentIntent()) return { outcome: 'unknown' };
    const view = this.ownerDocument.defaultView;
    if (typeof view.showSaveFilePicker === 'function') {
      let writable;
      try {
        // Keep the picker in the explicit Save gesture, before any await.
        const handle = await view.showSaveFilePicker({ suggestedName: filename,
          types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }] });
        if (!currentIntent() || handle.name.normalize('NFC') !== filename.normalize('NFC')) return { outcome: 'unknown' };
        writable = await handle.createWritable();
        if (!currentIntent()) { await writable.abort(); writable = null; return { outcome: 'unknown' }; }
        await writable.write(blob);
        if (!currentIntent()) { await writable.abort(); writable = null; return { outcome: 'unknown' }; }
        await writable.close(); writable = null;
        if (!currentIntent()) return { outcome: 'unknown' };
        const file = await handle.getFile();
        if (!currentIntent()) return { outcome: 'unknown' };
        const [expected, actual] = await Promise.all([blob.arrayBuffer(), file.arrayBuffer()]);
        if (!currentIntent()) return { outcome: 'unknown' };
        const left = new Uint8Array(expected), right = new Uint8Array(actual);
        if (left.length !== right.length || !left.every((byte, i) => byte === right[i])) return { outcome: 'unknown' };
        return { outcome: 'saved' };
      } catch {
        if (writable) { try { await writable.abort(); } catch {} }
        // Cancel/error/uncertain persistence consumes this intent; never fallback.
        return { outcome: 'unknown' };
      }
    }
    const url = URL.createObjectURL(blob), anchor = this.ownerDocument.createElement('a');
    anchor.href = url; anchor.download = filename; anchor.rel = 'noopener'; anchor.hidden = true;
    try {
      if (!currentIntent()) return { outcome: 'unknown' };
      this.ownerDocument.body.append(anchor); anchor.click();
      // The browser confirms only initiation, never filesystem persistence.
      return { outcome: 'initiated' };
    } finally { anchor.remove(); view.setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }

  _exportTimelineDiagnostic() {
    if (!this._diagnosticDialogV3) this._diagnosticDialogV3 = createExportDialog({
      root: this.shadowRoot, getLanguage: () => this._lang, getContext: () => this._diagnosticContextV3(), createUiV3,
      policy: { id: 'analyzer-normalized-diagnostic-v1',
        allowlistedFields: ['schema', 'generated_at', 'capability', 'run.alias', 'run.state', 'run.kind', 'run.duration_ms', 'run.nodes.path', 'run.nodes.ordinal', 'run.nodes.status', 'run.nodes.offset_ms', 'comparison.run.classification', 'comparison.run.delta_ms', 'comparison.nodes', 'status', 'included', 'excluded', 'sourceLimit'],
        neverInclude: ['tokens', 'users', 'addresses', 'raw_config', 'run_id', 'item_id', 'names', 'variables', 'messages'] },
      formats: ['json'], defaultFormat: 'json', defaultFilename: 'ha-automation-analyzer-diagnostic.json',
      buildPayload: () => this._diagnosticPayloadV3(),
      performDownload: request => this._downloadDiagnosticV3(request)
    });
    const owner = this;
    this._diagnosticDialogV3.open({ opener: {
      get isConnected() { return owner.isConnected; },
      focus() { owner.shadowRoot.getElementById('tl-export-btn')?.focus({ preventScroll: true }); }
    } });
    const container = this.shadowRoot.querySelector('[data-ha-tools-export]');
    if (container) {
      const colors = this._getComputedColors(), dark = this.classList.contains('bento-dark');
      container.style.setProperty('--card-background-color', colors.cardBg);
      container.style.setProperty('--primary-text-color', dark ? '#e2e8f0' : '#1e293b');
      container.style.setProperty('--secondary-text-color', colors.secondary);
    }
  }

  _isTraceStatsActive(token) {
    return Boolean(token) && this._activeTraceStatsToken === token
      && token.timezone === this._aaCalendarZoneV3()
      && this._isLifecycleActive(token.epoch, token.hass, token.generation);
  }

  _scheduleTraceStatistics(delay = 60000) {
    if (this._traceStatsTimer || this._isSmall() || !this.isConnected || !this._isAutoRefreshEnabled()
      || this._hass?.user?.is_admin !== true
      || !this._hass?.config?.components?.includes('ha_automation_analyzer')) return;
    this._traceStatsTimer = setTimeout(async () => {
      this._traceStatsTimer = null;
      if (!this.isConnected || !this._isAutoRefreshEnabled() || this._hass?.user?.is_admin !== true
        || !this._hass?.config?.components?.includes('ha_automation_analyzer')) return;
      if (!document.hidden) await this._loadTraceStatistics({ automatic: true });
      this._scheduleTraceStatistics();
    }, delay);
  }

  _invalidateTraceStatistics() {
    if (this._traceStatsTimer) clearTimeout(this._traceStatsTimer);
    this._traceStatsTimer = null;
    const token = this._activeTraceStatsToken;
    if (token?.controller && !token.controller.signal.aborted) token.controller.abort();
    this._restoreTraceStatisticsBase();
    this._activeTraceStatsToken = null;
    this._traceStatsCapability = null;
    this._traceStatsCache = null;
    this._traceStatsTimezoneV3 = null;
    this._traceStatsLoading = false;
  }

  _restoreTraceStatisticsBase() {
    const base = this._traceStatsBaseMetrics;
    if (!base) return;
    for (const stats of this.automationStats.values()) {
      const stored = base.byEntityId.get(stats.id);
      if (!stored) continue;
      stats.avgExecutionTime = stored.avgExecutionTime;
      stats.traceCount = stored.traceCount;
      stats.todayCount = stored.todayCount;
      stats.isFailed = stored.isFailed;
    }
    this.executionTimes = base.executionTimes.slice();
    this.failedAutomations = new Map(base.failedAutomations);
    this._traceStatsBaseMetrics = null;
  }

  _traceStatsSignature() {
    return Array.from(this.automationStats.values())
      .map(item => item.automationId)
      .filter(value => typeof value === 'string' && value)
      .sort()
      .join('\u0000');
  }

  _applyTraceStatistics(capability) {
    if (capability?.status !== 'available' || (!Array.isArray(capability.data?.runs) && !capability.data?.summary)) return;
    if (!this._traceStatsBaseMetrics) {
      this._traceStatsBaseMetrics = {
        byEntityId: new Map(Array.from(this.automationStats.values()).map(stats => [
          stats.id,
          {
            avgExecutionTime: stats.avgExecutionTime,
            traceCount: stats.traceCount,
            todayCount: stats.todayCount,
            isFailed: stats.isFailed
          }
        ])),
        executionTimes: this.executionTimes.slice(),
        failedAutomations: new Map(this.failedAutomations)
      };
    }
    if (capability.data.summary) {
      const summary = capability.data.summary;
      this.failedAutomations.clear();
      this.executionTimes = summary.durations_ms.slice();
      for (const stats of this.automationStats.values()) {
        const measured = summary.by_automation[stats.automationId];
        stats.traceCount = measured?.trace_count ?? 0;
        stats.todayCount = measured?.today_count ?? 0;
        stats.isFailed = (measured?.error_count ?? 0) > 0;
        stats.avgExecutionTime = measured?.avg_execution_ms ?? 'N/A';
        if (stats.isFailed) {
          const errors = measured.error_count;
          this.failedAutomations.set(stats.id, {
            automationId: stats.automationId,
            name: stats.name,
            reason: this._lang === 'pl'
              ? `${errors} ${errors === 1 ? 'błąd' : 'błędów'} w zachowanych trasach`
              : `${errors} ${errors === 1 ? 'error' : 'errors'} in retained traces`
          });
        }
      }
      return;
    }
    const groups = new Map();
    for (const run of capability.data.runs) {
      if (run.kind !== 'execution') continue;
      if (!groups.has(run.item_id)) groups.set(run.item_id, []);
      groups.get(run.item_id).push(run);
    }
    const durations = [];
    const zone = this._traceStatsTimezoneV3 || this._aaCalendarZoneV3();
    const today = this._aaDayKeyV3(capability.observed_at, zone);
    this.failedAutomations.clear();
    for (const stats of this.automationStats.values()) {
      const runs = groups.get(stats.automationId) || [];
      const completed = runs.map(run => run.run_duration_ms)
        .filter(value => Number.isFinite(value) && value >= 0 && value < 300000);
      stats.traceCount = runs.length;
      stats.todayCount = runs.filter(run => {
        const startedAt = _aaParseTimestamp(run.started_at);
        return startedAt !== null && this._aaDayKeyV3(startedAt, zone) === today;
      }).length;
      const errors = runs.filter(run => run.script_execution === 'error').length;
      stats.isFailed = errors > 0;
      if (stats.isFailed) {
        this.failedAutomations.set(stats.id, {
          automationId: stats.automationId,
          name: stats.name,
          reason: this._lang === 'pl'
            ? `${errors} ${errors === 1 ? 'błąd' : 'błędów'} w zachowanych trasach`
            : `${errors} ${errors === 1 ? 'error' : 'errors'} in retained traces`
        });
      }
      if (completed.length) {
        stats.avgExecutionTime = Math.round(completed.reduce((sum, value) => sum + value, 0) / completed.length);
        durations.push(...completed);
      } else stats.avgExecutionTime = "N/A";
    }
    this.executionTimes = durations;
  }

  async _loadTraceStatistics(options = {}) {
    if (!this.isConnected || !this._hass || this._traceStatsLoading) return;
    const signature = this._traceStatsSignature();
    const now = Date.now();
    const cached = this._traceStatsCache;
    if (options.force !== true && cached && cached.generation === this._sessionGeneration && cached.connection === this._hass.connection
      && cached.epoch === this._lifecycleEpoch && cached.signature === signature
      && cached.timezone === this._aaCalendarZoneV3()
      && now < cached.expiresAt) {
      this._traceStatsTimezoneV3 = cached.timezone;
      this._traceStatsCapability = cached.capability;
      this._applyTraceStatistics(cached.capability);
      if (!options.automatic) this.render();
      return;
    }
    if (options.force === true) this._traceStatsCache = null;
    const token = {
      epoch: this._lifecycleEpoch,
      hass: this._hass,
      generation: this._sessionGeneration,
      connection: this._hass.connection,
      signature,
      timezone: this._aaCalendarZoneV3(),
      automatic: options.automatic === true,
      controller: new AbortController()
    };
    this._activeTraceStatsToken = token;
    this._traceStatsLoading = true;
    let changed = !options.automatic;
    if (!options.automatic) this.render();
    try {
      const hasServerSummary = Array.isArray(token.hass.config?.components)
        && token.hass.config.components.includes('ha_automation_analyzer');
      const capability = hasServerSummary
        ? await _aaRequestServerSummary({ hass: token.hass, signal: token.controller.signal })
        : await _aaRequestTraceList({ hass: token.hass, global: true, signal: token.controller.signal });
      if (!this._isTraceStatsActive(token)) return;
      const valid = capability.status === 'available' || capability.status === 'no_data';
      if (capability.status === 'unavailable' && this._traceStatsCapability && options.automatic) return;
      if (!valid) this._traceStatsCache = null;
      changed = changed || !this._traceStatsCapability
        || capability.status !== this._traceStatsCapability.status
        || JSON.stringify(capability.data) !== JSON.stringify(this._traceStatsCapability.data);
      this._traceStatsTimezoneV3 = token.timezone;
      this._restoreTraceStatisticsBase();
      this._traceStatsCapability = capability;
      if (valid) {
        this._traceStatsCache = {
          hass: token.hass,
          connection: token.connection,
          epoch: token.epoch,
          generation: token.generation,
          signature: token.signature,
          timezone: token.timezone,
          expiresAt: Date.now() + 60000,
          capability
        };
      }
      this._applyTraceStatistics(capability);
    } finally {
      if (this._isTraceStatsActive(token)) {
        this._activeTraceStatsToken = null;
        this._traceStatsLoading = false;
        if (changed) this.render();
      }
    }
  }

  _renderTimelineSteps(traceObj) {
    const nodes = traceObj?.nodes;
    if (!Array.isArray(nodes) || nodes.length === 0) return null;

    const steps = nodes.map((step, idx) => {
      const stepPath = step.path;
      const statusClass = step.status === 'error' ? 'tl-fail'
        : step.status === 'changed' ? 'tl-changed'
        : step.status === 'skipped' ? 'tl-skip' : 'tl-pass';
      const statusLabel = step.status === 'error' ? this._t.timelineFail
        : step.status === 'changed' ? this._t.timelineChanged
        : step.status === 'skipped' ? this._t.timelineSkipped : this._t.timelinePass;
      const relStr = aaDuration(step.offset_ms, this._hass, { signed: true }) || `+${step.offset_ms}ms`;

      // Pretty path label: trigger/0 → Trigger 1, condition/0 → Condition 1, action/0/... → Action 1 > ...
      const parts = stepPath.split('/');
      let label = stepPath;
      if (parts.length >= 2) {
        const type = parts[0];
        const num = parseInt(parts[1], 10);
        const prefix = type.charAt(0).toUpperCase() + type.slice(1);
        label = isNaN(num) ? prefix : `${prefix} ${num + 1}`;
        if (parts.length > 2) label += ' › ' + parts.slice(2).join('/');
      }

      return `<div class="tl-step ${idx === nodes.length - 1 ? 'tl-last' : ''}">
        <div class="tl-connector"><div class="tl-dot ${statusClass}"></div></div>
        <div class="tl-body">
          <div class="tl-row">
            <span class="tl-path">${_esc(label)}</span>
            <span class="tl-badge ${statusClass}">${statusLabel}</span>
            ${relStr ? `<span class="tl-time">${relStr}</span>` : ''}
          </div>
        </div>
      </div>`;
    });

    return steps.join('');
  }

  _renderTimelineComparison() {
    const comparison = this._timelineComparison;
    if (this._timelineCompareLoading) {
      return `<div id="tl-comparison-result" class="tl-comparison" role="status" tabindex="-1">${_esc(this._t.timelineComparing)}</div>`;
    }
    if (!comparison) return '';
    if (comparison.status !== 'available') {
      return `<div id="tl-comparison-result" class="tl-inline-err" role="status" tabindex="-1">${_esc(this._timelineMessage(comparison.status))}</div>`;
    }
    const run = comparison.data.run;
    const later = comparison.data.nodes.reached_later.length;
    const earlier = comparison.data.nodes.reached_earlier.length;
    const added = comparison.data.nodes.added.length;
    const removed = comparison.data.nodes.removed.length;
    const runLabel = run.classification === 'slower'
      ? (this._lang === 'pl' ? 'Wolniejsze wykonanie' : 'Slower run')
      : run.classification === 'faster'
        ? (this._lang === 'pl' ? 'Szybsze wykonanie' : 'Faster run')
        : (this._lang === 'pl' ? 'Czas wykonania bez istotnej zmiany' : 'No material run-time change');
    const details = [
      later ? `${later} ${this._lang === 'pl' ? 'kroków osiągnięto później' : 'steps reached later'}` : '',
      earlier ? `${earlier} ${this._lang === 'pl' ? 'kroków osiągnięto wcześniej' : 'steps reached earlier'}` : '',
      added ? `${added} ${this._lang === 'pl' ? 'dodanych kroków' : 'steps added'}` : '',
      removed ? `${removed} ${this._lang === 'pl' ? 'usuniętych kroków' : 'steps removed'}` : ''
    ].filter(Boolean);
    return `<div id="tl-comparison-result" class="tl-comparison" role="status" tabindex="-1">
      <strong>${_esc(runLabel)}</strong>${run.delta_ms === null ? '' : ` (${aaDuration(run.delta_ms, this._hass, { signed: true })})`}
      ${details.length ? `<div>${details.map(_esc).join(' · ')}</div>` : ''}
    </div>`;
  }

  _renderTraceStatsControl() {
    const isAdmin = this._hass?.user?.is_admin === true;
    const roleKnown = typeof this._hass?.user?.is_admin === 'boolean';
    const capability = this._traceStatsCapability;
    let message = this._t.traceStatsHint;
    if (!isAdmin) message = this._t.traceStatsAdmin;
    else if (this._traceStatsLoading) message = this._t.traceStatsLoading;
    else if (capability?.status === 'available') {
      message = `${this._t.traceStatsLoaded}: ${capability.evidence.run_count}`;
      if (capability.evidence.truncated === true) {
        message += `. ${this._t.traceStatsTruncated.replace('{total}', capability.evidence.total_run_count).replace('{shown}', capability.evidence.run_count)}`;
      }
    } else if (capability?.status === 'no_data') message = this._t.traceStatsNoData;
    else if (capability) message = this._timelineMessage(capability.status);
    const label = capability?.status === 'available' ? this._t.traceStatsReload : this._t.traceStatsLoad;
    return `<div class="trace-stats-control" role="region" aria-label="${_esc(this._t.traceStatsLoad)}">
      <div class="trace-stats-copy">${_esc(message)}</div>
      ${isAdmin ? `<button id="trace-stats-load" class="trace-action-btn" type="button"
        ${this._traceStatsLoading ? 'disabled' : ''}
        aria-disabled="${this._traceStatsLoading}">${_esc(this._traceStatsLoading ? this._t.traceStatsLoading : label)}</button>` : ''}
      ${!roleKnown ? `<span class="sr-only">${_esc(this._t.traceStatsAdmin)}</span>` : ''}
    </div>`;
  }


  _aaCalendarZoneV3(hass = this._hass) {
    const zone = hass?.config?.time_zone;
    try { if (typeof zone === 'string' && zone) { new Intl.DateTimeFormat('en', { timeZone: zone }); return zone; } } catch (_) {}
    return 'UTC';
  }

  _aaDayKeyV3(timestamp, zone) {
    const date = new Date(timestamp);
    if (!Number.isFinite(date.getTime())) return null;
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
    const value = kind => parts.find(part => part.type === kind)?.value;
    return `${value('year')}-${value('month')}-${value('day')}`;
  }

  _buildChartModelsV3() {
    const pl = this._lang === 'pl';
    const cap = this._traceStatsCapability;
    const available = cap?.status === 'available';
    const summary = available ? cap.data?.summary : null;
    const runs = available ? (cap.data?.runs || []).filter(run => run.kind === 'execution') : [];
    const timezone = this._traceStatsTimezoneV3 || this._aaCalendarZoneV3();
    const executionCount = summary?.execution_count ?? runs.length;
    const timezoneKnown = this._hass?.config?.time_zone === timezone;
    const common = { source: available ? cap.source : null, timezone, timezoneKnown, observed_at: available ? cap.observed_at : null,
      measuredCount: available ? this.executionTimes.length : 0, executionCount };
    const make = (title, rows, metadata = {}) => Object.freeze({ ...common, title, unit: pl ? 'wykonania' : 'runs',
      ...metadata, rows: Object.freeze(rows.map(row => Object.freeze(row))) });
    const top = available ? this.getTopAutomations(5) : [];
    const today = top.some(row => row.todayCount > 0);
    const days = summary ? summary.daily_counts.map(row => ({ id: row.date, label: row.date, value: row.count })) : [];
    if (available && !summary) {
      const key = this._aaDayKeyV3(cap.observed_at, timezone);
      if (key) {
        const [y, m, d] = key.split('-').map(Number);
        const counts = new Map();
        for (const run of runs) { const day = this._aaDayKeyV3(run.started_at, timezone); counts.set(day, (counts.get(day) || 0) + 1); }
        // Step calendar keys, never milliseconds between local midnights (23/25-hour days).
        for (let i = 13; i >= 0; i--) {
          const id = new Date(Date.UTC(y, m - 1, d - i)).toISOString().slice(0, 10);
          days.push({ id, label: id, value: counts.get(id) || 0 });
        }
      }
    }
    const models = {
      'top-auto': make(today ? (pl ? 'Zachowane dziś' : 'Retained today') : (pl ? 'Zachowane uruchomienia' : 'Retained runs'),
        top.map(row => ({ id: row.id, label: row.name, value: today ? row.todayCount : row.traceCount }))),
      'exec-dist': make(this._t.executionTimeDistribution, available && this.executionTimes.length
        ? Object.entries(this.getExecutionDistribution()).map(([id, value]) => ({ id, label: id === '500-1s' ? '500ms–1s' : id, value })) : []),
      'trigger-type': make(pl ? 'Skonfigurowane wyzwalacze' : 'Configured triggers',
        this.getTriggerTypeData().map(row => ({ id: row.type, label: row.type, value: row.count })),
        { source: 'home_assistant.automation_configuration', unit: pl ? 'wyzwalacze' : 'triggers',
          observed_at: this._configCacheAt ? new Date(this._configCacheAt).toISOString() : null }),
      sparkline: make(pl ? 'Zachowane wykonania według dnia' : 'Retained runs by day', days)
    };
    this._aaChartModelsV3 = Object.freeze(models);
    this._aaChartViewStates ||= {};
    for (const [key, model] of Object.entries(models)) {
      const state = this._aaChartViewStates[key] ||= { view: 'chart', selected: null };
      if (!model.rows.some(row => row.id === state.selected)) state.selected = model.rows[0]?.id ?? null;
    }
  }

  _chartValueV3(value, unit) {
    if (this._lang !== 'pl') return `${value} ${unit === 'triggers' ? (value === 1 ? 'trigger' : 'triggers') : (value === 1 ? 'run' : 'runs')}`;
    const form = new Intl.PluralRules('pl').select(value);
    const words = unit === 'wyzwalacze' ? { one: 'wyzwalacz', few: 'wyzwalacze', many: 'wyzwalaczy' }
      : { one: 'wykonanie', few: 'wykonania', many: 'wykonań' };
    return `${value} ${words[form] || words.many}`;
  }

  _chartTableV3(key) {
    const model = this._aaChartModelsV3[key];
    return `<table class="aa-chart-data"><caption>${_esc(model.title)} · ${_esc(model.unit)}</caption><thead><tr><th scope="col">${this._lang === 'pl' ? 'Punkt' : 'Point'}</th><th scope="col">${this._lang === 'pl' ? 'Liczba' : 'Count'}</th></tr></thead><tbody>${model.rows.map(row =>
      `<tr data-aa-chart-row="${_esc(row.id)}"><th scope="row">${_esc(row.label)}</th><td data-aa-value>${row.value}</td></tr>`).join('')}</tbody></table>`;
  }

  _renderMeasuredChartV3(key, canvasId, emptyText) {
    const pl = this._lang === 'pl', model = this._aaChartModelsV3[key], state = this._aaChartViewStates[key];
    const row = model.rows.find(item => item.id === state.selected);
    const index = model.rows.indexOf(row);
    const isConfig = key === 'trigger-type';
    const caveat = isConfig ? (pl ? 'Typy odczytane z konfiguracji automatyzacji.' : 'Types read from automation configuration.')
      : (pl ? 'Zachowane trasy mogą obejmować tylko część historii. Zero oznacza brak wykonań w tym odczycie.' : 'Retained traces may cover only part of the history. Zero means no runs in this snapshot.');
    return `<section class="card aa-measured-chart" data-aa-chart="${key}" aria-label="${_esc(model.title)}">
      <h2 class="card-title">${_esc(model.title)}</h2>
      <p class="aa-chart-caption">${caveat}</p>
      ${key === 'exec-dist' && model.source ? `<p class="aa-chart-caption">${model.measuredCount}/${model.executionCount} ${pl ? 'wykonań z pomiarem czasu; pozostałe bez pomiaru.' : 'runs with duration measurements; remaining durations unavailable.'}</p>` : ''}
      <p class="aa-chart-source">${pl ? 'Źródło' : 'Source'}: ${_esc(model.source || '—')}<br>${_esc(model.timezone)}${model.timezoneKnown ? '' : (pl ? ' (strefa HA niedostępna)' : ' (HA timezone unavailable)')} · ${pl ? 'Odczyt' : 'Read'}: ${_esc(model.observed_at || '—')}</p>
      <div class="aa-chart-controls" role="group" aria-label="${pl ? 'Widok' : 'View'}">
        <button type="button" data-aa-chart-control="chart" aria-pressed="${state.view === 'chart'}">${pl ? 'Wykres' : 'Chart'}</button>
        <button type="button" data-aa-chart-control="data" aria-pressed="${state.view === 'data'}">${pl ? 'Dane' : 'Data'}</button>
      </div>
      ${!row ? `<div class="chart-empty">${_esc(emptyText)}</div>` : `
        <label class="aa-chart-point-label">${pl ? 'Wybierz punkt' : 'Select point'}
          <select data-aa-chart-control="point">${model.rows.map(item => `<option value="${_esc(item.id)}" ${item.id === row.id ? 'selected' : ''}>${_esc(item.label)} · ${_esc(this._chartValueV3(item.value, model.unit))}</option>`).join('')}</select>
        </label>
        <div class="aa-chart-controls"><button type="button" data-aa-chart-control="previous" ${index === 0 ? 'disabled' : ''}>${pl ? 'Poprzedni' : 'Previous'}</button><button type="button" data-aa-chart-control="next" ${index === model.rows.length - 1 ? 'disabled' : ''}>${pl ? 'Następny' : 'Next'}</button></div>
        <p class="aa-chart-selected" role="status">${_esc(row.label)}: <strong>${_esc(this._chartValueV3(row.value, model.unit))}</strong></p>
        ${state.view === 'data' ? this._chartTableV3(key) : `<div class="canvas-wrap"><canvas id="${canvasId}" role="img" aria-label="${_esc(model.title)}. ${pl ? 'Wartości dostępne w widoku Dane i wyborze punktu.' : 'Values available in Data view and point selector.'}"></canvas></div>`}`}
    </section>`;
  }

  _setupChartControlsV3() {
    for (const section of this.shadowRoot.querySelectorAll('[data-aa-chart]')) {
      const key = section.dataset.aaChart;
      const model = this._aaChartModelsV3[key], state = this._aaChartViewStates[key];
      const pick = index => { state.selected = model.rows[Math.max(0, Math.min(model.rows.length - 1, index))]?.id ?? null; this.render(); };
      for (const button of section.querySelectorAll('button[data-aa-chart-control]')) button.addEventListener('click', () => {
        const action = button.dataset.aaChartControl;
        if (action === 'chart' || action === 'data') { state.view = action; this.render(); }
        else pick(model.rows.findIndex(row => row.id === state.selected) + (action === 'next' ? 1 : -1));
      });
      const select = section.querySelector('select');
      select?.addEventListener('change', () => { state.selected = select.value; this.render(); });
      select?.addEventListener('keydown', event => {
        const index = model.rows.findIndex(row => row.id === state.selected);
        const targets = { Home: 0, End: model.rows.length - 1, ArrowLeft: index - 1, ArrowUp: index - 1, ArrowRight: index + 1, ArrowDown: index + 1 };
        if (Object.hasOwn(targets, event.key)) { event.preventDefault(); pick(targets[event.key]); }
      });
    }
  }

  _chartFallbackV3(key) {
    const section = Array.from(this.shadowRoot.querySelectorAll('[data-aa-chart]')).find(node => node.dataset.aaChart === key);
    const wrap = section?.querySelector('.canvas-wrap');
    if (wrap) { wrap.classList.remove('canvas-wrap'); wrap.classList.add('chart-unavailable-wrap'); section.classList.add('chart-unavailable-card'); wrap.innerHTML = `<p class="chart-unavailable" role="status">${this._lang === 'pl' ? 'Wykres niedostępny. Dokładne dane:' : 'Chart unavailable. Exact data:'}</p>${this._chartTableV3(key)}`; }
  }

  _chartContextV3(key, id) {
    const canvas = this.shadowRoot.getElementById(id);
    if (!canvas) return null;
    const context = canvas.getContext('2d');
    if (!context) this._chartFallbackV3(key);
    return context;
  }

  _chartPickV3(key, elements) {
    const row = this._aaChartModelsV3[key]?.rows[elements?.[0]?.index];
    if (row) { this._aaChartViewStates[key].selected = row.id; this.render(); }
  }

  // Background refreshes repaint only when the markup would differ. The
  // relative "last updated" text is patched in place instead.
  _renderIfChangedV52() { this.render({ onlyIfChanged: true }); }

  // Visible tab buttons; all four produce the 5.2 markup exactly.
  _aaTabButtonsV53(count) {
    const labels = {
      overview: `${this._lang === 'pl' ? 'Automatyzacje' : 'Automations'} (${count})`,
      performance: this._t.tabPerformance, optimization: this._t.tabOptimization, timeline: this._t.tabTimeline,
    };
    return this._visibleTabs().map(tab => `<button class="tab-btn ${this.currentTab === tab ? "active" : ""}" data-tab="${tab}">${labels[tab]}</button>`).join('\n          ');
  }

  // Patches only text nodes when the new markup has the same elements and
  // attributes as the live DOM. Runtime additions (the narrow tab picker, the
  // tab bar's hidden flag, chart canvases) are ignored. Returns false, and
  // changes nothing, when anything else differs.
  _aaPatchTextV53(markup, exportContainer) {
    const fragment = this.ownerDocument.createElement('template');
    fragment.innerHTML = markup;
    const patches = [];
    const live = Array.from(this.shadowRoot.childNodes).filter(node => node !== exportContainer && !node.classList?.contains('hat-panel-toolbar'));
    if (!_aaSameShapeV53(live, Array.from(fragment.content.childNodes), patches)) return false;
    for (const [node, text] of patches) node.data = text;
    return true;
  }

  render(options = {}) {
    if (this._isSmall()) {
      if (this._hass && this.isConnected) this._renderSmall();
      return;
    }
    if (!this._hass || !this.isConnected) return;
    const focusedControl = this.shadowRoot.activeElement;
    const stableControlId = focusedControl?.matches('#aa-filter-input,#aa-sort-select,#aa-sort-dir,#aa-time-range,#aa-unavailable-toggle') ? focusedControl.id : null;
    const stableSelection = stableControlId === 'aa-filter-input' ? [focusedControl.selectionStart, focusedControl.selectionEnd, focusedControl.selectionDirection] : null;
    const listScroll = this.shadowRoot.querySelector('.auto-list-full')?.scrollTop;
    const tabScroll = this.shadowRoot.querySelector('.tabs')?.scrollLeft;
    const comparisonFocus = focusedControl?.id === 'tl-comparison-result';
    const timelineFocus = focusedControl?.matches('#tl-auto-select,#tl-run-select,#tl-baseline-select,#tl-runs-prev,#tl-runs-next')
      ? focusedControl.id : null;
    const navigationFocus = focusedControl?.matches('.tab-btn,#aa-tab-picker');
    const paginationFocus = focusedControl?.matches('.pagination-btn,.page-size-select') ? {
      tab: focusedControl.dataset.pageTab, direction: focusedControl.dataset.pageDirection
    } : null;
    const chartFocus = focusedControl?.dataset.aaChartControl ? {
      key: focusedControl.closest('[data-aa-chart]')?.dataset.aaChart, control: focusedControl.dataset.aaChartControl
    } : null;
    this._syncDiagnosticContextV3();
    const exportContainer = this.shadowRoot.querySelector('[data-ha-tools-export]');
    const exportFocus = exportContainer?.shadowRoot?.activeElement;
    const exportSelection = exportFocus?.tagName === 'INPUT' && exportFocus.type === 'text'
      ? [exportFocus.selectionStart, exportFocus.selectionEnd, exportFocus.selectionDirection] : null;
    // Keep the live native dialog connected so its top-layer state and frozen bytes survive repaint.
    this._buildChartModelsV3();
    const styles = `
      
/* ===== BENTO DESIGN SYSTEM (local fallback) ===== */
.aa-measured-chart { min-width: 0; overflow-wrap: anywhere; }
.aa-chart-caption, .aa-chart-source, .aa-chart-selected { font-size: 13px; line-height: 1.5; margin: 8px 0; }
.aa-chart-controls { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; }
.aa-measured-chart button, .aa-measured-chart select { min-height: 44px; min-width: 44px; max-width: 100%; box-sizing: border-box; font: inherit; color: inherit; border: 1px solid var(--bento-border); border-radius: 8px; background: var(--bento-bg); padding: 8px 12px; }
.aa-measured-chart button[aria-pressed="true"] { border-color: var(--bento-primary); box-shadow: inset 0 0 0 1px var(--bento-primary); }
.aa-measured-chart :is(button,select):focus-visible { outline: 2px solid var(--bento-primary); outline-offset: 2px; }
.aa-chart-point-label { display: grid; gap: 4px; font-size: 13px; }
.aa-chart-point-label select { width: 100%; }
.aa-chart-data { width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 13px; }
.aa-chart-data caption { text-align: left; padding: 8px 0; }
.aa-chart-data th, .aa-chart-data td { padding: 8px 4px; text-align: left; border-bottom: 1px solid var(--bento-border); overflow-wrap: anywhere; }
.aa-chart-data th:last-child, .aa-chart-data td:last-child { width: 28%; text-align: right; }


:host {
  --bento-primary: #3B82F6;
  --bento-primary-hover: #2563EB;
  --bento-primary-light: rgba(59, 130, 246, 0.08);
  --bento-success: #10B981;
  --bento-success-light: rgba(16, 185, 129, 0.08);
  --bento-error: #EF4444;
  --bento-error-light: rgba(239, 68, 68, 0.08);
  --bento-warning: #F59E0B;
  --bento-warning-light: rgba(245, 158, 11, 0.08);
  --bento-bg: var(--primary-background-color, #F8FAFC);
  --bento-card: var(--card-background-color, #FFFFFF);
  --bento-border: var(--divider-color, #E2E8F0);
  --bento-text: var(--primary-text-color, #1E293B);
  --bento-text-secondary: var(--secondary-text-color, #64748B);
  --bento-text-muted: var(--disabled-text-color, #94A3B8);
  --bento-radius-xs: 6px;
  --bento-radius-sm: 10px;
  --bento-radius-md: 16px;
  --bento-shadow-sm: 0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06);
  --bento-shadow-md: 0 4px 12px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.04);
  --bento-shadow-lg: 0 8px 25px rgba(0,0,0,0.06), 0 4px 10px rgba(0,0,0,0.04);
  --bento-transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

:host {
        display: block;
        --aa-font: var(--ha-font-family-body, var(--mdc-typography-body1-font-family, Roboto, Noto, sans-serif));
        --aa-radius: var(--bento-radius-sm);
        --aa-space-1: var(--ha-space-1, 4px);
        --aa-space-2: var(--ha-space-2, 8px);
        --aa-space-3: var(--ha-space-3, 12px);
        --aa-space-4: var(--ha-space-4, 16px);
        --aa-space-6: var(--ha-space-6, 24px);
        --aa-border: var(--bento-border);
        --aa-text: var(--bento-text);
        --aa-text2: var(--bento-text-secondary);
        --aa-bg: var(--bento-bg);
        --aa-card: var(--bento-card);
        --aa-primary: var(--bento-primary);
        --aa-success: var(--bento-success);
        --aa-warning: var(--bento-warning);
        --aa-danger: var(--bento-error);
        --aa-info: var(--info-color, var(--accent-color, #3B82F6));
        --aa-anim: var(--ha-animation-duration-normal, 250ms);
      }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      .card {
        padding: var(--aa-space-6);
        font-family: var(--aa-font);
        background: var(--bento-bg);
        color: var(--bento-text);
        min-height: 200px;
      }
      .header {
        margin-bottom: var(--aa-space-6);
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--aa-space-3);
      }
      .header-left { flex: 1; min-width: 200px; }
      h1 {
        font-size: 20px;
        font-weight: 600;
        margin-bottom: var(--aa-space-1);
        color: var(--bento-text);
      }
      .subtitle {
        font-size: 12px;
        color: var(--bento-text-secondary);
        display: flex;
        gap: var(--aa-space-2);
        align-items: center;
      }
      .loading-spinner {
        display: inline-block; width: 12px; height: 12px;
        border: 2px solid rgba(255,255,255,0.3); border-radius: 50%;
        border-top-color: white; animation: spin 0.8s linear infinite;
        margin-right: var(--aa-space-1);
      }
      @keyframes spin { to { transform: rotate(360deg); } }
      .tabs {
        display: flex;
        gap: var(--aa-space-2);
        border-bottom: 2px solid var(--bento-border);
        margin-bottom: var(--aa-space-6);
        overflow-x: auto;
        flex-wrap: wrap;
      }
      .tab-btn {
        padding: var(--aa-space-3) var(--aa-space-4);
        border: none; background: none; cursor: pointer;
        font-size: 14px; font-weight: 500;
        font-family: var(--aa-font);
        color: var(--bento-text-secondary);
        border-bottom: 2px solid transparent;
        transition: all var(--aa-anim);
        border-radius: 4px 4px 0 0;
        white-space: nowrap;
      }
      .tab-btn.active {
        color: var(--bento-primary);
        border-bottom-color: var(--bento-primary);
        background: color-mix(in srgb, var(--bento-primary) 8%, transparent);
      }
      .tab-btn:hover {
        color: var(--bento-text);
        background: color-mix(in srgb, var(--bento-text) 4%, transparent);
      }
      .tab-content { display: none; }
      .tab-content.active { display: block; animation: none; }
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      .card {
        background: var(--bento-card);
        border-radius: var(--bento-radius-sm);
        padding: var(--aa-space-4);
        border: 1px solid var(--bento-border);
        margin-bottom: var(--aa-space-4);
        box-shadow: 0 1px 3px rgba(0,0,0,0.06);
      }
      .card-title {
        font-size: 14px; font-weight: 600;
        margin-bottom: var(--aa-space-3);
        color: var(--bento-text);
      }
      .canvas-wrap { position: relative; height: 250px; margin-bottom: var(--aa-space-4); }
      .canvas-wrap.chart-unavailable-wrap {
        height: auto; min-height: 0; margin-bottom: 0; overflow: visible;
      }
      .card.chart-unavailable-card { min-height: 0; }
      .card.chart-empty-card { min-height: 0; }
      .chart-unavailable {
        display: flex; align-items: center; min-height: 44px;
        padding: var(--aa-space-3); box-sizing: border-box;
        border: 1px dashed var(--bento-border); border-radius: var(--bento-radius-sm);
        color: var(--bento-text-secondary); font-size: 13px; line-height: 1.45;
      }
      canvas { width: 100% !important; }
      .stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
        gap: var(--aa-space-3);
        margin-top: var(--aa-space-4);
      }
      .stat {
        background: var(--bento-card);
        padding: var(--aa-space-3);
        border-radius: var(--bento-radius-sm);
        text-align: center;
        border: 1px solid var(--bento-border);
      }
      .stat-value { font-size: 22px; font-weight: 700; color: var(--bento-primary); }
      .stat-label { font-size: 11px; color: var(--bento-text-secondary); margin-top: 2px; }
      .unavailable-banner {
        display: flex; align-items: center; justify-content: space-between; gap: var(--aa-space-3, 12px);
        flex-wrap: wrap; margin: var(--aa-space-3, 12px) 0; padding: 10px 12px; border-radius: 8px;
        border: 1px solid var(--warning-color, #f59e0b); color: var(--primary-text-color);
        background: color-mix(in srgb, var(--warning-color, #f59e0b) 12%, transparent); font-size: 13px;
      }
      .unavailable-toggle {
        min-height: 36px; padding: 6px 12px; border-radius: 6px; cursor: pointer; font: inherit;
        border: 1px solid var(--warning-color, #f59e0b); background: transparent; color: var(--primary-text-color);
      }
      .unavailable-toggle:focus-visible { outline: 2px solid var(--primary-color, #3b82f6); outline-offset: 2px; }
      .health-row {
        display: flex; align-items: center; gap: var(--aa-space-3);
        margin-bottom: var(--aa-space-4);
      }
      .health-circle {
        width: 56px; height: 56px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-weight: 700; font-size: 20px; color: white; flex-shrink: 0;
      }
      .health-circle.excellent { background: var(--bento-success); }
      .health-circle.good { background: var(--bento-warning); }
      .health-circle.poor { background: var(--aa-danger); }
      .health-label { font-size: 12px; color: var(--bento-text-secondary); }
      .auto-list { display: flex; flex-direction: column; gap: 6px; }
      .auto-item {
        display: flex; align-items: center; gap: var(--aa-space-2);
        padding: 10px var(--aa-space-4);
        background: var(--bento-card);
        border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm);
        cursor: pointer;
        transition: all var(--aa-anim);
      }
      .auto-item:hover {
        border-color: var(--bento-primary);
        background: color-mix(in srgb, var(--bento-primary) 4%, var(--bento-card));
      }
      .auto-name {
        font-size: 13px; font-weight: 500; color: var(--bento-text);
        flex: 1; min-width: 0; overflow: hidden;
        text-overflow: ellipsis; white-space: nowrap;
      }
      .auto-meta { font-size: 11px; color: var(--bento-text-secondary); white-space: nowrap; }
      .badge {
        font-size: 11px; font-weight: 600;
        padding: 3px 8px; border-radius: 999px;
        flex-shrink: 0; white-space: nowrap;
      }
      .badge-warn { background: #fef3c7; color: #92400e; }
      .badge-error { background: #fee2e2; color: #991b1b; }
      .badge-info { background: #dbeafe; color: #1e40af; }
      .badge-ok { background: #d1fae5; color: #065f46; }
      .badge-stale { background: #f3e8ff; color: #6b21a8; }
      .auto-arrow { color: var(--bento-text-secondary); font-size: 14px; }
      .toggle-btn {
        padding: 3px 10px; border-radius: 4px; border: 1px solid var(--bento-border);
        background: var(--bento-card); color: var(--bento-primary);
        font-size: 11px; font-weight: 500; cursor: pointer;
        transition: all var(--aa-anim); flex-shrink: 0;
      }
      .toggle-btn:hover { background: var(--bento-primary); color: white; }
      .opt-summary {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
        gap: var(--aa-space-3);
        margin-bottom: var(--aa-space-6);
      }
      .opt-stat {
        padding: var(--aa-space-3);
        border-radius: var(--bento-radius-sm);
        text-align: center; border: 1px solid;
      }
      .opt-stat.warn { background: var(--aa-warn-bg, #fef3c7); border-color: var(--aa-warn-border, #fcd34d); }
      .opt-stat.error { background: var(--aa-error-bg, #fee2e2); border-color: var(--aa-error-border, #fca5a5); }
      .opt-stat.info { background: var(--aa-info-bg, #dbeafe); border-color: var(--aa-info-border, #93c5fd); }
      .opt-stat.stale { background: var(--aa-stale-bg, #f3e8ff); border-color: var(--aa-stale-border, #c4b5fd); }
      .opt-stat-value { font-size: 22px; font-weight: 700; }
      .opt-stat.warn .opt-stat-value { color: var(--aa-warn-text, #92400e); }
      .opt-stat.error .opt-stat-value { color: var(--aa-error-text, #991b1b); }
      .opt-stat.info .opt-stat-value { color: var(--aa-info-text, #1e40af); }
      .opt-stat.stale .opt-stat-value { color: var(--aa-stale-text, #6b21a8); }
      .opt-stat-label { font-size: 11px; color: var(--bento-text-secondary); margin-top: 2px; }
      .opt-section { margin-bottom: var(--aa-space-6); }
      .opt-section .card-title { margin-bottom: var(--aa-space-3); }
      .empty-state {
        text-align: center; padding: var(--aa-space-6) var(--aa-space-4);
        color: var(--bento-text-secondary); font-size: 13px;
        background: var(--bento-card); border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm);
      }
      .loading-state {
        text-align: center; padding: var(--aa-space-6);
        color: var(--bento-text-secondary);
      }
      .loading-state .loading-spinner {
        width: 24px; height: 24px;
        border-width: 3px; margin: 0 auto 12px;
        border-color: rgba(0,0,0,0.1); border-top-color: var(--bento-primary);
      }
      .chart-empty {
        display: flex; align-items: center; justify-content: center;
        min-height: 44px; padding: var(--aa-space-3); box-sizing: border-box;
        color: var(--bento-text-secondary); font-size: 13px; line-height: 1.45;
        text-align: center;
        border: 1px dashed var(--bento-border); border-radius: var(--bento-radius-sm);
      }
      .aa-content { position: relative; }
      .loading-toast {
        position: absolute; top: 0; right: 0; z-index: 3;
        max-width: 100%; box-sizing: border-box; pointer-events: none;
        display: flex; align-items: center; gap: var(--aa-space-2);
        padding: var(--aa-space-2) var(--aa-space-4);
        background: color-mix(in srgb, var(--bento-primary) 10%, var(--bento-card));
        border: 1px solid color-mix(in srgb, var(--bento-primary) 30%, var(--bento-border));
        border-radius: var(--bento-radius-sm); box-shadow: var(--bento-shadow-md);
        font-size: 12px; color: var(--bento-text-secondary); line-height: 1.4;
        overflow-wrap: break-word; animation: fadeIn var(--aa-anim);
      }
      .loading-toast .loading-spinner {
        border-color: color-mix(in srgb, var(--bento-primary) 20%, transparent);
        border-top-color: var(--bento-primary);
      }
      .trace-notice {
        display: flex; align-items: flex-start; gap: var(--aa-space-3);
        padding: var(--aa-space-3) var(--aa-space-4);
        background: color-mix(in srgb, var(--bento-primary) 8%, var(--bento-card));
        border: 1px solid color-mix(in srgb, var(--bento-primary) 25%, var(--bento-border));
        border-radius: var(--bento-radius-sm); margin-bottom: var(--aa-space-4);
        font-size: 13px; color: var(--bento-text); line-height: 1.5;
      }
      .trace-notice-icon { font-size: 18px; flex-shrink: 0; margin-top: 1px; }
      .trace-notice a {
        color: var(--bento-primary); text-decoration: underline;
        cursor: pointer; font-weight: 500;
      }
      .trace-notice a:hover { opacity: 0.8; }
      .trace-notice-dismiss {
        margin-left: auto; background: none; border: none;
        color: var(--bento-text-secondary); cursor: pointer; font-size: 16px;
        padding: 0 4px; line-height: 1; flex-shrink: 0;
      }
      .trace-notice-dismiss:hover { color: var(--bento-text); }
      .trace-notice-global {
        display: flex; align-items: flex-start; gap: var(--aa-space-3);
        padding: var(--aa-space-3) var(--aa-space-4);
        background: color-mix(in srgb, var(--bento-primary) 8%, var(--bento-card));
        border: 1px solid color-mix(in srgb, var(--bento-primary) 25%, var(--bento-border));
        border-radius: var(--bento-radius-sm); margin-bottom: var(--aa-space-4);
        font-size: 12px; color: var(--bento-text); line-height: 1.5;
      }
      .trace-notice-global .trace-notice-icon { font-size: 16px; flex-shrink: 0; margin-top: 1px; }
      /* 5.2.0: in a narrow card the notice text takes its own full-width row below the icon and close button. */
      @container (max-width: 420px) {
        .trace-notice-global { flex-wrap: wrap; }
        .trace-notice-global > div { flex: 1 1 100%; order: 2; }
      }
      .trace-notice-global a { color: var(--bento-primary); text-decoration: underline; cursor: pointer; font-weight: 500; }
      .trace-notice-global a:hover { opacity: 0.8; }
      .trace-notice-global .detail { color: var(--bento-text-secondary); font-size: 11px; margin-top: 2px; }
      .filter-bar {
        display: flex; flex-wrap: wrap; gap: var(--aa-space-2);
        margin-bottom: var(--aa-space-4); align-items: center;
      }
      .filter-bar input[type="text"] {
        flex: 1; min-width: 160px; padding: 7px 12px;
        border: 1px solid var(--bento-border); border-radius: var(--bento-radius-sm);
        background: var(--bento-card); color: var(--bento-text);
        font-size: 13px; font-family: var(--aa-font);
        outline: none; transition: border-color var(--aa-anim);
      }
      .filter-bar input[type="text"]:focus { border-color: var(--bento-primary); }
      .filter-bar input[type="text"]::placeholder { color: var(--bento-text-secondary); }
      .filter-bar select {
        padding: 7px 28px 7px 10px; border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm); background: var(--bento-card); color: var(--bento-text);
        font-size: 12px; font-family: var(--aa-font); cursor: pointer;
        appearance: none; -webkit-appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%2364748b'/%3E%3C/svg%3E");
        background-repeat: no-repeat; background-position: right 8px center;
      }
      .filter-bar select:focus { border-color: var(--bento-primary); outline: none; }
      .filter-bar .sort-dir-btn {
        padding: 6px 8px; border: 1px solid var(--bento-border); border-radius: var(--bento-radius-sm);
        background: var(--bento-card); color: var(--bento-text-secondary); cursor: pointer;
        font-size: 14px; line-height: 1; transition: all var(--aa-anim);
      }
      .filter-bar .sort-dir-btn:hover { border-color: var(--bento-primary); color: var(--bento-primary); }
      .auto-list-full { display: flex; flex-direction: column; gap: 4px; max-height: 460px; overflow-y: auto; }
      .auto-list-full::-webkit-scrollbar { width: 4px; }
      .auto-list-full::-webkit-scrollbar-thumb { background: var(--bento-border); border-radius: 4px; }
      :host { container-type: inline-size; }
      .auto-item-full {
        display: flex; align-items: center; gap: var(--aa-space-2);
        padding: 8px var(--aa-space-3);
        background: var(--bento-card); border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm); cursor: pointer;
        transition: all var(--aa-anim); font-size: 13px;
      }
      .auto-item-full:hover {
        border-color: var(--bento-primary);
        background: color-mix(in srgb, var(--bento-primary) 4%, var(--bento-card));
      }
      .auto-item-full .auto-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; color: var(--bento-text); }
      .auto-item-full .auto-detail { font-size: 11px; color: var(--bento-text-secondary); white-space: nowrap; min-width: 50px; text-align: right; }
      @container (max-width: 500px) {
        .auto-item-full { flex-wrap: wrap; }
        .auto-item-full .auto-name { flex: 1 1 calc(100% - 24px); }
        .auto-item-full .auto-detail { min-width: 0; text-align: left; }
      }
      .auto-item-full .auto-state-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
      .auto-item-full .auto-state-dot.on { background: var(--bento-success); }
      .auto-item-full .auto-state-dot.off { background: var(--bento-text-secondary); opacity: 0.4; }
      .auto-item-full .auto-state-dot.error { background: var(--aa-danger); }
      .filter-results-count { font-size: 11px; color: var(--bento-text-secondary); padding: 2px 0; }
      /* === PAGINATION STYLES === */
      .pagination {
        display: flex; align-items: center; gap: 8px; margin-top: 12px;
        padding: 12px; background: var(--bento-card); border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm); flex-wrap: wrap;
      }
      .pagination-btn {
        padding: 6px 12px; background: var(--bento-card); border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm); color: var(--bento-primary); font-size: 12px;
        cursor: pointer; transition: all var(--aa-anim); font-weight: 500;
      }
      .pagination-btn:hover:not([disabled]) { background: var(--bento-primary); color: white; }
      .pagination-btn[disabled] { opacity: 0.5; cursor: not-allowed; color: var(--bento-text-secondary); }
      .pagination-info {
        font-size: 12px; color: var(--bento-text-secondary); font-weight: 500;
        min-width: 120px; text-align: center;
      }
      .page-size-select {
        padding: 6px 28px 6px 8px; border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm); background: var(--bento-card); color: var(--bento-text);
        font-size: 12px; cursor: pointer; appearance: none; -webkit-appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%2364748b'/%3E%3C/svg%3E");
        background-repeat: no-repeat; background-position: right 8px center;
      }
      .page-size-select:focus { border-color: var(--bento-primary); outline: none; }
      /* === CHART RESPONSIVE FIX === */
      .canvas-wrap {
        position: relative; height: 250px; margin-bottom: var(--aa-space-4);
        width: 100%; overflow: hidden;
      }
      /* === TIMELINE TAB === */
      .tl-select-bar {
        display: flex; flex-wrap: wrap; gap: var(--aa-space-2);
        margin-bottom: var(--aa-space-4); align-items: center;
      }
      .tl-select-bar select {
        flex: 1; min-width: 180px; padding: 7px 28px 7px 10px;
        border: 1px solid var(--bento-border); border-radius: var(--bento-radius-sm);
        background: var(--bento-card); color: var(--bento-text);
        font-size: 13px; font-family: var(--aa-font); cursor: pointer;
        appearance: none; -webkit-appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%2364748b'/%3E%3C/svg%3E");
        background-repeat: no-repeat; background-position: right 8px center;
        outline: none; transition: border-color var(--aa-anim);
      }
      .tl-select-bar select:focus { border-color: var(--bento-primary); }
      .tl-control-group { display:flex; flex:1 1 220px; flex-direction:column; gap:4px; }
      .tl-control-group label { font-size:11px; font-weight:600; color:var(--bento-text-secondary); }
      .trace-action-btn {
        padding:7px 12px; border:1px solid var(--bento-primary); border-radius:var(--bento-radius-sm);
        background:var(--bento-primary); color:#fff; font:600 12px var(--aa-font); cursor:pointer;
      }
      .trace-action-btn.secondary { background:var(--bento-card); color:var(--bento-primary); }
      .trace-action-btn:disabled { opacity:.5; cursor:not-allowed; }
      .trace-stats-control {
        display:flex; align-items:center; justify-content:space-between; gap:var(--aa-space-3);
        margin-bottom:var(--aa-space-4); padding:12px 14px; border:1px solid var(--bento-border);
        border-radius:var(--bento-radius-sm); background:var(--bento-primary-light);
      }
      .trace-stats-copy { flex:1; min-width:0; color:var(--bento-text-secondary); font-size:12px; line-height:1.5; }
      .tl-comparison {
        margin:0 0 var(--aa-space-4); padding:10px 12px; border:1px solid var(--bento-border);
        border-radius:var(--bento-radius-sm); background:var(--bento-primary-light);
        color:var(--bento-text); font-size:12px; line-height:1.55;
      }
      .sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
      .tl-meta-row {
        display: flex; gap: var(--aa-space-3); flex-wrap: wrap;
        font-size: 12px; color: var(--bento-text-secondary);
        margin-bottom: var(--aa-space-4); align-items: center;
      }
      .tl-meta-badge {
        display: inline-flex; align-items: center; gap: 4px;
        padding: 3px 9px; border-radius: 999px; font-size: 11px;
        font-weight: 600; border: 1px solid;
      }
      .tl-meta-badge.ok { background: var(--bento-success-light, rgba(16,185,129,.1)); color: var(--bento-success, #10b981); border-color: var(--bento-success-border, rgba(16,185,129,.25)); }
      .tl-meta-badge.err { background: var(--bento-error-light, rgba(239,68,68,.1)); color: var(--bento-error, #ef4444); border-color: var(--bento-error-border, rgba(239,68,68,.25)); }
      /* Vertical timeline */
      .tl-list { display: flex; flex-direction: column; position: relative; }
      .tl-step {
        display: flex; gap: var(--aa-space-3);
        position: relative; padding-bottom: var(--aa-space-3);
      }
      .tl-step.tl-last { padding-bottom: 0; }
      .tl-connector {
        display: flex; flex-direction: column; align-items: center;
        flex-shrink: 0; width: 20px;
      }
      .tl-dot {
        width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0;
        border: 2px solid; z-index: 1; position: relative;
      }
      .tl-dot.tl-pass    { background: var(--bento-success, #10b981); border-color: var(--bento-success, #10b981); }
      .tl-dot.tl-fail    { background: var(--bento-error, #ef4444);   border-color: var(--bento-error, #ef4444); }
      .tl-dot.tl-skip    { background: var(--bento-text-muted, #94a3b8); border-color: var(--bento-border, #e2e8f0); }
      .tl-dot.tl-changed { background: var(--bento-warning, #f59e0b); border-color: var(--bento-warning, #f59e0b); }
      .tl-connector::after {
        content: ''; flex: 1; width: 2px;
        background: var(--bento-border, #e2e8f0);
        margin-top: 4px;
      }
      .tl-step.tl-last .tl-connector::after { display: none; }
      .tl-body { flex: 1; min-width: 0; }
      .tl-row {
        display: flex; align-items: center; gap: var(--aa-space-2);
        flex-wrap: wrap; margin-top: 0;
      }
      .tl-path {
        font-size: 13px; font-weight: 500; color: var(--bento-text); flex: 1;
        min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .tl-badge {
        font-size: 12px; font-weight: 700; padding: 2px 8px;
        border-radius: 999px; flex-shrink: 0; border: 1px solid;
        text-transform: uppercase; letter-spacing: .04em;
      }
      .tl-badge.tl-pass    { background: var(--bento-success-light, rgba(16,185,129,.1)); color: var(--bento-success, #10b981); border-color: var(--bento-success-border, rgba(16,185,129,.25)); }
      .tl-badge.tl-fail    { background: var(--bento-error-light, rgba(239,68,68,.1));   color: var(--bento-error, #ef4444);   border-color: var(--bento-error-border, rgba(239,68,68,.25)); }
      .tl-badge.tl-skip    { background: var(--bento-bg-2, #f5f5f4); color: var(--bento-text-muted, #94a3b8); border-color: var(--bento-border, #e2e8f0); }
      .tl-badge.tl-changed { background: var(--bento-warning-light, rgba(245,158,11,.1)); color: var(--bento-warning, #f59e0b); border-color: var(--bento-warning-border, rgba(245,158,11,.25)); }
      .tl-time {
        font-size: 12px; color: #475569; font-family: "JetBrains Mono", ui-monospace, monospace;
        white-space: nowrap; flex-shrink: 0;
      }
      .tl-error-msg {
        margin-top: 4px; font-size: 12px; color: #991b1b;
        background: var(--bento-error-light, rgba(239,68,68,.08));
        border-radius: var(--bento-radius-xs); padding: 5px 9px;
        border: 1px solid var(--bento-error-border, rgba(239,68,68,.2));
        word-break: break-word;
      }
      /* Text colors are independent of the decorative status dots. */
      .tl-badge.tl-pass { color: #166534; }
      .tl-badge.tl-fail { color: #991b1b; }
      .tl-badge.tl-skip { color: #475569; }
      .tl-badge.tl-changed { color: #92400e; }
      :host(.bento-dark) .tl-badge.tl-pass { color: #86efac; }
      :host(.bento-dark) .tl-badge.tl-fail,
      :host(.bento-dark) .tl-error-msg { color: #fca5a5; }
      :host(.bento-dark) .tl-badge.tl-skip,
      :host(.bento-dark) .tl-time { color: #cbd5e1; }
      :host(.bento-dark) .tl-badge.tl-changed { color: #fcd34d; }
      .tl-tip {
        margin-top: var(--aa-space-4); font-size: 12px; color: var(--bento-text-secondary);
        background: var(--bento-primary-light, rgba(59,130,246,.08));
        border-left: 3px solid var(--bento-primary); border-radius: var(--bento-radius-xs);
        padding: 10px 12px; line-height: 1.55;
      }
      .tl-inline-err {
        padding: 10px 14px; border-radius: var(--bento-radius-sm);
        background: var(--bento-error-light, rgba(239,68,68,.08));
        color: var(--bento-error, #ef4444);
        border: 1px solid var(--bento-error-border, rgba(239,68,68,.2));
        font-size: 13px; font-weight: 500; margin-bottom: var(--aa-space-3);
      }
    `;

    const totalActive = Array.from(this.automationStats.values()).filter(a => a.state === "on").length;
    const hasTraceStatistics = this._traceStatsCapability?.status === 'available';
    const hasCompletedTraceSnapshot = hasTraceStatistics
      || (this._traceStatsCapability?.status === 'no_data' && Boolean(this._traceStatsCapability.data));
    const hasRetainedRunData = hasTraceStatistics
      && Array.from(this.automationStats.values()).some(item => item.traceCount > 0);
    const stats = {
      total: this.automationStats.size,
      active: totalActive,
      disabled: this.disabledAutomations.length,
      unavailable: this.unavailableAutomations.length,
      failed: hasTraceStatistics ? this.failedAutomations.size : null,
      avgTime: this.executionTimes.length > 0
        ? Math.round(this.executionTimes.reduce((a, b) => a + b, 0) / this.executionTimes.length)
        : null
    };
    const healthScore = this._calculateHealthScore();
    const healthClass = healthScore >= 75 ? "excellent" : healthScore >= 50 ? "good" : "poor";
    const healthText = healthScore >= 75 ? this._t.excellent : healthScore >= 50 ? this._t.good : this._t.needsImprovement;

    // --- OVERVIEW TAB ---
    // --- Filter and sort the full automation list ---
    const allAutos = Array.from(this.automationStats.values());
    let filteredAutos = allAutos;
    if (this._showOnlyUnavailable && this.unavailableAutomations.length > 0) {
      const unavailableIds = new Set(this.unavailableAutomations.map(item => item.id));
      filteredAutos = filteredAutos.filter(a => unavailableIds.has(a.id));
    } else {
      this._showOnlyUnavailable = false;
    }

    // Text filter
    if (this._filterText) {
      const q = this._filterText.toLowerCase();
      filteredAutos = filteredAutos.filter(a => a.name.toLowerCase().includes(q) || a.id.toLowerCase().includes(q) || (a.primaryTrigger && a.primaryTrigger.toLowerCase().includes(q)));
    }

    // Time range filter
    if (this._timeRange !== "all") {
      const days = parseInt(this._timeRange, 10);
      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      filteredAutos = filteredAutos.filter(a => a.lastTriggered && a.lastTriggered.getTime() >= cutoff);
    }

    // Sort
    const sortDir = this._sortDir === "asc" ? 1 : -1;
    filteredAutos.sort((a, b) => {
      switch (this._sortBy) {
        case "name": return sortDir * a.name.localeCompare(b.name, "pl");
        case "lastTriggered": {
          const at = a.lastTriggered ? a.lastTriggered.getTime() : 0;
          const bt = b.lastTriggered ? b.lastTriggered.getTime() : 0;
          return sortDir * (at - bt);
        }
        case "todayCount": return sortDir * ((a.todayCount || 0) - (b.todayCount || 0));
        case "avgTime": {
          const at = typeof a.avgExecutionTime === "number" ? a.avgExecutionTime : 99999;
          const bt = typeof b.avgExecutionTime === "number" ? b.avgExecutionTime : 99999;
          return sortDir * (at - bt);
        }
        case "state": return sortDir * a.state.localeCompare(b.state);
        default: return 0;
      }
    });

    let activeTabContent = '';

    // Only build content for the active tab
    if (this.currentTab === 'overview') {
      const filteredListHtml = filteredAutos.length > 0
        ? filteredAutos.map(a => {
            const stateClass = a.isFailed ? "error" : a.state === "on" ? "on" : "off";
            const timeStr = this._formatTimeSince(a.lastTriggered);
            const execStr = typeof a.avgExecutionTime === "number" ? aaDuration(a.avgExecutionTime, this._hass) : "";
            const countStr = a.todayCount > 0 ? `${a.todayCount}\u00d7` : "";
            return `<div class="auto-item-full" role="button" tabindex="0" data-automation-id="${_esc(a.automationId)}">
              <span class="auto-state-dot ${stateClass}"></span>
              <span class="auto-name" title="${_esc(a.name)}">${_esc(a.name)}</span>
              ${countStr ? `<span class="auto-detail">${this._t.todayCount}: ${countStr}</span>` : ""}
              ${execStr ? `<span class="auto-detail">${this._t.averageTime}: ${execStr}</span>` : ""}
              <span class="auto-detail">${timeStr}</span>
            </div>`;
          }).join("")
        : `<div class="empty-state">${this._t.noAutomationsMatching}</div>`;

      activeTabContent = `
        <div class="health-row">
            <div class="health-circle ${healthClass}">${healthScore}</div>
          <div>
            <div class="card-title">${this._t.systemHealth}</div>
            <div class="health-label">${healthText}</div>
            <div class="health-label">${this._t.systemHealthScope}</div>
          </div>
        </div>
        ${stats.unavailable > 0 ? `<div class="unavailable-banner" role="status">
          <span><b>${stats.unavailable}</b> ${this._t.unavailableBanner}</span>
          <button type="button" class="unavailable-toggle" id="aa-unavailable-toggle" aria-pressed="${this._showOnlyUnavailable}">${this._showOnlyUnavailable ? this._t.showAllAutomations : this._t.showUnavailable}</button>
        </div>` : ''}
        <div class="stats">
          <div class="stat">
            <div class="stat-value">${stats.total}</div>
            <div class="stat-label">${this._t.totalLabel}</div>
          </div>
          <div class="stat">
            <div class="stat-value">${stats.active}</div>
            <div class="stat-label">${this._t.active}</div>
          </div>
          <div class="stat">
            <div class="stat-value">${stats.disabled}</div>
            <div class="stat-label">${this._t.disabledLabel}</div>
          </div>
          <div class="stat">
            <div class="stat-value" id="aa-trace-errors-value">${stats.failed === null ? '\u2014' : stats.failed}</div>
            <div class="stat-label">${this._t.errorsLabel}</div>
          </div>
        </div>
        <div class="card" style="margin-top:var(--aa-space-4)">
          <h2 class="card-title">${this._lang === 'pl' ? 'Automatyzacje' : 'Automations'} (${allAutos.length})</h2>
          <div class="filter-bar">
            <input type="text" id="aa-filter-input" aria-label="${this._t.searchPlaceholder}" placeholder="${this._t.searchPlaceholder}" value="${_esc(this._filterText)}">
            <select id="aa-sort-select" aria-label="${this._lang === 'pl' ? 'Sortowanie automatyzacji' : 'Sort automations'}">
              <option value="lastTriggered" ${this._sortBy === "lastTriggered" ? "selected" : ""}>${this._t.lastTriggered}</option>
              <option value="name" ${this._sortBy === "name" ? "selected" : ""}>${this._t.name}</option>
              <option value="todayCount" ${this._sortBy === "todayCount" ? "selected" : ""}>${this._t.runsTodayOption}</option>
              <option value="avgTime" ${this._sortBy === "avgTime" ? "selected" : ""}>${this._t.executionTime}</option>
              <option value="state" ${this._sortBy === "state" ? "selected" : ""}>${this._t.state}</option>
            </select>
            <button class="sort-dir-btn" id="aa-sort-dir" title="${this._sortDir === "desc" ? this._t.descending : this._t.ascending}">${this._sortDir === "desc" ? "\u2193" : "\u2191"}</button>
            <select id="aa-time-range" aria-label="${this._lang === 'pl' ? 'Okres' : 'Time range'}">
              <option value="all" ${this._timeRange === "all" ? "selected" : ""}>${this._t.allTime}</option>
              <option value="1" ${this._timeRange === "1" ? "selected" : ""}>${this._t.today}</option>
              <option value="7" ${this._timeRange === "7" ? "selected" : ""}>${this._t.sevenDays}</option>
              <option value="14" ${this._timeRange === "14" ? "selected" : ""}>${this._t.fourteenDays}</option>
              <option value="30" ${this._timeRange === "30" ? "selected" : ""}>${this._t.thirtyDays}</option>
            </select>
          </div>
          <div class="filter-results-count">${filteredAutos.length} ${this._lang === 'pl' ? 'z' : 'of'} ${allAutos.length} ${this._t.automations}</div>
          <div class="auto-list-full">${filteredListHtml}</div>
        </div>
        ${this._renderMeasuredChartV3('top-auto', 'top-automations-chart', this._t.noRetainedActivityData)}
      `;
    } else if (this.currentTab === 'performance') {
      const hasExecData = this.executionTimes.length > 0;
      const hasTriggerData = this.triggerTypes.size > 0;
      const hasConfiguration = this._configAccess === 'available';
      const triggerEmptyMessage = hasConfiguration ? this._t.noConfiguredTriggers
        : this._configAccess === 'admin_required' ? this._t.triggerConfigAdminRequired : this._t.noTriggerData;

      activeTabContent = `
        ${this._renderTraceStatsControl()}
        ${this._renderMeasuredChartV3('exec-dist', 'exec-dist-chart', this._t.noExecutionTimeData)}
        ${this._renderMeasuredChartV3('trigger-type', 'trigger-type-chart', triggerEmptyMessage)}
        ${this._renderMeasuredChartV3('sparkline', 'sparkline-chart', this._t.noDailyTraceData)}
        <div class="card">
          <h2 class="card-title">${this._t.statistics}</h2>
          <div class="stats">
            <div class="stat">
              <div class="stat-value">${stats.avgTime === null ? '\u2014' : aaDuration(stats.avgTime, this._hass)}</div>
              <div class="stat-label">${this._t.avgTimeLabel}</div>
            </div>
            <div class="stat">
              <div class="stat-value">${hasCompletedTraceSnapshot ? this.executionTimes.length : '\u2014'}</div>
              <div class="stat-label">${this._t.withTimeData}</div>
            </div>
            <div class="stat">
              <div class="stat-value">${hasConfiguration ? this.triggerTypes.size : '\u2014'}</div>
              <div class="stat-label">${this._t.triggerTypes}</div>
            </div>
          </div>
        </div>
      `;
    } else if (this.currentTab === 'optimization') {
      const optData = this.getOptimizationData();

      // Paginate each list
      const slowPaginated = this._paginateItems(optData.slow, 'opt-slow');
      const failedPaginated = this._paginateItems(optData.failed, 'opt-failed');
      const disabledPaginated = this._paginateItems(optData.disabled, 'opt-disabled');
      const stalePaginated = this._paginateItems(optData.stale, 'opt-stale');

      const slowItems = slowPaginated.length > 0
        ? slowPaginated.map(a => `
            <div class="auto-item" data-automation-id="${_esc(a.automationId)}">
              <span class="auto-name" title="${_esc(a.name)}">${_esc(a.name)}</span>
              <span class="badge badge-warn">${aaDuration(a.avgExecutionTime, this._hass)}</span>
              <span class="auto-arrow">\u203A</span>
            </div>`).join("")
        : `<div class="empty-state">${hasTraceStatistics ? this._t.noSlowAutomations : this._t.noTraceOptimizationData}</div>`;

      const failedItems = failedPaginated.length > 0
        ? failedPaginated.map(a => `
            <div class="auto-item" data-automation-id="${_esc(a.automationId)}">
              <span class="auto-name" title="${_esc(a.name)}">${_esc(a.name)}</span>
              <span class="badge badge-error">${_esc(a.reason || this._t.errorBadge)}</span>
              <span class="auto-arrow">\u203A</span>
            </div>`).join("")
        : `<div class="empty-state">${hasTraceStatistics ? this._t.noFailedLabel : this._t.noTraceOptimizationData}</div>`;

      const disabledItems = disabledPaginated.length > 0
        ? disabledPaginated.map(a => `
            <div class="auto-item" data-automation-id="${_esc(a.automationId)}">
              <span class="auto-name" title="${_esc(a.name)}">${_esc(a.name)}</span>
              <span class="badge badge-info">${this._t.disabledBadge}</span>
              ${this._hass?.user?.is_admin === true ? `<button class="toggle-btn" data-entity-id="${_esc(a.id)}" data-action="enable">${this._t.enableButton}</button>` : ''}
              <span class="auto-arrow">\u203A</span>
            </div>`).join("")
        : `<div class="empty-state">${this._t.noDisabledLabel}</div>`;

      const staleItems = stalePaginated.length > 0
        ? stalePaginated.map(a => `
            <div class="auto-item" data-automation-id="${_esc(a.automationId)}">
              <span class="auto-name" title="${_esc(a.name)}">${_esc(a.name)}</span>
              <span class="badge badge-stale">${this._formatTimeSince(a.lastTriggered)}</span>
              <span class="auto-arrow">\u203A</span>
            </div>`).join("")
        : `<div class="empty-state">${this._t.noStaleLabel}</div>`;

      activeTabContent = `
        ${this._renderTraceStatsControl()}
        <div class="opt-summary">
          <div class="opt-stat warn">
            <div class="opt-stat-value">${hasTraceStatistics ? optData.slow.length : '\u2014'}</div>
            <div class="opt-stat-label">${this._t.slowStat}</div>
          </div>
          <div class="opt-stat error">
            <div class="opt-stat-value">${hasTraceStatistics ? optData.failed.length : '\u2014'}</div>
            <div class="opt-stat-label">${this._t.withErrorsStat}</div>
          </div>
          <div class="opt-stat info">
            <div class="opt-stat-value">${optData.disabled.length}</div>
            <div class="opt-stat-label">${this._t.disabledStat}</div>
          </div>
          <div class="opt-stat stale">
            <div class="opt-stat-value">${optData.stale.length}</div>
            <div class="opt-stat-label">${this._t.inactiveStat}</div>
          </div>
        </div>
        <div class="opt-section">
          <h2 class="card-title">${this._t.slowAutomationsTitle}</h2>
          <div class="auto-list">${slowItems}</div>
          ${optData.slow.length > 0 ? this._renderPagination('opt-slow', optData.slow.length) : ''}
        </div>
        <div class="opt-section">
          <h2 class="card-title">${this._t.failedAutomationsTitle}</h2>
          <div class="auto-list">${failedItems}</div>
          ${optData.failed.length > 0 ? this._renderPagination('opt-failed', optData.failed.length) : ''}
        </div>
        <div class="opt-section">
          <h2 class="card-title">${this._t.disabledAutomationsTitle}</h2>
          <div class="auto-list">${disabledItems}</div>
          ${optData.disabled.length > 0 ? this._renderPagination('opt-disabled', optData.disabled.length) : ''}
        </div>
        <div class="opt-section">
          <h2 class="card-title">${this._t.inactiveAutomationsTitle}</h2>
          <div class="auto-list">${staleItems}</div>
          ${optData.stale.length > 0 ? this._renderPagination('opt-stale', optData.stale.length) : ''}
        </div>
      `;
    } else if (this.currentTab === 'timeline') {
      // Build sorted automation list for the selector
      const allAutos = (this._suppressTimelineAutoFetch ? [] : Array.from(this.automationStats.values()))
        .sort((a, b) => {
          const at = a.lastTriggered ? a.lastTriggered.getTime() : 0;
          const bt = b.lastTriggered ? b.lastTriggered.getTime() : 0;
          return bt - at;
        });

      const selectorOptions = allAutos.map(a => {
        const timeStr = a.lastTriggered ? this._formatTimeSince(a.lastTriggered) : this._t.never;
        const label = `${a.name} (${timeStr})`;
        const sel = this._selectedTimelineId === a.id ? 'selected' : '';
        return `<option value="${_esc(a.id)}" ${sel}>${_esc(label)}</option>`;
      }).join('');

      // Default auto-select: use last triggered if no selection yet
      if (!this._selectedTimelineId && allAutos.length > 0) {
        const recent = allAutos.find(a => a.lastTriggered && a.state === 'on') || allAutos[0];
        if (recent) this._selectedTimelineId = recent.id;
      }

      const formatRunLabel = (run, index) => {
        const date = new Date(run.started_at);
        const dateLabel = Number.isFinite(date.getTime())
          ? this._formatDateTime(date)
          : `${this._t.timelineRun} ${index + 1}`;
        const duration = run.run_duration_ms === null ? (this._lang === 'pl' ? 'w toku' : 'running') : aaDuration(run.run_duration_ms, this._hass);
        return `${dateLabel} · ${duration}`;
      };
      const timelinePage = _aaPaginateTraceRuns(this._timelineRuns, {
        cursor: this._timelinePageCursor,
        limit: this._timelinePageSize
      });
      const timelinePageRuns = timelinePage.status === 'available' ? timelinePage.data.items : [];
      const currentPageOffset = this._timelinePageCursor
        ? Number(this._timelinePageCursor.slice('aatc1.'.length)) : 0;
      const previousPageCursor = currentPageOffset > 0
        ? (Math.max(0, currentPageOffset - this._timelinePageSize) === 0
          ? null : `aatc1.${Math.max(0, currentPageOffset - this._timelinePageSize)}`)
        : null;
      const runOptions = timelinePageRuns.map((run, index) => `
        <option value="${_esc(run.run_id)}" ${run.run_id === this._timelineSelectedRunId ? 'selected' : ''}>
          ${_esc(formatRunLabel(run, currentPageOffset + index))}
        </option>`).join('');
      const baselineOptions = timelinePageRuns
        .filter(run => run.run_id !== this._timelineSelectedRunId)
        .map((run, index) => `
          <option value="${_esc(run.run_id)}" ${run.run_id === this._timelineBaselineRunId ? 'selected' : ''}>
            ${_esc(formatRunLabel(run, index))}
          </option>`).join('');
      const hasCurrentTrace = this._timelineData?.capability?.status === 'available';
      const compareDisabled = !hasCurrentTrace || !this._timelineBaselineRunId
        || this._timelineBaselineRunId === this._timelineSelectedRunId || this._timelineCompareLoading;
      const runControls = this._timelineRuns.length ? `
        <div class="tl-select-bar" aria-label="${_esc(this._t.timelineRun)}">
          <div class="tl-control-group">
            <label for="tl-run-select">${_esc(this._t.timelineRun)}</label>
            <select id="tl-run-select">${runOptions}</select>
          </div>
          <div class="tl-control-group">
            <label for="tl-baseline-select">${_esc(this._t.timelineBaseline)}</label>
            <select id="tl-baseline-select">
              <option value="">— ${_esc(this._t.timelineBaseline)} —</option>
              ${baselineOptions}
            </select>
          </div>
          <button id="tl-compare-btn" class="trace-action-btn secondary" type="button" ${compareDisabled ? 'disabled' : ''}>
            ${_esc(this._timelineCompareLoading ? this._t.timelineComparing : this._t.timelineCompare)}
          </button>
          <button id="tl-export-btn" class="trace-action-btn" type="button" ${hasCurrentTrace ? '' : 'disabled'}>
            ${_esc(this._t.timelineExport)}
          </button>
          <button id="tl-runs-prev" class="trace-action-btn secondary" type="button"
            data-cursor="${_esc(previousPageCursor || '')}" ${currentPageOffset === 0 ? 'disabled' : ''}>
            ${this._lang === 'pl' ? 'Nowsze' : 'Newer'}
          </button>
          <button id="tl-runs-next" class="trace-action-btn secondary" type="button"
            data-cursor="${_esc(timelinePage.data?.next_cursor || '')}" ${timelinePage.data?.next_cursor ? '' : 'disabled'}>
            ${this._lang === 'pl' ? 'Starsze' : 'Older'}
          </button>
        </div>` : '';

      let timelineBody = '';
      if (this._timelineLoading) {
        timelineBody = `<div class="loading-state"><div class="loading-spinner" style="margin:0 auto 10px;width:22px;height:22px;border-width:3px;border-color:rgba(0,0,0,.1);border-top-color:var(--bento-primary)"></div><div>${this._t.timelineLoading}</div></div>`;
      } else if (this._timelineError) {
        timelineBody = `<div class="tl-inline-err">${createUiV3({ language: this._lang }).statusHtml(this._timelineError === 'no_data' ? 'no_data' : 'error')}<div>${_esc(this._timelineMessage(this._timelineError))}</div></div>`;
      } else if (!this._selectedTimelineId) {
        timelineBody = `<div class="empty-state">${this._t.timelineSelectPrompt}</div>`;
      } else if (this._timelineData?.empty) {
        const lastTriggered = this._timelineData.stats?.lastTriggered;
        timelineBody = `<div class="empty-state" style="text-align:left;padding:20px">
          <div>${createUiV3({ language: this._lang }).statusHtml('no_data')}</div>
          ${lastTriggered ? `<div style="margin-bottom:8px;font-size:13px;color:var(--bento-text)">${_esc(this._t.timelineLastTriggered)}: ${_esc(this._formatTimeSince(lastTriggered))}</div>` : ''}
          <div>${_esc(this._t.timelineNoTrace)}</div>
        </div><div class="tl-tip">${_esc(this._t.timelineTracingTip)}</div>`;
      } else if (hasCurrentTrace) {
        const trace = this._timelineData.trace;
        const summary = this._timelineData.summary;
        const startDate = summary?.started_at ? new Date(summary.started_at) : null;
        const totalDuration = trace.run_duration_ms;
        const matchingSummary = summary?.run_id === trace.run_id && summary?.item_id === trace.item_id;
        const isError = trace.nodes.some(node => node.status === 'error')
          || (matchingSummary && summary.script_execution === 'error');
        // An error-free node list alone does not establish a completed run.
        // Use the accepted producer summary without widening the full-trace
        // contract or the redacted diagnostic export.
        const confirmedSuccess = matchingSummary && trace.kind === 'execution'
          && summary.kind === 'execution' && trace.run_state === 'stopped'
          && summary.run_state === 'stopped' && summary.script_execution === 'finished'
          && typeof summary.finished_at === 'string' && Number.isFinite(totalDuration)
          && totalDuration === summary.run_duration_ms;
        const outcome = isError ? 'error'
          : trace.kind === 'non_execution' || trace.nodes.length === 0 ? 'no_data'
            : confirmedSuccess ? 'success' : 'unconfirmed';
        const statusBadge = createUiV3({ language: this._lang }).statusHtml(outcome);
        const stepsHtml = this._renderTimelineSteps(trace);
        timelineBody = `${this._renderTimelineComparison()}
          <div class="tl-meta-row">
            ${statusBadge}
            ${startDate && Number.isFinite(startDate.getTime()) ? `<span>${_esc(this._formatDateTime(startDate))}</span>` : ''}
            ${totalDuration !== null ? `<span>${aaDuration(totalDuration, this._hass)} ${this._lang === 'pl' ? 'łącznie' : 'total'}</span>`
              : `<span>${trace.run_state === 'running' ? (this._lang === 'pl' ? 'w toku' : 'running')
                : (this._lang === 'pl' ? 'Nie zmierzono' : 'Not measured')}</span>`}
          </div>
          ${stepsHtml ? `<div class="tl-list">${stepsHtml}</div>` : `<div class="empty-state">${this._t.timelineNoTrace}</div>`}`;
      } else {
        timelineBody = `<div class="empty-state">${this._t.timelineSelectPrompt}</div>`;
      }

      // 5.3.1: traces are read by administrators only. A household member gets
      // the reason instead of an automation picker that can only fail.
      if (this._hass?.user?.is_admin === false) activeTabContent = `
        <h2 class="card-title" style="margin-bottom:var(--aa-space-4)">${this._t.timelineTitle}</h2>
        <div class="card empty-state" data-aa-admin-only="timeline" role="note" style="padding:var(--aa-space-4)">${_esc(this._timelineMessage('permission_denied'))} ${_esc(this._lang === 'pl'
          ? 'Pozostałe karty pokazują automatyzacje na podstawie ich stanów.'
          : 'The other tabs show your automations from their states.')}</div>
      `;
      else activeTabContent = `
        <h2 class="card-title" style="margin-bottom:var(--aa-space-4)">${this._t.timelineTitle}</h2>
        <div class="tl-select-bar">
          <select id="tl-auto-select" aria-label="${this._lang === 'pl' ? 'Automatyzacja' : 'Automation'}">
            <option value="">— ${this._t.timelineSelectPrompt} —</option>
            ${selectorOptions}
          </select>
        </div>
        ${runControls}
        <div class="card" style="padding:var(--aa-space-4)">${timelineBody}</div>
      `;
    }

    const loadingContent = `
      <div class="loading-state">
        <div class="loading-spinner"></div>
        <div>${this._t.loadingData}</div>
      </div>
    `;

    // The toast overlays the content (absolute), so showing or hiding it never
    // moves anything below.
    const loadingToast = this._loadingPhase ? `
        <div class="loading-toast" role="status">
          <span class="loading-spinner"></span>
          <span>${_esc(this._loadingPhase)}</span>
        </div>
      ` : "";

    // Show content even during loading (progressive rendering), with toast on top
    const hasData = this.automationStats.size > 0;
    const mainContent = (!hasData && this._isLoading)
      ? loadingContent
      : `
        <div class="aa-content">
        ${loadingToast}
        <div class="tab-content active">${activeTabContent}</div>
        </div>
      `;

    const lastUpdatedText = this._formatLastUpdated();
    const template = `
      <style>${HA_AUTOMATION_ANALYZER_BENTO_CSS}${createUiV3({ language: this._lang }).css}
/* === HA Tools split — premium banners (donate / intro / prereq) === */

/* Donation footer — diamond top */
.donate-section {  margin: 24px 0 4px; padding: 20px 24px; position: relative; overflow: hidden;  background: linear-gradient(135deg, rgba(99,102,241,0.06), rgba(236,72,153,0.06));  border: 1px solid rgba(99,102,241,0.18); border-radius: var(--bento-radius-md, 18px);  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px;  font-family: 'Inter', -apple-system, sans-serif;}
.donate-section:not([data-source="own-card"])::before {  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;  background: linear-gradient(90deg, #6366f1, #8b5cf6, #ec4899);}
.donate-section .donate-text { flex: 1; min-width: 240px; }
.donate-section h3 {  margin: 0 0 6px; font-size: 16px; font-weight: 700; letter-spacing: -0.02em;  background: linear-gradient(135deg, #6366f1, #ec4899);  -webkit-background-clip: text; background-clip: text; color: transparent;}
.donate-section p { margin: 0; font-size: 13px; line-height: 1.55; color: var(--bento-text-secondary, #57534e); letter-spacing: -0.005em; }
.donate-buttons { display: flex; gap: 10px; flex-wrap: wrap; }
.donate-btn {  display: inline-flex; align-items: center; gap: 6px; padding: 10px 18px;  border-radius: 12px; font-weight: 700; font-size: 13px; letter-spacing: -0.005em;  text-decoration: none; transition: transform 0.2s cubic-bezier(0.4,0,0.2,1), box-shadow 0.2s, filter 0.2s;  border: 1px solid transparent;}
.donate-btn:hover { transform: translateY(-2px); filter: brightness(1.05); }
.donate-btn.coffee {  background: linear-gradient(135deg, #FFDD00, #FFC700); color: #000;  box-shadow: 0 4px 14px -2px rgba(255, 221, 0, 0.4);}
.donate-btn.coffee:hover { box-shadow: 0 8px 24px -4px rgba(255, 221, 0, 0.55); }
.donate-btn.paypal {  background: linear-gradient(135deg, #0070ba, #005ea6); color: #fff;  box-shadow: 0 4px 14px -2px rgba(0, 112, 186, 0.45);}
.donate-btn.paypal:hover { box-shadow: 0 8px 24px -4px rgba(0, 112, 186, 0.6); }
:host(.bento-dark) .donate-section { background: linear-gradient(135deg, rgba(129,140,248,0.10), rgba(244,114,182,0.10)); border-color: rgba(129,140,248,0.25); }
:host(.bento-dark) .donate-section h3 { background: linear-gradient(135deg, #a5b4fc, #f9a8d4); -webkit-background-clip: text; background-clip: text; color: transparent; }
:host(.bento-dark) .donate-section p { color: #d6d3d1; }
@media (max-width: 600px) {  .donate-section { flex-direction: column; text-align: center; padding: 18px; }  .donate-buttons { justify-content: center; width: 100%; } }

/* Prereq banner — premium */
.prereq-banner {  display: flex; align-items: flex-start; gap: 14px; padding: 16px 20px;  border-radius: var(--bento-radius-sm, 12px); margin: 0 0 16px;  font-size: 13px; line-height: 1.55; border: 1px solid;  font-family: 'Inter', sans-serif; letter-spacing: -0.005em;  position: relative; overflow: hidden;}
.prereq-banner::before {  content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px;}
.prereq-banner.prereq-error { background: rgba(239,68,68,0.06); border-color: rgba(239,68,68,0.25); color: #991b1b; }
.prereq-banner.prereq-error::before { background: linear-gradient(180deg, #ef4444, #f87171); }
.prereq-banner.prereq-info  { background: rgba(99,102,241,0.06); border-color: rgba(99,102,241,0.25); color: #4338ca; }
.prereq-banner.prereq-info::before  { background: linear-gradient(180deg, #6366f1, #8b5cf6); }
.prereq-banner .prereq-icon { font-size: 22px; line-height: 1; padding-top: 2px; flex-shrink: 0; }
.prereq-banner .prereq-text { flex: 1; min-width: 0; }
.prereq-banner .prereq-text strong { font-weight: 700; letter-spacing: -0.01em; }
.prereq-banner code {  background: rgba(0,0,0,0.06); padding: 1px 7px; border-radius: 5px;  font-size: 12px; font-family: 'JetBrains Mono', ui-monospace, monospace;  border: 1px solid rgba(0,0,0,0.08);}
.prereq-banner .prereq-cta {  display: inline-flex; align-items: center; padding: 8px 16px; border-radius: 10px;  background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff !important;  text-decoration: none; font-weight: 700; font-size: 12.5px; flex-shrink: 0;  letter-spacing: -0.005em;  box-shadow: 0 4px 14px -2px rgba(99,102,241,0.45);  transition: all 0.2s cubic-bezier(0.4,0,0.2,1);}
.prereq-banner .prereq-cta:hover { transform: translateY(-1px); box-shadow: 0 8px 24px -4px rgba(99,102,241,0.6); }
:host(.bento-dark) .prereq-banner.prereq-error { background: rgba(248,113,113,0.10); border-color: rgba(248,113,113,0.30); color: #fca5a5; }
:host(.bento-dark) .prereq-banner.prereq-info { background: rgba(129,140,248,0.10); border-color: rgba(129,140,248,0.30); color: #c7d2fe; }
:host(.bento-dark) .prereq-banner code { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.10); }
@media (max-width: 600px) {  .prereq-banner { flex-direction: column; align-items: stretch; padding-left: 20px; }  .prereq-banner .prereq-cta { align-self: flex-start; } }

/* First-run intro banner — premium */
.intro-banner {  position: relative; padding: 18px 52px 18px 22px; margin: 0 0 18px;  background: linear-gradient(135deg, rgba(99,102,241,0.08), rgba(236,72,153,0.06));  border: 1px solid rgba(99,102,241,0.20);  border-radius: var(--bento-radius-sm, 12px);  font-size: 13px; line-height: 1.55; overflow: hidden;  font-family: 'Inter', sans-serif; letter-spacing: -0.005em;  animation: bentoSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1);}
.intro-banner::before {  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;  background: linear-gradient(90deg, #6366f1, #8b5cf6, #ec4899);}
.intro-banner .intro-headline {  font-weight: 700; font-size: 14.5px; margin-bottom: 10px; letter-spacing: -0.02em;  background: linear-gradient(135deg, #6366f1, #ec4899);  -webkit-background-clip: text; background-clip: text; color: transparent;  display: flex; align-items: center; gap: 8px;}
.intro-banner .intro-steps {  margin: 8px 0 0; padding: 0; list-style: none; counter-reset: introstep;}
.intro-banner .intro-steps li {  margin-bottom: 8px; line-height: 1.55; color: var(--bento-text, #0c0a09);  padding-left: 32px; position: relative; counter-increment: introstep;  font-size: 12.5px;}
.intro-banner .intro-steps li::before {  content: counter(introstep); position: absolute; left: 0; top: -1px;  width: 22px; height: 22px; border-radius: 50%;  background: var(--bento-card, #fff); border: 1px solid rgba(99,102,241,0.25);  display: flex; align-items: center; justify-content: center;  font-size: 11px; font-weight: 800; color: #6366f1;  font-family: 'JetBrains Mono', ui-monospace, monospace;  font-feature-settings: 'tnum' 1;}
.intro-banner .intro-dismiss {  position: absolute; top: 12px; right: 14px;  background: var(--bento-card, transparent); border: 1px solid var(--bento-border, transparent);  cursor: pointer; font-size: 14px; line-height: 1;  color: var(--bento-text-secondary, #64748B);  padding: 4px 8px; border-radius: 999px;  transition: all 0.15s ease;}
.intro-banner .intro-dismiss:hover {  background: var(--bento-bg-2, #e7e5e4); color: var(--bento-text, #0c0a09);  transform: rotate(90deg);}
:host(.bento-dark) .intro-banner { background: linear-gradient(135deg, rgba(129,140,248,0.14), rgba(244,114,182,0.10)); border-color: rgba(129,140,248,0.30); }
:host(.bento-dark) .intro-banner .intro-headline { background: linear-gradient(135deg, #a5b4fc, #f9a8d4); -webkit-background-clip: text; background-clip: text; color: transparent; }
:host(.bento-dark) .intro-banner .intro-steps li { color: #fafaf9; }
:host(.bento-dark) .intro-banner .intro-steps li::before { background: #16161f; border-color: rgba(129,140,248,0.35); color: #a5b4fc; }
:host(.bento-dark) .intro-banner .intro-dismiss { background: #16161f; border-color: #27272f; color: #d6d3d1; }
:host(.bento-dark) .intro-banner .intro-dismiss:hover { background: #27272f; color: #fafaf9; }

${styles}
/* === DARK MODE === */
:host(.bento-dark) {
    --bento-bg: var(--primary-background-color, #1a1a2e);
    --bento-card: var(--card-background-color, #16213e);
    --bento-text: var(--primary-text-color, #e2e8f0);
    --bento-text-secondary: var(--secondary-text-color, #94a3b8);
    --bento-border: var(--divider-color, #334155);
    --bento-shadow-sm: 0 1px 3px rgba(0,0,0,0.3);
    --bento-shadow-md: 0 4px 12px rgba(0,0,0,0.4);
  }
:host(.bento-dark) {
    --aa-warn-bg: rgba(245,158,11,0.15); --aa-warn-border: rgba(245,158,11,0.3); --aa-warn-text: #fbbf24;
    --aa-error-bg: rgba(239,68,68,0.15); --aa-error-border: rgba(239,68,68,0.3); --aa-error-text: #f87171;
    --aa-info-bg: rgba(59,130,246,0.15); --aa-info-border: rgba(59,130,246,0.3); --aa-info-text: #60a5fa;
    --aa-stale-bg: rgba(139,92,246,0.15); --aa-stale-border: rgba(139,92,246,0.3); --aa-stale-text: #a78bfa;
  }
:host(.bento-dark) .badge-stale { background: rgba(139,92,246,0.15); color: #a78bfa; }

        /* === MOBILE FIX === */
        @media (max-width: 768px) {
          .tabs { flex-wrap: nowrap; overflow-x: auto; -webkit-overflow-scrolling: touch; gap: 2px; }
          .tab, .tab-btn, .tab-btn { padding: 6px 10px; font-size: 12px; white-space: nowrap; }
          .card, .card-container { padding: 14px; }
          .stats, .stats-grid, .summary-grid, .stat-cards, .kpi-grid, .metrics-grid { grid-template-columns: repeat(2, 1fr); gap: 8px; }
          .stat-val, .kpi-val, .metric-val { font-size: 18px; }
          .stat-lbl, .kpi-lbl, .metric-lbl { font-size: 10px; }
          .panels, .board { flex-direction: column; }
          .column { min-width: unset; }
          h2 { font-size: 18px; }
          h3 { font-size: 15px; }
          .canvas-wrap { height: 280px; }
          .auto-name { max-width: 180px; }
          .pagination { gap: 6px; }
          .pagination-info { min-width: 100px; font-size: 11px; }
        }
        @media (max-width: 480px) {
          .tabs { gap: 1px; }
          .tab, .tab-btn, .tab-btn { padding: 5px 8px; font-size: 11px; }
          .stats, .stats-grid, .summary-grid, .stat-cards, .kpi-grid, .metrics-grid { grid-template-columns: 1fr 1fr; }
          .stat-val, .kpi-val, .metric-val { font-size: 16px; }
          .canvas-wrap { height: 240px; }
          .auto-name { max-width: 140px; font-size: 12px; }
          .pagination { gap: 4px; padding: 8px; flex-direction: column; align-items: stretch; }
          .pagination-btn { padding: 5px 8px; font-size: 11px; }
          .pagination-info { min-width: 100%; text-align: center; font-size: 11px; }
          .page-size-select { font-size: 11px; padding: 4px 24px 4px 6px; }
        }

${_AA_CONTROL_CSS}${_AA_LIST_CSS_V53}${_AA_FILTER_CSS_V531}
</style>
      ${this._layout?.show_help === false ? '' : _renderLocalIntro(this._lang)}
      ${_migrationNotice(this)}
      <div class="card">
        ${this._fetchError ? `<div style="margin-bottom:12px;padding:10px 14px;background:var(--bento-error-light,rgba(239,68,68,0.08));color:var(--bento-error,#EF4444);border:1px solid var(--bento-error-border,rgba(239,68,68,0.25));border-radius:var(--bento-radius-sm,10px);font-size:13px;font-weight:500">⚠ ${_esc(this._fetchError)}</div>` : ''}
        ${this._layout?.show_header === false ? '' : `<div class="header">
          <div class="header-left">
            ${this._aaShowTitleV531() ? `<h1>${_esc(this.config.title || '')}</h1>` : ''}
            <p class="subtitle">
              <span data-aa-last-updated>${this._t.lastUpdated}${_AA_LAST_UPDATED_MARK}</span>
              <span>\u2022</span>
              <span>${stats.total} ${this._t.automations}</span>
            </p>
          </div>
        
        </div>`}
        ${!this._traceNoticeDismissed && this._layout?.show_help !== false ? `
        <div class="trace-notice-global" id="trace-storage-notice">
          <span class="trace-notice-icon">\u{1f4a1}</span>
          <div>
            ${this._t.tracesNotice}
            <div class="detail">${this._t.tracesNoticeDetail}</div>
          </div>
          <button class="trace-notice-dismiss" id="dismiss-trace-notice" title="${this._t.closeButton}" aria-label="${this._t.closeButton}">\u00d7</button>
        </div>
        ` : ""}
        <div class="tabs">
          ${this._aaTabButtonsV53(allAutos.length)}
        </div>
        ${mainContent}
      </div>
      ${this._hass?.user?.is_admin === true && this.config?.show_support !== false && !_localSupportDismissed() ? _renderLocalSupport(this._lang) : ''}
    `;

    if (options.onlyIfChanged === true && template === this._aaRenderedTemplateV52) {
      const lastUpdated = this.shadowRoot.querySelector('[data-aa-last-updated]');
      if (lastUpdated) lastUpdated.textContent = `${this._t.lastUpdated}${lastUpdatedText}`;
      return;
    }
    const markup = template.replace(_AA_LAST_UPDATED_MARK, () => lastUpdatedText);
    // A background refresh whose result differs only in text (relative times,
    // counts) patches those text nodes: no node is recreated, so nothing
    // flickers, animations do not replay and focus, scroll and charts stay.
    if (options.onlyIfChanged === true && this._aaPatchTextV53(markup, exportContainer)) {
      this._aaRenderedTemplateV52 = template;
      if (!this._isLoading) this._drawCharts();
      return;
    }
    // Keep each live chart's canvas container when the new markup has the same
    // canvas: the chart is then updated in place instead of being recreated.
    const liveCharts = new Map();
    for (const [key, chart] of Object.entries(this._charts)) {
      const canvas = chart?.canvas, wrap = canvas?.parentNode;
      if (canvas?.id && wrap?.classList?.contains('canvas-wrap') && this.shadowRoot.contains(wrap)) liveCharts.set(key, { canvas, wrap });
      else this._destroyChart(key); // Release observers and canvas references before replacing their DOM.
    }

    if (exportContainer) {
      const fragment = this.ownerDocument.createElement('template');
      fragment.innerHTML = markup;
      for (const child of Array.from(this.shadowRoot.childNodes)) {
        if (child !== exportContainer) child.remove();
      }
      this.shadowRoot.insertBefore(fragment.content, exportContainer);
    } else this.shadowRoot.innerHTML = markup;
    this._aaRenderedTemplateV52 = template;
    this._syncPanelToolbarV531();
    for (const [key, { canvas, wrap }] of liveCharts) {
      const fresh = this.shadowRoot.getElementById(canvas.id);
      const freshWrap = fresh?.parentNode;
      if (fresh && freshWrap?.classList?.contains('canvas-wrap') && freshWrap.className === wrap.className) {
        for (const name of ['role', 'aria-label']) {
          const value = fresh.getAttribute(name);
          if (value === null) canvas.removeAttribute(name); else canvas.setAttribute(name, value);
        }
        freshWrap.replaceWith(wrap);
      } else this._destroyChart(key);
    }

    if (exportContainer) {
      exportFocus?.focus({ preventScroll: true });
      if (exportSelection) exportFocus.setSelectionRange(...exportSelection);
    }
    if (listScroll != null && this.shadowRoot.querySelector('.auto-list-full')) this.shadowRoot.querySelector('.auto-list-full').scrollTop = listScroll;
    if (tabScroll != null && this.shadowRoot.querySelector('.tabs')) this.shadowRoot.querySelector('.tabs').scrollLeft = tabScroll;
    if (stableControlId) {
      const control = this.shadowRoot.getElementById(stableControlId);
      control?.focus({ preventScroll: true });
      if (stableSelection && control) control.setSelectionRange(...stableSelection);
    }
    _bindLocalIntroDismiss(this.shadowRoot);
    _bindLocalSupportDismiss(this.shadowRoot);
    _bindMigrationNotice(this);
    this._setupEventListeners();
    this._setupPaginationListeners();
    this._setupChartControlsV3();
    if (comparisonFocus) this.shadowRoot.getElementById('tl-comparison-result')?.focus({ preventScroll: true });
    if (timelineFocus) {
      // Read the current focus on every render, including completion of an async request.
      const replacement = this.shadowRoot.getElementById(timelineFocus);
      const fallbackId = timelineFocus === 'tl-runs-prev' ? 'tl-runs-next'
        : timelineFocus === 'tl-runs-next' ? 'tl-runs-prev' : null;
      const fallback = fallbackId && this.shadowRoot.getElementById(fallbackId);
      const target = replacement && !replacement.disabled ? replacement
        : fallback && !fallback.disabled ? fallback : null;
      target?.focus({ preventScroll: true });
    }
    if (chartFocus) {
      const section = Array.from(this.shadowRoot.querySelectorAll('[data-aa-chart]')).find(node => node.dataset.aaChart === chartFocus.key);
      const control = Array.from(section?.querySelectorAll('[data-aa-chart-control]') || []).find(node => node.dataset.aaChartControl === chartFocus.control);
      control?.focus({ preventScroll: true });
    }
    _aaBindNavigation(this, navigationFocus);
    if (paginationFocus) {
      const controls = Array.from(this.shadowRoot.querySelectorAll('.pagination-btn,.page-size-select'))
        .filter(control => control.dataset.pageTab === paginationFocus.tab);
      const replacement = controls.find(control => control.dataset.pageDirection === paginationFocus.direction && !control.disabled)
        || controls.find(control => control.matches('.page-size-select'));
      replacement?.focus({ preventScroll: true });
    }
    if (!this._isLoading) {
      this._drawCharts();
    }
  }

  _paginateItems(items, tabName) {
    if (!this._currentPage[tabName]) this._currentPage[tabName] = 1;
    const start = (this._currentPage[tabName] - 1) * this._pageSize;
    return items.slice(start, start + this._pageSize);
  }

  _renderPagination(tabName, totalItems) {
    if (!this._currentPage[tabName]) this._currentPage[tabName] = 1;
    const pageSize = this._pageSize;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const page = Math.min(this._currentPage[tabName], totalPages);
    this._currentPage[tabName] = page;
    return `
      <div class="pagination">
        <button class="pagination-btn" data-page-direction="previous" data-page-tab="${tabName}" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>${this._lang === 'pl' ? '‹ Poprzednia' : '‹ Previous'}</button>
        <span class="pagination-info">${page} / ${totalPages} (${totalItems})</span>
        <button class="pagination-btn" data-page-direction="next" data-page-tab="${tabName}" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>${this._lang === 'pl' ? 'Następna ›' : 'Next ›'}</button>
        <select class="page-size-select" aria-label="${this._lang === 'pl' ? 'Wyniki na stronie' : 'Results per page'}" data-page-tab="${tabName}" data-action="page-size">
          ${[10,15,25,50].map(s => `<option value="${s}" ${s === pageSize ? 'selected' : ''}>${s}/${this._lang === 'pl' ? 'str.' : 'page'}</option>`).join('')}
        </select>
      </div>`;
  }

  _setupPaginationListeners() {
    if (!this.shadowRoot) return;
    this.shadowRoot.querySelectorAll('.pagination-btn:not([disabled])').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.target.dataset.pageTab;
        const page = parseInt(e.target.dataset.page);
        if (tab && page > 0) {
          this._currentPage[tab] = page;
          this.render();
        }
      });
    });
    this.shadowRoot.querySelectorAll('.page-size-select').forEach(sel => {
      sel.addEventListener('change', (e) => {
        this._pageSize = parseInt(e.target.value);
        // Reset all pages to 1
        Object.keys(this._currentPage).forEach(k => this._currentPage[k] = 1);
        this.render();
      });
    });
  }

  _setupEventListeners() {
    // Tab switching
    this.shadowRoot.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        this.currentTab = e.target.dataset.tab;
        history.replaceState(null, '', location.pathname + '#' + this._toolId + '/' + this.currentTab);
        this.render();
      });
    });

    // Click handlers for automation items (navigate to edit)
    this.shadowRoot.querySelectorAll(".auto-item").forEach(item => {
      item.addEventListener("click", (e) => {
        // Don't navigate if clicking the toggle button
        if (e.target.classList.contains("toggle-btn")) return;
        const automationId = item.dataset.automationId;
        if (automationId) this._navigateToAutomation(automationId);
      });
    });

    // Trace notice: local dismiss only.
    const dismissBtn = this.shadowRoot.getElementById("dismiss-trace-notice");
    if (dismissBtn) {
      dismissBtn.addEventListener("click", () => {
        this._traceNoticeDismissed = true;
        const notice = this.shadowRoot.getElementById("trace-storage-notice");
        if (notice) notice.remove();
      });
    }
    const unavailableToggle = this.shadowRoot.getElementById("aa-unavailable-toggle");
    if (unavailableToggle) {
      unavailableToggle.addEventListener("click", () => {
        this._showOnlyUnavailable = !this._showOnlyUnavailable;
        this.render();
      });
    }
    // Filter, sort, time range controls
    const filterInput = this.shadowRoot.getElementById("aa-filter-input");
    if (filterInput) {
      filterInput.addEventListener("input", (e) => {
        this._filterText = e.target.value;
        this._rerenderContent();
      });
    }
    const sortSelect = this.shadowRoot.getElementById("aa-sort-select");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        this._sortBy = e.target.value;
        this._rerenderContent();
      });
    }
    const sortDirBtn = this.shadowRoot.getElementById("aa-sort-dir");
    if (sortDirBtn) {
      sortDirBtn.addEventListener("click", () => {
        this._sortDir = this._sortDir === "desc" ? "asc" : "desc";
        this._rerenderContent();
      });
    }
    const timeRange = this.shadowRoot.getElementById("aa-time-range");
    if (timeRange) {
      timeRange.addEventListener("change", (e) => {
        this._timeRange = e.target.value;
        this._rerenderContent();
      });
    }

    const traceStatsLoad = this.shadowRoot.getElementById('trace-stats-load');
    if (traceStatsLoad) {
      traceStatsLoad.addEventListener('click', () => this._loadTraceStatistics({
        force: true
      }));
    }

    // Click handlers for full automation list items
    this.shadowRoot.querySelectorAll(".auto-item-full").forEach(item => {
      item.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); item.click(); }
      });
      item.addEventListener("click", () => {
        const automationId = item.dataset.automationId;
        if (automationId) this._navigateToAutomation(automationId);
      });
    });

    // Toggle buttons for disabled automations
    this.shadowRoot.querySelectorAll(".toggle-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const entityId = btn.dataset.entityId;
        const action = btn.dataset.action;
        if (entityId) this._toggleAutomation(entityId, action === "enable");
      });
    });

    // Timeline automation selector
    const tlSelect = this.shadowRoot.getElementById("tl-auto-select");
    if (tlSelect) {
      // If we just rendered the timeline tab with a pre-selected automation but no data yet, trigger a fetch
      if (this.currentTab === 'timeline' && !this._suppressTimelineAutoFetch
        && this._selectedTimelineId && !this._timelineData && !this._timelineLoading && !this._timelineError) {
        this._fetchTimeline(this._selectedTimelineId);
      }
      tlSelect.addEventListener("change", (e) => {
        const entityId = e.target.value;
        if (!entityId) {
          this._selectedTimelineId = null;
          this._timelineData = null;
          this._timelineError = null;
          this._resetTimelineRunState();
          this.render();
          return;
        }
        if (entityId === this._selectedTimelineId && this._timelineData) return; // already loaded
        this._selectedTimelineId = entityId;
        this._timelineData = null;
        this._timelineError = null;
        this._resetTimelineRunState();
        this._fetchTimeline(entityId);
      });
    }

    const runSelect = this.shadowRoot.getElementById('tl-run-select');
    if (runSelect) {
      runSelect.addEventListener('change', event => {
        const runId = event.target.value;
        if (runId && runId !== this._timelineSelectedRunId && this._selectedTimelineId) {
          this._fetchTimelineRun(this._selectedTimelineId, runId);
        }
      });
    }
    const baselineSelect = this.shadowRoot.getElementById('tl-baseline-select');
    const compareButton = this.shadowRoot.getElementById('tl-compare-btn');
    if (baselineSelect) {
      baselineSelect.addEventListener('change', event => {
        if (this._timelineCompareLoading) this._abortTimelinePipeline();
        this._timelineBaselineRunId = event.target.value || null;
        this._timelineBaselineData = null;
        this._timelineComparison = null;
        this.render();
      });
    }
    if (compareButton) compareButton.addEventListener('click', () => this._compareTimelineRuns());
    const exportButton = this.shadowRoot.getElementById('tl-export-btn');
    if (exportButton) exportButton.addEventListener('click', () => this._exportTimelineDiagnostic());
    for (const id of ['tl-runs-prev', 'tl-runs-next']) {
      const button = this.shadowRoot.getElementById(id);
      if (button && !button.disabled) {
        button.addEventListener('click', () => {
          if (this._timelineCompareLoading) this._abortTimelinePipeline();
          this._timelinePageCursor = button.dataset.cursor || null;
          this._timelineBaselineRunId = null;
          this._timelineBaselineData = null;
          this._timelineComparison = null;
          this.render();
        });
      }
    }
  }

  _rerenderContent() {
    // Re-render without losing focus on filter input
    const hadFocus = this.shadowRoot.activeElement?.id === "aa-filter-input";
    const previousInput = hadFocus ? this.shadowRoot.getElementById("aa-filter-input") : null;
    const selection = previousInput ? [previousInput.selectionStart, previousInput.selectionEnd, previousInput.selectionDirection] : null;
    this.render();
    if (hadFocus) {
      const input = this.shadowRoot.getElementById("aa-filter-input");
      if (input) {
        input.focus({ preventScroll: true });
        if (selection) input.setSelectionRange(...selection);
      }
    }
  }

  async _drawCharts() {
    if (!this.isConnected || this._isLoading) return;
    if (this.currentTab === "optimization") return;
    try {
      if (!await this._loadChartJS()) {
        for (const key of Object.keys(this._aaChartModelsV3 || {})) this._chartFallbackV3(key);
        return;
      }
      if (!this.isConnected) return;
      if (this.currentTab === "overview") {
        this._drawTopAutomationsChart();
      } else if (this.currentTab === "performance") {
        if (this.executionTimes.length > 0) this._drawExecDistChart();
        if (this.triggerTypes.size > 0) this._drawTriggerTypeChart();
        this._drawSparklineChart();
      }
    } catch (_error) {
      console.error('[ha-automation-analyzer] chart_render_failed');
    }
  }

  _destroyChart(key) {
    if (this._charts[key]) {
      this._charts[key].destroy();
      delete this._charts[key];
    }
  }

  // Update a chart whose canvas survived the repaint in place and without
  // animation; otherwise create it (animated only the first time).
  _upsertChartV52(key, canvasId, config) {
    const canvas = this.shadowRoot.getElementById(canvasId);
    const chart = this._charts[key];
    if (chart && canvas && chart.canvas === canvas) {
      chart.data = config.data;
      chart.options = config.options;
      chart.update('none');
      return;
    }
    const recreated = Boolean(chart) || this._aaChartsDrawnV52?.has(key);
    this._destroyChart(key);
    const context = this._chartContextV3(key, canvasId);
    if (!context) return;
    if (recreated) config.options = { ...config.options, animation: false };
    this._charts[key] = new AAChart(context, config);
    (this._aaChartsDrawnV52 ||= new Set()).add(key);
  }

  _drawTopAutomationsChart() {
    const canvas = this.shadowRoot.getElementById("top-automations-chart");
    if (!canvas || !this._chartJsLoaded || this._traceStatsCapability?.status !== 'available') return;

    const model = this._aaChartModelsV3['top-auto'];
    const data = model.rows;
    if (!data.length) return;
    const labels = data.map(row => row.label.length > 35 ? row.label.slice(0, 33) + '…' : row.label);
    const values = data.map(row => row.value);
    const chartLabel = model.title;
    const colors = this._getComputedColors();
    this._upsertChartV52('top-auto', 'top-automations-chart', {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: chartLabel,
          data: values,
          backgroundColor: colors.primary,
          borderWidth: 0,
          borderRadius: 4
        }]
      },
      options: {
        onClick: (_event, elements) => this._chartPickV3('top-auto', elements),
        animation: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? false : undefined,
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "rgba(30,41,59,0.9)",
            titleColor: "#fff", bodyColor: "#fff",
            padding: 8, displayColors: false,
            callbacks: {
              title: (ctx) => data[ctx[0].dataIndex]?.label || "",
              label: (ctx) => `${chartLabel}: ${ctx.parsed.x}`
            }
          }
        },
        scales: {
          x: { display: true, beginAtZero: true, ticks: { color: colors.secondary, font: { size: 12 } }, grid: { display: false }, border: { display: false } },
          y: { display: true, ticks: { color: colors.secondary, font: { size: 12 } }, grid: { display: false }, border: { display: false } }
        }
      }
    });
  }

  _drawExecDistChart() {
    const canvas = this.shadowRoot.getElementById("exec-dist-chart");
    if (!canvas || !this._chartJsLoaded) return;

    const rows = this._aaChartModelsV3['exec-dist'].rows;
    const colors = this._getComputedColors();
    const barColors = ["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#991b1b"];

    this._upsertChartV52('exec-dist', 'exec-dist-chart', {
      type: "bar",
      data: {
        labels: rows.map(row => row.label),
        datasets: [{
          label: this._t.retainedRuns,
          data: rows.map(row => row.value),
          backgroundColor: barColors,
          borderWidth: 0,
          borderRadius: 4
        }]
      },
      options: {
        onClick: (_event, elements) => this._chartPickV3('exec-dist', elements),
        animation: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? false : undefined,
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: "rgba(30,41,59,0.9)", titleColor: "#fff", bodyColor: "#fff", padding: 8, displayColors: false }
        },
        scales: {
          y: { display: true, beginAtZero: true, ticks: { color: colors.secondary, font: { size: 12 }, stepSize: 1 }, grid: { color: "rgba(0,0,0,0.05)" }, border: { display: false } },
          x: { display: true, ticks: { color: colors.secondary, font: { size: 12 } }, grid: { display: false }, border: { display: false } }
        }
      }
    });
  }

  _drawTriggerTypeChart() {
    const canvas = this.shadowRoot.getElementById("trigger-type-chart");
    if (!canvas || !this._chartJsLoaded) return;

    const data = this._aaChartModelsV3['trigger-type'].rows;
    if (data.length === 0) return;

    const palette = ["#3B82F6","#10B981","#F59E0B","#EF4444","#8B5CF6","#EC4899","#0EA5E9","#14B8A6","#F97316"];
    const colors = this._getComputedColors();

    this._upsertChartV52('trigger-type', 'trigger-type-chart', {
      type: "doughnut",
      data: {
        labels: data.map(d => d.label),
        datasets: [{
          data: data.map(d => d.value),
          backgroundColor: palette.slice(0, data.length),
          borderColor: colors.cardBg,
          borderWidth: 2
        }]
      },
      options: {
        onClick: (_event, elements) => this._chartPickV3('trigger-type', elements),
        animation: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? false : undefined,
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom", labels: { color: colors.secondary, font: { size: 12 }, padding: 12, usePointStyle: true } },
          tooltip: { backgroundColor: "rgba(30,41,59,0.9)", titleColor: "#fff", bodyColor: "#fff", padding: 8, callbacks: { label: (ctx) => `${ctx.label}: ${ctx.parsed}` } }
        }
      }
    });
  }

  _drawSparklineChart() {
    const canvas = this.shadowRoot.getElementById("sparkline-chart");
    if (!canvas || !this._chartJsLoaded) return;
    const rows = this._aaChartModelsV3.sparkline.rows;
    if (!rows.length) return;
    const labels = rows.map(row => row.label);
    const dailyData = rows.map(row => row.value);

    const colors = this._getComputedColors();
    this._upsertChartV52('sparkline', 'sparkline-chart', {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: this._lang === 'pl' ? 'Dzienne wykonania' : 'Daily executions',
          data: dailyData,
          borderColor: colors.primary,
          backgroundColor: colors.primary + "18",
          borderWidth: 2,
          fill: true,
          tension: 0.35,
          pointRadius: 3,
          pointBackgroundColor: colors.primary,
          pointBorderColor: colors.cardBg,
          pointBorderWidth: 2,
          pointHoverRadius: 6
        }]
      },
      options: {
        onClick: (_event, elements) => this._chartPickV3('sparkline', elements),
        animation: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? false : undefined,
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: "rgba(30,41,59,0.9)", titleColor: "#fff", bodyColor: "#fff", padding: 8, displayColors: false }
        },
        scales: {
          y: { display: true, beginAtZero: true, ticks: { color: colors.secondary, font: { size: 12 }, stepSize: 1 }, grid: { color: "rgba(0,0,0,0.04)" }, border: { display: false } },
          x: { display: true, ticks: { color: colors.secondary, font: { size: 12 }, maxTicksLimit: 7, callback: (_value, index) => { const date = rows[index]?.id; return date ? date.slice(8) + '.' + date.slice(5, 7) : ''; } }, grid: { display: false }, border: { display: false } }
        }
      }
    });
  }

  static getConfigElement() {
    return document.createElement("ha-automation-analyzer-editor");
  }

  getCardSize() { return AA_LAYOUT_API.cardSize(this._layout || { variant: null }, AA_LAYOUT); }

  getGridOptions() { return AA_LAYOUT_API.cardGridOptions(this._layout || { variant: null }, AA_LAYOUT); }

  _visibleTabs() { return this._layout?.tabs || AA_TABS; }

  _isSmall() { return AA_SMALL_VARIANTS.includes(this._layout?.variant); }

  // Card layout show_title: false (set by the full-card window, whose header
  // carries the title) hides only the title text; the last update and the
  // number of automations stay in the header.
  // The sidebar panel's toolbar (narrow screen) carries the title as well.
  _aaShowTitleV531() { return AA_LAYOUT_API.showTitle(this._raw) && this._panelToolbarShown !== true; }

  // Sidebar panel only (Home Assistant sets panel and narrow on the panel
  // element; cards get neither): on a phone or with the sidebar hidden the
  // panel gets Home Assistant's toolbar with the menu button and the title.
  _syncPanelToolbarV531() {
    if (!this._panel && !this._panelToolbar) return;
    if (!this._panelToolbar) this._panelToolbar = createPanelToolbar();
    const shown = this._panelToolbar.sync(this.shadowRoot, { hass: this._hass, narrow: this._narrow, panel: this._panel,
      title: this._panel?.title || this.config?.title });
    if (this._panelToolbarShown === shown) return;
    this._panelToolbarShown = shown;
    // The card's own heading is left out under the toolbar and comes back without it.
    if (!this._isSmall() && this._hass && this.isConnected && this._aaRenderedTemplateV52) this.render();
  }

  // Administrator only, and only when ha_automation_analyzer.refresh exists.
  // A refresh re-reads counts; it changes nothing, so it needs no confirmation.
  _smallActions() {
    const hass = this._hass;
    if (hass?.user?.is_admin !== true || !hass.services?.[AA_DOMAIN]?.refresh) return [];
    const pl = this._lang === 'pl';
    return [{ id: 'refresh', label: pl ? 'Odśwież analizę' : 'Refresh analysis', icon: 'mdi:refresh', disabled: !!this._smallRefreshBusy }];
  }

  _smallGesture(which) {
    const descriptor = AA_LAYOUT_API.tapAction(this._layout, which);
    if (descriptor.kind === 'open-full') {
      const title = typeof this._raw?.title === 'string' && this._raw.title.trim() ? this._raw.title : 'Automation Analyzer';
      this._fullDialog = AA_LAYOUT_API.openFullCardDialog(this, AA_TAG, AA_LAYOUT_API.fullConfigFor(this._raw), { hass: this._hass, title, language: this._lang });
      return true;
    }
    return AA_LAYOUT_API.fireTapAction(this, descriptor, null);
  }

  _renderSmall() {
    const root = this.shadowRoot;
    if (this._renderedMode !== 'small' || !root.querySelector('[data-aa-small]')) {
      this._unbindSmall?.(); this._unbindSmall = null;
      root.innerHTML = `<style>${AA_LAYOUT_API.layoutCss}${AA_SMALL_CSS}</style><div data-aa-small></div>`;
      this._renderedMode = 'small'; this._lastSmallHtml = null;
    }
    const host = root.querySelector('[data-aa-small]');
    const summary = aaSummary(this._hass, { actions: this._smallActions() });
    const markup = AA_LAYOUT_API.renderSummary(this._layout, summary, _esc);
    const html = `${markup}\u0000${JSON.stringify([summary.detail, summary.parts, summary.short])}`;
    if (html === this._lastSmallHtml) return;
    const active = root.activeElement;
    const focusAction = active?.dataset?.hatAction || this._smallRefocus || null;
    const focusOpen = active?.hasAttribute?.('data-hat-open');
    this._unbindSmall?.();
    this._lastSmallHtml = html;
    host.innerHTML = markup;
    aaDecorateSmall(host, summary, typeof this._layout?.name === 'string' && this._layout.name ? this._layout.name : '');
    const open = host.querySelector('[data-hat-open]');
    const gesture = which => AA_LAYOUT_API.tapAction(this._layout, which).kind !== 'none' ? () => this._smallGesture(which) : undefined;
    this._unbindSmall = open ? AA_LAYOUT_API.bindCardActions(open, { tap: () => this._smallGesture('tap'), hold: gesture('hold'), doubleTap: gesture('double_tap') }) : null;
    host.querySelectorAll('[data-hat-action]').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      if (button.dataset.hatAction === 'refresh') this._smallRefresh();
    }));
    const action = focusAction ? host.querySelector(`[data-hat-action="${focusAction.replace(/[^a-z0-9_]/g, '')}"]`) : null;
    // A busy (disabled) action cannot hold focus; it gets it back when enabled.
    this._smallRefocus = action?.disabled ? focusAction : null;
    const refocus = action && !action.disabled ? action : focusOpen ? open : null;
    refocus?.focus({ preventScroll: true });
  }

  async _smallRefresh() {
    const hass = this._hass;
    if (this._smallRefreshBusy || hass?.user?.is_admin !== true || !hass.services?.[AA_DOMAIN]?.refresh) return;
    const pl = this._lang === 'pl';
    this._smallRefreshBusy = true;
    this._renderSmall();
    let ok = false;
    try { await hass.callService(AA_DOMAIN, 'refresh', {}); ok = true; } catch (_) { ok = false; }
    this._smallRefreshBusy = false;
    if (!this.isConnected || !this._isSmall()) return;
    this._renderSmall();
    this.dispatchEvent(new CustomEvent('hass-notification', { bubbles: true, composed: true, detail: {
      message: ok ? (pl ? 'Analiza automatyzacji odświeżona.' : 'Automation analysis refreshed.')
        : (pl ? 'Nie udało się odświeżyć analizy automatyzacji.' : 'The automation analysis could not be refreshed.') } }));
  }

  static getStubConfig() {
    return {
      type: "custom:ha-automation-analyzer",
      title: "Automation Analyzer",
      show_disabled: true,
      auto_refresh: true,
      default_tab: "overview"
    };
  }

  disconnectedCallback() {
    this._unbindSmall?.();
    this._unbindSmall = null;
    this._lastSmallHtml = null;
    this._aaNavObserver?.disconnect();
    this._aaNavObserver = null;
    this._diagnosticDialogV3?.destroy();
    this._diagnosticDialogV3 = null;
    window.removeEventListener('offline', this._diagnosticNetworkHandlerV3);
    window.removeEventListener('online', this._diagnosticNetworkHandlerV3);
    this._listenDiagnosticConnectionV3(null);
    this._diagnosticPartsV3 = null;
    this._diagnosticBlockedCapabilityV3 = null;
    this._lifecycleEpoch += 1;
    this._invalidateTraceStatistics();
    this._activeLoadToken = null;
    this._abortTimelinePipeline();
    this._pendingLoad = false;
    this._suppressTimelineAutoFetch = false;
    this._loadingInProgress = false;
    this._firstHassRender = false;
    this._lastRenderTime = 0;
    this._timelineLoading = false;
    this._timelineData = null;
    this._timelineError = null;
    this._selectedTimelineId = null;
    this._resetTimelineRunState();
    this._lastHassConnection = null;
    this._lastTraceRole = 'unknown';
    this._lastAutomationSetSignature = '';
    this._aaRenderedTemplateV52 = null;
    this._themeAppliedV52 = false;
    if (this._renderTimer) clearTimeout(this._renderTimer);
    if (this._refreshTimer) clearTimeout(this._refreshTimer);
    this._renderTimer = null;
    this._refreshTimer = null;
    this._renderScheduled = false;
    // Clear all Map objects to prevent memory leaks
    this._configCache.clear();
    this._configCacheAt = 0;
    this.automationStats.clear();
    this.triggerTypes.clear();
    this.failedAutomations.clear();
    this._bulkTraces = null;
    // Destroy Chart.js instances
    Object.values(this._charts).forEach(chart => {
      if (chart && typeof chart.destroy === 'function') chart.destroy();
    });
    this._charts = {};
  }

  setActiveTab(tabId) {
    if (!this._visibleTabs().includes(tabId)) return;
    this.currentTab = tabId;
    this.render();
  }
}

Object.defineProperty(HAAutomationAnalyzer, 'traceContract', {
  value: AA_TRACE_CONTRACT,
  enumerable: true,
  configurable: false,
  writable: false
});

AA_LAYOUT_API.registerCardOnce(window, 'ha-automation-analyzer', HAAutomationAnalyzer, {
  type: 'ha-automation-analyzer', name: 'Automation Analyzer', description: 'Analyze automation performance, find issues and optimize',
  preview: false, documentationURL: 'https://github.com/MacSiem/ha-automation-analyzer',
});

// The integration panel must use this bundle even when an older HACS card
// already owns the dashboard element name. Keep that existing card intact.
if (!customElements.get('ha-automation-analyzer-panel')) {
  customElements.define('ha-automation-analyzer-panel', class extends HAAutomationAnalyzer {
    set panel(panel) { this._panel = panel || null; this._syncPanelToolbarV531(); }
    get panel() { return this._panel || null; }
    set narrow(narrow) { this._narrow = narrow === true; this._syncPanelToolbarV531(); }
    get narrow() { return this._narrow === true; }
    set hass(hass) { super.hass = hass; this._syncPanelToolbarV531(); }
    get hass() { return super.hass; }
  });
}

// Visual editor: Home Assistant's own form with the shared layout schema
// (size, title, tabs, appearance, interactions) plus the analyzer options.
// The saved YAML stays minimal; keys the form does not own are kept.
const AA_FORM_DEFAULTS = ['show_header', 'show_help', 'show_support', 'show_icon', 'show_name', 'show_state', 'appearance', 'accent', 'tabs', 'default_tab', 'quick_actions'];
const AA_OPTION_KEYS = ['show_disabled', 'auto_refresh'];
const aaSameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);
class HaAutomationAnalyzerEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = {};
  }
  setConfig(config) {
    this._config = config && typeof config === 'object' && !Array.isArray(config) ? { ...config } : {};
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    this._render();
  }
  _language() { return String(this._hass?.language || this._hass?.locale?.language || navigator.language || '').startsWith('pl') ? 'pl' : 'en'; }
  _schema(language) {
    return AA_LAYOUT_API.editorSchema(AA_LAYOUT, { language, config: this._config }).map(item => item.name === 'content_group'
      ? { ...item, schema: [...item.schema, ...AA_OPTION_KEYS.map(name => ({ name, selector: { boolean: {} } }))] } : item);
  }
  // Defaults are shown as values so toggles and lists start in their real state.
  _formData() {
    let normalized = {};
    try { normalized = AA_LAYOUT_API.normalizeCardLayoutConfig(this._config, AA_LAYOUT); } catch (_) { /* invalid YAML keeps its own message */ }
    const data = { ...this._config };
    if (typeof data.title !== 'string') delete data.title;
    for (const key of AA_FORM_DEFAULTS) if (data[key] === undefined && normalized[key] !== undefined) data[key] = normalized[key];
    for (const key of ['tap_target', 'hold_action', 'double_tap_action']) if (data[key] === undefined && typeof normalized[key] === 'string') data[key] = normalized[key];
    for (const key of AA_OPTION_KEYS) if (typeof data[key] !== 'boolean') data[key] = true;
    return data;
  }
  _merge(value) {
    const previous = this._config;
    const config = AA_LAYOUT_API.mergeEditorValue(previous, value, AA_LAYOUT);
    // Keys already in the YAML stay when the form did not change them, so
    // choosing a size and clearing it again restores the YAML exactly.
    for (const [key, item] of Object.entries(previous)) {
      if (!Object.prototype.hasOwnProperty.call(config, key) && aaSameValue(value[key], item)) config[key] = item;
    }
    // Analyzer options default to true: true is written only when the YAML already had it.
    for (const key of AA_OPTION_KEYS) if (config[key] === true && previous[key] !== true) delete config[key];
    return config;
  }
  _render() {
    const language = this._language();
    let form = this.shadowRoot.querySelector('ha-form');
    if (!form) {
      this.shadowRoot.innerHTML = '<style>:host{display:block}</style>';
      form = document.createElement('ha-form');
      form.addEventListener('value-changed', event => {
        event.stopPropagation();
        const config = this._merge(event.detail?.value || {});
        this._config = config;
        this._render();
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: { ...config } }, bubbles: true, composed: true }));
      });
      this.shadowRoot.append(form);
    }
    const pl = language === 'pl';
    const labels = { ...AA_LAYOUT_API.editorLabels(language),
      show_disabled: pl ? 'Uwzględniaj wyłączone automatyzacje w analizie' : 'Include disabled automations in the analysis',
      auto_refresh: pl ? 'Automatycznie odświeżaj kartę po zmianie stanów Home Assistanta' : 'Automatically refresh this card when Home Assistant state changes' };
    form.hass = this._hass;
    form.data = this._formData();
    form.schema = this._schema(language);
    form.computeLabel = item => labels[item.name] ?? item.name;
  }
  connectedCallback() { this._render(); }
}
AA_LAYOUT_API.registerCardOnce(window, 'ha-automation-analyzer-editor', HaAutomationAnalyzerEditor, null);

})();
