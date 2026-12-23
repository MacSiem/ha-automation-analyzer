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
announce the same ongoing problem again. Home Assistant forgets its
notifications on a restart: this one is shown again with the problems that are
still open, unless the user closed it, and phones get nothing (5.3.6). When
some problems are solved and none is new, it is rewritten quietly with the
problems that remain. A notification the user closed comes back only with a
new problem. When the trace list could not be read, failed runs are unknown:
they neither announce nor resolve anything.

Renaming an entity is not a new problem: the memory also holds the registry id
of each automation, which a rename does not change. A message for the phones is
stored before it is sent and until every service was called, so a restart in
between sends it afterwards instead of losing it. It expires after PHONE_VALID
(it speaks of the last 24 hours), and earlier when no problem is open any more.

A failed run that was announced stays open while the latest run of that
automation left no trace, but for at most UNSURE_KEPT: not known is not solved,
and a notification must not stay for ever for an automation without traces.

Phones are called in the background, all at the same time and each for at most
SEND_TIMEOUT seconds, so a service that hangs never holds up the analysis.
"""

from __future__ import annotations

import asyncio
from datetime import datetime, timedelta
import logging
from typing import Any

from homeassistant.core import callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util, uuid as uuid_util

from .const import DOMAIN
from .damaged_store import DiskStore, FileChangedError, async_load_or_set_aside, async_save_confirmed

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
SEND_TIMEOUT = 30
RESUME_WAIT = 600
PHONE_VALID = UNSURE_KEPT = timedelta(hours=24)
# hass.data mark: our notification is on screen since this start of Home Assistant.
SHOWN = f"{DOMAIN}_notification_shown"
# hass.data: {message id: True once sent} of the messages taken since this start,
# and the notifier in use. A reload of the integration must not send one twice.
SENDING = f"{DOMAIN}_notify_sending"
NOTIFIER = f"{DOMAIN}_notifier"

TEXT = {
    "en": {
        "title": "Automation Analyzer: {new} {new_noun} with a new problem",
        "message": (
            "{new} {new_noun} {new_has} a new problem ({errors} with a failed run in the last 24 hours, "
            "{unavailable} unavailable); {total} {total_noun} {total_has} a problem now.\n\n"
            "What to do: an administrator opens {open} to see which automations "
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
            "{unavailable} unavailable).{solved}\n\n"
            "What to do: an administrator opens {open} to see which automations "
            "they are, then opens the automation in Settings → Automations & scenes. For a failed run, "
            "Traces (top right) shows the step that failed. An unavailable automation usually has an error "
            "in its configuration or uses an integration that did not load; Settings → System → Logs shows "
            "the cause.\n\n"
            "This notification disappears by itself when no automation has a problem."),
        "solved": " Some of the problems reported earlier are solved.",
        "panel": "Automation Analyzer in the sidebar",
        "card": "the Automation Analyzer card on a dashboard",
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
            "Co zrobić: administrator otwiera {open}, aby zobaczyć, które to "
            "automatyzacje, a potem otwiera automatyzację w menu Ustawienia → Automatyzacje oraz sceny. Przy nieudanym "
            "uruchomieniu Ślady (prawy górny róg) pokazują krok, który się nie udał. Niedostępna automatyzacja "
            "ma zwykle błąd w konfiguracji albo używa integracji, która się nie wczytała; przyczynę pokazuje "
            "menu Ustawienia → System → Logi.\n\n"
            "To powiadomienie zniknie samo, gdy żadna automatyzacja nie będzie mieć problemu."),
        "phone": (
            "Automatyzacje z nowym problemem: {new}; razem automatyzacji z problemem teraz: {total}.\n\n{items}\n\n"
            "Co zrobić: otwórz automatyzację w menu Ustawienia → Automatyzacje oraz sceny i sprawdź jej Ślady; przy "
            "niedostępnej automatyzacji sprawdź menu Ustawienia → System → Logi."),
        "title_open": "Automation Analyzer: automatyzacje z problemem ({total})",
        "message_open": (
            "Automatyzacje z problemem teraz: {total} (nieudane uruchomienie w ostatnich 24 godzinach: {errors}, "
            "niedostępne: {unavailable}).{solved}\n\n"
            "Co zrobić: administrator otwiera {open}, aby zobaczyć, które to "
            "automatyzacje, a potem otwiera automatyzację w menu Ustawienia → Automatyzacje oraz sceny. Przy nieudanym "
            "uruchomieniu Ślady (prawy górny róg) pokazują krok, który się nie udał. Niedostępna automatyzacja "
            "ma zwykle błąd w konfiguracji albo używa integracji, która się nie wczytała; przyczynę pokazuje "
            "menu Ustawienia → System → Logi.\n\n"
            "To powiadomienie zniknie samo, gdy żadna automatyzacja nie będzie mieć problemu."),
        "solved": " Część zgłoszonych wcześniej problemów jest już rozwiązana.",
        "panel": "Automation Analyzer w pasku bocznym",
        "card": "kartę Automation Analyzer na pulpicie",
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
    while the trace list is unreadable, and those of the ``unsure`` automations
    (unknown is not resolved).
    """
    current: dict[str, str] = {}
    for kind, field in (("error", "errors"), ("unavailable", "unavailable")):
        for entity_id, name in (problems.get(field) or {}).items():
            current[f"{kind}:{entity_id}"] = name
    unsure = problems.get("unsure") or ()
    kept = {key for key in announced if key.startswith("error:") and key.partition(":")[2] in unsure}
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


