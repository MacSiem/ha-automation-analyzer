import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createHassFixture,
  createShell,
  deferred,
  findExecutableDom,
  flushTurns,
  waitFor,
} from './helpers/ha-shell.mjs';

test('replacing a chart view releases its detached canvas and observers', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const card = shell.mount(createHassFixture({ label: 'chart-view-lifecycle' }));
  await waitForLoaded(card);
  let destroyed = 0;
  card._charts['top-auto'] = { destroy() { destroyed += 1; } };
  card.setActiveTab('optimization');
  assert.equal(destroyed, 1);
  assert.deepEqual(Object.keys(card._charts), []);
  card.remove();
  assert.equal(destroyed, 1);
  assert.deepEqual(shell.errors, []);
});

test('loading the card preserves another card’s Chart constructor', { concurrency: false }, t => {
  const foreignChart = function ForeignChart() {};
  let globalWrites = 0;
  const shell = createShell({ beforeLoad(window) {
    Object.defineProperty(window, 'Chart', {
      configurable: true,
      get() { return foreignChart; },
      set() { globalWrites += 1; },
    });
  } });
  t.after(() => shell.dispose());
  assert.equal(shell.window.Chart, foreignChart);
  assert.equal(globalWrites, 0);
  assert.deepEqual(shell.errors, []);
});

test('charts never depend on a Chart global supplied by another card', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const card = shell.mount(createHassFixture({ label: 'chart-local-dependency' }));
  await waitForLoaded(card);
  let globalReads = 0;
  Object.defineProperty(shell.window, 'Chart', {
    configurable: true,
    get() { globalReads += 1; throw new Error('foreign Chart global was consulted'); },
  });
  // jsdom has no 2D canvas: the honest fallback still works without a global.
  assert.equal(await card._loadChartJS(), null);
  assert.equal(globalReads, 0);
  card.remove();
  assert.deepEqual(shell.errors, []);
});

async function waitForLoaded(card) {
  await waitFor(
    () => card._loadingInProgress === false && card.automationStats.size > 0,
    'the real card to finish loading',
  );
  await flushTurns();
}

test('Performance distinguishes unknown statistics from accepted empty configuration', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  for (const language of ['en', 'pl']) {
    const hass = createHassFixture({ label: 'empty-config', configs: [{ id: 'empty-config', triggers: [], actions: [], conditions: [] }] });
    hass.language = language;
    const card = shell.mount(hass);
    await waitForLoaded(card);
    card.setActiveTab('performance');
    const values = () => [...card.shadowRoot.querySelectorAll('.stats .stat-value')].map(node => node.textContent.trim());
    assert.deepEqual(values(), ['—', '—', '0']);
    assert.match(card.shadowRoot.textContent, language === 'pl' ? /Brak skonfigurowanych wyzwalaczy/ : /No configured triggers/);
    await card._loadTraceStatistics();
    assert.deepEqual(values(), ['—', '0', '0'], 'a successful empty trace snapshot has a genuine zero');
    hass.callWS = async message => {
      if (message.type === 'trace/list') throw Object.assign(new Error('not found'), { code: 'not_found' });
      return { config: { id: 'empty-config', triggers: [], actions: [], conditions: [] } };
    };
    await card._loadTraceStatistics({ force: true });
    assert.deepEqual(values(), ['—', '—', '0'], 'an endpoint error cannot masquerade as an accepted empty snapshot');
    card.hass = { ...hass, user: { id: 'household', is_admin: false } };
    await card._loadAndRender();
    await waitForLoaded(card);
    assert.deepEqual(values(), [], '5.3.5: a household member gets no tile whose value only their role hides');
    assert.match(card.shadowRoot.textContent, language === 'pl' ? /konfiguracja wymaga uprawnień administratora/ : /configuration requires administrator access/);
    card.remove();
  }
  assert.deepEqual(shell.errors, []);
});

test('unavailable configuration remains unknown when its failed result is cached', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const hass = createHassFixture({ label: 'config-failure' });
  const original = hass.callWS.bind(hass);
  hass.callWS = async message => {
    if (message.type === 'automation/config') throw new Error('configuration unavailable');
    return original(message);
  };
  const card = shell.mount(hass);
  await waitForLoaded(card);
  card.setActiveTab('performance');
  for (let i = 0; i < 2; i += 1) {
    assert.equal(card._configAccess, 'unavailable');
    assert.deepEqual([...card.shadowRoot.querySelectorAll('.stats .stat-value')].map(node => node.textContent.trim()), ['—', '—', '—']);
    assert.match(card.shadowRoot.textContent, /configuration unavailable/);
    await card._loadAndRender();
    await waitForLoaded(card);
  }
  card.remove();
  assert.deepEqual(shell.errors, []);
});

test('role or account changes immediately revoke configuration and retained statistics with auto_refresh disabled', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const hass = createHassFixture({ label: 'config-session' });
  const card = shell.mount(hass, { auto_refresh: false });
  await waitForLoaded(card);
  card.setActiveTab('performance');
  for (const user of [{ id: 'household', is_admin: false }, { id: 'another-admin', is_admin: true }, { id: 'third-admin', is_admin: true }]) {
    await card._loadTraceStatistics();
    const before = hass.__calls.length;
    card.hass = { ...hass, user };
    assert.equal(card._configCache.size, 0);
    assert.equal(card.triggerTypes.size, 0);
    assert.equal(card._traceStatsCapability, null);
    assert.deepEqual([...card.shadowRoot.querySelectorAll('.stats .stat-value')].map(node => node.textContent.trim()), user.is_admin ? ['—', '—', '—'] : [], '5.3.5: no role-limited tiles for a household member');
    assert.equal(card.shadowRoot.querySelector('#trigger-type-chart'), null);
    assert.equal(hass.__calls.length, before, 'role or account invalidation does not prefetch');
    await card._loadAndRender();
    await waitForLoaded(card);
  }
  card.remove();
  assert.deepEqual(shell.errors, []);
});

function componentLeaks(shell, card) {
  return {
    listeners: shell.listeners.liveLongLivedFor(card),
    observers: shell.observers.liveLongLivedFor(card),
  };
}

