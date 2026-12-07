# HA Automation Analyzer

![Automation Analyzer — automation health and run history](banner.png)

Analyze the health, activity and performance of your Home Assistant automations —
directly from a Lovelace card. Zero configuration: add the card and it discovers
every `automation.*` entity in your instance.

[![Version](https://img.shields.io/github/v/release/MacSiem/ha-automation-analyzer)](https://github.com/MacSiem/ha-automation-analyzer/releases) [![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## HACS Dashboard transition

The current Automation Analyzer HACS listing is a Dashboard (plugin). Once version 5.1.2 is published, a transition period begins for at least 30 full calendar days from that release. After that period and the official HACS process, the listing is planned to move to Integration. Continue using the existing card, resource URL and configuration; wait for the migration instructions and the announced date.

Obecny wpis Automation Analyzer w HACS ma typ Dashboard (plugin). Po publikacji wersji 5.1.2 rozpocznie się okres przejściowy trwający co najmniej 30 pełnych dni kalendarzowych od tego wydania. Po jego zakończeniu i oficjalnym procesie HACS wpis ma przejść na typ Integracja. Korzystaj z obecnej karty, adresu zasobu i konfiguracji; poczekaj na instrukcję migracji oraz ogłoszenie terminu.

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
   It does not fetch state history or traces from Overview or in the background.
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
   by default and clears them on restart. For richer history, raise `stored_traces`
   in your automation configuration.

### What is automatic vs. manual

| Automatic | Manual (optional) |
|---|---|
| Discovering all automations | Loading global trace statistics (admin only; automatic with the integration) |
| Health score, activity and configuration analysis | Selecting or comparing Timeline runs (admin only) |
| Configuration-derived trigger/action/condition counts (administrators; read with `automation/config`) | Exporting a redacted local diagnostic file |
| No trace requests on Overview | Increasing `stored_traces` for deeper retained history |

## Screenshots

| Light | Dark |
|---|---|
| ![Overview, light theme](docs/screenshots/card-overview-light.png) | ![Overview, dark theme](docs/screenshots/card-overview-dark.png) |

*The Overview tab: system health score, counts, and the searchable automation list.
Dark mode follows your Home Assistant theme automatically.*

![Overview on a narrow screen](docs/screenshots/card-overview-narrow.png)

*The narrow layout uses the same synthetic automation fixture.*

## Installation

Current version: **5.3.1**.

For the standalone Dashboard package:

1. Open HACS → Custom repositories.
2. Add `https://github.com/MacSiem/ha-automation-analyzer` as category **Dashboard**.
3. Install **HA Automation Analyzer** and reload your browser.

Version 5.3.1 includes the optional integration (first shipped in 5.1.0). It serves the
same card, provides the sensors that the small card sizes read (so household members
see the summary without administrator requests) and registers a sidebar panel for
administrators. Install it as described in *Installing the Integration today* below.
The default HACS catalog stays in the Dashboard category until its separate
migration is accepted and verified; a custom installation does not complete that
migration.

Until you finish *Moving from Dashboard to Integration*, the Dashboard card can stay
installed: while its resource exists the integration does not add a second one, and
the sidebar panel uses the bundled integration code even if the Dashboard card loaded
first.

### Installing the Integration today

HACS lists Automation Analyzer in the **Dashboard** category, and HACS keeps a
repository in one category only. Installing or updating Automation Analyzer through
HACS therefore updates the card but does not install the Integration. Until the
HACS listing moves to **Integration**, install the Integration manually:

1. Back up Home Assistant.
2. Download `ha-automation-analyzer-<version>.zip` from the latest
   [GitHub release](https://github.com/MacSiem/ha-automation-analyzer/releases/latest).
3. Copy the folder `custom_components/ha_automation_analyzer` from the archive to
   `/config/custom_components/` (create `custom_components` if it does not exist).
4. Restart Home Assistant and add **Automation Analyzer** in Settings → Devices & services.
5. Follow *Moving from Dashboard to Integration* below, so that only one copy of
   the card is loaded.

For a later version repeat steps 2–4. If HACS updates the Dashboard entry, its
resource loads the Dashboard copy of the card again; remove that resource as in
step 3 of the move.

### Instalacja integracji dziś

HACS ma Automation Analyzer w kategorii **Dashboard**, a jedno repozytorium może mieć
w HACS tylko jedną kategorię. Instalacja lub aktualizacja przez HACS odświeża więc
kartę, ale nie instaluje integracji. Dopóki wpis w HACS nie zmieni się na
**Integration**, zainstaluj integrację ręcznie:

1. Zrób kopię zapasową Home Assistant.
2. Pobierz `ha-automation-analyzer-<wersja>.zip` z najnowszego
   [wydania na GitHubie](https://github.com/MacSiem/ha-automation-analyzer/releases/latest).
3. Skopiuj folder `custom_components/ha_automation_analyzer` z archiwum do
   `/config/custom_components/` (utwórz `custom_components`, jeśli go nie ma).
4. Uruchom Home Assistant ponownie i dodaj **Automation Analyzer** w Ustawienia →
   Urządzenia oraz usługi.
5. Wykonaj kroki z „Migracja z Dashboard do Integration” poniżej, aby ładowała się
   tylko jedna kopia karty.

Przy kolejnej wersji powtórz kroki 2–4. Jeśli HACS zaktualizuje wpis Dashboard, jego
zasób znów wczyta kopię karty z Dashboard; usuń ten zasób jak w kroku 3 migracji.

### Moving from Dashboard to Integration

1. Back up Home Assistant and your dashboard configuration.
2. Install and add the Integration as described above.
3. In Settings → Dashboards → ⋮ → Resources delete only the old Automation Analyzer
   resource: `/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js` (HACS) or
   `/local/…/ha-automation-analyzer.js` (manual installation). In YAML mode remove
   that URL from `resources:` instead. Keep your cards: `custom:ha-automation-analyzer`
   and all card options stay the same.
4. Restart Home Assistant (or reload the integration). It adds its own resource,
   `/ha_automation_analyzer/ha-automation-analyzer.js?v=…`; in YAML mode it loads the
   card without a resource entry. Reload the browser.
5. You can then remove the Dashboard download in HACS; the Integration's copy is not
   affected.

While a copy of the card still loads from outside the integration, administrators see
a notice at the top of the full card. The × in its corner hides it in this browser.

### Migracja z Dashboard do Integration

1. Zrób kopię zapasową Home Assistant i konfiguracji pulpitów.
2. Zainstaluj i dodaj integrację wg „Instalacja integracji dziś”.
3. W Ustawienia → Pulpity → ⋮ → Zasoby usuń wyłącznie stary zasób Automation Analyzer:
   `/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js` (HACS) albo
   `/local/…/ha-automation-analyzer.js` (instalacja ręczna). W trybie YAML usuń ten
   adres z `resources:`. Zachowaj karty: `custom:ha-automation-analyzer` i wszystkie
   opcje karty pozostają bez zmian.
4. Uruchom Home Assistant ponownie (albo przeładuj integrację). Doda ona własny zasób
   `/ha_automation_analyzer/ha-automation-analyzer.js?v=…`; w trybie YAML wczyta kartę
   bez wpisu w zasobach. Odśwież przeglądarkę.
5. Następnie możesz usunąć pobrany wpis Dashboard w HACS; kopia integracji pozostaje.

Dopóki kopia karty ładuje się spoza integracji, administratorzy widzą komunikat na
górze pełnej karty. Przycisk × w jego rogu ukrywa go w tej przeglądarce.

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
green otherwise; automations not run in 30 days are information only. The
`Automation problems` binary sensor follows the same rule. On very narrow cards
only the number is shown, in the state colour; the full breakdown is always in
the tooltip and the screen reader label.

The summary is read from the integration's sensors, so every household member
sees it without any administrator request. Without the integration it is
computed from the automation states: errors need the automation traces, so the
value then shows the unavailable automations (or the number of automations),
and no analysis time is shown. **Refresh analysis** appears only for administrators
and only with the integration; it calls `ha_automation_analyzer.refresh` and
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
  remain explicitly unknown until trace statistics are loaded.
- **Performance** — trigger types plus execution-time and retained-run activity
  after an admin-only trace-summary load (explicit, or automatic with the
  integration).
- **Optimization** — state/config hints plus trace-derived slow/error findings only
  after that same explicit admin-only load.
- **Timeline** — an admin-only, locally paged list of retained runs, one full trace
  at a time, optional run comparison and redacted diagnostic export.

Household members (non-admin users) see the tabs built from automation states. The
administrator actions (loading trace statistics, **Refresh analysis**) are not shown
to them, the Timeline explains that traces need an administrator account, and the
card sends no administrator request.

## Entities and services

With the optional integration installed, Home Assistant gets these entities on an
**Automation Analyzer** service device. They contain counts only, refresh every
5 minutes and after the `ha_automation_analyzer.refresh` action:

| Entity | Value |
|---|---|
| Automations (sensor) | Number of automations. |
| Automations with errors (24 h) | Automations whose retained traces include a run that ended with an error in the last 24 hours. Home Assistant keeps only the last few traces per automation (`stored_traces`, default 5), so older errors can drop out sooner. |
| Automations not triggered in 30 days | Enabled automations whose `last_triggered` is empty or older than 30 days. |
| Unavailable automations | Automations in the `unavailable` or `unknown` state (for example an invalid configuration). |
| Disabled automations | Automations that are turned off. |
| Last analysis (sensor, diagnostic) | When the counts were last computed. |
| Automation problems (binary sensor) | On when an automation had an error in the last 24 hours or is unavailable. |
| Refresh analysis (button, configuration) | Runs `ha_automation_analyzer.refresh` as the user who pressed it; only administrators can. |

The count sensors have a measurement state class, so Home Assistant keeps
long-term statistics for them. Entities created by 5.2 keep their entity and
unique IDs. The integration's diagnostics download contains the version, the
options, the counts and the time of the last analysis, with no automation names
or IDs.

The `ha_automation_analyzer.refresh` action recounts immediately and returns the
counts (`automations`, `with_errors_24h`, `not_triggered_30d`, `unavailable`,
`disabled`). A user calling it must be an administrator; automations and scripts
can call it. When any count changes after a refresh, Home Assistant fires the
`ha_automation_analyzer_updated` event with the same counts (no names or IDs).

Example: notify when an automation failed in the last 24 hours.

```yaml
automation:
  - alias: Notify about failing automations
    triggers:
      - trigger: event
        event_type: ha_automation_analyzer_updated
    conditions:
      - condition: template
        value_template: "{{ trigger.event.data.with_errors_24h | int(0) > 0 }}"
    actions:
      - action: persistent_notification.create
        data:
          title: Automation Analyzer
          message: >-
            {{ trigger.event.data.with_errors_24h }} automation(s) ended with an
            error in the last 24 hours.
```

Example: read the counts on demand in a script.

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

## FAQ

**Do I have to configure anything?**
No. Add the card and it discovers your automations by itself.

**Why are the Performance charts sparse?**
Home Assistant stores only the last 5 traces per automation by default and clears
them on restart. Use **Load trace statistics** as an administrator when you want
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
the standalone card reads them through Home Assistant's WebSocket API. Chart.js
4.5.1 is bundled locally under the MIT License and isolated from other cards.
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
Home Assistant instance and browser. The optional integration computes a bounded
summary from retained traces: counts, durations, local dates and automation IDs;
it sends no raw actions, trigger payloads or run IDs in that summary. Its sensors and
the `ha_automation_analyzer_updated` event carry counts only. Timeline
reads one selected full trace and immediately normalizes it to the allowed
structure. The local diagnostic export omits Home Assistant identifiers, names,
absolute timestamps, variables, configuration and action payloads.

There is no analytics, telemetry or external runtime data transfer. Component-local
browser storage keeps only your dismissal/preferences; the integration stores
resource ownership receipts locally in Home Assistant. These receipts identify
resources it created and never adopt manually added resources by URL. Uninstall
preserves user resources and edits. Keep raw debugging captures local and use only
synthetic, redacted reports when asking for support.

This is an unofficial community integration, not affiliated with or endorsed by
Home Assistant or the Open Home Foundation.

See [SECURITY.md](SECURITY.md) for safe vulnerability reporting and [NOTICE](NOTICE) for licensing notices.
