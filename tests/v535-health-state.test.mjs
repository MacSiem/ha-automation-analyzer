// AA-SCN-1 / AA-SCN-2 (scenario matrix 20.12): the health tile never shows a
// number it cannot stand behind.
// 1. No automations: neutral "—" and "no automations to rate", not a red 0.
// 2. An administrator whose trace read failed: neutral "—" and "temporarily
//    unavailable", not the score computed from states alone (74 "Dobry").
// 3. A loaded or empty-but-valid trace read, and the household role (which
//    never reads traces), keep the number.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createShell, createHassFixture, flushTurns, waitFor } from './helpers/ha-shell.mjs';

async function mount(t, { language = 'en', admin = true } = {}) {
  const shell = createShell();
  t.after(() => shell.dispose());
  const hass = createHassFixture({ label: 'health' });
  hass.language = language;
  if (!admin) hass.user = { id: 'qa-household', name: 'Household', is_admin: false, is_owner: false };
  const card = shell.mount(hass, { auto_refresh: false, show_support: false });
  await waitFor(() => !card._loadingInProgress && card.automationStats.size > 0, 'card loaded');
  await flushTurns();
  return card;
}

const tile = card => {
  const root = card.shadowRoot;
  return {
    circle: root.querySelector('.health-circle'),
    labels: Array.from(root.querySelectorAll('.health-label')).map(node => node.textContent.trim()),
  };
};

test('no automations: neutral dash and a plain message in PL and EN, never 0', async t => {
  for (const [language, title, hint] of [['en', 'No automations to rate', /at least one automation/], ['pl', 'Brak automatyzacji do oceny', /co najmniej jedna automatyzacja/]]) {
    const card = await mount(t, { language });
    assert.equal(card._calculateHealthScore() === null, false, 'fixture starts with automations');
    card.automationStats.clear();
    card.disabledAutomations = [];
    card.unavailableAutomations = [];
    card.failedAutomations.clear();
    assert.equal(card._calculateHealthScore(), null, 'no automations: no score');
    card.render();
    const { circle, labels } = tile(card);
    assert.equal(circle.textContent.trim(), '—');
    assert.ok(circle.classList.contains('neutral'));
    assert.ok(!circle.classList.contains('poor'), 'not the red state');
    assert.equal(labels[0], title);
    assert.match(labels[1], hint);
    assert.doesNotMatch(card.shadowRoot.textContent, /NaN|undefined/);
  }
});

test('administrator trace read failed: neutral dash and "temporarily unavailable", not the state-only score', async t => {
  for (const [language, title] of [['en', 'Score temporarily unavailable'], ['pl', 'Ocena chwilowo niedostępna']]) {
    const card = await mount(t, { language });
    const before = tile(card).circle.textContent.trim();
    assert.match(before, /^\d+$/, 'with no trace result yet the card still shows the state-based number');
    card._traceStatsCapability = { status: 'unavailable', source: 'ha_automation_analyzer/summary' };
    card.render();
    const { circle, labels } = tile(card);
    assert.equal(circle.textContent.trim(), '—');
    assert.ok(circle.classList.contains('neutral'));
    assert.equal(labels[0], title);
    assert.doesNotMatch(card.shadowRoot.textContent, /NaN|undefined/);
    // A later good read brings the number back.
    card._traceStatsCapability = { status: 'no_data', data: { summary: null } };
    card.render();
    assert.equal(tile(card).circle.textContent.trim(), '—', '5.3.6: no run at all is nothing to rate');
    card.automationStats.get('automation.health').traceCount = 1;
    card.render();
    assert.match(tile(card).circle.textContent.trim(), /^\d+$/);
  }
});

test('household never reads traces: it keeps the state-based number', async t => {
  const card = await mount(t, { admin: false });
  card._traceStatsCapability = { status: 'permission_denied' };
  card.render();
  assert.match(tile(card).circle.textContent.trim(), /^\d+$/);
  assert.equal(card._healthAssessment().kind, 'ok');
});