def texts(details: dict[str, Any], lang: str, *, panel: bool = True) -> tuple[str, str, str]:
    """Title, the Home Assistant message (counts only) and the phone message (with names)."""
    words = TEXT[lang]
    new = details["new"]
    lines = [f"- {details['names'][key]} — {words[key.partition(':')[0]]}" for key in new[:MAX_LISTED]]
    if len(new) > MAX_LISTED:
        lines.append(words["more"].format(count=len(new) - MAX_LISTED))
    count = len({key.partition(":")[2] for key in new})
    kinds = [key.partition(":")[0] for key in new]
    values = {"new": count, "total": details["total"], "items": "\n".join(lines),
              "errors": kinds.count("error"), "unavailable": kinds.count("unavailable"),
              "open": words["panel" if panel else "card"]}
    values = _counted(values)
    return words["title"].format(**values), words["message"].format(**values), words["phone"].format(**values)


def open_texts(active: set[str], lang: str, *, panel: bool = True, solved: bool = False) -> tuple[str, str]:
    """Title and Home Assistant message (counts only) for the problems still open."""
    words = TEXT[lang]
    kinds = [key.partition(":")[0] for key in active]
    values = {"total": len({key.partition(":")[2] for key in active}),
              "errors": kinds.count("error"), "unavailable": kinds.count("unavailable"),
              "open": words["panel" if panel else "card"]}
    values = {**_counted(values), "solved": words["solved"] if solved else ""}
    return words["title_open"].format(**values), words["message_open"].format(**values)


def _persistent():
    from homeassistant.components import persistent_notification  # noqa: PLC0415

    return persistent_notification


def _on_screen(hass) -> bool:
    try:
        return NOTIFICATION_ID in _persistent()._async_get_or_create_notifications(hass)
    except Exception:  # noqa: BLE001 - internal helper; without it nothing counts as closed
        return True


def _show(hass, title: str, message: str) -> None:
    hass.data[SHOWN] = True
    _persistent().async_create(hass, message, title=title, notification_id=NOTIFICATION_ID)


def dismiss(hass) -> None:
    """Take the notification down. The mark goes first: this is not the user closing it."""
    hass.data.pop(SHOWN, None)
    _persistent().async_dismiss(hass, NOTIFICATION_ID)


def _keys(value: Any) -> set[str]:
    return {item for item in value if isinstance(item, str) and item.partition(":")[0] in KINDS
            and item.partition(":")[2]} if isinstance(value, list) else set()


def _valid_memory(data: Any) -> bool:
    return isinstance(data, dict) and data.get("version") == STORE_VERSION and isinstance(data.get("announced"), list)


def _clean_ids(data: Any) -> dict[str, str]:
    """{entity_id: registry id} from the stored memory; absent before 5.3.6."""
    ids = data.get("ids") if _valid_memory(data) else None
    return {key: value for key, value in ids.items()
            if isinstance(key, str) and isinstance(value, str)} if isinstance(ids, dict) else {}


