"""Problem notifications out of the box (5.3.5).

After every analysis (every 5 minutes, after start-up and from the Refresh
action or button) Automation Analyzer compares the automations that have a
problem with the ones it already announced. A problem uses the integration's
own definitions: a failed run in the last 24 hours (the "Automations with
errors" count) or an automation that is unavailable (the "Unavailable
automations" count). When a new one appears it creates one Home Assistant
notification (fixed ID, so there is never more than one) and, optionally,
sends a message to notify services chosen in the options. The notification
disappears by itself when no automation has a problem any more.

Privacy: every Home Assistant user, household members included, sees
persistent notifications, so that one holds counts only. Automation names (up
to five) go only to the notify services an administrator chose (their phones).

The announced automations are kept in a small Store, so a restart does not
announce the same ongoing problem again. When some problems are solved and
none is new, the notification still shown is rewritten quietly with the
problems that remain (also the one shown before a reload); phones get nothing. When the trace list could not be
read, failed runs are unknown: they neither announce nor resolve anything.
"""

from __future__ import annotations

import asyncio
import logging
from typing import Any

from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.storage import Store

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

STORE_KEY = f"{DOMAIN}.notifications"
STORE_VERSION = 1

CONF_NOTIFY_PROBLEMS = "notify_problems"
DEFAULT_NOTIFY_PROBLEMS = True
CONF_NOTIFY_SERVICES = "notify_services"
CONF_SEND_TEST = "send_test_notification"
NOTIFICATION_ID = f"{DOMAIN}_problems"
TEST_NOTIFICATION_ID = f"{DOMAIN}_notification_test"
ISSUE_NOTIFY_SERVICE_MISSING = "notify_service_missing"
MAX_LISTED = 5
KINDS = ("error", "unavailable")

