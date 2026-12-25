# Changelog — Automation Analyzer

## 5.3.6 (2026-12-26)

**When data is missing**

- Every card size now says the real reason: Home Assistant is starting, or Automation Analyzer is not loaded or is disabled. Administrators read where to fix it, household members read whom to ask. The message goes away by itself. Without the integration the card works on its own, as before, also when it is removed or disabled while Home Assistant runs.
- The health score is not called "Excellent" until the traces are read (household members and the card without the integration never read them by themselves); the number stays and the card says it counts states only.
- Home Assistant does not record which automation without an `id` a run belongs to, or how that run ended. Errors of such automations are therefore shown as not known instead of as none: the score is called partial and is not green, or is left out when no automation has an `id`; counts read "—" or "≥ 2"; the *Automations with errors* and *Health score* sensors are unknown, and so is the *Automation problems* binary sensor while nothing else is wrong. The small sizes say how many automations this concerns. The charts show "no data" for them instead of 0, Timeline says why, they have no link to the editor, and they no longer borrow the traces of an automation whose id equals their name.
- An automation that has run but whose latest run left no trace (for example with `stored_traces: 0`, or after a sudden stop of Home Assistant) no longer counts as fine. The card says how many there are and calls the score partial, or shows no score when nothing can be rated. The *Health score* sensor is then unknown; the *Automations with errors* sensor and, while nothing else is wrong, the *Automation problems* binary sensor are unknown if that run was in the last 24 hours. This is never reported as an error and sends no notification.
- When no automation has ever run, the card shows no score instead of "Excellent 100".
- A run that failed before its first action, for example on an error in a condition or a variable, counts as an error.
- With the integration, a run ended by a `stop` action with `error: true` counts as an error. Without the integration the card cannot tell such a run from one whose condition was not met, so it says how many runs ended early and does not call them fine.
- With the integration and more than 5000 stored runs, only the newest 5000 are counted. The card now says so and calls the score partial, and the *Health score* sensor is unknown. Without the integration the card shows the score as temporarily unavailable, as before.
- The score is not called "Excellent" while an automation has a failed run, and it is at most 99 then: one failed run among many automations no longer rounds to 100, in the card or in the *Health score* sensor.
- A known error stays announced for up to 24 hours when a later run left no trace, instead of being taken for solved.
- The *Automation problems* binary sensor is unavailable, not off, when the shared error count cannot be read and nothing is unavailable.
- With no automations the list says so instead of blaming the filters.
- A tap on **Enable** or on a name can no longer reach another automation because the list moved. The row stays in its place and says "Enabled", or shows the error right below itself; the list is put in order after a few seconds without touch and focus. When a list does move, for example after a change made elsewhere or on another page, a tap right after that does nothing except say so. After the list has put itself in order this lasts 2 seconds, so that a second tap on the same place does not enable the next automation. The rows are greyed out for that moment only while the pointer or the focus is on the list, and never in lists that only show. The "Enabled" label does not make the row grow or wrap differently, and a tap on it does not open the editor.
- Enter or Space held down is one press. The keyboard focus stays on the row, or goes to the next one when the row is gone. A held Enter on a small card no longer closes the window it has just opened.
- No more green "No errors" when the card has no error count, for example because that entity is turned off. The small sizes are then neutral, show the number of automations and say that there is no error data. Other counts whose entities are disabled are read from the automations.
- When a request fails, the card says why in English or Polish: no answer in time, connection lost, no permission, integration not loaded, or a restart needed after an update.
- An entity from the card's own settings that no longer exists is named on every small size.

**Requests and connection**

- Fixed: one request without an answer could block all later ones. Every request now has a time limit.
- After a lost connection, a reload of the integration or a return to the page, the card reads its data again at once. Automation configurations that could not be read are tried again later instead of staying empty.
- Timeline has a **Try again** button when traces could not be read.
- Timeline shows traces with long texts, many attributes or deeply nested actions, and more than 100 stored runs of an automation, instead of an error.
- Reading many stored runs no longer holds up Home Assistant: a run that ended early is opened once, not at every analysis.

