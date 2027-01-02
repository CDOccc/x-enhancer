'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const mainPath = require.resolve('../x-enhancer.user.js');
const libPath = require.resolve('../libs/x-enhancer-masonry.lib.js');
const mainSrc = fs.readFileSync(mainPath, 'utf8');
const libSrc = fs.readFileSync(libPath, 'utf8');

function extractMetaBlock(src) {
  const m = src.match(/\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==/);
  assert.ok(m, 'missing ==UserScript== metadata block');
  return m[0];
}

function parseMetaTags(metaBlock) {
  const tags = [];
  for (const line of metaBlock.split(/\r?\n/)) {
    const m = line.match(/^\/\/ @([^\s]+)(?:\s+(.*))?$/);
    if (m) tags.push({ key: m[1], value: (m[2] || '').trim() });
  }
  return tags;
}

const CURRENT_VERSION = parseMetaTags(extractMetaBlock(mainSrc)).find((t) => t.key === 'version')?.value;
assert.ok(CURRENT_VERSION, 'main metadata must declare @version');

function makeFakeDomEnv({ enableMasonry = true } = {}) {
  const store = new Map();
  store.set(
    'xenh_config_v2',
    JSON.stringify({
      enableMasonryFeed: enableMasonry,
      compactProfileHeader: true,
      restoreProfileLikesTab: true,
    })
  );

  const makeEl = (tag) => {
    const attrs = new Map();
    const classes = new Set();
    const el = {
      nodeType: 1,
      tagName: String(tag || 'DIV').toUpperCase(),
      id: '',
      textContent: '',
      style: {},
      dataset: {},
      children: [],
      isConnected: true,
      classList: {
        add(...cs) { cs.forEach((c) => classes.add(c)); },
        remove(...cs) { cs.forEach((c) => classes.delete(c)); },
        toggle(c, force) {
          const on = force === undefined ? !classes.has(c) : Boolean(force);
          if (on) classes.add(c); else classes.delete(c);
          return on;
        },
        contains(c) { return classes.has(c); },
      },
      setAttribute(k, v) { attrs.set(k, String(v)); if (k === 'id') el.id = String(v); },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      removeAttribute(k) { attrs.delete(k); },
      appendChild(child) { el.children.push(child); return child; },
      replaceChildren(...nodes) { el.children = nodes; },
      remove() { el.isConnected = false; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      closest() { return null; },
      addEventListener() {},
      removeEventListener() {},
      getBoundingClientRect() { return { top: 0, left: 0, width: 600, height: 800, right: 600, bottom: 800 }; },
    };
    return el;
  };

  const docEl = makeEl('HTML');
  const head = makeEl('HEAD');
  const body = makeEl('BODY');
  const document = {
    documentElement: docEl,
    head,
    body,
    readyState: 'loading',
    cookie: 'twid=u%3D12345; ct0=test_ct0',
    title: 'X',
    createElement: makeEl,
    createTextNode(t) { return { nodeType: 3, textContent: String(t) }; },
    createElementNS(_ns, tag) { return makeEl(tag); },
    createDocumentFragment() { return makeEl('FRAGMENT'); },
    getElementById(id) { return head.children.find((c) => c && c.id === id) || null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    removeEventListener() {},
  };

  const warnings = [];
  const errors = [];
  const fakeConsole = {
    log() {},
    info() {},
    debug() {},
    warn(...a) { warnings.push(a.map(String).join(' ')); },
    error(...a) { errors.push(a.map(String).join(' ')); },
  };

  const timers = new Set();
  const safeSetTimeout = () => {
    const id = timers.size + 1;
    timers.add(id);
    return id;
  };
  const safeClearTimeout = (id) => timers.delete(id);

  const pageUnsafe = {
    location: new URL('https://x.com/home'),
    history: { pushState() {}, replaceState() {} },
    navigator: { userAgent: 'Mozilla/5.0 Chrome/130.0.0.0', language: 'zh-CN', languages: ['zh-CN'] },
    document,
    addEventListener() {},
    removeEventListener() {},
    fetch: async () => ({ ok: true, status: 200, text: async () => '{}', json: async () => ({}) }),
    XMLHttpRequest: function FakeXHR() {},
  };
  pageUnsafe.XMLHttpRequest.prototype = { open() {}, send() {}, setRequestHeader() {}, addEventListener() {} };

  const sandboxGlobals = {
    console: fakeConsole,
    document,
    location: new URL('https://x.com/home'),
    history: { pushState() {}, replaceState() {} },
    navigator: { userAgent: 'Mozilla/5.0 Chrome/130.0.0.0', language: 'zh-CN', languages: ['zh-CN'] },
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    sessionStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    innerWidth: 1440,
    innerHeight: 900,
    scrollX: 0,
    scrollY: 0,
    devicePixelRatio: 1,
    URL,
    URLSearchParams,
    Headers: globalThis.Headers,
    AbortController: globalThis.AbortController,
    performance: globalThis.performance,
    MutationObserver: class { observe() {} disconnect() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    IntersectionObserver: class { observe() {} disconnect() {} },
    Event: globalThis.Event,
    CustomEvent: globalThis.CustomEvent || class {},
    Node: { ELEMENT_NODE: 1, TEXT_NODE: 3 },
    HTMLElement: class {},
    Element: class {},
    getComputedStyle: () => ({ getPropertyValue: () => '', display: 'block', flexDirection: 'column', backgroundColor: 'rgb(0, 0, 0)' }),
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    requestAnimationFrame: safeSetTimeout,
    cancelAnimationFrame: safeClearTimeout,
    setTimeout: safeSetTimeout,
    clearTimeout: safeClearTimeout,
    setInterval: safeSetTimeout,
    clearInterval: safeClearTimeout,
    addEventListener() {},
    removeEventListener() {},
    GM_getValue: (k, def) => (store.has(k) ? store.get(k) : def),
    GM_setValue: (k, v) => { store.set(k, v); },
    GM_addStyle: (css) => {
      const s = makeEl('style');
      s.textContent = css;
      head.appendChild(s);
      return s;
    },
    GM_registerMenuCommand: () => {},
    GM_addValueChangeListener: () => 0,
    GM_setClipboard: () => {},
    GM_xmlhttpRequest: () => {},
    GM_download: () => {},
    unsafeWindow: pageUnsafe,
  };

  return { sandboxGlobals, pageUnsafe, head, warnings, errors, store, document };
}

function instrumentMainForProbe(src) {
  const anchor = '  function resetSharedTimelineAccountState() {';
  assert.ok(src.includes(anchor), 'probe anchor missing in main script');
  return src.replace(
    anchor,
    `  try {
    if (typeof __onMasonryProbe === 'function') {
      __onMasonryProbe({
        availability: masonryAvailability,
        hasLib: Boolean(masonryLib),
        hasFeature: Boolean(masonryFeature),
        featureMethods: masonryFeature ? Object.keys(masonryFeature) : [],
        resolveMasonryScrollerEl,
        ensureMasonryStyles,
        ensureCompactProfileHeaderStyles,
        toggleInlineTweetLike,
        toggleInlineTweetBookmark,
        checkActiveAccountChanged,
        getCachedRelayEnv: () => cachedRelayEnv,
        setCachedRelayEnvForTest: (v) => { cachedRelayEnv = v; relayEnvCheckedAt = Date.now(); },
        getCachedXwebQueryClient: () => cachedXwebQueryClient,
        setCachedXwebQueryClientForTest: (v) => { cachedXwebQueryClient = v; xwebQueryClientCheckedAt = Date.now(); },
        revealedTweets,
        state,
        isMasonryRuntimeEnabled,
        isMasonryEnabledForProfile,
        isCompactProfileHeaderEnabled,
        syncCompactProfileHeader,
      });
    }
  } catch (_) {}
${anchor}`
  );
}

test('both files stay under Greasy Fork 2 MB limit with valid metadata and matching runtime versions', () => {
  const LIMIT = 2 * 1024 * 1024;
  const mainBytes = Buffer.byteLength(mainSrc, 'utf8');
  const libBytes = Buffer.byteLength(libSrc, 'utf8');
  assert.ok(mainBytes < LIMIT, `x-enhancer.user.js (${mainBytes} B) must be < 2 MB`);
  assert.ok(libBytes < LIMIT, `libs/x-enhancer-masonry.lib.js (${libBytes} B) must be < 2 MB`);

  const mainTags = parseMetaTags(extractMetaBlock(mainSrc));
  const libTags = parseMetaTags(extractMetaBlock(libSrc));

  const mainVer = mainTags.find((t) => t.key === 'version')?.value;
  const libVer = libTags.find((t) => t.key === 'version')?.value;
  assert.ok(mainVer && libVer, 'both metadata blocks must declare @version');
  assert.equal(libVer, mainVer, 'library @version must match main @version');

  const mainRuntimeVer = (mainSrc.match(/const SCRIPT_VERSION = '([^']+)';/) || [])[1];
  const libRuntimeVer = (libSrc.match(/const LIB_VERSION = '([^']+)';/) || [])[1];
  assert.equal(mainRuntimeVer, mainVer, 'SCRIPT_VERSION must match main @version');
  assert.equal(libRuntimeVer, libVer, 'LIB_VERSION must match library @version');

  assert.ok(libTags.some((t) => t.key === 'name' && t.value.length > 0));
  assert.ok(libTags.some((t) => t.key === 'description' && t.value.length > 0));
  assert.ok(libTags.some((t) => t.key === 'license' && t.value === 'MIT'));
  assert.ok(!libTags.some((t) => ['match', 'include', 'grant'].includes(t.key)), 'library must not declare @match/@include/@grant');
});

test('host bridge key sets match semantically between main script and library', () => {
  const libDestr = libSrc.match(/function createMasonrySubsystem\(host\) \{[\s\S]*?const \{([\s\S]*?)\} = host;/);
  assert.ok(libDestr, 'library must destructure host');
  const libKeys = new Set(libDestr[1].split(',').map((s) => s.trim()).filter(Boolean));

  const mainPass = mainSrc.match(/createMasonrySubsystem\(\{([\s\S]*?)\}\);/);
  assert.ok(mainPass, 'main script must invoke createMasonrySubsystem({...})');
  const mainKeys = new Set(mainPass[1].split(',').map((s) => s.split(':')[0].trim()).filter(Boolean));

  assert.deepEqual([...libKeys].filter((k) => !mainKeys.has(k)), []);
  assert.deepEqual([...mainKeys].filter((k) => !libKeys.has(k)), []);
});

test('real executable integration: private lexical closure and unwrapped classic script initialize Masonry with zero page-global leak', () => {
  // 1. Wrapped closure (Tampermonkey / Violentmonkey / Safari @require semantics)
  {
    const env = makeFakeDomEnv();
    let probe = null;
    const ctx = vm.createContext({
      ...env.sandboxGlobals,
      __onMasonryProbe: (p) => { probe = p; },
    });
    ctx.window = ctx;
    ctx.globalThis = ctx;

    vm.runInContext(`(function () {\n${libSrc}\n${instrumentMainForProbe(mainSrc)}\n})();`, ctx);
    assert.equal('__XENH_MASONRY_LIB_PRIVATE__' in env.pageUnsafe, false);
    assert.equal('__XENH_MASONRY_SANDBOX_LIB__' in env.pageUnsafe, false);
    assert.equal('__XENH_MASONRY_LIB_PRIVATE__' in ctx, false);
    assert.equal(probe.availability, 'ready');
    assert.equal(probe.hasFeature, true);
    assert.ok(probe.featureMethods.length >= 27);
    assert.equal(env.errors.length, 0);

    probe.ensureCompactProfileHeaderStyles();
    assert.ok(env.head.children.some((c) => c.id === 'xenh-styles-compact-profile'));
    assert.ok(!env.head.children.some((c) => c.id === 'xenh-styles-masonry'));
  }

  // 2. Unwrapped classic-script execution even when window === unsafeWindow (main-world)
  {
    const env = makeFakeDomEnv();
    let probe = null;
    const ctx = vm.createContext({
      ...env.sandboxGlobals,
      __onMasonryProbe: (p) => { probe = p; },
    });
    ctx.window = ctx;
    ctx.globalThis = ctx;
    ctx.unsafeWindow = ctx;

    vm.runInContext(libSrc, ctx);
    assert.equal('__XENH_MASONRY_LIB_PRIVATE__' in ctx, false, 'const top-level binding must never create global property');
    assert.equal('__XENH_MASONRY_SANDBOX_LIB__' in ctx, false, 'must never publish sandbox fallback onto shared page global');
    vm.runInContext(instrumentMainForProbe(mainSrc), ctx);
    assert.equal(probe.availability, 'ready');
    assert.equal(probe.hasFeature, true);
    assert.equal(env.errors.length, 0);
  }
});

test('real executable integration: separate closure sharing verified isolated sandbox discovers library safely', () => {
  const env = makeFakeDomEnv();
  let probe = null;
  const ctx = vm.createContext({
    ...env.sandboxGlobals,
    __onMasonryProbe: (p) => { probe = p; },
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInContext(`(function () {\n${libSrc}\n})();`, ctx);
  assert.equal('__XENH_MASONRY_SANDBOX_LIB__' in env.pageUnsafe, false, 'must never leak to unsafeWindow');
  const desc = Object.getOwnPropertyDescriptor(ctx, '__XENH_MASONRY_SANDBOX_LIB__');
  assert.ok(desc && desc.value && desc.enumerable === false && desc.writable === false && Object.isFrozen(desc.value));

  vm.runInContext(`(function () {\n${instrumentMainForProbe(mainSrc)}\n})();`, ctx);
  assert.equal(probe.availability, 'ready');
  assert.equal(probe.hasFeature, true);
  assert.equal(env.errors.length, 0);
});

test('real executable integration: trust boundary fails closed against execution-global getters, inherited globals, missing unsafeWindow, and blocked publication', () => {
  const makeSpoof = (onCalled) =>
    Object.freeze({
      apiVersion: 1,
      version: CURRENT_VERSION,
      buildMasonryCss: () => '#xenh-masonry-host {}',
      createMasonrySubsystem: () => { onCalled(); return {}; },
    });

  // 1. Ordinary shared-page global property (window === unsafeWindow)
  {
    const env = makeFakeDomEnv();
    let probe = null;
    let called = false;
    const ctx = vm.createContext({ ...env.sandboxGlobals, __onMasonryProbe: (p) => { probe = p; } });
    ctx.window = ctx;
    ctx.globalThis = ctx;
    ctx.unsafeWindow = ctx;
    ctx.__XENH_MASONRY_LIB_PRIVATE__ = makeSpoof(() => { called = true; });
    ctx.__XENH_MASONRY_SANDBOX_LIB__ = makeSpoof(() => { called = true; });
    vm.runInContext(`(function () {\n${instrumentMainForProbe(mainSrc)}\n})();`, ctx);
    assert.equal(called, false);
    assert.equal(probe.availability, 'missing');
  }

  // 2. Getter on ACTUAL execution global (globalThis) -> getter must NOT even be invoked!
  {
    const env = makeFakeDomEnv();
    let probe = null;
    let getterInvoked = false;
    let factoryCalled = false;
    const ctx = vm.createContext({ ...env.sandboxGlobals, __onMasonryProbe: (p) => { probe = p; } });
    ctx.window = ctx;
    ctx.globalThis = ctx;
    Object.defineProperty(ctx, '__XENH_MASONRY_LIB_PRIVATE__', {
      get() { getterInvoked = true; return makeSpoof(() => { factoryCalled = true; }); },
      configurable: true,
    });
    Object.defineProperty(ctx, '__XENH_MASONRY_SANDBOX_LIB__', {
      get() { getterInvoked = true; return makeSpoof(() => { factoryCalled = true; }); },
      configurable: true,
    });
    vm.runInContext(`(function () {\n${instrumentMainForProbe(mainSrc)}\n})();`, ctx);
    assert.equal(getterInvoked, false, 'global getter must never be invoked');
    assert.equal(factoryCalled, false, 'spoof factory must never be called');
    assert.equal(probe.availability, 'missing');
  }

  // 3. Inherited property on ACTUAL execution global prototype -> rejected!
  {
    const env = makeFakeDomEnv();
    let probe = null;
    let called = false;
    const proto = {
      __XENH_MASONRY_LIB_PRIVATE__: makeSpoof(() => { called = true; }),
      __XENH_MASONRY_SANDBOX_LIB__: makeSpoof(() => { called = true; }),
    };
    const sandboxObj = Object.assign(Object.create(proto), env.sandboxGlobals, {
      __onMasonryProbe: (p) => { probe = p; },
    });
    const ctx = vm.createContext(sandboxObj);
    ctx.window = ctx;
    ctx.globalThis = ctx;
    vm.runInContext(`(function () {\n${instrumentMainForProbe(mainSrc)}\n})();`, ctx);
    assert.equal(called, false, 'inherited global factory must never be called');
    assert.equal(probe.availability, 'missing');
  }

  // 4. Missing unsafeWindow with global candidate -> rejected!
  {
    const env = makeFakeDomEnv();
    let probe = null;
    let called = false;
    const globals = { ...env.sandboxGlobals, __onMasonryProbe: (p) => { probe = p; } };
    delete globals.unsafeWindow;
    const ctx = vm.createContext(globals);
    ctx.window = ctx;
    ctx.globalThis = ctx;
    Object.defineProperty(ctx, '__XENH_MASONRY_LIB_PRIVATE__', {
      value: makeSpoof(() => { called = true; }),
      writable: false,
      enumerable: false,
      configurable: true,
    });
    Object.defineProperty(ctx, '__XENH_MASONRY_SANDBOX_LIB__', {
      value: makeSpoof(() => { called = true; }),
      writable: false,
      enumerable: false,
      configurable: true,
    });
    vm.runInContext(`(function () {\n${instrumentMainForProbe(mainSrc)}\n})();`, ctx);
    assert.equal(called, false, 'must reject global candidates when unsafeWindow isolation cannot be verified');
    assert.equal(probe.availability, 'missing');
  }

  // 5. Existing non-configurable property blocking fallback publication -> library marks blocked & main fails closed!
  {
    const env = makeFakeDomEnv();
    let probe = null;
    let called = false;
    const ctx = vm.createContext({ ...env.sandboxGlobals, __onMasonryProbe: (p) => { probe = p; } });
    ctx.window = ctx;
    ctx.globalThis = ctx;
    Object.defineProperty(ctx, '__XENH_MASONRY_SANDBOX_LIB__', {
      value: makeSpoof(() => { called = true; }),
      writable: false,
      enumerable: false,
      configurable: false,
    });
    vm.runInContext(`(function () {\n${libSrc}\n})();`, ctx);
    vm.runInContext(`(function () {\n${instrumentMainForProbe(mainSrc)}\n})();`, ctx);
    assert.equal(called, false, 'existing non-configurable property blocking publication must fail closed');
    assert.equal(probe.availability, 'missing');
  }
});

test('real executable integration: stale version, wrong apiVersion, throwing factory, malformed subsystem, and independently throwing CSS builder degrade safely', () => {
  const validFeature = () => {
    const methods = [
      'isActiveForLikes', 'wantsRouteMasonry', 'viewerRevision', 'refreshBlockedFilter',
      'syncAllMuteState', 'toggleLegacy', 'isMounted', 'isMountedForLikes', 'isAwaitingShell',
      'needsImmediateSync', 'syncShellDecorations', 'isFreshLikesSync', 'wantsObserveGqlUrl',
      'wantsObserveMutationUrl', 'augmentHomeSeenTweetIds', 'confirmHomeSeenTweetIds',
      'onTimelineNetworkStatus', 'beginRequest', 'observeGqlResponse', 'observeMutationResponse',
      'syncTimelinePage', 'syncLikes', 'captureShellHandoff', 'deactivate', 'onRouteChange',
      'onAccountChange', 'onConfigChange',
    ];
    const feat = {};
    for (const m of methods) feat[m] = () => false;
    return { masonryFeature: feat, resolveMasonryScrollerEl: () => null };
  };

  const scenarios = [
    {
      name: 'stale release version',
      lib: Object.freeze({ apiVersion: 1, version: '0.0.1-stale', buildMasonryCss: () => '#xenh-masonry-host {}', createMasonrySubsystem: validFeature }),
      expectedStatus: 'incompatible',
    },
    {
      name: 'wrong apiVersion',
      lib: Object.freeze({ apiVersion: 99, version: CURRENT_VERSION, buildMasonryCss: () => '#xenh-masonry-host {}', createMasonrySubsystem: validFeature }),
      expectedStatus: 'incompatible',
    },
    {
      name: 'throwing factory',
      lib: Object.freeze({
        apiVersion: 1,
        version: CURRENT_VERSION,
        buildMasonryCss: () => '#xenh-masonry-host {}',
        createMasonrySubsystem: () => { throw new Error('init boom'); },
      }),
      expectedStatus: 'failed',
    },
    {
      name: 'malformed subsystem (missing required methods)',
      lib: Object.freeze({
        apiVersion: 1,
        version: CURRENT_VERSION,
        buildMasonryCss: () => '#xenh-masonry-host {}',
        createMasonrySubsystem: () => ({ masonryFeature: {}, resolveMasonryScrollerEl: () => null }),
      }),
      expectedStatus: 'failed',
    },
    {
      name: 'throwing subsystem getter',
      lib: Object.freeze({
        apiVersion: 1,
        version: CURRENT_VERSION,
        buildMasonryCss: () => '#xenh-masonry-host {}',
        createMasonrySubsystem: () => ({
          get masonryFeature() { throw new Error('getter boom'); },
        }),
      }),
      expectedStatus: 'failed',
    },
    {
      name: 'valid subsystem with independently throwing CSS builder',
      lib: Object.freeze({
        apiVersion: 1,
        version: CURRENT_VERSION,
        buildMasonryCss: () => { throw new Error('css boom'); },
        createMasonrySubsystem: validFeature,
      }),
      expectedStatus: 'failed',
    },
  ];

  for (const sc of scenarios) {
    const env = makeFakeDomEnv();
    let probe = null;
    const ctx = vm.createContext({ ...env.sandboxGlobals, __onMasonryProbe: (p) => { probe = p; } });
    ctx.window = ctx;
    ctx.globalThis = ctx;
    Object.defineProperty(ctx, '__XENH_MASONRY_SANDBOX_LIB__', {
      value: sc.lib,
      writable: false,
      enumerable: false,
      configurable: true,
    });

    vm.runInContext(`(function () {\n${instrumentMainForProbe(mainSrc)}\n})();`, ctx);
    assert.ok(probe, sc.name);
    assert.equal(probe.availability, sc.expectedStatus, sc.name);
    assert.equal(probe.hasFeature, false, sc.name);
    assert.equal(probe.isMasonryRuntimeEnabled(), false, sc.name);
    assert.equal(probe.resolveMasonryScrollerEl(), null, sc.name);
    assert.doesNotThrow(() => probe.ensureMasonryStyles(), sc.name);
  }
});

test('real executable integration: missing library preserves Compact Profile Header, Inline Likes Like/Bookmark, and account-switch cache invalidation', async () => {
  const env = makeFakeDomEnv();
  let probe = null;
  const fetchCalls = [];
  env.pageUnsafe.fetch = async (url, init) => {
    fetchCalls.push({ url: String(url), method: init && init.method });
    return {
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      text: async () => JSON.stringify({ data: { favorite_tweet: 'Done', tweet_bookmark_put: 'Done' } }),
      json: async () => ({ data: { favorite_tweet: 'Done', tweet_bookmark_put: 'Done' } }),
    };
  };

  const ctx = vm.createContext({ ...env.sandboxGlobals, __onMasonryProbe: (p) => { probe = p; } });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInContext(`(function () {\n${instrumentMainForProbe(mainSrc)}\n})();`, ctx);
  assert.equal(probe.availability, 'missing');
  assert.equal(probe.hasFeature, false);

  // 1. Compact Profile Header stylesheet still installs independently
  probe.ensureCompactProfileHeaderStyles();
  assert.ok(env.head.children.some((c) => c.id === 'xenh-styles-compact-profile'));

  // 2. Inline Likes Like & Bookmark remain functional via standalone fallbackViewerQueue
  const model = { tweetId: '998877', favorited: false, favoriteCount: 4, bookmarked: false };
  probe.state.inlineLikes.accountUid = '12345';
  probe.state.inlineLikes.items = [model];
  probe.state.inlineLikes.itemsById = new Map([[model.tweetId, model]]);
  probe.state.likesQueryMeta = {
    FavoriteTweet: { queryId: 'qid_fav', base: 'https://x.com/i/api/graphql', opName: 'FavoriteTweet', isXweb: false },
    CreateBookmark: { queryId: 'qid_bm', base: 'https://x.com/i/api/graphql', opName: 'CreateBookmark', isXweb: false },
  };
  const fakeBtn = { classList: { toggle() {} }, setAttribute() {}, querySelector() { return null; } };
  const fakeCount = { textContent: '4' };

  await probe.toggleInlineTweetLike(model, fakeBtn, fakeCount);
  assert.equal(model.favorited, true);
  assert.equal(model.favoriteCount, 5);
  await probe.toggleInlineTweetBookmark(model, fakeBtn);
  assert.equal(model.bookmarked, true);
  assert.ok(fetchCalls.some((c) => c.url.includes('FavoriteTweet')));
  assert.ok(fetchCalls.some((c) => c.url.includes('CreateBookmark')));

  // 3. Account A -> B -> A switches MUST clear shared Relay / QueryClient / revealed caches even without Masonry lib
  probe.state.currentAccountUid = '42';
  probe.setCachedRelayEnvForTest({ fakeEnv: 'acct-42' });
  probe.setCachedXwebQueryClientForTest({ fakeClient: 'acct-42' });
  probe.revealedTweets.add('42:tweet-1');
  env.document.cookie = 'twid=u%3D12345; ct0=test_ct0';
  probe.checkActiveAccountChanged();
  assert.equal(probe.state.currentAccountUid, '12345');
  assert.equal(probe.getCachedRelayEnv(), null, 'cachedRelayEnv must reset on account switch without library');
  assert.equal(probe.getCachedXwebQueryClient(), null, 'cachedXwebQueryClient must reset on account switch without library');
  assert.equal(probe.revealedTweets.size, 0, 'revealedTweets must clear on account switch without library');

  // Logout branch must also clear shared caches
  probe.setCachedRelayEnvForTest({ fakeEnv: 'acct-12345' });
  probe.setCachedXwebQueryClientForTest({ fakeClient: 'acct-12345' });
  env.document.cookie = 'ct0=test_ct0';
  probe.checkActiveAccountChanged();
  assert.equal(probe.getCachedRelayEnv(), null, 'cachedRelayEnv must reset on logout without library');
  assert.equal(probe.getCachedXwebQueryClient(), null, 'cachedXwebQueryClient must reset on logout without library');
});

test('compact profile header only activates when Masonry View is enabled for profile pages', () => {
  // With Masonry library loaded
  {
    const env = makeFakeDomEnv({ enableMasonry: false });
    let probe = null;
    const ctx = vm.createContext({
      ...env.sandboxGlobals,
      __onMasonryProbe: (p) => { probe = p; },
    });
    ctx.window = ctx;
    ctx.globalThis = ctx;
    vm.runInContext(`(function () {\n${libSrc}\n${instrumentMainForProbe(mainSrc)}\n})();`, ctx);

    // Default: compactProfileHeader=true, enableMasonryFeed=false -> MUST be disabled
    assert.equal(probe.state.config.compactProfileHeader, true);
    assert.equal(probe.state.config.enableMasonryFeed, false);
    assert.equal(probe.isMasonryEnabledForProfile(), false);
    assert.equal(probe.isCompactProfileHeaderEnabled(), false);

    // syncCompactProfileHeader must NOT inject compact profile CSS when Masonry is off
    probe.syncCompactProfileHeader();
    assert.equal(env.head.children.some((c) => c.id === 'xenh-styles-compact-profile'), false);

    // Masonry ON + profile page enabled + compactProfileHeader ON -> active
    probe.state.config.enableMasonryFeed = true;
    probe.state.config.masonryPages = { ...probe.state.config.masonryPages, profile: true };
    assert.equal(probe.isMasonryEnabledForProfile(), true);
    assert.equal(probe.isCompactProfileHeaderEnabled(), true);

    // Masonry ON + profile page disabled -> inactive
    probe.state.config.masonryPages = { ...probe.state.config.masonryPages, profile: false };
    assert.equal(probe.isMasonryEnabledForProfile(), false);
    assert.equal(probe.isCompactProfileHeaderEnabled(), false);

    // Masonry ON + profile page enabled + compactProfileHeader OFF -> inactive
    probe.state.config.masonryPages = { ...probe.state.config.masonryPages, profile: true };
    probe.state.config.compactProfileHeader = false;
    assert.equal(probe.isMasonryEnabledForProfile(), true);
    assert.equal(probe.isCompactProfileHeaderEnabled(), false);
  }

  // Without Masonry library loaded -> always inactive even if both config flags are true
  {
    const env = makeFakeDomEnv();
    let probe = null;
    const ctx = vm.createContext({
      ...env.sandboxGlobals,
      __onMasonryProbe: (p) => { probe = p; },
    });
    ctx.window = ctx;
    ctx.globalThis = ctx;
    vm.runInContext(`(function () {\n${instrumentMainForProbe(mainSrc)}\n})();`, ctx);

    probe.state.config.enableMasonryFeed = true;
    probe.state.config.compactProfileHeader = true;
    probe.state.config.masonryPages = { ...probe.state.config.masonryPages, profile: true };
    assert.equal(probe.isMasonryEnabledForProfile(), false);
    assert.equal(probe.isCompactProfileHeaderEnabled(), false);
    probe.syncCompactProfileHeader();
    assert.equal(env.head.children.some((c) => c.id === 'xenh-styles-compact-profile'), false);
  }
});