TEXT = {
    "en": {
        "title": "Automation Analyzer: {new} {new_noun} with a new problem",
        "message": (
            "{new} {new_noun} {new_has} a new problem ({errors} with a failed run in the last 24 hours, "
            "{unavailable} unavailable); {total} {total_noun} {total_has} a problem now.\n\n"
            "What to do: an administrator opens Automation Analyzer in the sidebar to see which automations "
            "they are, then opens the automation in Settings → Automations & scenes. For a failed run, "
            "Traces (top right) shows the step that failed. An unavailable automation usually has an error "
            "in its configuration or uses an integration that did not load; Settings → System → Logs shows "
            "the cause.\n\n"
            "This notification disappears by itself when no automation has a problem."),
        "phone": (
            "{new} {new_noun} {new_has} a new problem; {total} {total_noun} {total_has} a problem now.\n\n{items}\n\n"
            "What to do: open the automation in Settings → Automations & scenes and look at its Traces; for an "
            "unavailable automation check Settings → System → Logs."),
        "title_open": "Automation Analyzer: {total} {total_noun} with a problem",
        "message_open": (
            "{total} {total_noun} {total_has} a problem now ({errors} with a failed run in the last 24 hours, "
            "{unavailable} unavailable). Some of the problems reported earlier are solved.\n\n"
            "What to do: an administrator opens Automation Analyzer in the sidebar to see which automations "
            "they are, then opens the automation in Settings → Automations & scenes. For a failed run, "
            "Traces (top right) shows the step that failed. An unavailable automation usually has an error "
            "in its configuration or uses an integration that did not load; Settings → System → Logs shows "
            "the cause.\n\n"
            "This notification disappears by itself when no automation has a problem."),
        "error": "failed run in the last 24 hours",
        "unavailable": "unavailable",
        "more": "… and {count} more",
        "test_title": "Automation Analyzer: test notification",
        "test_message": (
            "Notifications work. This is where Automation Analyzer reports automations with a new problem "
            "(a failed run or unavailable)."),
    },
    "pl": {
        "title": "Automation Analyzer: nowy problem w automatyzacjach ({new})",
        "message": (
            "Automatyzacje z nowym problemem: {new} (nieudane uruchomienie w ostatnich 24 godzinach: {errors}, "
            "niedostępne: {unavailable}); razem automatyzacji z problemem teraz: {total}.\n\n"
            "Co zrobić: administrator otwiera Automation Analyzer w pasku bocznym, aby zobaczyć, które to "
            "automatyzacje, a potem otwiera automatyzację w Ustawienia → Automatyzacje i sceny. Przy nieudanym "
            "uruchomieniu Ślady (prawy górny róg) pokazują krok, który się nie udał. Niedostępna automatyzacja "
            "ma zwykle błąd w konfiguracji albo używa integracji, która się nie wczytała; przyczynę pokazuje "
            "Ustawienia → System → Logi.\n\n"
            "To powiadomienie zniknie samo, gdy żadna automatyzacja nie będzie mieć problemu."),
        "phone": (
            "Automatyzacje z nowym problemem: {new}; razem automatyzacji z problemem teraz: {total}.\n\n{items}\n\n"
            "Co zrobić: otwórz automatyzację w Ustawienia → Automatyzacje i sceny i sprawdź jej Ślady; przy "
            "niedostępnej automatyzacji sprawdź Ustawienia → System → Logi."),
        "title_open": "Automation Analyzer: automatyzacje z problemem ({total})",
        "message_open": (
            "Automatyzacje z problemem teraz: {total} (nieudane uruchomienie w ostatnich 24 godzinach: {errors}, "
            "niedostępne: {unavailable}). Część zgłoszonych wcześniej problemów jest już rozwiązana.\n\n"
            "Co zrobić: administrator otwiera Automation Analyzer w pasku bocznym, aby zobaczyć, które to "
            "automatyzacje, a potem otwiera automatyzację w Ustawienia → Automatyzacje i sceny. Przy nieudanym "
            "uruchomieniu Ślady (prawy górny róg) pokazują krok, który się nie udał. Niedostępna automatyzacja "
            "ma zwykle błąd w konfiguracji albo używa integracji, która się nie wczytała; przyczynę pokazuje "
            "Ustawienia → System → Logi.\n\n"
            "To powiadomienie zniknie samo, gdy żadna automatyzacja nie będzie mieć problemu."),
        "error": "nieudane uruchomienie w ostatnich 24 godzinach",
        "unavailable": "niedostępna",
        "more": "… i jeszcze {count}",
        "test_title": "Automation Analyzer: powiadomienie testowe",
        "test_message": (
            "Powiadomienia działają. Tak Automation Analyzer zgłosi automatyzacje z nowym problemem "
            "(nieudane uruchomienie albo niedostępność)."),
    },
}


def language(hass) -> str:
    return "pl" if str(getattr(hass.config, "language", "") or "").lower().startswith("pl") else "en"


def notification_config(options: Any) -> dict[str, Any]:
    """Effective settings from the entry options: on out of the box, no phones."""
    options = options if hasattr(options, "get") else {}
    enabled = options.get(CONF_NOTIFY_PROBLEMS, DEFAULT_NOTIFY_PROBLEMS)
    services = options.get(CONF_NOTIFY_SERVICES)
    services = (sorted({item for item in services if isinstance(item, str) and item})
                if isinstance(services, (list, tuple)) else [])
    return {"enabled": enabled if isinstance(enabled, bool) else DEFAULT_NOTIFY_PROBLEMS, "notify_services": services}


def evaluate(problems: dict[str, Any], announced: set[str]) -> dict[str, Any]:
    """{"active": keys still open, "new": new keys, "names": {key: name}, "total": automations}.

    Keys are "<kind>:<entity_id>". Failed runs announced earlier stay remembered
    while the trace list is unreadable (unknown is not resolved).
    """
    current: dict[str, str] = {}
    for kind, field in (("error", "errors"), ("unavailable", "unavailable")):
        for entity_id, name in (problems.get(field) or {}).items():
            current[f"{kind}:{entity_id}"] = name
    kept = set()
    if not problems.get("errors_known", True):
        kept = {key for key in announced if key.startswith("error:")}
    new = sorted(set(current) - announced, key=lambda key: (current[key].casefold(), key))
    entities = {key.partition(":")[2] for key in current}
    return {"active": set(current) | kept, "new": new, "names": current, "total": len(entities)}