test('Polish first-run guidance and support controls follow the card language', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const hass = createHassFixture({ label: 'polish-first-run' });
  hass.language = 'pl';
  const card = shell.mount(hass);
  await waitForLoaded(card);
  assert.match(card.shadowRoot.querySelector('.intro-headline').textContent, /Znajdź wolne, nieudane i podejrzane automatyzacje/);
  assert.match(card.shadowRoot.querySelector('.intro-steps').textContent, /Automatyzacje pokazują/);
  assert.equal(card.shadowRoot.querySelector('.intro-dismiss').getAttribute('aria-label'), 'Ukryj wskazówki');
  assert.equal(card.shadowRoot.querySelector('.donate-section a').textContent, 'Opcjonalne wsparcie HA Tools');
  assert.equal(card.shadowRoot.querySelector('.support-dismiss').getAttribute('aria-label'), 'Ukryj odnośnik wsparcia');
  card._lang = 'en';
  card.render();
  assert.match(card.shadowRoot.querySelector('.intro-headline').textContent, /Find slow, failing and suspicious automations/);
  assert.equal(card.shadowRoot.querySelector('.intro-dismiss').getAttribute('aria-label'), 'Dismiss');
  assert.equal(card.shadowRoot.querySelector('.donate-section a').textContent, 'Optional support for HA Tools');
  assert.equal(card.shadowRoot.querySelector('.support-dismiss').getAttribute('aria-label'), 'Dismiss support link');
  card.remove();
  assert.deepEqual(shell.errors, []);
});

test('standalone panel receives declared defaults without Lovelace setConfig', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const card = shell.window.document.createElement('ha-automation-analyzer');
  shell.window.document.body.append(card);
  card.hass = createHassFixture({ label: 'standalone-panel' });
  await waitForLoaded(card);
  assert.equal(card.shadowRoot.querySelector('h1').textContent, 'Automation Analyzer');
  assert.equal(card.config.show_disabled, true);
  card.remove();
  assert.deepEqual(shell.errors, []);
});

test('unknown automation state does not diagnose a removed or invalid configuration', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const hass = createHassFixture({ label: 'unknown-state' });
  const entity = Object.values(hass.states).find(row => row.entity_id?.startsWith('automation.')) || Object.values(hass.states)[0];
  entity.state = 'unknown';
  const card = shell.mount(hass);
  await waitForLoaded(card);
  assert.doesNotMatch(card.shadowRoot.textContent, /configuration is invalid or was removed/);
  assert.match(card.shadowRoot.textContent, /unavailable/);
  card.remove();
  assert.deepEqual(shell.errors, []);
});

test('Sections grid metadata preserves the card natural dynamic height', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();

  const card = shell.mount(createHassFixture({ label: 'grid-options' }));
  await waitForLoaded(card);

  const gridOptions = card.getGridOptions();
  assert.equal(gridOptions.columns, 12);
  assert.equal(gridOptions.min_columns, 6);
  assert.deepEqual(Object.keys(gridOptions).sort(), ['columns', 'min_columns']);
  assert.equal(Object.hasOwn(gridOptions, 'rows'), false);
  assert.equal(Object.hasOwn(gridOptions, 'min_rows'), false);

  card.remove();
  assert.deepEqual(shell.errors, []);
});

test('two real card instances keep runtime state and DOM isolated', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const baseline = {
    timers: shell.timers.liveAll().length,
    listeners: shell.listeners.liveAllLongLived().length,
    observers: shell.observers.liveAllLongLived().length,
  };

  const alphaHass = createHassFixture({ label: 'alpha', friendlyName: 'Alpha automation' });
  const betaHass = createHassFixture({ label: 'beta', friendlyName: 'Beta automation' });
  const alpha = shell.mount(alphaHass, { title: 'Alpha analyzer' });
  const beta = shell.mount(betaHass, { title: 'Beta analyzer' });

  await Promise.all([waitForLoaded(alpha), waitForLoaded(beta)]);
  assert.equal(alpha.automationStats.has('automation.alpha'), true);
  assert.equal(alpha.automationStats.has('automation.beta'), false);
  assert.equal(beta.automationStats.has('automation.beta'), true);
  assert.equal(beta.automationStats.has('automation.alpha'), false);
  assert.match(alpha.shadowRoot.textContent, /Alpha automation/);
  assert.doesNotMatch(alpha.shadowRoot.textContent, /Beta automation/);
  assert.match(beta.shadowRoot.textContent, /Beta automation/);

  const betaHtml = beta.shadowRoot.innerHTML;
  const betaTab = beta.currentTab;
  alpha.setActiveTab('optimization');
  const filter = alpha.shadowRoot.querySelector('#aa-filter-input');
  if (filter) {
    filter.value = 'does-not-match';
    filter.dispatchEvent(new shell.window.Event('input', { bubbles: true }));
  }
  await flushTurns();

  assert.equal(beta.currentTab, betaTab);
  assert.equal(beta.shadowRoot.innerHTML, betaHtml);
  shell.assertForeignUnchanged();

  alpha.remove();
  beta.remove();
  assert.deepEqual(componentLeaks(shell, alpha), { listeners: [], observers: [] });
  assert.deepEqual(componentLeaks(shell, beta), { listeners: [], observers: [] });
  assert.deepEqual({
    timers: shell.timers.liveAll().length,
    listeners: shell.listeners.liveAllLongLived().length,
    observers: shell.observers.liveAllLongLived().length,
  }, baseline, 'removing both cards must restore the complete instrumentation baseline');
  assert.deepEqual(shell.errors, []);
});

test('hostile runtime, config, trace, and persisted values create no executable DOM', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.window.localStorage.setItem('ha-tools-automation-analyzer-settings', JSON.stringify({
    _activeTab: '\"><img data-hostile-persisted src=x onerror=window.__pwned=1>',
  }));
  shell.window.localStorage.setItem(
    'ha-intro-dismissed-ha-automation-analyzer',
    '\"><script data-hostile-persisted>window.__pwned=1</script>',
  );
  shell.startCase();

  const hostileId = 'safe" data-hostile-runtime="yes" onclick="window.__pwned=1';
  const hostileName = {
    toString: () => '\"><img data-hostile-runtime src=x onerror=window.__pwned=1>',
  };
  const hostileTitleObject = {
    toString: () => '\"><img data-hostile-config src=x onerror=window.__pwned=1>',
  };
  const hostileTitle = ['Automation Analyzer', hostileTitleObject];
  const hass = createHassFixture({
    label: 'hostile',
    internalId: hostileId,
    friendlyName: hostileName,
    configs: [{
      id: hostileId,
      alias: String(hostileName),
      trigger: [{ platform: 'state' }],
      condition: [],
      action: [],
    }],
  });
  const card = shell.mount(hass, { title: hostileTitle });
  await waitForLoaded(card);

  assert.equal(
    findExecutableDom(card.shadowRoot),
    null,
    'automation identifiers and hostile runtime/config values must remain inert',
  );

  card.currentTab = 'timeline';
  card._selectedTimelineId = 'automation.hostile';
  card._timelineData = {
    entityId: 'automation.hostile',
    meta: {},
    trace: {
      state: 'stopped',
      script_execution: 'error',
      timestamp: {
        start: '2026-08-31T08:00:00.000Z',
        finish: '2026-08-31T08:00:00.025Z',
      },
      path: [{
        path: 'action/0/\"><img data-hostile-trace src=x onerror=window.__pwned=1>',
        timestamp: '2026-08-31T08:00:00.010Z',
        error: '\"><img data-hostile-trace src=x onerror=window.__pwned=1>',
      }],
    },
  };
  card.render();
  await flushTurns();

  assert.equal(
    findExecutableDom(card.shadowRoot),
    null,
    'automation identifiers and hostile values must remain inert text/attribute data',
  );
  assert.equal(shell.window.__pwned, undefined);
  shell.assertForeignUnchanged();
  card.remove();
  assert.deepEqual(componentLeaks(shell, card), { listeners: [], observers: [] });
  assert.deepEqual(shell.errors, []);
});

