// 5.3.1: the full card reads better on a phone. Run times show as people say
// them in the Home Assistant number format (milliseconds only below one
// second), and in a narrow card the search field takes its own row, so its
// placeholder is never cut.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createShell, createHassFixture, flushTurns, waitFor } from './helpers/ha-shell.mjs';

async function loaded(t, { language = 'en', numberFormat = 'language' } = {}) {
  const shell = createShell();
  t.after(() => shell.dispose());
  const hass = createHassFixture({ label: 'slow_rule', friendlyName: 'Slow rule', lastTriggered: '2026-08-31T09:00:00.000Z' });
  hass.language = language;
  hass.locale = { language, number_format: numberFormat, time_format: '24' };
  const card = shell.mount(hass, { show_support: false });
  await waitFor(() => !card._loadingInProgress && card.automationStats.size === 1, 'load');
  await flushTurns();
  return { shell, card, hass };
}

const rowTime = (card, ms) => {
  const stats = [...card.automationStats.values()][0];
  stats.avgExecutionTime = ms;
  card._aaRenderedTemplateV52 = null;
  card.render();
  const detail = [...card.shadowRoot.querySelectorAll('.auto-item-full .auto-detail')].find(node => /time|czas/i.test(node.textContent));
  return detail?.textContent;
};

test('average run time: milliseconds below one second, then seconds, minutes and hours (English)', async t => {
  const { card } = await loaded(t);
  assert.equal(rowTime(card, 38068), 'Average time: 38.1 s');
  assert.equal(rowTime(card, 850), 'Average time: 850 ms');
  assert.equal(rowTime(card, 0), 'Average time: 0 ms');
  assert.equal(rowTime(card, 999.6), 'Average time: 1.0 s');
  assert.equal(rowTime(card, 1212), 'Average time: 1.2 s');
  assert.equal(rowTime(card, 59960), 'Average time: 1 min');
  assert.equal(rowTime(card, 125000), 'Average time: 2 min 5 s');
  assert.equal(rowTime(card, 3720000), 'Average time: 1 h 2 min');
  assert.doesNotMatch(card.shadowRoot.innerHTML, /\d{4,}ms/);
});

test('average run time follows the Home Assistant language and number format', async t => {
  const pl = await loaded(t, { language: 'pl' });
  assert.equal(rowTime(pl.card, 38068), 'Średni czas: 38,1 s');
  assert.equal(rowTime(pl.card, 850), 'Średni czas: 850 ms');
  const plDot = await loaded(t, { language: 'pl', numberFormat: 'comma_decimal' });
  assert.equal(rowTime(plDot.card, 38068), 'Średni czas: 38.1 s');
  const enComma = await loaded(t, { numberFormat: 'decimal_comma' });
  assert.equal(rowTime(enComma.card, 38068), 'Average time: 38,1 s');
});

test('the Performance average and the slow automations use the same format', async t => {
  const { card } = await loaded(t, { language: 'pl' });
  card.executionTimes = [38068, 38068];
  card.setActiveTab('performance');
  const values = [...card.shadowRoot.querySelectorAll('.stat')].map(node => [node.querySelector('.stat-label')?.textContent, node.querySelector('.stat-value')?.textContent]);
  assert.deepEqual(values.find(([label]) => /zachowanego/.test(label)), ['Śr. zachowanego wykonania', '38,1 s']);
});

test('in a narrow card the search field takes its own row and keeps its whole placeholder', async t => {
  for (const [language, placeholder] of [['en', 'Search automations…'], ['pl', 'Szukaj automatyzacji…']]) {
    const { card } = await loaded(t, { language });
    const input = card.shadowRoot.getElementById('aa-filter-input');
    assert.equal(input.getAttribute('placeholder'), placeholder, 'the text is not shortened');
    const css = [...card.shadowRoot.querySelectorAll('style')].map(style => style.textContent).join('\n');
    assert.match(css, /@container \(max-width: 500px\) \{\s*\.filter-bar input\[type="text"\] \{ flex:1 1 100%; min-width:0; \}\s*\}/);
    assert.match(css, /:host \{ container-type: inline-size; \}/, 'the card is the size container');
  }
});