def _counted(values: dict[str, Any]) -> dict[str, Any]:
    """English noun and verb for the counts (5.3.5): "1 automation has", "2 automations have"."""
    out = dict(values)
    for key in ("new", "total"):
        if key in values:
            one = values[key] == 1
            out[f"{key}_noun"] = "automation" if one else "automations"
            out[f"{key}_has"] = "has" if one else "have"
    return out


def texts(details: dict[str, Any], lang: str) -> tuple[str, str, str]:
    """Title, the Home Assistant message (counts only) and the phone message (with names)."""
    words = TEXT[lang]
    new = details["new"]
    lines = [f"- {details['names'][key]} — {words[key.partition(':')[0]]}" for key in new[:MAX_LISTED]]
    if len(new) > MAX_LISTED:
        lines.append(words["more"].format(count=len(new) - MAX_LISTED))
    count = len({key.partition(":")[2] for key in new})
    kinds = [key.partition(":")[0] for key in new]
    values = {"new": count, "total": details["total"], "items": "\n".join(lines),
              "errors": kinds.count("error"), "unavailable": kinds.count("unavailable")}
    values = _counted(values)
    return words["title"].format(**values), words["message"].format(**values), words["phone"].format(**values)


def open_texts(active: set[str], lang: str) -> tuple[str, str]:
    """Title and Home Assistant message (counts only) for the problems still open."""
    words = TEXT[lang]
    kinds = [key.partition(":")[0] for key in active]
    values = {"total": len({key.partition(":")[2] for key in active}),
              "errors": kinds.count("error"), "unavailable": kinds.count("unavailable")}
    values = _counted(values)
    return words["title_open"].format(**values), words["message_open"].format(**values)


def shown_notification(hass, notification_id: str) -> dict | None:
    """The notification as Home Assistant shows it now, or None (dismissed, or gone with a restart)."""
    from homeassistant.components import persistent_notification  # noqa: PLC0415

    try:
        return persistent_notification._async_get_or_create_notifications(hass).get(notification_id)
    except Exception:  # noqa: BLE001 - internal helper; without it nothing is rewritten
        return None


def rewrite_quietly(hass, notification_id: str, title: str, message: str) -> bool:
    """Fewer problems are not news: update the shown notification, never phones.

    A notification that is not shown (dismissed, or gone with a restart of
    Home Assistant) is not shown again. The text is written only when it differs.
    """
    from homeassistant.components import persistent_notification  # noqa: PLC0415

    shown = shown_notification(hass, notification_id)
    if shown is None or (shown.get("title"), shown.get("message")) == (title, message):
        return False
    persistent_notification.async_create(hass, message, title=title, notification_id=notification_id)
    return True


def _clean_memory(data: Any) -> set[str]:
    """Stored memory: {"version": 1, "announced": ["error:automation.x", ...]}."""
    if isinstance(data, dict) and data.get("version") == STORE_VERSION and isinstance(data.get("announced"), list):
        return {item for item in data["announced"]
                if isinstance(item, str) and item.partition(":")[0] in KINDS and item.partition(":")[2]}
    return set()


def missing_services(hass, services: list[str]) -> list[str]:
    return [service for service in services if not hass.services.has_service("notify", service)]


def update_missing_services_issue(hass, services: list[str]) -> list[str]:
    """Repair when a chosen notify service no longer exists; removed once it is fixed.

    Every user can read Repairs, so it holds only how many services are missing;
    their names (usually phones) go to the log, which only administrators see.
    """
    missing = missing_services(hass, services)
    if missing:
        issue = ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_NOTIFY_SERVICE_MISSING)
        if issue is None or (issue.translation_placeholders or {}).get("count") != str(len(missing)):
            _LOGGER.warning("Automation Analyzer: chosen notify services that no longer exist: %s",
                            ", ".join(f"notify.{item}" for item in missing))
        ir.async_create_issue(
            hass, DOMAIN, ISSUE_NOTIFY_SERVICE_MISSING, is_fixable=False, is_persistent=False,
            severity=ir.IssueSeverity.WARNING, translation_key=ISSUE_NOTIFY_SERVICE_MISSING,
            translation_placeholders={"count": str(len(missing))},
        )
    else:
        ir.async_delete_issue(hass, DOMAIN, ISSUE_NOTIFY_SERVICE_MISSING)
    return missing