test('automation navigation encodes the complete identifier before handing it to Home Assistant', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const hass = createHassFixture({ label: 'navigation' });
  const navigations = [];
  hass.navigate = path => navigations.push(path);
  const card = shell.mount(hass);
  await waitForLoaded(card);

  const hostileIdentifier = 'automation.private/../../config?token=PRIVATE_MESSAGE#fragment';
  card._navigateToAutomation(hostileIdentifier);
  assert.deepEqual(navigations, [
    `/config/automation/edit/${encodeURIComponent(hostileIdentifier)}`,
  ]);
  assert.doesNotMatch(navigations[0], /token=|#fragment|\/\.\.\//);
  card._navigateToAutomation(null);
  assert.equal(navigations.length, 1);
  card.remove();
  assert.deepEqual(shell.errors, []);
});

test('automation config is read with the entity-scoped WebSocket command, never a built REST path', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const hostileIdentifier = '../../auth/token?token=PRIVATE_MESSAGE#fragment';
  const hass = createHassFixture({ label: 'config-path', internalId: hostileIdentifier });
  const card = shell.mount(hass);
  await waitForLoaded(card);

  const configCalls = hass.__calls.filter(call => call.kind === 'callWS'
    && call.payload.type === 'automation/config');
  assert.deepEqual(JSON.parse(JSON.stringify(configCalls.map(call => call.payload))), [
    { type: 'automation/config', entity_id: 'automation.config-path' },
  ]);
  assert.equal(hass.__calls.some(call => call.kind === 'callApi'), false);
  assert.equal(hass.__calls.some(call => call.payload?.type === 'config/automation/list'), false);
  assert.deepEqual([...card.automationStats.get('automation.config-path').triggerTypes], ['state']);
  card.remove();
  assert.deepEqual(shell.errors, []);
});

test('disconnect clears real throttled-render and post-toggle timers', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();

  const hass = createHassFixture({
    label: 'disabled',
    friendlyName: 'Disabled automation',
    state: 'off',
  });
  const card = shell.mount(hass, { show_disabled: true });
  await waitForLoaded(card);

  let renderCalls = 0;
  const nativeRender = card.render.bind(card);
  card.render = (...args) => {
    renderCalls += 1;
    return nativeRender(...args);
  };

  card.hass = hass;
  const renderHandle = card._renderTimer;
  assert.notEqual(renderHandle, null, 'the real hass setter must schedule its throttle timer');

  card.setActiveTab('optimization');
  const toggle = card.shadowRoot.querySelector('.toggle-btn[data-action="enable"]');
  assert.ok(toggle, 'the disabled automation must expose its real enable control');
  toggle.click();
  await waitFor(() => hass.__calls.some(call => call.kind === 'callService'), 'toggle service call');
  await waitFor(() => card._refreshTimer !== null, 'post-toggle refresh timer');
  const refreshHandle = card._refreshTimer;
  const callsBeforeRemove = hass.__calls.length;
  const rendersBeforeRemove = renderCalls;

  card.remove();
  assert.equal(card._renderTimer, null);
  assert.equal(card._refreshTimer, null);
  assert.equal(shell.timers.get(renderHandle)?.cleared, true);
  assert.equal(shell.timers.get(refreshHandle)?.cleared, true);
  assert.deepEqual(shell.timers.live([renderHandle, refreshHandle]), []);
  assert.deepEqual(componentLeaks(shell, card), { listeners: [], observers: [] });

  shell.timers.invokeCaptured(renderHandle);
  shell.timers.invokeCaptured(refreshHandle);
  await flushTurns();
  assert.equal(hass.__calls.length, callsBeforeRemove);
  assert.equal(renderCalls, rendersBeforeRemove);
  assert.deepEqual(shell.errors, []);
});

test('a delayed HA completion cannot mutate or continue work for a detached card', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();

  const configGate = deferred();
  const hass = createHassFixture({
    label: 'delayed',
    friendlyName: 'Delayed automation',
    gates: { 'automation/config': configGate },
  });
  const card = shell.mount(hass);
  await waitFor(
    () => hass.__calls.some(call => call.kind === 'callWS'
      && call.payload.type === 'automation/config'),
    'held automation/config request',
  );

  card.remove();
  const detachedHtml = card.shadowRoot.innerHTML;
  const detachedCalls = hass.__calls.length;
  const detachedLiveTimers = shell.timers.liveAll().length;
  let detachedRenders = 0;
  let detachedChartDraws = 0;
  const nativeRender = card.render.bind(card);
  const nativeDrawCharts = card._drawCharts.bind(card);
  card.render = (...args) => {
    detachedRenders += 1;
    return nativeRender(...args);
  };
  card._drawCharts = (...args) => {
    detachedChartDraws += 1;
    return nativeDrawCharts(...args);
  };

  configGate.resolve([{
    id: 'delayed',
    alias: 'Delayed automation',
    trigger: [{ platform: 'state' }],
    action: [],
    condition: [],
  }]);
  await flushTurns(16);

  assert.equal(detachedRenders, 0, 'detached async completion must not render');
  assert.equal(detachedChartDraws, 0, 'detached async completion must not draw charts');
  assert.equal(card.shadowRoot.innerHTML, detachedHtml);
  assert.equal(card.automationStats.size, 0);
  assert.equal(Object.hasOwn(card, 'automationTraces'), false);
  assert.equal(Object.hasOwn(card, 'automationHistory'), false);
  assert.equal(hass.__calls.length, detachedCalls, 'detached completion must not issue follow-up HA calls');
  // 5.3.6: the request's own time limit ends with the request.
  assert.ok(shell.timers.liveAll().length <= detachedLiveTimers);
  assert.deepEqual(shell.timers.liveAll(), []);
  assert.deepEqual(componentLeaks(shell, card), { listeners: [], observers: [] });
  assert.deepEqual(shell.errors, []);
});