**Messages**

- A failed action or read stays on the card until you close it, instead of disappearing after a few seconds. Screen readers announce it, and another user on the same screen does not see it.
- A failed **Refresh analysis** stays on the small card until a newer analysis arrives, also while all entities of the integration are unavailable.
- The **Enable** button of an automation is off until Home Assistant shows the new state or the request fails.

**Notifications**

- After a restart, a problem notification that was on screen comes back, one you dismissed does not, and phones do not get the same message twice. A message that a restart stopped from being sent is sent afterwards, but not when it is older than 24 hours or no automation has a problem any more.
- Renaming the entity of an automation does not announce its problem again.
- A phone service that hangs, refuses or no longer exists no longer delays the analysis.
- No counts, events or notifications are published while Home Assistant is starting, so your own automations are not started by false numbers.
- A damaged storage file is no longer overwritten silently: it is kept as a copy and the log says so. A file put back from a backup while Home Assistant runs is used instead of overwritten, and a save that the disk refused is repeated. Removing the integration removes these copies too.

**Appearance and size**

- Text, links and buttons have more contrast in the light and dark theme. In the dark theme the selection lists show their arrow again.
- The dot beside an automation has a label (enabled, disabled, unavailable, errors in traces). It is no longer green for an enabled automation, because green looked like "works fine".
- Automations that share a name are shown with their entity name, in the card and in phone notifications.
- The Timeline list names the time of the last run first, so that a narrow card does not cut it off, and a tile leaves out a part that does not fit instead of cutting it.
- The one-day time filter is named "Last 24 hours", which is what it shows.
- On narrow screens messages keep the close button beside the text, and a narrow Compact card leaves out its default name so that the value stays whole.
- Lists with hundreds of automations are drawn faster.
- Units keep their case in labels: "860 ms", not "860 MS".
- Polish texts call traces "ślady", like Home Assistant, instead of "trasy".
- Changing the tab no longer removes parameters from the page address.
- The chart library in the card now contains only the chart types the card uses. The charts look the same. With the new messages the card file is about 586 kB (173 kB compressed), about 13 kB more than in 5.3.5.

**Also**

- Fixed: if Automation Analyzer failed to start, it could leave its sidebar entry, card or entities behind. It now cleans up, so **Reload** can start it again. A card resource that was there before stays.
- Privacy: the Repairs entry about a missing notify service no longer shows the service name, which is often the name of a phone, because household members can read Repairs too. It says how many services are missing; the log has the names.
- Small card sizes: cards with errors or unavailable automations now have a tinted background, like other HA Tools cards.
- Compact card: it has the same height for every user, and a line that is cut off shows in full when you hover over it.
- The description of the **Refresh** action now says that automations and scripts can always run it, and that a user must be an administrator.

## 5.3.5 (2026-12-19)