def _still_valid(item: dict[str, Any]) -> bool:
    """Whether a waiting message is at most PHONE_VALID old (also after a change of the clock)."""
    at = dt_util.parse_datetime(item["at"]) if isinstance(item.get("at"), str) else None
    return at is not None and at.tzinfo is not None and abs(dt_util.utcnow() - at) <= PHONE_VALID


def _clean_pending(data: Any) -> list[dict[str, Any]]:
    """Messages for phones that were stored but not sent to every service yet."""
    pending = data.get("pending") if _valid_memory(data) else None
    return [{"id": item["id"], "at": item["at"], "title": item["title"], "message": item["message"],
             "services": [name for name in item["services"] if isinstance(name, str)]}
            for item in (pending if isinstance(pending, list) else [])
            if isinstance(item, dict) and isinstance(item.get("services"), list)
            and all(isinstance(item.get(key), str) for key in ("id", "at", "title", "message"))]


def _clean_memory(data: Any) -> tuple[set[str], set[str]]:
    """(announced, closed by the user) from the stored memory.

    {"version": 1, "announced": ["error:automation.x", ...]} and, only when the
    notification was closed, "dismissed" in the same form (5.3.6).
    """
    if not _valid_memory(data):
        return set(), set()
    announced = _keys(data["announced"])
    return announced, _keys(data.get("dismissed")) & announced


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


async def _async_call(hass, service: str, title: str, message: str) -> str | None:
    """None when the service took the message, otherwise what went wrong."""
    try:
        async with asyncio.timeout(SEND_TIMEOUT):
            await hass.services.async_call("notify", service, {"title": title, "message": message}, blocking=True)
    except TimeoutError:
        return "no answer"
    except Exception as err:  # noqa: BLE001 - one phone must not stop the others
        return str(err) or type(err).__name__
    return None


async def _async_send(hass, title: str, message: str, services: list[str], message_id: str | None = None) -> None:
    """Every chosen notify service at the same time; one failing phone never stops the others."""
    names = []
    for service in services:
        if hass.services.has_service("notify", service):
            names.append(service)
        else:
            _LOGGER.warning("Automation Analyzer: notify.%s is not available; skipped", service)
    errors = await asyncio.gather(*(_async_call(hass, name, title, message) for name in names))
    for name, error in zip(names, errors):
        if error is not None:
            _LOGGER.warning("Automation Analyzer: could not send to notify.%s: %s", name, error)
    if message_id is not None:
        hass.data[SENDING][message_id] = True
        # The integration may have been reloaded meanwhile: the notifier in use now.
        if (notifier := hass.data.get(NOTIFIER)) is not None:
            await notifier.async_sent()


@callback
def async_send_to_phones(
    hass, title: str, message: str, services: list[str], message_id: str | None = None,
) -> None:
    """Start sending and return at once; the analysis and the options never wait for a phone."""
    if services or message_id is not None:
        hass.async_create_background_task(_async_send(hass, title, message, services, message_id), f"{DOMAIN}_notify")


@callback
def async_send_test(hass, config: dict) -> None:
    words = TEXT[language(hass)]
    title, message = words["test_title"], words["test_message"]
    _persistent().async_create(hass, message, title=title, notification_id=TEST_NOTIFICATION_ID)
    async_send_to_phones(hass, title, message, config["notify_services"])


def notification_store(hass) -> Store:
    return DiskStore(hass, STORE_VERSION, STORE_KEY, private=True, atomic_writes=True)