test('a delayed timeline response is invalidated when its card detaches', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();

  const timelineHass = createHassFixture({ label: 'timeline', friendlyName: 'Timeline automation' });
  const card = shell.mount(timelineHass);
  await waitForLoaded(card);

  const timelineGate = deferred();
  const nativeCallWS = timelineHass.callWS.bind(timelineHass);
  timelineHass.callWS = async message => {
    if (message.type === 'trace/list' && message.item_id === 'timeline') {
      timelineHass.__calls.push({ kind: 'callWS', payload: message, label: 'timeline' });
      return timelineGate.promise;
    }
    return nativeCallWS(message);
  };
  card._fetchTimeline('automation.timeline');
  await waitFor(
    () => timelineHass.__calls.some(call => call.kind === 'callWS'
      && call.payload.type === 'trace/list' && call.payload.item_id === 'timeline'),
    'held timeline request',
  );

  card.remove();
  const detachedHtml = card.shadowRoot.innerHTML;
  const detachedCalls = timelineHass.__calls.length;
  let detachedRenders = 0;
  const nativeRender = card.render.bind(card);
  card.render = (...args) => {
    detachedRenders += 1;
    return nativeRender(...args);
  };
  timelineGate.resolve([{
    item_id: 'timeline',
    run_id: 'delayed-run',
    timestamp: { start: '2026-08-31T08:00:00.000Z' },
  }]);
  await flushTurns(12);

  assert.equal(detachedRenders, 0);
  assert.equal(card.shadowRoot.innerHTML, detachedHtml);
  assert.equal(card._timelineData, null);
  assert.equal(card._timelineLoading, false);
  assert.equal(timelineHass.__calls.length, detachedCalls);
  assert.deepEqual(componentLeaks(shell, card), { listeners: [], observers: [] });
  assert.deepEqual(shell.errors, []);
});

test('a timeline response from an older hass snapshot cannot overwrite the current card', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();

  const oldHass = createHassFixture({ label: 'old-timeline', friendlyName: 'Old timeline automation' });
  const card = shell.mount(oldHass);
  await waitForLoaded(card);

  const oldTimelineGate = deferred();
  const nativeOldCallWS = oldHass.callWS.bind(oldHass);
  oldHass.callWS = async message => {
    if (message.type === 'trace/list' && message.item_id === 'old-timeline') {
      oldHass.__calls.push({ kind: 'callWS', payload: message, label: 'old-timeline' });
      return oldTimelineGate.promise;
    }
    return nativeOldCallWS(message);
  };
  card.currentTab = 'timeline';
  card._selectedTimelineId = 'automation.old-timeline';
  card._fetchTimeline('automation.old-timeline');
  await waitFor(
    () => oldHass.__calls.some(call => call.kind === 'callWS'
      && call.payload.type === 'trace/list' && call.payload.item_id === 'old-timeline'),
    'old hass timeline request',
  );

  const freshHass = createHassFixture({ label: 'fresh-timeline', friendlyName: 'Fresh timeline automation' });
  shell.advanceClock(30_001);
  card.hass = freshHass;
  oldTimelineGate.resolve([{
    item_id: 'old-timeline',
    run_id: 'stale-timeline-run',
    timestamp: { start: '2026-08-31T08:00:00.000Z' },
  }]);
  await waitFor(
    () => card._loadingInProgress === false
      && card.automationStats.has('automation.fresh-timeline'),
    'fresh hass state after timeline supersession',
  );
  await flushTurns(12);

  assert.notEqual(card._timelineData?.meta?.run_id, 'stale-timeline-run');
  assert.notEqual(card._selectedTimelineId, 'automation.old-timeline');
  assert.notEqual(card._timelineData?.entityId, 'automation.old-timeline');
  assert.equal(
    freshHass.__calls.some(call => call.kind === 'callWS'
      && call.payload.type === 'trace/list' && call.payload.item_id === 'old-timeline'),
    false,
    'fresh hass must never receive a timeline request for an ID from stale automation maps',
  );
  assert.equal(
    oldHass.__calls.some(call => call.kind === 'callWS'
      && call.payload.type === 'trace/get'),
    false,
    'superseded timeline must not issue a full-trace follow-up call',
  );
  card.remove();
  assert.deepEqual(componentLeaks(shell, card), { listeners: [], observers: [] });
  assert.deepEqual(shell.errors, []);
});

test('completed timeline data is cleared when its automation is absent from a newer hass snapshot', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();

  const oldHass = createHassFixture({
    label: 'old-complete',
    friendlyName: 'Old completed timeline',
    traces: [{
      item_id: 'old-complete',
      run_id: 'old-complete-run',
      state: 'stopped',
      script_execution: 'finished',
      timestamp: {
        start: '2026-08-31T08:00:00.000Z',
        finish: '2026-08-31T08:00:00.050Z',
      },
      path: [{ path: 'action/0', timestamp: '2026-08-31T08:00:00.010Z' }],
    }],
  });
  const card = shell.mount(oldHass);
  await waitForLoaded(card);
  card.currentTab = 'timeline';
  card._selectedTimelineId = 'automation.old-complete';
  await card._fetchTimeline('automation.old-complete');
  await flushTurns();

  assert.equal(card._activeTimelineToken, null);
  assert.equal(card._timelineData?.entityId, 'automation.old-complete');
  assert.match(card.shadowRoot.textContent, /Old completed timeline/);

  const freshHass = createHassFixture({
    label: 'fresh-complete',
    friendlyName: 'Fresh completed timeline',
  });
  shell.advanceClock(30_001);
  card.hass = freshHass;
  await waitFor(
    () => card._loadingInProgress === false
      && card.automationStats.has('automation.fresh-complete'),
    'fresh hass state after completed timeline replacement',
  );
  await flushTurns(12);

  assert.notEqual(card._selectedTimelineId, 'automation.old-complete');
  assert.notEqual(card._timelineData?.entityId, 'automation.old-complete');
  assert.doesNotMatch(card.shadowRoot.textContent, /Old completed timeline/);
  assert.equal(
    freshHass.__calls.some(call => call.kind === 'callWS'
      && call.payload.type === 'trace/list' && call.payload.item_id === 'old-complete'),
    false,
    'the replacement hass must never receive timeline calls for a removed automation',
  );

  card.remove();
  assert.deepEqual(componentLeaks(shell, card), { listeners: [], observers: [] });
  assert.deepEqual(shell.errors, []);
});

