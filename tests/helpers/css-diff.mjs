// 5.3.5 (V8): proof that a render keeps its markup byte for byte while the
// stylesheet only lost rules that match no element (dead shared CSS). No rule
// is added, reordered or changed; a removed @keyframes is named nowhere else.
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

export function splitStyles(html) {
  const parts = html.split(/<\/?style>/);
  assert.equal(parts.length % 2, 1, 'balanced <style> blocks');
  return { markup: parts.filter((_, i) => i % 2 === 0).join('<!--style-->'), css: parts.filter((_, i) => i % 2 === 1).join('\n') };
}

export function cssRules(css) {
  return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(m => ({ parts: splitSelector(m[1].trim()), body: m[2].replace(/\s+/g, ' ').trim() }));
}

export function splitSelector(selector) {
  const parts = []; let depth = 0, current = '';
  for (const ch of selector) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { parts.push(current.trim()); current = ''; } else current += ch;
  }
  parts.push(current.trim());
  return parts.filter(Boolean);
}

const keyframes = css => new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(m => m[1]));

// Conservative: host conditions and pseudo-classes are dropped, so a selector
// counts as used when any element could match it in some state.
export function plainSelector(selector) {
  return selector.replace(/:host\([^)]*\)/g, ' ').replace(/:host/g, ' ')
    .replace(/::?[a-z-]+(\((?:[^()]|\([^()]*\))*\))?/gi, '').replace(/\s*>\s*$/, '').trim();
}

export function selectorMatches(root, selector) {
  const plain = plainSelector(selector);
  if (!plain || /^(from|to|[\d.]+%)$/.test(plain)) return false;
  return root.querySelectorAll(plain).length > 0;
}

export function assertOnlyUnusedCssRemoved(beforeHtml, afterHtml, label) {
  const a = splitStyles(beforeHtml), b = splitStyles(afterHtml);
  assert.equal(b.markup, a.markup, `${label}: markup unchanged`);
  const oldRules = cssRules(a.css), newRules = cssRules(b.css);
  const dom = new JSDOM(`<!doctype html><body>${a.markup}</body>`);
  const used = part => selectorMatches(dom.window.document, part);
  let cursor = 0;
  try {
    for (const rule of newRules) {
      const index = oldRules.findIndex((old, i) => i >= cursor && old.body === rule.body && rule.parts.every(p => old.parts.includes(p)));
      assert.ok(index >= 0, `${label}: unchanged rule order and content: ${rule.parts.join(', ')}`);
      for (const old of oldRules.slice(cursor, index)) for (const part of old.parts) assert.equal(used(part), false, `${label}: removed rule is used: ${part}`);
      for (const part of oldRules[index].parts.filter(p => !rule.parts.includes(p))) assert.equal(used(part), false, `${label}: removed selector is used: ${part}`);
      cursor = index + 1;
    }
    for (const old of oldRules.slice(cursor)) for (const part of old.parts) assert.equal(used(part), false, `${label}: removed rule is used: ${part}`);
  } finally { dom.window.close(); }
  const kept = keyframes(b.css);
  for (const name of keyframes(a.css)) {
    if (!kept.has(name)) assert.doesNotMatch(b.css, new RegExp(`\\b${name}\\b`), `${label}: removed @keyframes ${name} is not used`);
  }
  return { removedBytes: a.css.length - b.css.length };
}
