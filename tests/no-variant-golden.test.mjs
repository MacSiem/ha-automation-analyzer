// A card configured without `variant` (the full card, including legacy
// `compact: true`) renders exactly as Automation Analyzer 5.3.0. The golden
// file was written from the released 5.3.0 card (aa75faa) by
// tests/helpers/no-variant-render.mjs with a stopped clock and a pinned time
// zone; the version string is the only part replaced. Style blocks added after
// 5.3.0 are named in ADDED_CSS and removed from the current render before comparing.
// Since 5.3.5 unused CSS rules may be missing (tests/helpers/css-diff.mjs).
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { renderNoVariant } from './helpers/no-variant-render.mjs';
import { assertOnlyUnusedCssRemoved } from './helpers/css-diff.mjs';

const golden = JSON.parse(readFileSync(new URL('./fixtures/no-variant-render-5.3.0.json', import.meta.url), 'utf8'));
const SOURCES = ['ha-automation-analyzer.js', 'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js'];
// 5.3.1: the search field takes its own row in a narrow card.
const ADDED_CSS = ['_AA_FILTER_CSS_V531', '_AA_TAB_ROW_CSS'];

for (const file of SOURCES) {
  test(`${file}: cards without variant render byte for byte as 5.3.0 (DOM, grid and card size)`, async () => {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    const added = ADDED_CSS.map(name => {
      const css = source.match(new RegExp(`const ${name} = \`([\\s\\S]*?)\`;`))?.[1];
      assert.ok(css, `${name} is defined`);
      return css;
    });
    const now = await renderNoVariant(source);
    assert.deepEqual(now.map(row => row.name), golden.map(row => row.name));
    for (const [index, expected] of golden.entries()) {
      let html = now[index].html;
      for (const css of added) {
        assert.ok(html.includes(css), `${expected.name}: ${css.slice(0, 40)}… is part of the full card`);
        html = html.split(css).join('');
      }
      assert.deepEqual(now[index].grid, expected.grid, expected.name);
      assert.equal(now[index].size, expected.size, expected.name);
      // The snapshot read time intentionally follows the profile instead of raw ISO.
      const normalizeReadTime = value => value.replace(/(<p class="aa-chart-source">[^<]*<br>[^<]* · (?:Read|Odczyt): )[^<]*/g, '$1<profile time>');
      // 5.3.5 (V8): the markup stays byte for byte; the stylesheet may only lose
      // rules that match no element of the render (dead shared CSS).
      assertOnlyUnusedCssRemoved(normalizeReadTime(expected.html), normalizeReadTime(html), expected.name);
    }
  });
}