test('re-enabling card auto_refresh resumes a suppressed timeline with the newest hass snapshot', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();

  const oldHass = createHassFixture({ label: 'old-panel', friendlyName: 'Old panel timeline' });
  const card = shell.mount(oldHass, { auto_refresh: true });
  await waitForLoaded(card);

  const oldTimelineGate = deferred();
  const nativeOldCallWS = oldHass.callWS.bind(oldHass);
  oldHass.callWS = async message => {
    if (message.type === 'trace/list' && message.item_id === 'old-panel') {
      oldHass.__calls.push({ kind: 'callWS', payload: message, label: 'old-panel' });
      return oldTimelineGate.promise;
    }
    return nativeOldCallWS(message);
  };
  card.currentTab = 'timeline';
  card._selectedTimelineId = 'automation.old-panel';
  card._fetchTimeline('automation.old-panel');
  await waitFor(
    () => oldHass.__calls.some(call => call.kind === 'callWS'
      && call.payload.type === 'trace/list' && call.payload.item_id === 'old-panel'),
    'held panel timeline request',
  );

  card.setConfig({ auto_refresh: false });
  const intermediateHass = createHassFixture({
    label: 'intermediate-panel',
    friendlyName: 'Intermediate panel timeline',
  });
  const newestHass = createHassFixture({
    label: 'newest-panel',
    friendlyName: 'Newest panel timeline',
  });
  card.hass = intermediateHass;
  card.hass = newestHass;
  oldTimelineGate.resolve([{
    item_id: 'old-panel',
    run_id: 'stale-panel-run',
    timestamp: { start: '2026-08-31T08:00:00.000Z' },
  }]);
  await flushTurns(12);

  assert.equal(card._suppressTimelineAutoFetch, true);
  assert.equal(card._selectedTimelineId, null);
  assert.equal(card.shadowRoot.querySelectorAll('#tl-auto-select option').length, 1);
  assert.equal(intermediateHass.__calls.length, 0);
  assert.equal(newestHass.__calls.length, 0);

  card.setConfig({ auto_refresh: true });
  await waitFor(
    () => card._loadingInProgress === false
      && card.automationStats.has('automation.newest-panel')
      && card._suppressTimelineAutoFetch === false,
    'auto-refresh resume with the newest hass snapshot',
  );
  await flushTurns(12);

  assert.equal(card.automationStats.has('automation.intermediate-panel'), false);
  assert.equal(card.automationStats.has('automation.newest-panel'), true);
  assert.notEqual(card._selectedTimelineId, 'automation.old-panel');
  assert.notEqual(card._timelineData?.entityId, 'automation.old-panel');
  assert.match(card.shadowRoot.textContent, /Newest panel timeline/);
  assert.equal(
    newestHass.__calls.some(call => call.kind === 'callWS'
      && call.payload.type === 'trace/list' && call.payload.item_id === 'old-panel'),
    false,
  );

  card.remove();
  assert.deepEqual(componentLeaks(shell, card), { listeners: [], observers: [] });
  assert.deepEqual(shell.errors, []);
});

test('late toggle success and failure are inert after both cards detach', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();

  const successGate = deferred();
  const failureGate = deferred();
  const successHass = createHassFixture({
    label: 'toggle-success',
    friendlyName: 'Toggle success',
    state: 'off',
    gates: { callService: successGate },
  });
  const failureHass = createHassFixture({
    label: 'toggle-failure',
    friendlyName: 'Toggle failure',
    state: 'off',
    gates: { callService: failureGate },
  });
  const successCard = shell.mount(successHass, { show_disabled: true });
  const failureCard = shell.mount(failureHass, { show_disabled: true });
  await Promise.all([waitForLoaded(successCard), waitForLoaded(failureCard)]);
  successCard.setActiveTab('optimization');
  failureCard.setActiveTab('optimization');

  let successNotifications = 0;
  let failureNotifications = 0;
  const onSuccessNotification = () => { successNotifications += 1; };
  const onFailureNotification = () => { failureNotifications += 1; };
  successCard.addEventListener('hass-notification', onSuccessNotification);
  failureCard.addEventListener('hass-notification', onFailureNotification);
  successCard.shadowRoot.querySelector('.toggle-btn[data-action="enable"]').click();
  failureCard.shadowRoot.querySelector('.toggle-btn[data-action="enable"]').click();
  await waitFor(() => successHass.__calls.some(call => call.kind === 'callService'), 'held success toggle');
  await waitFor(() => failureHass.__calls.some(call => call.kind === 'callService'), 'held failed toggle');

  successCard.remove();
  failureCard.remove();
  successGate.resolve();
  failureGate.reject(new Error('expected rejected toggle'));
  await flushTurns(12);

  assert.equal(successNotifications, 0);
  assert.equal(failureNotifications, 0);
  assert.equal(successCard._refreshTimer, null);
  assert.equal(failureCard._refreshTimer, null);
  successCard.removeEventListener('hass-notification', onSuccessNotification);
  failureCard.removeEventListener('hass-notification', onFailureNotification);
  assert.deepEqual(componentLeaks(shell, successCard), { listeners: [], observers: [] });
  assert.deepEqual(componentLeaks(shell, failureCard), { listeners: [], observers: [] });
  assert.deepEqual(shell.errors, []);
});

test('attached toggle failure emits only a fixed safe message and never reads the backend message', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const hass = createHassFixture({
    label: 'toggle-private-error',
    friendlyName: 'Toggle privacy',
    state: 'off',
  });
  const rawError = {};
  Object.defineProperty(rawError, 'message', {
    enumerable: true,
    get() { throw new Error('PRIVATE_TOGGLE_MESSAGE_GETTER_MUST_NOT_RUN'); },
  });
  hass.callService = async (domain, service, data) => {
    hass.__calls.push({ kind: 'callService', payload: { domain, service, data }, label: 'toggle-private-error' });
    throw rawError;
  };
  const consoleErrors = [];
  const nativeConsoleError = shell.window.console.error;
  shell.window.console.error = (...args) => consoleErrors.push(args);
  const card = shell.mount(hass, { show_disabled: true });
  await waitForLoaded(card);
  card.setActiveTab('optimization');
  let notification = null;
  const said = () => card.shadowRoot.querySelector('.aa-message[role="alert"]')?.textContent.replace(/\s+/g, ' ').trim();
  try {
    card.shadowRoot.querySelector('.toggle-btn[data-action="enable"]').click();
    await waitFor(() => (notification = said() ?? null) !== null, 'safe toggle failure notification');
  } finally {
    shell.window.console.error = nativeConsoleError;
  }
  assert.equal(notification, '? Unconfirmed Toggle privacy: The automation state change was not confirmed. Check its state before trying again. ×');
  assert.deepEqual(consoleErrors, [['[ha-automation-analyzer] automation_toggle_failed']]);
  assert.doesNotMatch(JSON.stringify({ notification, consoleErrors }), /PRIVATE_TOGGLE_MESSAGE/);
  card.remove();
  assert.deepEqual(shell.errors, []);
});