- Notifications out of the box: when an analysis finds an automation with a new problem (a failed run in the last 24 hours or unavailable), the integration creates one Home Assistant notification with the number of automations and what to do. Every user sees it, so it holds no automation names; administrators see them in Automation Analyzer, and notify services (phones) chosen in the options get up to five names. The same problem is not announced again, also not after a restart, and the notification disappears when no problem remains. In the integration options you can turn it off, choose those notify services and send a test notification. PL: Powiadomienia bez konfiguracji: gdy analiza znajdzie automatyzację z nowym problemem (nieudane uruchomienie w ostatnich 24 godzinach albo niedostępność), integracja tworzy jedno powiadomienie z liczbą automatyzacji i wskazówką, co zrobić. Widzi je każdy użytkownik, więc nie ma w nim nazw; nazwy (do pięciu) trafiają tylko na telefony wybrane przez administratora. Ten sam problem nie wraca po restarcie, a powiadomienie znika, gdy problemów nie ma. W Opcjach integracji można je wyłączyć, wybrać telefony i wysłać powiadomienie testowe.
- New repair *Automation Analyzer cannot send to a notify service*, only when a notify service chosen in the options no longer exists; it names the service, says what to change and disappears by itself once fixed. PL: Nowa naprawa, gdy wybranej usługi powiadomień już nie ma; podaje usługę i co zmienić, znika sama po poprawce.
- Fixed: when some problems are solved and none is new, the notification is rewritten quietly with the number that remains ("2 automations with a problem"), instead of keeping the old count; phones get nothing. This also corrects a notification shown before the integration reloads. A notification you dismissed is not shown again. PL: Poprawka: gdy część problemów zniknie, a nie ma nowych, powiadomienie jest po cichu przepisane z liczbą, która została, zamiast starej; telefony nic nie dostają. Dotyczy to też powiadomienia sprzed przeładowania integracji. Zamknięte powiadomienie nie wraca.
- The card file is about 10 kB smaller (571 kB instead of 581 kB): unused styles and texts were removed. PL: Plik karty jest mniejszy o około 10 kB (usunięto nieużywane style i teksty).

**Fixed**