async def async_deliver(
    hass, title: str, message: str, services: list[str], persistent_id: str, phone_message: str | None = None,
) -> dict:
    """HA notification plus each chosen notify service; one failing phone never stops the others."""
    from homeassistant.components import persistent_notification  # noqa: PLC0415

    delivered, skipped = [], []
    persistent_notification.async_create(hass, message, title=title, notification_id=persistent_id)
    delivered.append("persistent_notification")
    for service in services:
        if not hass.services.has_service("notify", service):
            _LOGGER.warning("Automation Analyzer: notify.%s is not available; skipped", service)
            skipped.append(f"notify.{service}")
            continue
        try:
            await hass.services.async_call("notify", service, {"title": title, "message": phone_message or message}, blocking=True)
            delivered.append(f"notify.{service}")
        except Exception as err:  # noqa: BLE001 - one phone must not stop the others
            _LOGGER.warning("Automation Analyzer: could not send to notify.%s: %s", service, err)
            skipped.append(f"notify.{service}")
    return {"delivered": delivered, "skipped": skipped}


async def async_send_test(hass, config: dict) -> dict:
    words = TEXT[language(hass)]
    return await async_deliver(hass, words["test_title"], words["test_message"], config["notify_services"], TEST_NOTIFICATION_ID)


def dismiss(hass) -> None:
    from homeassistant.components import persistent_notification  # noqa: PLC0415

    persistent_notification.async_dismiss(hass, NOTIFICATION_ID)


def notification_store(hass) -> Store:
    return Store(hass, STORE_VERSION, STORE_KEY, private=True, atomic_writes=True)


class ProblemNotifier:
    """Announces automations with a new problem once; one evaluation at a time."""

    def __init__(self, hass, options, store: Store | None = None) -> None:
        self.hass = hass
        self._store = store or notification_store(hass)
        self.config = notification_config(options)
        self._announced: set[str] = set()
        self._lock = asyncio.Lock()

    async def async_load(self) -> None:
        try:
            data = await self._store.async_load()
        except Exception:  # noqa: BLE001 - worst case one problem is announced again
            _LOGGER.warning("Automation Analyzer: notification memory unreadable; starting empty")
            data = None
        self._announced = _clean_memory(data)

    @property
    def announced(self) -> list[str]:
        return sorted(self._announced)

    async def async_evaluate(self, problems: dict[str, Any]) -> bool:
        """Announce new problems of an analysis; never raises. Returns True when sent."""
        try:
            return await self._async_evaluate(problems)
        except Exception:  # noqa: BLE001 - a notification must never break the analysis
            _LOGGER.exception("Automation Analyzer notification check failed")
            return False

    async def _async_evaluate(self, problems: dict[str, Any]) -> bool:
        async with self._lock:
            before = self.announced
            details = None
            if not self.config["enabled"]:
                # Off: nothing is remembered, so turning it on announces what is open then.
                self._announced = set()
                dismiss(self.hass)
                ir.async_delete_issue(self.hass, DOMAIN, ISSUE_NOTIFY_SERVICE_MISSING)
            else:
                update_missing_services_issue(self.hass, self.config["notify_services"])
                details = evaluate(problems, self._announced)
                self._announced = details["active"]
                if not details["active"]:
                    dismiss(self.hass)
                elif not details["new"] and set(details["active"]) != set(before):
                    # Some problems are solved and none is new. The announced
                    # set is kept in the Store, so this also corrects the
                    # notification shown before a reload of the integration.
                    rewrite_quietly(self.hass, NOTIFICATION_ID, *open_texts(details["active"], language(self.hass)))
            if self.announced != before:
                await self._store.async_save({"version": STORE_VERSION, "announced": self.announced})
            if details and details["new"]:
                title, message, phone = texts(details, language(self.hass))
                await async_deliver(self.hass, title, message, self.config["notify_services"], NOTIFICATION_ID, phone)
                return True
            return False