test('a newer hass snapshot supersedes one in-flight load without mixing state', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();

  const oldGate = deferred();
  const oldHass = createHassFixture({
    label: 'superseded',
    friendlyName: 'Superseded automation',
    gates: { 'automation/config': oldGate },
  });
  const card = shell.mount(oldHass);
  await waitFor(
    () => oldHass.__calls.some(call => call.kind === 'callWS'
      && call.payload.type === 'automation/config'),
    'superseded in-flight config request',
  );

  const freshHass = createHassFixture({ label: 'replacement', friendlyName: 'Replacement automation' });
  card.hass = freshHass;
  oldGate.resolve([{
    id: 'superseded',
    alias: 'Superseded automation',
    trigger: [{ platform: 'state' }],
    action: [],
    condition: [],
  }]);
  await waitFor(
    () => card._loadingInProgress === false
      && card.automationStats.has('automation.replacement'),
    'replacement hass refresh',
  );
  await flushTurns();

  assert.equal(card.automationStats.has('automation.superseded'), false);
  assert.equal(card.automationStats.has('automation.replacement'), true);
  assert.match(card.shadowRoot.textContent, /Replacement automation/);
  assert.doesNotMatch(card.shadowRoot.textContent, /Superseded automation/);
  assert.equal(
    oldHass.__calls.filter(call => call.kind === 'callWS').length,
    1,
    'superseded hass must not issue follow-up work',
  );
  assert.equal(
    freshHass.__calls.filter(call => call.kind === 'callWS'
      && call.payload.type === 'automation/config').length,
    1,
  );
  card.remove();
  assert.deepEqual(componentLeaks(shell, card), { listeners: [], observers: [] });
  assert.deepEqual(shell.errors, []);
});

test('reconnecting the same element performs one coherent refresh with fresh hass state', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();

  const oldHass = createHassFixture({ label: 'old', friendlyName: 'Old automation' });
  const card = shell.mount(oldHass);
  await waitForLoaded(card);
  card.remove();
  assert.equal(card.automationStats.size, 0);

  const freshHass = createHassFixture({ label: 'fresh', friendlyName: 'Fresh automation' });
  shell.document.body.append(card);
  card.hass = freshHass;
  await waitFor(
    () => card._loadingInProgress === false
      && card.automationStats.has('automation.fresh'),
    'fresh reconnect load',
  );
  await flushTurns();

  assert.equal(card.automationStats.has('automation.old'), false);
  assert.equal(card.automationStats.has('automation.fresh'), true);
  assert.match(card.shadowRoot.textContent, /Fresh automation/);
  assert.doesNotMatch(card.shadowRoot.textContent, /Old automation/);
  assert.equal(card._renderTimer, null);
  assert.equal(
    freshHass.__calls.filter(call => call.kind === 'callWS'
      && call.payload.type === 'automation/config').length,
    1,
    'fresh hass should produce exactly one config refresh',
  );
  shell.assertForeignUnchanged();

  card.remove();
  assert.deepEqual(componentLeaks(shell, card), { listeners: [], observers: [] });
  assert.deepEqual(shell.errors, []);
});

test('chart fallback compacts its canvas wrapper instead of leaving a blank panel', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();

  const hass = createHassFixture({
    label: 'chart-fallback',
    friendlyName: 'Chart fallback automation',
  });
  const card = shell.mount(hass);
  await waitForLoaded(card);
  card.setActiveTab('performance');
  await card._drawCharts();
  await flushTurns();

  const fallback = card.shadowRoot.querySelector('.chart-unavailable');
  assert.ok(fallback, 'missing honest Chart.js-unavailable explanation');
  assert.equal(fallback.parentElement?.classList.contains('chart-unavailable-wrap'), true);
  assert.equal(fallback.closest('.card')?.classList.contains('chart-unavailable-card'), true);
  assert.equal(fallback.parentElement?.querySelector('canvas'), null);
  assert.match(fallback.textContent, /Chart unavailable/i);

  card.remove();
  assert.deepEqual(componentLeaks(shell, card), { listeners: [], observers: [] });
  assert.deepEqual(shell.errors, []);
});

test('routine hass updates during a load do not restart it (issue #2 livelock)', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();

  const configGate = deferred();
  const hass = createHassFixture({
    label: 'busy-home',
    friendlyName: 'Busy home automation',
    gates: { 'automation/config': configGate },
  });
  const card = shell.mount(hass);
  await waitFor(
    () => hass.__calls.some(call => call.kind === 'callWS' && call.payload.type === 'automation/config'),
    'first automation/config request',
  );

  // A real home produces a new hass object for every state change. Same connection, same user,
  // same automation set: the in-flight load must survive all of them.
  for (let i = 0; i < 50; i += 1) {
    const next = Object.create(hass);
    next.states = {
      ...hass.states,
      'sensor.power': { entity_id: 'sensor.power', state: String(i), attributes: {} },
    };
    card.hass = next;
    await flushTurns(1);
  }
  configGate.resolve({ config: { id: 'busy-home', alias: 'Busy home automation', trigger: [{ platform: 'time' }], action: [], condition: [] } });
  await waitFor(() => card._loadingInProgress === false && card._loadingPhase === '', 'load completion under churn');
  await flushTurns();

  const configCalls = hass.__calls.filter(call => call.kind === 'callWS' && call.payload.type === 'automation/config');
  assert.equal(configCalls.length, 1, 'churn must not restart the config fetch');
  assert.deepEqual([...card.automationStats.get('automation.busy-home').triggerTypes], ['time']);
  assert.doesNotMatch(card.shadowRoot.textContent, /Fetching automation configuration/);
  card.remove();
  assert.deepEqual(componentLeaks(shell, card), { listeners: [], observers: [] });
  assert.deepEqual(shell.errors, []);
});

test('configuration requests wait for an explicitly known administrator role', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  for (const user of [undefined, null, {}, { is_admin: 'true' }, { is_admin: 1 }]) {
    const hass = createHassFixture({ label: 'unknown-config-role' });
    hass.user = user;
    const card = shell.mount(hass);
    await waitForLoaded(card);
    assert.equal(hass.__calls.some(call => call.payload?.type === 'automation/config'), false);
    assert.equal(card.automationStats.size, 1);
    assert.equal(card._configAccess, 'admin_required');
    card.hass = { ...hass, user: { id: 'known-admin', is_admin: true } };
    await card._loadAndRender();
    await waitFor(() => hass.__calls.some(call => call.payload?.type === 'automation/config'), 'config enrichment after role is known');
    await waitForLoaded(card);
    assert.deepEqual([...card.automationStats.get('automation.unknown-config-role').triggerTypes], ['state']);
    card.remove();
  }
  assert.deepEqual(shell.errors, []);
});