- On a 12-hour clock the last analysis reads "checked 9:05 AM", not "09:05 AM", on small cards and in the full card. PL: Przy zegarze 12-godzinnym godzina ostatniej analizy jest bez zera na początku.
- A household member's automation lists are no longer links into the automation editor, which only administrators can open: no arrow, no pointer, nothing happens on a tap. The unavailable-automations note tells them that an administrator can check Repairs and the log, instead of a Settings path they cannot open. PL: Domownik nie widzi już na listach automatyzacji odnośników do edytora (dostępnego tylko dla administratora), a informacja o niedostępnych automatyzacjach nie podaje ścieżki w Ustawieniach.
- A disabled Previous or Next under a chart looks disabled. PL: Nieaktywne przyciski Poprzedni/Następny pod wykresem wyglądają na nieaktywne.
- On a narrow card the page arrows and page number stay on one row; only the page-size choice moves below. PL: Na wąskiej karcie strzałki i numer strony zostają w jednym wierszu.
- A cut-off card name on the button and tile sizes shows in full on hover. PL: Ucięta nazwa karty w rozmiarach przycisk i kafelek jest widoczna w całości po najechaniu.
- Tabs never overlap: when the tab names do not fit the card's own width (for example a narrow dashboard column on a wide screen), the card shows the tab picker instead of the tab row. PL: Zakładki nie nachodzą na siebie: gdy ich nazwy nie mieszczą się w szerokości karty (np. wąska kolumna na szerokim ekranie), karta pokazuje listę wyboru zakładki.
- Automation names on a chart axis are no longer cut at the start: a long name is shortened at the end with "…" to fit the axis, and the full name is shown in the chart tooltip. PL: Nazwy automatyzacji na osi wykresu nie są już ucinane z lewej strony; długa nazwa jest skracana na końcu („…”), a pełna jest w dymku wykresu.
- Counts read correctly: "1 automation has an unavailable or unknown state", "2 automations have…"; in Polish "1 automatyzacja ma", "2 automatyzacje mają", "5 automatyzacji ma". English notifications say "1 automation" or "3 automations" instead of "automation(s)". PL: Poprawna odmiana liczebników w informacji o niedostępnych automatyzacjach i w angielskich powiadomieniach.
- Timeline steps are named in the card language and in plain words, for example "Akcja 2 › powtórz › krok 1" or "Trigger 5", with the full name on hover. PL: Kroki na osi czasu mają nazwy w języku karty (np. „Akcja 2 › powtórz › krok 1”, „Wyzwalacz 5”), pełna nazwa po najechaniu.
- Chart sources are named in plain words ("automation traces kept by Home Assistant", "automation configuration in Home Assistant") instead of internal ids. PL: Źródła wykresów są opisane słowami zamiast wewnętrznych identyfikatorów.
- The trace hint no longer says that a restart clears traces (Home Assistant keeps them); it says that older runs are not shown once the limit is reached. The Polish text says "Trasy" throughout. PL: Wskazówka o trasach nie twierdzi już, że restart je usuwa; polski tekst konsekwentnie używa słowa „trasy”.
- Household members no longer see the stored_traces hint meant for administrators, and empty charts and lists tell them that trace statistics are available to administrators instead of asking them to load them. PL: Domownik nie widzi wskazówki o stored_traces, a puste wykresy i listy mówią, że statystyki tras są dostępne dla administratora, zamiast prosić o ich wczytanie.
- Relative times use one language-aware format everywhere (header, lists, timeline): "przed chwilą", "2 min temu", "1 godz. temu", "wczoraj" in Polish and "just now", "2 minutes ago", "yesterday" in English, instead of "0s temu" or "2m ago". PL: Czasy względne w jednym formacie zależnym od języka zamiast skrótów „0s temu”, „2m temu”.
- A chart without data for the household member shows only its title and the note that trace statistics are available to administrators, without an empty source, read time or chart controls; a chart without a source has no source line. Tiles whose value only the household role hides (trace errors, slow, with errors, run-time statistics) are not shown to household members; the remaining three overview tiles stay evenly laid out. PL: Domownik nie widzi pustych linii źródła i odczytu ani kafelków z „—”, których wartości jego rola nie pozwala odczytać.
- No page row under a list that fits on one page. PL: Lista mieszcząca się na jednej stronie nie ma wiersza stronicowania.
- The first-run hint starts with a plain sentence: "Find slow, failing and suspicious automations." PL: „Znajdź wolne, nieudane i podejrzane automatyzacje.”
- If Home Assistant cannot unload the integration's entities, the card and the Automation Analyzer panel stay in place instead of disappearing while the integration is still running. PL: Gdy Home Assistant nie zdoła wyładować encji integracji, karta i panel Automation Analyzer zostają, zamiast zniknąć przy wciąż działającej integracji.
- The health tile no longer shows a red "0 / Needs improvement" when Home Assistant has no automations: it shows "—" and "No automations to rate", and the Health score sensor is "unknown" instead of 0. PL: Karta zdrowia nie pokazuje już czerwonego „0 / Wymaga poprawy”, gdy nie ma żadnych automatyzacji: widać „—” i „Brak automatyzacji do oceny”, a sensor oceny zdrowia ma stan „nieznany” zamiast 0.
- When an administrator's read of automation traces fails, the health tile shows "—" and "Score temporarily unavailable" instead of a number computed from automation states alone (for example "74 Good"). It returns by itself after the next successful read. Household members, who cannot read traces, still see the state-based number. PL: Gdy administratorowi nie uda się odczytać tras automatyzacji, karta zdrowia pokazuje „—” i „Ocena chwilowo niedostępna” zamiast liczby wyliczonej wyłącznie ze stanów (np. „74 Dobry”); po następnym udanym odczycie wraca sama. Domownik, który nie czyta tras, nadal widzi liczbę opartą na stanach.

## 5.3.4 (2026-12-09)

- Health score, disabled and error counts remain in the admin Overview. Each can be shared as an optional entity in integration options; all are off by default, including for existing installations. Shared states and history follow normal HA permissions, including household access. Turning an option off stops current values without deleting history or changing IDs.
- The existing Automation problems flag always reports unavailable automations; it reports errors only while the error count is shared. The shared update event omits restricted counts and does not fire for changes to those counts alone.
- An entity manually disabled in HA remains disabled: enable it in entity settings as well as in integration options.
- PL: Trzy encje są opcjonalne i domyślnie wyłączone. Po włączeniu wartości i historia podlegają standardowym uprawnieniom HA; wyłączenie nie usuwa historii. Flaga problemów pokazuje błędy tylko po udostępnieniu ich licznika; zdarzenie wspólne pomija chronione liczniki. Ręcznie wyłączoną encję trzeba włączyć również w ustawieniach HA.

