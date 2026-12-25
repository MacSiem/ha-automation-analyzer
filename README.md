# HA Automation Analyzer

![Automation Analyzer — automation health and run history](banner.png)


<!-- marketing-gallery -->
<p align="center">
  <a href="docs/screenshots/marketing/showcase-01.jpg"><img src="docs/screenshots/marketing/showcase-01-800.jpg" alt="How your automations are doing" width="400"></a>
  <a href="docs/screenshots/marketing/showcase-02.jpg"><img src="docs/screenshots/marketing/showcase-02-800.jpg" alt="Find the slow ones" width="400"></a><br>
  <a href="docs/screenshots/marketing/showcase-03.jpg"><img src="docs/screenshots/marketing/showcase-03-800.jpg" alt="Slow, failing or forgotten" width="400"></a>
  <a href="docs/screenshots/marketing/showcase-04.jpg"><img src="docs/screenshots/marketing/showcase-04-800.jpg" alt="Compare a run with the usual" width="400"></a>
</p>
<!-- /marketing-gallery -->

Analyze the health, activity and performance of your Home Assistant automations —
directly from a Lovelace card. Zero configuration: add the card and it discovers
every `automation.*` entity in your instance.

[![Version](https://img.shields.io/github/v/release/MacSiem/ha-automation-analyzer)](https://github.com/MacSiem/ha-automation-analyzer/releases) [![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## How it works

**Short version: it works automatically.** The dashboard card needs no configuration.
The optional integration adds an administrator sidebar panel and a server-side,
privacy-minimized trace summary:

1. **Instant overview from HA state.** On load, the card reads every `automation.*`
   entity (state, `last_triggered`) and immediately renders a system health score,
   total / active / disabled / error counts, and a searchable, sortable list —
   with zero API calls.
2. **Progressive, data-minimized enrichment.** The card reads the automation
   configuration needed for trigger/action/condition counts, keeps only those
   derived counts, trigger categories and the automation identifier. Only confirmed
   administrators request configuration; raw payloads are discarded after each
   response. Derived metadata is cached locally and cleared on disconnect or a
   session change, including a change of user or administrator privileges.
   It does not fetch state history. Without the integration it reads no traces
   until an administrator asks for them.
3. **Traces only where requested.** Opening Timeline loads the selected automation's
   trace list and one selected run. An administrator can explicitly load one global
   trace-summary snapshot from Performance or Optimization. With the integration,
   Home Assistant computes counts and durations on the server without sending a
   global raw trace list to the browser, and the card refreshes that summary for
   administrators automatically (about once a minute while the page is visible and
   `auto_refresh` is on). The standalone card uses the native
   `trace/list` endpoint. Home Assistant exposes
   `trace/list` and `trace/get` to administrators only; non-admin users see an honest
   capability message and the card makes no trace request.
4. **Trace limits apply.** Home Assistant keeps only the last 5 traces per automation
   by default, so older runs are not shown. For richer history, raise `stored_traces`
   in your automation configuration. Automations without an `id` in their
   configuration (possible with YAML) cannot be told apart: Home Assistant does not
   record whose run it was or how it ended. Their errors stay unknown, the health
   score is then partial (or missing, when no automation has an `id`), the card says
   how many there are, and they have no link to the editor. Adding an `id` fixes this
   for new runs.
5. **Not known is not "fine".** An automation that has run but whose latest run left no
   trace (`stored_traces: 0`, or a sudden stop of Home Assistant) is counted as not
   known: the score is partial, or missing when nothing can be rated. If you turned
   traces off on purpose, nothing is reported as an error and no notification is sent.
   With the integration the score is also partial when more than 5000 runs are stored,
   because only the newest 5000 are counted; without it the card then shows the score
   as temporarily unavailable. A run that failed before its first action is an error.
   With a known failed run the score is at most 99.
   Without the integration the card cannot tell a run ended by `stop` with
   `error: true` from one whose condition was not met; it then says how many runs
   ended early.

### What is automatic vs. manual

| Automatic | Manual (optional) |
|---|---|
| Discovering all automations | Loading global trace statistics (admin only; automatic with the integration) |
| Health score, activity and configuration analysis | Selecting or comparing Timeline runs (admin only) |
| Configuration-derived trigger/action/condition counts (administrators; read with `automation/config`) | Exporting a redacted local diagnostic file |
| No trace requests without the integration until you ask | Increasing `stored_traces` for deeper retained history |
| One notification for automations with a new problem (integration; can be turned off) | Notify services (phones) for the same notification |

## Screenshots

| Light | Dark |
|---|---|
| ![Overview, light theme](docs/screenshots/card-overview-light.png) | ![Overview, dark theme](docs/screenshots/card-overview-dark.png) |

*The Overview tab: system health score, counts, and the searchable automation list.
Dark mode follows your Home Assistant theme automatically.*

![Overview on a narrow screen](docs/screenshots/card-overview-narrow.png)

*The narrow layout uses the same synthetic automation fixture.*

## Installation

Current version: **5.3.6**. Requires Home Assistant 2025.2 or newer.

**New installation.** In HACS, download **Automation Analyzer**. When HACS lists it
as an **Integration**, restart Home Assistant and add **Automation Analyzer** in
Settings → Devices & services. (Where HACS still lists it as a **Dashboard**, the
card is ready after a browser reload and works on its own; the integration can be
added later, see the end of the next section.) The integration adds the card to
your dashboards by itself: reload the browser and add
`custom:ha-automation-analyzer`. It also adds a sidebar panel for administrators,
which can be turned off in the integration's options.

Without HACS, download the source archive of the latest
[GitHub release](https://github.com/MacSiem/ha-automation-analyzer/releases/latest),
copy the folder `custom_components/ha_automation_analyzer` to
`/config/custom_components/`, restart Home Assistant and add the integration.

### Nothing to do when you update

- **Installed earlier from HACS as a Dashboard (card only)?** Nothing changes.
  That entry keeps working and keeps getting updates in HACS as before. The card
  on its own analyzes your automations and loads trace statistics from Home
  Assistant on request, as it always did.
- **Want the integration's extras** (the administrator sidebar panel, trace
  statistics computed by Home Assistant and refreshed automatically, the count
  sensors that let household members see the summary in the small card sizes,
  the **Refresh analysis** action and button)? Adding the integration is optional
  (how: see the last paragraph of this section). When both are installed, the card
  loads from exactly one of them – the newer copy, and the integration's copy when
  both have the same version – and switches by itself when either is updated or
  removed. The sidebar panel uses the same copy. You do not edit resources, there
  is no repair to confirm, and your cards and their settings stay as they are.
- **YAML-managed resources** are never edited. The integration adds the card as
  a frontend module only when your resources do not list a copy that can load.
  To list the integration's copy yourself, use
  `/ha_automation_analyzer/ha-automation-analyzer.js?v=5.3.6` with `type: module`.
- Removing or disabling the integration hands the card back to the Dashboard
  entry, if it is still installed.

HACS keeps an installed entry in its category. To add the integration next to a
Dashboard entry, copy `custom_components/ha_automation_analyzer` as described
above, restart Home Assistant and add the integration. Only if you deliberately
want the Dashboard entry itself to become an Integration entry: remove it in HACS,
restart, download Automation Analyzer as an Integration, restart again and add the
integration. Your cards keep their settings.

## Instalacja

Aktualna wersja: **5.3.6**. Wymaga Home Assistant 2025.2 lub nowszego.

**Nowa instalacja.** W HACS pobierz **Automation Analyzer**. Gdy HACS pokazuje go
jako **Integration**, uruchom Home Assistant ponownie i dodaj **Automation
Analyzer** w menu Ustawienia → Urządzenia oraz usługi. (Tam, gdzie HACS pokazuje go
jeszcze jako **Dashboard**, karta działa samodzielnie po odświeżeniu przeglądarki,
a integrację można dodać później, patrz koniec następnej sekcji.) Integracja sama
dodaje kartę do pulpitów: odśwież przeglądarkę i dodaj
`custom:ha-automation-analyzer`. Dodaje też panel boczny dla administratorów,
który można wyłączyć w opcjach integracji.

Bez HACS pobierz archiwum źródeł najnowszego
[wydania na GitHubie](https://github.com/MacSiem/ha-automation-analyzer/releases/latest),
skopiuj folder `custom_components/ha_automation_analyzer` do
`/config/custom_components/`, uruchom HA ponownie i dodaj integrację.

### Przy aktualizacji nic nie trzeba robić

- **Instalacja z HACS jako Dashboard (sama karta)?** Nic się nie zmienia. Ten
  wpis działa dalej i jak dotąd dostaje aktualizacje w HACS. Sama karta analizuje
  automatyzacje i na żądanie wczytuje statystyki śladów z Home Assistant, jak
  dotychczas.
- **Dodatkowe funkcje integracji** (panel boczny dla administratorów, statystyki
  śladów liczone przez Home Assistant i odświeżane automatycznie, czujniki liczników,
  dzięki którym domownicy widzą podsumowanie w małych rozmiarach karty, akcja i
  przycisk **Odśwież analizę**) są opcjonalne (jak dodać: ostatni akapit tej
  sekcji). Gdy zainstalowane są obie, karta ładuje się z dokładnie jednej –
  nowszej kopii, a przy tej samej wersji z kopii integracji – i przełącza się
  sama, gdy którąś zaktualizujesz albo usuniesz. Panel boczny używa tej samej
  kopii. Nie edytujesz zasobów, nie ma naprawy do zatwierdzenia, a karty i ich
  ustawienia zostają bez zmian.
- **Zasoby zarządzane w YAML** nie są edytowane. Integracja dodaje kartę jako
  moduł frontendu tylko wtedy, gdy zasoby nie wskazują działającej kopii.
  Kopię integracji możesz wpisać sam:
  `/ha_automation_analyzer/ha-automation-analyzer.js?v=5.3.6` z `type: module`.
- Usunięcie lub wyłączenie integracji oddaje kartę wpisowi Dashboard, jeśli jest
  zainstalowany.

HACS zostawia zainstalowany wpis w jego kategorii. Aby dodać integrację obok wpisu
Dashboard, skopiuj `custom_components/ha_automation_analyzer` jak wyżej, uruchom
HA ponownie i dodaj integrację. Tylko jeśli świadomie chcesz zmienić sam wpis
Dashboard na Integration: usuń go w HACS, uruchom HA ponownie, pobierz Automation
Analyzer jako Integration, uruchom ponownie i dodaj integrację. Karty zachowują
ustawienia.

## Quick start

```yaml
type: custom:ha-automation-analyzer
```

That's it — no options are required. Optional card-local settings are:

```yaml
type: custom:ha-automation-analyzer
title: Automation Analyzer
show_disabled: true
auto_refresh: true
default_tab: overview
```

`auto_refresh` accepts only a YAML boolean and defaults to `true`. Set it to
`false` to keep the current card snapshot until you explicitly reload the view.
It is not inherited from another panel and is not stored in browser storage.
`default_tab` accepts `overview`, `performance`, `optimization`, or `timeline`;
invalid values fall back to `overview`. `show_disabled` controls whether disabled
automations are included in the analysis.

## Card sizes

Without `variant` the card is the full analyzer shown above, exactly as before.
For a dashboard row of small buttons choose a smaller size; a tap opens the
full analyzer in a dialog.

| `variant` | Sections grid | Shows |
|---|---|---|
| `button` | 6 × 1 (min 3 columns) | Icon, name and automations with errors (the other counts when there is room); a round refresh button for administrators |
| `tile` | 6 × 1 (min 3 columns) | Icon, name, automations with errors · unavailable · not run in 30 days · time of the last analysis |
| `compact` | 12 columns, height to fit (min 2 rows) | Name and automations with errors, a summary line, the refresh action |
| `full` | 12 columns | The full analyzer |

The value is the number of **automations with errors** in the last 24 hours.
The summary line adds, only when they are not zero, the **unavailable**
automations, the enabled automations **not run in 30 days** and the time of the
last analysis; parts that do not fit are left out from the right. Each
automation is counted once in each group, and the groups are never added
together. The colour is red for errors, amber for unavailable automations and
green when there are none; red and amber cards also have a lightly tinted background.
Automations without an `id`, or whose latest run in the last 24 hours left no trace,
have unknown errors: when no error was found the card is neutral instead of green.
With automations without an `id` the count reads "≥ 2".
Automations not run in 30 days are information only. The
`Automation problems` binary sensor follows the same rule. On very narrow cards
only the number is shown, in the state colour; the full breakdown is always in
the tooltip and the screen reader label.

Without an error count (the *Automations with errors* entity is off by default)
the card is never green: it stays neutral, shows the number of automations and
says that there is no error data. While Home Assistant is starting, or when the
integration is not loaded or is disabled, the card says that instead; the full
analyzer shows the same message above its tabs. When the integration is removed or
disabled while Home Assistant runs, the card goes on without it: an administrator
can still load trace statistics on request.

The summary is read from the integration's sensors, so every household member
sees it without any administrator request. Without the integration it is
computed from the automation states: errors need the automation traces, so the
value then shows the unavailable automations (or the number of automations),
and no analysis time is shown. **Refresh analysis** appears only for administrators
and only with the integration. If it fails, the reason stays on the card until a
newer analysis arrives. It calls `ha_automation_analyzer.refresh` and
changes nothing else, so it asks for no confirmation.

A small button next to bubble or Mushroom buttons:

```yaml
type: custom:ha-automation-analyzer
variant: button
appearance: pill
grid_options:
  columns: 3
  rows: 1
```

A tile that opens the Timeline tab first:

```yaml
type: custom:ha-automation-analyzer
variant: tile
tabs: [overview, timeline]
default_tab: timeline
```

Layout options (all optional, also in the visual editor):

| Option | Values | Default |
|---|---|---|
| `variant` | `button`, `tile`, `compact`, `full` | full card |
| `tabs` | list of `overview`, `performance`, `optimization`, `timeline` | all four |
| `default_tab` | one of the visible tabs | `overview` |
| `show_header` / `show_help` / `show_support` | `true` / `false` | `true` |
| `appearance` | `card`, `flat`, `pill` | `card` |
| `accent` | `state` (green / amber / red), `theme` | `state` |
| `icon`, `name` | an `mdi:` icon, text | robot icon, "Automations" |
| `show_icon` / `show_name` / `show_state` | `true` / `false` | `true` |
| `tap_target` | `full`, `more-info` (with `tap_entity`), `navigate` (with `navigation_path`) | `full` |
| `hold_action` / `double_tap_action` | `none`, `full`, `more-info`, `navigate` | `none` |
| `quick_actions` | `[refresh]` or `[]` | `[refresh]` |

`show_help: false` hides the first-run tips and the traces notice;
`show_header: false` hides the title row. Small sizes use Home Assistant theme
variables; `--ha-tools-card-background`, `--ha-tools-card-radius`,
`--ha-tools-accent` and `--ha-tools-pill-height` override them per card or theme.
An invalid layout option shows Home Assistant's configuration error for the
card; the options that existed before 5.3.0 keep falling back to their defaults.

## Tabs

- **Overview** — health score from entity state and available evidence, totals,
  full list with search, sort and time filters. Trace-derived errors and activity
  remain explicitly unknown until trace statistics are loaded: until then the score
  counts states only and is not called excellent. With automations that have no `id`
  or no trace of their latest run it stays a partial score; when none has run there is
  no score. The dot beside a name shows the state: grey enabled, an empty circle disabled,
  amber unavailable, red errors in traces. Automations that share a name are
  shown with their entity name.
- **Performance** — trigger types plus execution-time and retained-run activity
  after an admin-only trace-summary load (explicit, or automatic with the
  integration).
- **Optimization** — state/config hints plus trace-derived slow/error findings only
  after that same explicit admin-only load. An automation turned on with **Enable**
  keeps its row for a few seconds and says so; an error stands right below its row.
- **Timeline** — an admin-only, locally paged list of retained runs, one full trace
  at a time, optional run comparison and redacted diagnostic export.

Household members (non-admin users) see the tabs built from automation states. The
administrator actions (loading trace statistics, **Refresh analysis**) are not shown
to them, the Timeline explains that traces need an administrator account, and the
card sends no administrator request.

## Entities and services

With the optional integration installed, Home Assistant gets these entities on an
**Automation Analyzer** service device. The shared counts refresh every 5 minutes
and after the `ha_automation_analyzer.refresh` action.

| Entity | Value |
|---|---|
| Automations (sensor) | Number of automations. |
| Automations with errors (24 h) | Optional in integration options; counts automations with a recent error. Unknown when none was found but some automations have no `id` or left no trace of a run in the last 24 hours. |
| Automations not triggered in 30 days | Enabled automations whose `last_triggered` is empty or older than 30 days. |
| Unavailable automations | Automations in the `unavailable` or `unknown` state (for example an invalid configuration). |
| Disabled automations | Optional in integration options; counts disabled automations. |
| Health score | Optional in integration options; reports the Overview health score. Unknown while some automations have no `id` or no trace of their latest run, when none has run, and when more than 5000 runs are stored. |
| Last analysis (sensor, diagnostic) | When the counts were last computed. |
| Automation problems (binary sensor) | On when an automation is unavailable, or has an error when the errors entity is shared. When nothing else is wrong it is unavailable if the shared errors cannot be read, and unknown if some automations have no `id` or left no trace of a run in the last 24 hours. |
| Refresh analysis (button, configuration) | Runs `ha_automation_analyzer.refresh` as the user who pressed it; only administrators can. |

Home Assistant can record long-term statistics for the measurement sensors that
report counts. Existing entities keep their IDs and registry settings. Earlier
values may still be visible in history and statistics, depending on your Recorder
settings. The three optional sensors are off by default, including after an upgrade.
Enable each separately in integration options to share its current value under normal
Home Assistant permissions, including with household members. Turning an option
off stops publishing its current value but does not delete history. Existing IDs
are preserved when options change. If an entity was manually disabled in Home
Assistant, enable it in its entity settings as well; the opt-in does not override
your choice. The existing Automation problems flag reports errors only when the
errors entity is shared; it always reports unavailable automations. The shared
update event omits restricted counts and does not fire for restricted-only changes.

PL: Trzy opcjonalne sensory są domyślnie wyłączone, także po aktualizacji.
Każdy można osobno włączyć w Opcjach integracji: jego wartości i historia są wtedy
dostępne według standardowych uprawnień HA, również domownikom. Wyłączenie
wstrzymuje bieżące wartości, ale nie usuwa historii; identyfikatory pozostają bez zmian. Jeśli encję wyłączono ręcznie w HA, trzeba
włączyć ją również w jej ustawieniach. Istniejąca flaga problemów pokazuje błędy
tylko po udostępnieniu licznika błędów; niedostępność sygnalizuje zawsze. Wspólne
zdarzenie pomija chronione liczniki i nie jest wysyłane przy samej ich zmianie.
Home Assistant nie zapisuje, której automatyzacji bez `id` dotyczy uruchomienie ani
jak się skończyło. Dopóki są takie automatyzacje, ocena w karcie jest częściowa (a gdy
żadna nie ma `id`, nie ma jej wcale), sensor oceny ma stan „nieznany”, tak samo licznik
błędów, jeśli żadnego nie znaleziono, i flaga problemów, jeśli nic innego nie jest
nie tak. Wystarczy dodać `id` w konfiguracji.
Tak samo jest, gdy po ostatnim uruchomieniu automatyzacji nie ma śladu
(`stored_traces: 0` albo nagłe zatrzymanie Home Assistant): karta pisze, że wyniku nie
zna, a nie że jest dobrze. Licznik błędów i flaga są wtedy „nieznane” tylko, gdy to
uruchomienie było w ostatnich 24 godzinach. Brak śladu nie jest błędem i nie wysyła
powiadomienia. Z integracją ocena jest też częściowa, gdy zapisanych uruchomień jest
ponad 5000, bo liczone jest 5000 najnowszych; bez integracji karta pisze wtedy, że ocena
jest chwilowo niedostępna.
Uruchomienie przerwane błędem przed pierwszą akcją (na przykład w warunku albo zmiennej)
liczy się jako błąd. Przy znanym błędzie ocena wynosi najwyżej 99.

Administrators can still see trace statistics and the health score in Overview.
The diagnostics download contains the version, options, shared counts and the
last analysis time.

The `ha_automation_analyzer.refresh` action recounts immediately and returns
`automations`, `not_triggered_30d`, and `unavailable`. Administrators, automations,
and scripts can call it. When one of these counts changes, Home Assistant fires
the `ha_automation_analyzer_updated` event with the same counts.

This automation notifies you when the refreshed summary shows unavailable automations.

```yaml
automation:
  - alias: Notify about unavailable automations
    triggers:
      - trigger: event
        event_type: ha_automation_analyzer_updated
    conditions:
      - condition: template
        value_template: "{{ trigger.event.data.unavailable | int(0) > 0 }}"
    actions:
      - action: persistent_notification.create
        data:
          title: Automation Analyzer
          message: "{{ trigger.event.data.unavailable }} automation(s) unavailable."
```

This script reads the counts on demand.

```yaml
script:
  automation_health:
    sequence:
      - action: ha_automation_analyzer.refresh
        response_variable: summary
      - action: persistent_notification.create
        data:
          message: >-
            {{ summary.not_triggered_30d }} enabled automation(s) not triggered
            in 30 days, {{ summary.unavailable }} unavailable.
```

### Notifications

Nothing to set up. With the integration installed, every analysis (every 5
minutes, after a restart and after **Refresh analysis**) checks whether an
automation **newly** has a problem: a failed run in the last 24 hours
(also one ended by a `stop` action with `error: true`) or the
state unavailable. These are the same rules as the *Automations with errors* and
*Unavailable automations* counts. Automation Analyzer then creates **one** Home
Assistant notification: how many automations have a new problem (failed runs and
unavailable ones) and what to do (an administrator opens Automation Analyzer in
the sidebar to see which automations they are, then opens the automation in
Settings → Automations & scenes and looks at its Traces; for an unavailable
automation Settings → System → Logs shows the cause). The same problem is not
announced again, also not when you rename the entity. After a restart a notification that was on screen comes back
without a second message to phones; one you dismissed stays away. A message that
the restart stopped from being sent is sent afterwards, but only within 24 hours and
only while an automation still has a problem. The notification disappears
by itself when no automation has a problem any more. When a later run of a failed
automation left no trace, its error stays for up to 24 hours.

Like every Home Assistant notification, every user sees it, including household
members, so it never contains automation names. In the integration options
(Settings → Devices & services → Automation Analyzer → Configure) you can turn it
off, choose notify services (administrators' phones) that get the same notice with
up to five automation names, and send a test notification. A chosen service that no longer exists is
skipped, and Settings → System → Repairs says how many are missing and what to
do; household members can read Repairs, so the names are only in the log. Removing the integration also removes the notification, the repair, the
notification memory and the copies of damaged storage files.

PL: Bez konfiguracji. Po każdej analizie (co 5 minut, po restarcie i po
**Odśwież analizę**) integracja sprawdza, czy któraś automatyzacja ma **nowy**
problem: nieudane uruchomienie w ostatnich 24 godzinach albo stan niedostępny
(te same zasady co liczniki błędów i niedostępnych automatyzacji). Tworzy wtedy
**jedno** powiadomienie Home Assistant: ile automatyzacji ma nowy problem i co
zrobić (administrator sprawdza nazwy w Automation Analyzer w pasku bocznym). Ten sam
problem nie jest zgłaszany ponownie. Po restarcie widoczne wcześniej powiadomienie
wraca bez drugiej wiadomości na telefony, a zamknięte nie wraca. Wiadomość, której
restart nie pozwolił wysłać, jest wysyłana potem, ale tylko w ciągu 24 godzin i tylko
dopóki jakaś automatyzacja ma problem. Zmiana nazwy encji nie powoduje
drugiego powiadomienia. Znika samo, gdy
żadna automatyzacja nie ma problemu. Widzi je każdy użytkownik, także
domownicy, dlatego nie zawiera nazw automatyzacji. W Opcjach integracji można je
wyłączyć, wybrać telefony administratorów (usługi `notify`), które dostaną tę samą
wiadomość z nazwami do pięciu automatyzacji, i wysłać powiadomienie testowe. Usługa, której już nie ma, jest
pomijana, a Ustawienia → System → Problemy podają, ilu brakuje i co zrobić; domownicy
też widzą Problemy, więc nazwy są tylko w logu.

## FAQ

**Do I have to configure anything?**
No. Add the card and it discovers your automations by itself.

**Why are the Performance charts sparse?**
Home Assistant stores only the last 5 traces per automation by default. Use **Load trace statistics** as an administrator when you want
trace-based timings, and increase `stored_traces` per automation for more retained
data. The card never bulk-downloads full traces.

**What does the diagnostic export contain?**
Only a new allowlisted diagnostic structure: relative step offsets, normalized
statuses, run duration and an optional comparison. It excludes automation config,
triggers, variables, context, absolute timestamps, friendly names and Home
Assistant entity/device/area/user identifiers. Run identifiers are replaced with
local sequential aliases. Before saving, the dialog shows the complete frozen
JSON, filename, source, retained range and fields. Refresh creates a new preview;
Save uses exactly the reviewed bytes.

When supported, the browser opens Save As. The card confirms a save only after
closing the file and reading back matching bytes. Cancelling, losing access or
an uncertain result shows Unconfirmed and never automatically retries. Browsers
without Save As start a download and report only that it was initiated. The file
is created locally and is not uploaded.

**Does this send data anywhere?**
No telemetry and no external runtime requests — analysis runs inside your Home
Assistant instance. The integration summarizes retained traces on the server;
the standalone card reads them through Home Assistant's WebSocket API. A Chart.js
4.5.1 build with only the chart types the card uses is bundled locally under the
MIT License and isolated from other cards.
Charts require a browser with 2D canvas support; otherwise a compact numerical
fallback remains available. No library is downloaded from a CDN.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## Support

- [Buy Me a Coffee](https://buymeacoffee.com/macsiem)
- [PayPal](https://www.paypal.com/donate/?hosted_button_id=Y967H4PLRBN8W)

The optional in-card support link is shown only to administrators. Dismiss it in the card or set `show_support: false` in the card configuration.

## License

MIT, see [LICENSE](LICENSE).

## Privacy and data

Automation states and administrator-only configuration counts stay inside your
Home Assistant instance and browser. The optional integration provides
administrators a summary from retained traces with counts, durations, local dates
and automation IDs. The summary omits raw actions, trigger payloads and run IDs.
Shared sensors and the `ha_automation_analyzer_updated` event report counts from
automation states. The problem notification (on by default, see
[Notifications](#notifications)) is visible to every Home Assistant user and holds
counts only; automation names go only to notify services an administrator chose.
The integration keeps the list of announced automation IDs in its own storage in
Home Assistant. Timeline reads one selected full trace and immediately
normalizes it to the allowed
structure. The local diagnostic export omits Home Assistant identifiers, names,
absolute timestamps, variables, configuration and action payloads.

There is no analytics, telemetry or external runtime data transfer. Component-local
browser storage keeps only your dismissal/preferences; the integration stores
resource ownership receipts locally in Home Assistant. These receipts identify
the resource it created. The integration changes only resources at its own path
and at the two paths of this repository's Dashboard download
(`/hacsfiles/ha-automation-analyzer/…`, `/local/community/ha-automation-analyzer/…`);
other resources and YAML-managed resources are never changed. Keep raw debugging
captures local and use only synthetic, redacted reports when asking for support.

This is an unofficial community integration, not affiliated with or endorsed by
Home Assistant or the Open Home Foundation.

See [SECURITY.md](SECURITY.md) for safe vulnerability reporting and [NOTICE](NOTICE) for licensing notices.