test('configuration enrichment retains counts and categories without retaining private payloads', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const privateValue = 'private-payload-not-needed-for-analysis';
  const hass = createHassFixture({ label: 'minimal-config', configs: [{
    id: 'minimal-config', alias: privateValue, variables: { privateValue },
    triggers: [{ trigger: 'time', at: privateValue }],
    actions: [{ action: 'notify.example', data: { message: privateValue } }, { delay: privateValue }],
    conditions: [{ condition: 'template', value_template: privateValue }],
  }] });
  const card = shell.mount(hass);
  await waitForLoaded(card);
  const stats = card.automationStats.get('automation.minimal-config');
  assert.equal(stats.automationId, 'minimal-config');
  assert.equal(stats.totalActions, 2);
  assert.equal(stats.conditions, 1);
  assert.deepEqual([...stats.triggerTypes], ['time']);
  assert.doesNotMatch(JSON.stringify([...card._configCache]), /private-payload-not-needed-for-analysis|value_template|notify\.example/);
  card._loadAndRender();
  await waitForLoaded(card);
  assert.equal(hass.__calls.filter(call => call.payload?.type === 'automation/config').length, 1, 'derived metadata can be reused');
  assert.equal(card.automationStats.get('automation.minimal-config').totalActions, 2);
  card.remove();
  assert.equal(card._configCache.size, 0);
  assert.deepEqual(shell.errors, []);
});

test('support is admin-only, configurable and dismissal survives remounts', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  for (const user of [undefined, { is_admin: false }, { is_admin: 'true' }]) {
    const hass = createHassFixture({ label: 'support-role' });
    hass.user = user;
    const card = shell.mount(hass);
    await waitForLoaded(card);
    assert.equal(card.shadowRoot.querySelector('.donate-section'), null);
    card.remove();
  }
  const hass = createHassFixture({ label: 'support-admin' });
  const hidden = shell.mount(hass, { show_support: false });
  await waitForLoaded(hidden);
  assert.equal(hidden.shadowRoot.querySelector('.donate-section'), null);
  hidden.remove();
  const card = shell.mount(hass);
  await waitForLoaded(card);
  assert.ok(card.shadowRoot.querySelector('.donate-section'));
  card.shadowRoot.querySelector('.support-dismiss').click();
  assert.equal(card.shadowRoot.querySelector('.donate-section'), null);
  card.render();
  assert.equal(card.shadowRoot.querySelector('.donate-section'), null);
  card.remove();
  const reopened = shell.mount(hass);
  await waitForLoaded(reopened);
  assert.equal(reopened.shadowRoot.querySelector('.donate-section'), null);
  reopened.remove();
  assert.deepEqual(shell.errors, []);
});

test('non-admin users keep state statistics without calling admin-only config commands', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const hass = createHassFixture({ label: 'family-user', friendlyName: 'Family automation' });
  hass.user = { id: 'family', name: 'Family', is_admin: false, is_owner: false };
  const card = shell.mount(hass);
  await waitForLoaded(card);
  assert.equal(hass.__calls.some(call => call.payload?.type === 'automation/config'), false);
  assert.equal(hass.__calls.some(call => call.kind === 'callApi'), false);
  assert.equal(card._loadingPhase, '');
  assert.equal(card.automationStats.has('automation.family-user'), true);
  card.remove();
  assert.deepEqual(shell.errors, []);
});

test('unavailable automations are reported, lower the score and are not queried for config', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const hass = createHassFixture({ label: 'broken-config', friendlyName: 'Broken config automation', state: 'unavailable' });
  const card = shell.mount(hass);
  await waitForLoaded(card);

  assert.equal(hass.__calls.some(call => call.payload?.type === 'automation/config'), false);
  assert.equal(card.unavailableAutomations.length, 1);
  assert.ok(card._calculateHealthScore() <= 74, 'an unavailable automation must not score as Excellent');
  const banner = card.shadowRoot.querySelector('.unavailable-banner');
  assert.ok(banner, 'banner is rendered');
  assert.match(banner.textContent, /1\s+automation has an unavailable or unknown state/);
  assert.match(banner.textContent, /State data does not identify the cause/);
  const toggle = card.shadowRoot.getElementById('aa-unavailable-toggle');
  assert.equal(toggle.getAttribute('aria-pressed'), 'false');
  toggle.click();
  await flushTurns();
  assert.equal(card._showOnlyUnavailable, true);
  assert.equal(card.shadowRoot.getElementById('aa-unavailable-toggle').getAttribute('aria-pressed'), 'true');
  assert.match(card.shadowRoot.textContent, /Broken config automation/);
  card.remove();
  assert.deepEqual(componentLeaks(shell, card), { listeners: [], observers: [] });
  assert.deepEqual(shell.errors, []);
});


test('tab navigation retains keyboard focus through click and refresh renders', { concurrency: false }, async t => {
  const shell = createShell();
  t.after(() => shell.dispose());
  shell.startCase();
  const card = shell.mount(createHassFixture({ label: 'keyboard-tab-focus' }));
  await waitForLoaded(card);

  const performance = card.shadowRoot.querySelector('.tab-btn[data-tab="performance"]');
  performance.focus();
  performance.click();
  assert.equal(card.currentTab, 'performance');
  assert.equal(card.shadowRoot.activeElement?.dataset.tab, 'performance',
    'activating a tab must leave focus on its replacement button');

  await card._loadAndRender();
  await waitForLoaded(card);
  assert.equal(card.shadowRoot.activeElement?.dataset.tab, 'performance',
    'an automatic data refresh must preserve the focused tab');

  card.remove();
  assert.deepEqual(shell.errors, []);
});