## 5.3.3 (2026-12-07)

**Changed**

- Nothing to migrate. A Dashboard (card-only) install from HACS keeps working and keeps getting updates; adding the integration is optional and needs no further steps. On its own the card does everything the last card-only release (4.2.2) did, including trace statistics from Home Assistant on request.
- With both installed, the card loads from exactly one of them: the newer copy, and the integration's copy when both have the same version. The integration settles this at start-up and again whenever dashboard resources change, so removing, updating or downloading the Dashboard entry again in HACS needs no restart and no repair. A resource is switched in place (same entry), and only at the integration's own path, `/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js` or `/local/community/ha-automation-analyzer/ha-automation-analyzer.js`; copies at other paths are left as they are.
- The sidebar panel imports the same card module as the dashboards, so panel and cards always run one version.
- With YAML-managed resources nothing is edited; the integration adds the card as a frontend module only when the resources list no copy that can load, also after the Dashboard entry is removed while Home Assistant runs.
- Removing or disabling the integration hands the card back to the Dashboard entry if it is still installed, instead of removing the resource.

**Removed**

- The repair *Switch the Automation Analyzer resource*. An existing one is removed when Home Assistant starts.
- The installation and double-load notices in the card.
- The README migration steps, replaced by *Nothing to do when you update*.

## 5.3.2 (2026-12-07)

- Moving from the Dashboard install to the Integration has no downtime: the repair **Switch the Automation Analyzer resource** in Settings → Repairs points the existing HACS resource (`/hacsfiles/ha-automation-analyzer/…` or `/local/community/ha-automation-analyzer/…`) at the integration's copy in place, so cards never lose their module, and afterwards removing the Dashboard entry in HACS deletes only its files. Nothing changes until you submit the repair. Copies at other paths and YAML-managed resources are left to the administrator, an outdated `?v=` on the integration's resource is updated at start-up, and removing the integration also removes its resource.
- The migration notice for administrators: with the integration installed and a copy of the card still loading from outside it, it names that copy and points to the repair in Settings → Repairs; it is shown once more to administrators who closed the 5.3.1 notice, because its steps changed. Without the integration, a separate notice says that HACS installed only the card, that the card keeps working, and links to the README migration steps. Each notice is in English or Polish, has a × in its corner and is closed separately, remembered in that browser. Household members (non-admin users) see neither.
- The README explains how to migrate from the Dashboard install with no downtime, or through HACS only with a short break until the integration is added; card settings and the card's preferences in the browser carry over.

## 5.3.1 (2026-12-07)

- Tapping the button, tile or compact card always opens the full analyzer in a window and never enlarges the card in place. The window shows the title once, in its header; keyboard focus stays inside it, the dashboard behind it cannot be reached, and Esc returns focus to the card you tapped.
- The button and tile sizes match bubble buttons: 42 px circle with a 24 px icon, name and value in the dashboard font, the theme's shadow. A very narrow tile shows only the value.
- The sidebar panel on a phone, or with the sidebar hidden, uses Home Assistant's toolbar with the menu button and the title, so the title is no longer shown twice.
- The HACS migration notice is shown only to administrators with the integration installed, and only while a copy of the card still loads from outside the integration (for example from HACS Dashboard). It now says that the card also loads from the old resource and links to the README steps that remove it; its close button is a × in the corner, and closing it is remembered in that browser.
- Run times read the way people say them, in the Home Assistant number format: "38.1 s" or "2 min 5 s" instead of "38068ms"; milliseconds are used only below one second.
- On a phone the automation search field takes its own row, so its placeholder is no longer cut.
- Household members (non-admin users) get the summary from the integration's sensors without any administrator request. Administrator actions are hidden instead of disabled, the **Enable** button next to a disabled automation is shown to administrators only, and the Timeline explains that traces need an administrator account.
- The README explains how to install the Integration while HACS lists Automation Analyzer as a Dashboard, and how to move from the Dashboard card to the Integration so the card loads only once.