class ProblemNotifier:
    """Announces automations with a new problem once; one evaluation at a time."""

    def __init__(self, hass, options, store: Store | None = None, *, panel: bool = True) -> None:
        self.hass = hass
        self._store = store or notification_store(hass)
        self._panel = panel
        self.config = notification_config(options)
        self._announced: set[str] = set()
        # Problems on a notification the user closed; shown again only with a new one.
        self._dismissed: set[str] = set()
        # {entity_id: registry id} of the announced automations.
        self._ids: dict[str, str] = {}
        # Messages for the phones that are not sent yet.
        self._pending: list[dict[str, Any]] = []
        # {entity_id of an announced failed run: since when its runs leave no trace}.
        self._unsure: dict[str, datetime] = {}
        # A message a restart came before waits this long for its phones to register.
        self._wait_until = 0.0
        self._saved: Any = None
        self._save_failed = False
        self._active = True
        self._unsubscribe = None
        self._lock, self._save_lock = asyncio.Lock(), asyncio.Lock()

    async def async_load(self) -> None:
        self.hass.data[NOTIFIER] = self
        async with self._save_lock:
            await self._async_adopt()

    async def _async_adopt(self) -> None:
        """Take over a memory on the disk that is not the one last read or saved.

        A file can be put back from a backup at any time while Home Assistant
        runs; without this the next save would replace it and problems it knows
        would be announced. An unusable file is kept as a copy.
        """
        stored = await async_load_or_set_aside(self.hass, self._store, _valid_memory)
        if stored == self._saved:
            return
        self._saved = stored
        announced, dismissed = _clean_memory(self._saved)
        self._dismissed |= dismissed - self._announced
        self._announced |= announced
        self._ids = {**_clean_ids(stored), **self._ids}
        known = {item["id"] for item in self._pending} | {
            key for key, sent in self.hass.data.get(SENDING, {}).items() if sent}
        resumed = [item for item in _clean_pending(stored) if item["id"] not in known]
        self._pending += resumed
        if resumed:
            self._wait_until = self.hass.loop.time() + RESUME_WAIT
        self._follow_renames()

    def _follow_renames(self) -> None:
        """Move what is remembered to the entity's present name, and note the registry ids."""
        registry = er.async_get(self.hass)
        moved = {}
        for entity_id, registry_id in self._ids.items():
            entry = registry.entities.get_entry(registry_id)
            if entry is not None and entry.entity_id != entity_id:
                moved[entity_id] = entry.entity_id

        def present(keys: set[str]) -> set[str]:
            parts = (key.partition(":") for key in keys)
            return {f"{kind}:{moved.get(entity_id, entity_id)}" for kind, _, entity_id in parts}

        if moved:
            self._announced, self._dismissed = present(self._announced), present(self._dismissed)
        self._note_ids()

    def _note_ids(self) -> None:
        registry = er.async_get(self.hass)
        entities = {key.partition(":")[2] for key in self._announced}
        entries = ((entity_id, registry.async_get(entity_id)) for entity_id in sorted(entities))
        self._ids = {entity_id: entry.id for entity_id, entry in entries if entry is not None}

    def _drop_outdated(self) -> None:
        """Waiting messages that are too old, or whose problems are all solved, are not sent."""
        taken = self.hass.data.get(SENDING, {})
        kept = [item for item in self._pending if item["id"] in taken or (self._announced and _still_valid(item))]
        if len(kept) < len(self._pending):
            _LOGGER.info("Automation Analyzer: %s outdated phone message(s) not sent", len(self._pending) - len(kept))
        self._pending = kept

    def _limit_unsure(self, problems: dict[str, Any]) -> dict[str, Any]:
        """The same problems; an automation is unsure for at most UNSURE_KEPT."""
        now = dt_util.utcnow()
        self._unsure = {entity_id: self._unsure.get(entity_id, now) for entity_id in problems.get("unsure") or ()
                        if f"error:{entity_id}" in self._announced or entity_id in self._unsure}
        return {**problems, "unsure": {entity_id for entity_id, since in self._unsure.items() if now - since < UNSURE_KEPT}}

    async def async_sent(self) -> None:
        """Forget the messages every service was called with."""
        sent = self.hass.data.get(SENDING, {})
        self._pending = [item for item in self._pending if not sent.get(item["id"])]
        await self._save()

    @callback
    def _send_pending(self) -> None:
        """Send what is waiting: a new message, or one a restart came before."""
        taken = self.hass.data.setdefault(SENDING, {})
        for item in self._pending:
            if item["id"] not in taken:
                services = [name for name in item["services"] if name in self.config["notify_services"]]
                if self.hass.loop.time() < self._wait_until and missing_services(self.hass, services):
                    continue
                taken[item["id"]] = False
                async_send_to_phones(self.hass, item["title"], item["message"], services, item["id"])

    @callback
    def async_listen(self) -> None:
        """Notice when the user closes the notification, so a restart does not bring it back."""

        @callback
        def _changed(update_type, notifications) -> None:
            if (getattr(update_type, "value", update_type) == "removed"
                    and NOTIFICATION_ID in notifications and self._closed()):
                # At once: a restart may come before the next analysis.
                self.hass.async_create_task(self._save(), f"{DOMAIN}_notification_closed")

        self._unsubscribe = _persistent().async_register_callback(self.hass, _changed)

    async def async_stop(self) -> None:
        """Unloaded: nothing is shown or stored any more once this returns."""
        self._active = False
        if self.hass.data.get(NOTIFIER) is self:
            self.hass.data.pop(NOTIFIER)
        if self._unsubscribe is not None:
            self._unsubscribe()
            self._unsubscribe = None
        async with self._lock, self._save_lock:
            pass

    def _closed(self) -> bool:
        """True when our notification was on screen and somebody closed it."""
        if SHOWN not in self.hass.data or self.hass.is_stopping:
            return False
        self.hass.data.pop(SHOWN)
        self._dismissed = set(self._announced)
        return True

    @property
    def announced(self) -> list[str]:
        return sorted(self._announced)

    async def _save(self) -> None:
        async with self._save_lock:
            for _attempt in range(3):
                memory: dict[str, Any] = {"version": STORE_VERSION, "announced": self.announced}
                if self._dismissed:
                    memory["dismissed"] = sorted(self._dismissed)
                if self._ids:
                    memory["ids"] = dict(self._ids)
                if self._pending:
                    memory["pending"] = [dict(item) for item in self._pending]
                if not self._active or memory == self._saved or (self._saved is None and not self._announced):
                    return
                try:
                    await async_save_confirmed(self._store, memory, self._saved)
                except FileChangedError:
                    # Another file is there: use it or keep a copy, then save both together.
                    await self._async_adopt()
                    error = None
                except Exception as err:  # noqa: BLE001 - e.g. a full disk; the message matters more
                    error = err
                    break
                else:
                    self._saved, self._save_failed = memory, False
                    return
            # Not counted as saved: every analysis tries again. Logged once.
            if not self._save_failed:
                _LOGGER.warning("Automation Analyzer: notification memory could not be stored (%s); "
                                "the next analysis tries again", error or "the file there cannot be replaced")
            self._save_failed = True

    async def async_evaluate(self, problems: dict[str, Any]) -> bool:
        """Announce new problems of an analysis; never raises. Returns True when announced."""
        try:
            return await self._async_evaluate(problems)
        except Exception:  # noqa: BLE001 - a notification must never break the analysis
            _LOGGER.exception("Automation Analyzer notification check failed")
            return False

    async def _async_evaluate(self, problems: dict[str, Any]) -> bool:
        async with self._lock:
            if not self._active:
                return False
            if not self.config["enabled"]:
                # Off: nothing is remembered, so turning it on announces what is open then.
                self._announced, self._dismissed, self._ids, self._pending = set(), set(), {}, []
                dismiss(self.hass)
                ir.async_delete_issue(self.hass, DOMAIN, ISSUE_NOTIFY_SERVICE_MISSING)
                await self._save()
                return False
            update_missing_services_issue(self.hass, self.config["notify_services"])
            if not _on_screen(self.hass):
                self._closed()  # closed while the integration was reloading
            self._follow_renames()
            known, problems = problems, self._limit_unsure(problems)
            details = evaluate(problems, self._announced)
            if details["active"] != self._announced:
                # Something is about to be announced or saved: first what the disk knows.
                async with self._save_lock:
                    await self._async_adopt()
                details = evaluate(self._limit_unsure(known), self._announced)
            before = set(self._announced)
            active = details["active"]
            self._announced = active
            self._dismissed &= active
            lang = language(self.hass)
            self._note_ids()
            if details["new"]:
                title, message, phone = texts(details, lang, panel=self._panel)
                _show(self.hass, title, message)
                if self.config["notify_services"]:
                    self._pending.append({"id": uuid_util.random_uuid_hex(), "at": dt_util.utcnow().isoformat(), "title": title, "message": phone,
                                          "services": list(self.config["notify_services"])})
            elif self._dismissed == active:
                # Nothing is left, or only problems the user has closed before.
                dismiss(self.hass)
            elif SHOWN not in self.hass.data or active != before:
                # Back after a restart, or some problems are solved and none is new.
                _show(self.hass, *open_texts(active, lang, panel=self._panel, solved=bool(before - active)))
            self._drop_outdated()
            await self._save()
            self._drop_outdated()  # saving may have taken over a file put back meanwhile
            self._send_pending()
            return bool(details["new"])