for (const autoRefresh of [false, true]) {
  test(`ordinary hass locale refresh preserves search selection with auto_refresh=${autoRefresh}`, { concurrency: false }, async t => {
    const shell=createShell();t.after(()=>shell.dispose());shell.startCase();
    const hass=createHassFixture({label:'locale-search',friendlyName:'QA locale automation'});
    const card=shell.mount(hass,{auto_refresh:autoRefresh,show_support:false});await waitForLoaded(card);
    const input=card.shadowRoot.querySelector('#aa-filter-input');assert.ok(input);
    input.focus();input.value='QA locale';input.dispatchEvent(new shell.window.Event('input',{bubbles:true}));
    const focused=card.shadowRoot.querySelector('#aa-filter-input');focused.setSelectionRange(1,7,'backward');
    const before=hass.__calls.length;const generation=card._sessionGeneration;const cache=card._configCache;
    card.hass={...hass,language:'pl'};
    const pl=card.shadowRoot.querySelector('#aa-filter-input');assert.equal(pl.placeholder,'Szukaj automatyzacji…');assert.equal(pl.value,'QA locale');assert.equal(card.shadowRoot.activeElement,pl);assert.deepEqual([pl.selectionStart,pl.selectionEnd,pl.selectionDirection],[1,7,'backward']);
    assert.equal(hass.__calls.length,before);assert.equal(card._sessionGeneration,generation);assert.equal(card._configCache,cache);
    card.hass={...hass,language:'en'};const en=card.shadowRoot.querySelector('#aa-filter-input');assert.equal(en.placeholder,'Search automations…');assert.equal(en.value,'QA locale');assert.equal(card.shadowRoot.activeElement,en);assert.deepEqual([en.selectionStart,en.selectionEnd,en.selectionDirection],[1,7,'backward']);assert.equal(hass.__calls.length,before);card.remove();shell.assertForeignUnchanged();assert.deepEqual(shell.errors,[]);
  });
}
test('ordinary locale refresh updates first-run and nonadmin trace notice independently', {concurrency:false}, async t=>{
 const shell=createShell();t.after(()=>shell.dispose());shell.startCase();const adminHass=createHassFixture({label:'locale-admin'}),guestHass=createHassFixture({label:'locale-guest'});guestHass.user={id:'qa-guest',is_admin:false};guestHass.language='pl';
 const admin=shell.mount(adminHass,{auto_refresh:false,show_support:false}),guest=shell.mount(guestHass,{auto_refresh:false,show_support:false});await waitForLoaded(admin);await waitForLoaded(guest);
 const a=adminHass.__calls.length,b=guestHass.__calls.length;admin.hass={...adminHass,language:'pl'};assert.match(admin.shadowRoot.querySelector('.intro-headline').textContent,/Znajdź wolne/);assert.match(guest.shadowRoot.querySelector('.intro-headline').textContent,/Znajdź wolne/);
 guest.hass={...guestHass,language:'en'};assert.match(guest.shadowRoot.querySelector('.intro-headline').textContent,/Find slow, failing and suspicious automations/);assert.match(admin.shadowRoot.querySelector('.intro-headline').textContent,/Znajdź wolne/);assert.equal(adminHass.__calls.length,a);assert.equal(guestHass.__calls.length,b);admin.remove();guest.remove();shell.assertForeignUnchanged();assert.deepEqual(shell.errors,[]);
});

test('card options choose the initial tab and apply disabled changes without resetting a user selection', { concurrency: false }, async t => {
  const shell = createShell(); t.after(() => shell.dispose());
  const hass = createHassFixture({ label: 'options-card' });
  hass.states['automation.disabled'] = { entity_id: 'automation.disabled', state: 'off', attributes: { id: 'disabled', friendly_name: 'Disabled' } };
  const card = shell.mount(hass, { default_tab: 'performance', show_disabled: true });
  await waitForLoaded(card);
  assert.equal(card.currentTab, 'performance');
  card.setActiveTab('overview');
  card.setConfig({ default_tab: 'performance', show_disabled: false, auto_refresh: false });
  await waitFor(() => !card._loadingInProgress && !card.automationStats.has('automation.disabled'), 'disabled option applied');
  assert.equal(card.currentTab, 'overview');
  assert.match(card.shadowRoot.textContent, /automations \(1\)/i);
  card.setConfig({ default_tab: 'invalid', show_disabled: false });
  assert.equal(card.currentTab, 'overview');
});

test('refresh preserves focused search selection and list position across consecutive renders', { concurrency: false }, async t => {
  const shell = createShell(); t.after(() => shell.dispose());
  const hass = createHassFixture({ label: 'stable-card', friendlyName: 'Stable automation' });
  const card = shell.mount(hass); await waitForLoaded(card);
  const input = card.shadowRoot.getElementById('aa-filter-input');
  input.focus(); input.setSelectionRange(0, 0);
  card.shadowRoot.querySelector('.auto-list-full').scrollTop = 42;
  card.render(); card.render();
  assert.equal(card.shadowRoot.activeElement.id, 'aa-filter-input');
  assert.equal(card.shadowRoot.activeElement.selectionStart, 0);
  assert.equal(card.shadowRoot.querySelector('.auto-list-full').scrollTop, 42);
  assert.match(card.shadowRoot.innerHTML, /tab-content\.active \{ display: block; animation: none;/);
  assert.equal(card.shadowRoot.querySelector('.auto-item-full').getAttribute('role'), 'button');
});

test('timeline datetime uses HA timezone and selected 24 hour format', { concurrency: false }, async t => {
  const shell = createShell(); t.after(() => shell.dispose());
  const hass = createHassFixture({ label: 'timezone-card' });
  hass.config.time_zone = 'Europe/Warsaw'; hass.language = 'en-US'; hass.locale = { language: 'en-US', time_format: '24' };
  const card = shell.mount(hass); await waitForLoaded(card);
  const formatted = card._formatDateTime(new Date('2026-10-25T01:30:00Z'), { hour: '2-digit', minute: '2-digit' });
  assert.equal(formatted, '02:30');
});

test('timeline and last-updated clock respect local/server and 12/24 preferences', async t => {
  const shell = createShell(); t.after(() => shell.dispose());
  const hass = createHassFixture({ label: 'timezone-preferences' });
  hass.config.time_zone = 'Europe/Warsaw';
  const card = shell.mount(hass); await waitForLoaded(card);
  const instant = new Date('2026-01-15T12:34:00Z');
  for (const language of ['en', 'pl']) for (const time_zone of ['local', 'server']) for (const time_format of ['12', '24']) {
    card._hass = { ...hass, language, locale: { language, time_zone, time_format } };
    // 5.3.5: a 12-hour clock has no leading zero ("1:34 PM").
    const options = { hour: time_format === '12' ? 'numeric' : '2-digit', minute: '2-digit', hour12: time_format === '12', ...(time_zone === 'server' ? { timeZone: 'Europe/Warsaw' } : {}) };
    const expected = new Intl.DateTimeFormat(language, options).format(instant);
    assert.equal(card._formatDateTime(instant, { hour: '2-digit', minute: '2-digit' }), expected, `${language}/${time_zone}/${time_format}`);
    card._lastUpdated = instant;
    assert.equal(card._formatLastUpdated(), expected, `header ${language}/${time_zone}/${time_format}`);
  }
});
