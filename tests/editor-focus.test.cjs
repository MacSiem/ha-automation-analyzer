const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

// The visual editor is Home Assistant's own ha-form (5.3.0). Exercise both
// distributed copies through their registered, connected editor. ha-form is not
// defined in JSDOM, so the form element is driven through its documented
// properties (data, schema, computeLabel) and its value-changed event.
const plain = value => JSON.parse(JSON.stringify(value));

for (const source of [
  'ha-automation-analyzer.js',
  'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js',
]) {
  function fixture(config = {
    type: 'custom:ha-automation-analyzer', title: 'Before', show_support: false,
    future_setting: { enabled: true, names: ['retained'] },
  }) {
    const dom = new JSDOM('<!doctype html><body><button id="outside">Outside</button></body>', {
      runScripts: 'dangerously', url: 'http://qa.invalid/',
      pretendToBeVisual: true, virtualConsole: new VirtualConsole(),
    });
    dom.window.eval(readFileSync(path.join(__dirname, '..', source), 'utf8'));
    const editor = dom.window.document.createElement('ha-automation-analyzer-editor');
    editor.setConfig(config);
    dom.window.document.body.append(editor);
    const root = editor.shadowRoot;
    const form = root.querySelector('ha-form');
    const emit = value => form.dispatchEvent(new dom.window.CustomEvent('value-changed', { detail: { value } }));
    return { dom, editor, root, form, emit, config };
  }

  test(`${source}: language updates labels without replacing the form or changing config`, () => {
    const f = fixture();
    try {
      let events = 0;
      f.editor.addEventListener('config-changed', () => events++);
      f.editor.hass = { language: 'pl-PL' };
      assert.equal(f.root.querySelector('ha-form'), f.form);
      assert.equal(f.form.computeLabel({ name: 'title' }), 'Tytuł');
      assert.match(f.form.computeLabel({ name: 'auto_refresh' }), /Automatycznie odświeżaj/);
      assert.match(f.form.computeLabel({ name: 'show_disabled' }), /Uwzględniaj wyłączone/);
      assert.equal(f.form.computeLabel({ name: 'variant' }), 'Rozmiar karty');
      f.editor.hass = { language: 'en' };
      assert.equal(f.root.querySelector('ha-form'), f.form);
      assert.equal(f.form.computeLabel({ name: 'title' }), 'Title');
      assert.equal(events, 0);
      assert.deepEqual(plain(f.editor._config.future_setting), { enabled: true, names: ['retained'] });
    } finally { f.dom.window.close(); }
  });

  test(`${source}: synchronous config echo keeps the form and emits one fresh payload per change`, () => {
    const f = fixture();
    try {
      const events = [];
      f.dom.window.document.body.addEventListener('config-changed', event => {
        events.push(event);
        f.editor.setConfig({ ...event.detail.config });
      });
      for (const value of ['Edited title', '<title> & "quoted"', 'Zażółć title']) {
        f.emit({ ...f.form.data, title: value });
        assert.equal(f.root.querySelector('ha-form'), f.form);
        assert.equal(f.form.data.title, value);
        assert.equal(events.at(-1).detail.config.title, value);
      }
      assert.equal(events.length, 3, 'one event per change despite repeated host echoes');
      assert.equal(events[0].bubbles, true);
      assert.equal(events[0].composed, true);
      assert.equal(events[0].detail.config.title, 'Edited title', 'later edits must not mutate prior payloads');
      assert.equal(f.root.querySelectorAll('img,script').length, 0);
    } finally { f.dom.window.close(); }
  });

  test(`${source}: clearing the title leaves the field empty and retains unknown config`, () => {
    const original = Object.freeze({
      type: 'custom:ha-automation-analyzer', title: 'Before', show_support: false,
      future_setting: Object.freeze({ enabled: true, names: Object.freeze(['retained']) }),
    });
    const f = fixture(original);
    try {
      const payloads = [];
      f.editor.addEventListener('config-changed', event => {
        payloads.push(event.detail.config);
        f.editor.setConfig({ ...event.detail.config });
      });
      f.emit({ ...f.form.data, title: '' });
      assert.equal(f.form.data.title, undefined, 'an empty title is not refilled with the default');
      f.emit({ ...f.form.data, title: 'New title' });
      assert.equal(payloads.length, 2);
      assert.equal(Object.hasOwn(payloads[0], 'title'), false);
      assert.equal(payloads[1].title, 'New title');
      for (const payload of payloads) {
        assert.notEqual(payload, original);
        assert.equal(payload.type, 'custom:ha-automation-analyzer');
        assert.equal(payload.show_support, false);
        assert.deepEqual(plain(payload.future_setting), { enabled: true, names: ['retained'] });
      }
      assert.equal(original.title, 'Before');
    } finally { f.dom.window.close(); }
  });

  test(`${source}: external config updates the form data without emitting changes`, () => {
    const f = fixture();
    try {
      let events = 0;
      f.editor.addEventListener('config-changed', () => events++);
      f.editor.setConfig({ ...f.config, title: 'External <title> & "literal"' });
      assert.equal(f.root.querySelector('ha-form'), f.form);
      assert.equal(f.form.data.title, 'External <title> & "literal"');
      f.editor.setConfig({ type: f.config.type });
      assert.equal(f.form.data.title, undefined);
      assert.equal(f.form.data.auto_refresh, true, 'defaults are shown as values');
      assert.equal(f.form.data.show_disabled, true);
      assert.equal(events, 0, 'programmatic updates must not create echo loops');
      assert.equal(f.root.querySelectorAll('img,script').length, 0);
    } finally { f.dom.window.close(); }
  });

  test(`${source}: external updates never steal focus and the next edit uses the latest complete config`, () => {
    const f = fixture();
    try {
      const outside = f.dom.window.document.getElementById('outside');
      outside.focus();
      const replacement = {
        type: 'custom:ha-automation-analyzer', title: 'From HA', show_support: true,
        another_unknown: { version: 2 }, auto_refresh: true, show_disabled: true,
      };
      f.editor.setConfig(replacement);
      f.editor.setConfig({ ...replacement });
      assert.equal(f.dom.window.document.activeElement, outside);
      assert.equal(f.root.activeElement, null);
      const payloads = [];
      f.editor.addEventListener('config-changed', event => payloads.push(event.detail.config));
      f.emit({ ...f.form.data, title: 'After external update' });
      assert.equal(payloads.length, 1);
      assert.deepEqual(plain(payloads[0]), {
        type: 'custom:ha-automation-analyzer', title: 'After external update', show_support: true,
        another_unknown: { version: 2 }, auto_refresh: true, show_disabled: true,
      });
      assert.equal(replacement.title, 'From HA');
      assert.equal(f.dom.window.document.activeElement, outside);
    } finally { f.dom.window.close(); }
  });

  test(`${source}: repeated config and reconnects keep one form and one listener`, () => {
    const f = fixture();
    try {
      const payloads = [];
      f.editor.addEventListener('config-changed', event => {
        payloads.push(event.detail.config);
        f.editor.setConfig({ ...event.detail.config });
      });
      for (let i = 0; i < 3; i++) {
        f.editor.setConfig({ ...f.config, title: `Host ${i}` });
        f.editor.remove();
        f.dom.window.document.body.append(f.editor);
      }
      assert.equal(payloads.length, 0);
      assert.equal(f.root.querySelectorAll('ha-form').length, 1);
      const form = f.root.querySelector('ha-form');
      for (const value of ['First input', 'Second input']) {
        form.dispatchEvent(new f.dom.window.CustomEvent('value-changed', { detail: { value: { ...form.data, title: value } } }));
      }
      assert.deepEqual(payloads.map(config => config.title), ['First input', 'Second input']);
    } finally { f.dom.window.close(); }
  });

  test(`${source}: analyzer options are booleans, minimal and accept external values`, () => {
    const f = fixture({ type: 'custom:ha-automation-analyzer', title: 'Title', show_support: false, future: { keep: 1 } });
    try {
      const payloads = [];
      f.editor.addEventListener('config-changed', event => { payloads.push(event.detail.config); f.editor.setConfig(event.detail.config); });
      for (const key of ['auto_refresh', 'show_disabled']) {
        f.emit({ ...f.form.data, [key]: false });
        assert.equal(payloads.at(-1)[key], false);
        assert.equal(payloads.at(-1).show_support, false);
        assert.equal(payloads.at(-1).future.keep, 1);
        f.emit({ ...f.form.data, [key]: true });
        assert.equal(Object.hasOwn(payloads.at(-1), key), false, `${key}: true is the default and is not written`);
      }
      assert.equal(payloads.length, 4);
      f.editor.setConfig({ auto_refresh: 'false', show_disabled: null, title: { bad: true }, future: 3 });
      assert.equal(f.form.data.title, undefined);
      assert.equal(f.form.data.auto_refresh, true);
      assert.equal(f.form.data.show_disabled, true);
      assert.equal(f.editor._config.future, 3);
    } finally { f.dom.window.close(); }
  });
}