## 5.3.0 (2026-12-07)

- New card sizes for dashboards: `variant: button`, `tile`, `compact` or `full`. The small sizes show the automations with errors in the last 24 hours and, when not zero, the unavailable ones, the ones not run in 30 days and the time of the last analysis, and fit next to bubble and Mushroom buttons (56 px high). A tap opens the full analyzer in a dialog; hold and double tap can open entity details or another view. Without `variant` the card looks exactly as before.
- The small sizes read the integration's sensors, so household members see the summary with no administrator request. Without the integration they count from automation states. Administrators get a **Refresh analysis** button.
- New card options `tabs`, `show_header`, `show_help`, `appearance` (card, flat, pill), `accent`, `icon`, `name` and `quick_actions`; a `default_tab` outside the visible tabs falls back to the first visible tab.
- The visual editor is Home Assistant's own form with all card options and writes only the options you change.
- Background refreshes no longer flicker: when only times or counts change, the text is updated in place and the first-run tips no longer replay their animation.
- On narrow cards the automation list keeps each row's height, and run details wrap under the automation name instead of spilling over the row border.
- Integration: new entities "Automations" (total), "Last analysis" (diagnostic), the "Automation problems" binary sensor and the "Refresh analysis" button, which runs the administrator-only refresh as the user who pressed it. Count sensors keep long-term statistics; existing entities keep their IDs. Diagnostics contain counts and settings only.
- The card file is served with browser caching and a content hash in its URL, so an update reaches browsers without a stale copy.

## 5.2.1 (2026-12-06)

- Large installations with more than 5000 retained automation runs no longer lose trace statistics. The integration now summarizes the 5000 most recent runs and the card says so ("Home Assistant keeps N runs; statistics cover the 5000 most recent"), instead of failing with an unavailable summary.

## 5.2.0 (2026-12-05)

- In a narrow dashboard column the traces notice puts its text on its own row, so it no longer
  breaks letter by letter.
- Automatic refreshes no longer blank or rebuild the card: the current data stays on screen, the card repaints once and only when something changed, charts update without replaying their animation, and scroll position, focus and typed search text are kept.
- The loading notice on first load floats over the content instead of pushing it down, and is shown in English or Polish to match Home Assistant.
- Lower CPU use on busy systems: ordinary state changes no longer re-read theme colours or re-list all automations.
- Tab labels stay on one line and wrap as a row on narrow cards; long button and notice text wraps at word boundaries.
- New card option `default_tab` (Overview, Performance, Optimization or Timeline), also in the visual editor; changing `show_disabled` reloads the analysis.
- With the integration installed, administrators get trace statistics refreshed automatically while auto refresh is on.
- Dates and times follow the Home Assistant language, time format and time zone; the first tab shows the number of automations, and list rows open with Enter or Space.
- Integration: new sensors for automations with errors in the last 24 hours, enabled automations not triggered in 30 days, unavailable and disabled automations; an administrator-only `ha_automation_analyzer.refresh` action that returns these counts; and an `ha_automation_analyzer_updated` event when they change.

## 5.1.2 (2026-12-04)

- Notify administrators in English or Polish about the planned HACS Dashboard to Integration transition; retain the existing card and resource.

## 5.1.1 (2026-10-30)

- Measure automation run times correctly across daylight-saving changes. When clocks went back, 5.1.0 failed the whole trace summary; when they went forward, a 3-second run counted as about an hour and was left out. A finish before its start in real time is still rejected.
- Send trace statistics only while the requesting administrator is still active and has the same session. A user deactivated, demoted or replaced during the read receives "Administrator required"; unexpected trace-source errors return a generic message without backend details.
- Keep the complete card and integration bundles identical.

