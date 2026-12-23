// 5.3.6: text, links and button labels have at least 4.5:1 on the card and on
// their own tint, in Home Assistant's light and dark default theme.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../ha-automation-analyzer.js', import.meta.url), 'utf8');
const block = name => source.match(new RegExp(`const ${name} = \`([\\s\\S]*?)\`;`))?.[1] || '';
const css = block('_AA_READABLE_CSS_V536'), results = block('_AA_RESULT_CSS_V536');
const hex = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16));
const lum = c => c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const mix = (top, alpha, back) => top.map((v, i) => v * alpha + back[i] * (1 - alpha));
const LIGHT = { card: hex('#ffffff'), page: hex('#fafafa'), text: hex('#212121'), secondary: hex('#727272') };
const DARK = { card: hex('#1c1c1c'), page: hex('#111111'), text: hex('#e1e1e1'), secondary: hex('#9b9b9b') };
const token = (name, dark) => { const values = [...css.matchAll(new RegExp(`--${name}:(#[0-9a-f]{6})`, 'g'))]; assert.ok(values.length, name); return hex((dark ? values[1] ?? values[0] : values[0])[1]); };
const readable = (color, back, label) => assert.ok(ratio(color, back) >= 4.5, `${label}: ${ratio(color, back).toFixed(2)}`);

test('links, tabs and errors are readable on the card and on their own tint in both themes', () => {
  for (const [dark, theme] of [[false, LIGHT], [true, DARK]]) for (const back of [theme.card, theme.page]) {
    const tint = hex(dark ? '#818cf8' : '#3b82f6');
    for (const on of [back, mix(tint, 0.12, back)]) { readable(token('aa-link', dark), on, 'link'); readable(theme.text, on, 'text'); }
    readable(token('aa-error-ink', dark), mix(hex(dark ? '#f87171' : '#ef4444'), 0.12, back), 'error');
    readable(theme.secondary, back, 'secondary');
  }
});

test('white labels sit on a fill with at least 4.5:1', () => {
  readable(hex('#ffffff'), token('aa-fill'), 'button');
  for (const kind of ['excellent', 'good', 'poor']) readable(hex('#ffffff'), hex(css.match(new RegExp(`\\.health-circle\\.${kind} \\{ background:(#[0-9a-f]{6})`))[1]), kind);
});

test('status labels, the intro headline and its numbers are readable in the light theme', () => {
  for (const kind of ['success', 'partial', 'unconfirmed', 'error']) {
    const color = hex(results.match(new RegExp(`--${kind}\\{color:(#[0-9a-f]{6})\\}`))[1]);
    readable(color, mix(color, 0.1, mix(hex('#ef4444'), 0.1, LIGHT.card)), kind);
  }
  const back = mix(hex('#6366f1'), 0.08, LIGHT.page);
  for (const stop of css.match(/intro-headline \{ background:linear-gradient\(135deg,(#[0-9a-f]{6}),(#[0-9a-f]{6})\)/).slice(1)) readable(hex(stop), back, stop);
  readable(hex(css.match(/li::before \{ color:(#[0-9a-f]{6})/)[1]), LIGHT.card, 'step number');
});

test('labels on tinted tiles use the tile\'s text colour', () => {
  for (const [kind, light, back, dark, tint] of [['warn', '#92400e', '#fef3c7', '#fbbf24', '#f59e0b'], ['error', '#991b1b', '#fee2e2', '#f87171', '#ef4444'],
    ['info', '#1e40af', '#dbeafe', '#60a5fa', '#3b82f6'], ['stale', '#6b21a8', '#f3e8ff', '#a78bfa', '#8b5cf6']]) {
    assert.match(css, new RegExp(`\\.opt-stat\\.${kind} \\.opt-stat-label \\{ color:var\\(--aa-${kind}-text,${light}\\); \\}`));
    readable(hex(light), hex(back), kind); readable(hex(dark), mix(hex(tint), 0.15, DARK.card), `${kind} dark`);
  }
});

test('the narrow number of a small card is readable in every state colour', () => {
  const share = Number(source.match(/\.aa-v-short\{[^}]*color-mix\(in srgb,var\(--hat-l-state\) (\d+)%/)[1]) / 100;
  for (const state of ['#43a047', '#ffa600', '#db4437', '#727272'].map(hex)) for (const theme of [LIGHT, DARK]) {
    readable(mix(state, share, theme.text), mix(state, 0.12, theme.card), 'narrow number');
  }
});

test('selection lists keep a readable arrow in the dark theme', () => {
  const rule = css.match(/:host\(\.bento-dark\) \.filter-bar select,[^{]*\.page-size-select,[^{]*\.tl-select-bar select \{([^}]*)\}/)?.[1] || '';
  const fill = rule.match(/fill='%23([0-9a-f]{6})'/)?.[1];
  assert.ok(fill && /!important/.test(rule), 'the arrow survives the dark background');
  readable(hex(`#${fill}`), DARK.card, 'arrow');
});