## 5.1.0 (2026-10-14)

- Make primary actions and tabs at least 44px high, preserve keyboard focus across updates, and keep narrow cards within Home Assistant Sections.
- Show retained-run charts and their data from one snapshot, with source, read time, time zone and explicit missing-data states. Chart navigation supports keyboard selection.
- Preview the complete redacted diagnostic JSON before saving. Save As confirms only after an exact file readback; cancellation and uncertain results remain Unconfirmed without automatic retries.
- Preserve unknown YAML options in the visual editor while editing supported settings.
- Follow Polish and English in the visual editor without replacing the active field, and keep keyboard focus on pending and completed Timeline comparisons.
- Cancel pending comparisons when selecting another run, baseline or page; discard late results and keep the next comparison available.
- Improve Timeline status and offset contrast in light and dark themes.

## 5.0.1 (2026-10-09)

- Restrict configuration enrichment to confirmed administrators and retain only counts, trigger categories and automation identifiers; discard raw payloads and clear cached metadata on disconnect.
- Distinguish unknown statistics from successfully loaded empty data in Performance, and explain whether trigger configuration is empty, unavailable or restricted to administrators.
- Immediately clear configuration-derived charts and retained statistics when the user or role changes, including when automatic refresh is disabled.
- Add an optional administrator-only Home Assistant integration panel and an on-demand server summary of retained executions, errors and measured durations. The server sends bounded aggregates rather than global raw traces.
- Keep the standalone Dashboard card and its native trace path working during the HACS category migration. A separate panel component always uses the bundled integration code even when an older Dashboard card loaded first; repeated module loading keeps one card-picker entry.
- Preserve explicitly loaded trace statistics across ordinary automatic refreshes and keep Overview, Performance and Optimization consistent (follow-up to #2).
- Preserve manual Lovelace resources and user edits. Only integration-created resources with durable, confirmed ownership are upgraded or removed; failed receipt writes roll back the new unedited resource. YAML cleanup removes only the module this integration added.
- Support Home Assistant's actual YAML UrlManager during setup and reload, preserving existing user modules on uninstall.
- Bundle a component-local Chart.js 4.5.1 so standalone charts work without a CDN or a Chart global from another card; retain the numerical fallback when 2D canvas is unavailable.
- Give the sidebar panel the same defaults as the Dashboard card; distinguish unknown and unavailable automation states without inventing a configuration failure.
- Follow Polish and English in first-run guidance and optional support controls, retain navigation keyboard focus, and update translated UI on ordinary language changes while preserving the search draft and selection.
- Keep trace requests explicit, administrator-only and bounded; provide redacted local diagnostics and source-bound synthetic screenshots.

## 4.2.2 (2026-09-24)

- Automations whose entity is `unavailable` (invalid or removed configuration, so they can never run) are now reported: a banner shows how many there are, a toggle lists only them, and any unavailable automation keeps the health score below "Excellent". Previously such a system could score 98 "Excellent".
- The card no longer requests the configuration of unavailable automations (Home Assistant always answers `not_found` for them).

## 4.2.1 (2026-09-24)

- Fix (#2): the card no longer stays on "Fetching automation configuration…" on busy Home Assistant instances. Routine state updates create a new `hass` object many times per second; 4.2.0 treated each one as a new session and restarted the load, which never finished and repeatedly re-requested automation configs. Loads, timeline and trace-statistics work are now cancelled only when the connection, the user role or the set of automations changes.
- Fix: automation configs are read with Home Assistant's `automation/config` WebSocket command, one request per automation with bounded concurrency and a 10-minute per-session cache. The previous bulk command does not exist in Home Assistant, so every load fell back to REST calls and silently stopped after 60 enabled automations; all automations are now analysed.
- Fix: non-admin users keep state-based statistics without calling admin-only commands, and the enable/disable confirmation toast is no longer dropped by the state change it causes.
- Performance: the card re-renders on session changes and on its throttled refresh instead of on every state update.

## 4.2.0 (2026-09-01)

- Feature: add a versioned Home Assistant trace contract with strict normalization and bounded trace data for the timeline view.
- Reliability: isolate concurrent card instances, cancel stale asynchronous work, and fully release listeners, observers, and timers on disconnect.
- Security: keep runtime, configuration, persisted, and trace values inert in the DOM; safely encode identifiers used in navigation and API paths.
- Privacy: replace screenshots with deterministic synthetic fixtures and source-bound, OCR-checked light, dark, and narrow captures.
- UI: let Home Assistant Sections use the card's natural dynamic height instead of forcing eight grid rows.
- CI: verify trace behavior, runtime isolation, screenshot provenance/privacy, syntax, persistence isolation, and the standalone smoke path.

## 4.1.15 (2026-08-28)

- Isolation: Bento CSS is component-local and cannot be captured from `window.HAToolsBentoCSS` by load order.
- Isolation: persistence is now card-local, removing `window._haToolsPersistence` load-order coupling while retaining existing localStorage keys.
- Security: remove the suite-wide DOM/shadow-root injector; intro and support UI now render only inside this card.
- Security: normalize non-string values before both local and inherited HTML escaping.
- Lifecycle: cancel deferred renders when the card disconnects; add isolation/XSS runtime regression coverage.

## 4.1.14 (2026-07-18)

- Fix: enabling/disabling an automation now shows a confirmation, and a clear error toast if it fails (e.g. no permission), instead of silently doing nothing.

## 4.1.13 (2026-07-18)

- Fix (UI): the small accent dot before section titles no longer detaches from the title text (it was pushed to the opposite edge by the header's flex space-between); it is now pinned next to the title.


## [4.1.10] - 2026-07-12

- Fix: charts now render on standalone HACS installs — Chart.js loader falls
  back to the jsDelivr CDN when the legacy local vendor copy
  (/local/community/ha-tools/vendor/chart.umd.min.js) is absent.
- Docs: README FAQ updated to disclose the CDN fallback honestly.

## [4.1.9] - 2026-06-15

- Theme: dark/light now follows the active Home Assistant theme (luminance of --card-background-color) instead of OS prefers-color-scheme.


## [4.1.8] - 2026-06-15

- Theme: dark/light now follows the active Home Assistant theme (luminance of --card-background-color) instead of OS prefers-color-scheme.


## [4.1.7] - 2026-06-15

- Theme: dark/light now follows the active Home Assistant theme (luminance of --card-background-color) instead of OS prefers-color-scheme.


## [4.1.6] - 2026-06-15

- Theme: dark/light now follows the active Home Assistant theme (luminance of --card-background-color) instead of OS prefers-color-scheme.


## [4.1.3] - 2026-05-12

### Fixed
- Removed Google Fonts CDN @import (1 occurrence(s)); now uses system font stack with Inter as the preferred locally-installed face.
- Normalized bare `font-family: "Inter", sans-serif` declarations to a complete cross-platform system stack.
- Privacy section in README: claim now matches behaviour (no CDN dependencies).

All notable changes to **Automation Analyzer** are documented here.

## [4.0.0] - 2026-05-10

### Major
- **Split from `MacSiem/ha-tools` monorepo** into a dedicated standalone HACS plugin.
- Bundled Bento Design System CSS inline — no shared dependency required.
- Inlined `_haToolsEsc` XSS sanitizer.
- Persistence keys migrated to per-tool namespace `ha-automation-analyzer-…` (clean break — old data under `ha-tools-…` is **not** migrated automatically).
- Donation/support footer added to the panel.
- Cross-tool discovery banner removed; each tool stands on its own.

### Compatibility

- Home Assistant ≥ 2024.1.0
