'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const mainSource = require('node:fs').readFileSync(require.resolve('../x-enhancer.user.js'), 'utf8');
const libSource = require('node:fs').readFileSync(require.resolve('../libs/x-enhancer-masonry.lib.js'), 'utf8');

function region(start, end) {
  for (const src of [mainSource, libSource]) {
    const i = src.indexOf(start);
    if (i !== -1) {
      const j = src.indexOf(end, i + 1);
      if (j > i) return src.slice(i, j);
    }
  }
  assert.fail(`missing region: ${start} -> ${end}`);
}

function loadTranslationApi() {
  const state = { uid: 'acct-A', targetLang: 'zh-cn', locale: 'zh-CN' };
  const api = new Function('state', `
    const getLoggedInUserId = () => state.uid;
    const getActiveLocale = () => state.locale;
    const t = (k, vars) => vars ? k + ':' + JSON.stringify(vars) : k;
    const getPageObjectKeys = (obj) => Object.keys(obj || {});
    const canShowTweet = (tw) => Boolean(tw && tw.id && (!tw.visibility || (!tw.visibility.limited && !tw.visibility.sensitive)));
    const isElementNode = (el) => Boolean(el && el.nodeType === 1);
    const xApi = async () => ({ ok: false, status: 500, error: 'stub' });
    ${region('  function normalizeTranslationEntitySet(', '  function parseSingleTweetModel(')}
    ${region('  const MASONRY_TRANSLATE_ICON_PATH =', '  function createMasonryCardRenderer(')}
    ${region('  function readRelayEntries(', '  // Incrementally measure Relay timeline')}
    ${region('  function isTweetArticle(', '  const OWN_NODE_SEL =')}
    return {
      extractTweetTranslation,
      parseGrokTranslationNdjson,
      formatTranslationLanguageName,
      createMasonryTranslationController,
      readRelayEntries,
      isTweetArticle,
    };
  `)(state);
  return { ...api, state };
}

test('extractTweetTranslation parses x-web GraphQL and Classic Redux shapes', () => {
  const { extractTweetTranslation } = loadTranslationApi();

  // x-web / Classic raw GraphQL
  const xweb = extractTweetTranslation(
    {
      grok_translated_post_with_availability: {
        is_available: true,
        data: {
          translation: '好像在写东西…\n#FursuitEveryday',
          source_language: 'ja',
          localized_source_language: null,
          entities: { hashtags: [{ indices: [8, 24], text: 'FursuitEveryday' }] },
        },
      },
    },
    { lang: 'ja' }
  );
  assert.equal(xweb.lang, 'ja');
  assert.equal(xweb.isTranslatable, true);
  assert.equal(xweb.translation.text, '好像在写东西…\n#FursuitEveryday');
  assert.equal(xweb.translation.sourceLang, 'ja');
  assert.equal(xweb.translation.autoTranslated, true);
  assert.equal(xweb.translation.entities.hashtags.length, 1);

  // Classic Redux normalized shape
  const classic = extractTweetTranslation(
    { is_translatable: true },
    {
      lang: 'ko',
      grok_translated_post: {
        translation: '渗入的阳光 ✨️',
        source_language: 'ko',
        localized_source_language: '韩语',
        destination_language: 'zh',
        entities: { hashtags: [], urls: [] },
      },
    }
  );
  assert.equal(classic.lang, 'ko');
  assert.equal(classic.isTranslatable, true);
  assert.equal(classic.translation.localizedSourceLang, '韩语');
  assert.equal(classic.translation.targetLang, 'zh');
  assert.equal(classic.translation.entities, null);

  // Unavailable precomputed translation but explicit is_translatable=true
  const manualOnly = extractTweetTranslation(
    {
      is_translatable: true,
      grok_translated_post_with_availability: { is_available: false, data: null },
    },
    { lang: 'ko' }
  );
  assert.equal(manualOnly.isTranslatable, true);
  assert.equal(manualOnly.translation, null);

  // Explicit is_translatable=false
  const blocked = extractTweetTranslation(
    {
      is_translatable: false,
      grok_translated_post_with_availability: { is_available: false, data: null },
    },
    { lang: 'zh' }
  );
  assert.equal(blocked.isTranslatable, false);
  assert.equal(blocked.translation, null);
});

test('readRelayEntries allowlists grok_translated_post_with_availability while skipping other grok_* fields', () => {
  const { readRelayEntries } = loadTranslationApi();
  const records = new Map([
    [
      'tweet:1',
      {
        __id: 'tweet:1',
        rest_id: '1',
        grok_analysis_button: true,
        grok_annotations: { __ref: 'annot:1' },
        grok_share_attachment: { __ref: 'share:1' },
        'grok_translated_post_with_availability(lang:"zh")': { __ref: 'gt:1' },
        'grok_translated_post_with_availability(lang:"en")': { __ref: 'gt:empty' },
      },
    ],
    ['annot:1', { is_image_editable_by_grok: true }],
    ['share:1', { url: 'https://grok.com' }],
    ['gt:1', { is_available: true, data: { __ref: 'gt:1:data' } }],
    ['gt:1:data', { translation: '测试译文', source_language: 'ja' }],
    ['gt:empty', { is_available: false, data: null }],
  ]);
  const [expanded] = readRelayEntries(records, ['tweet:1']);
  assert.equal(expanded.grok_analysis_button, undefined);
  assert.equal(expanded.grok_annotations, undefined);
  assert.equal(expanded.grok_share_attachment, undefined);
  assert.equal(expanded.grok_translated_post_with_availability.is_available, true);
  assert.equal(expanded.grok_translated_post_with_availability.data.translation, '测试译文');
});

test('parseGrokTranslationNdjson concatenates streaming delta tokens and merges entities', () => {
  const { parseGrokTranslationNdjson } = loadTranslationApi();
  const ndjson = [
    JSON.stringify({ result: { content_type: 'POST', text: '#' } }),
    JSON.stringify({ result: { content_type: 'POST', text: 'Fursuit', entities: { hashtags: [{ indices: [0, 8], text: 'Fursuit' }] } } }),
    JSON.stringify({ result: { content_type: 'POLL', text: 'ignore poll' } }),
    JSON.stringify({ result: { content_type: 'POST', text: '\n慵懒的心情🫧' } }),
  ].join('\n');
  const ok = parseGrokTranslationNdjson(ndjson);
  assert.equal(ok.ok, true);
  assert.equal(ok.text, '#Fursuit\n慵懒的心情🫧');
  assert.equal(ok.entities.hashtags[0].text, 'Fursuit');

  const err = parseGrokTranslationNdjson(
    '{"error":{"content_type":"POST","code":0,"message":"Unknown translation error"}}\n{"error":{"code":60,"message":"No text found in the response"}}'
  );
  assert.equal(err.ok, false);
  assert.equal(err.errorCode, 60);

  // P2-05: Partial text followed by explicit stream error MUST return ok: false (never cache truncated translation)
  const partialErr = parseGrokTranslationNdjson([
    JSON.stringify({ result: { content_type: 'POST', text: 'Partial ' } }),
    JSON.stringify({ error: { code: 500, message: 'Stream interrupted' } }),
  ].join('\n'));
  assert.equal(partialErr.ok, false);
  assert.equal(partialErr.errorCode, 500);
});

test('translation controller deduplicates, respects masks, toggles locally, and isolates account A-B-A switches', async () => {
  const { createMasonryTranslationController, state } = loadTranslationApi();
  let calls = 0;
  let resolveSlow;
  const ctrl = createMasonryTranslationController({
    getAccountUid: () => state.uid,
    getTargetLang: () => state.targetLang,
    requestTranslation: ({ tweetId }) => {
      calls++;
      if (tweetId === 'slow') {
        return new Promise((resolve) => {
          resolveSlow = resolve;
        });
      }
      return Promise.resolve({ ok: true, text: '已翻译文本' });
    },
  });

  // Masked tweet cannot be translated
  const masked = { id: 'm1', text: 'Hello', lang: 'en', isTranslatable: true, visibility: { sensitive: true, limited: false } };
  assert.equal(ctrl.getState(masked).showBar, false);
  assert.equal(await ctrl.fetchTranslation(masked), false);
  assert.equal(calls, 0);

  // Explicit isTranslatable=false hides bar; unknown isTranslatable checks lang diff
  assert.equal(ctrl.getState({ id: 'zh1', text: '你好', lang: 'zh', isTranslatable: null }).showBar, false);
  assert.equal(ctrl.getState({ id: 'und1', text: '2027', lang: 'und', isTranslatable: null }).showBar, false);
  assert.equal(ctrl.getState({ id: 'ja1', text: 'こんにちは', lang: 'ja', isTranslatable: null }).showBar, true);
  assert.equal(ctrl.getState({ id: 'ja2', text: 'こんにちは', lang: 'ja', isTranslatable: false }).showBar, false);

  // Dedupes concurrent fetch and toggles locally with 0 extra network calls
  const tw = { id: '100', text: 'Hello world', lang: 'en', isTranslatable: true };
  let notified = 0;
  const unsub = ctrl.subscribe('100', () => notified++);
  const [r1, r2] = await Promise.all([ctrl.fetchTranslation(tw), ctrl.fetchTranslation(tw)]);
  assert.equal(r1, true);
  assert.equal(r2, true);
  assert.equal(calls, 1);
  assert.equal(ctrl.getState(tw).isShowingTranslation, true);
  assert.equal(ctrl.getState(tw).translation.text, '已翻译文本');
  assert.ok(notified >= 2);

  ctrl.toggle(tw);
  assert.equal(ctrl.getState(tw).isShowingTranslation, false);
  ctrl.toggle(tw);
  assert.equal(ctrl.getState(tw).isShowingTranslation, true);
  assert.equal(calls, 1);
  unsub();

  // Re-seeding auto-translation does NOT override user's explicit original toggle
  const autoTw = {
    id: '200',
    text: '스며드는 햇빛',
    lang: 'ko',
    isTranslatable: true,
    translation: { text: '渗入的阳光', sourceLang: 'ko', autoTranslated: true },
  };
  assert.equal(ctrl.getState(autoTw).isShowingTranslation, true);
  ctrl.toggle(autoTw);
  assert.equal(ctrl.getState(autoTw).isShowingTranslation, false);
  ctrl.seedFromTweet(autoTw);
  assert.equal(ctrl.getState(autoTw).isShowingTranslation, false);

  // A -> B -> A rejects stale in-flight response
  const slowTw = { id: 'slow', text: 'Slow post', lang: 'en', isTranslatable: true };
  const pending = ctrl.fetchTranslation(slowTw);
  await Promise.resolve();
  state.uid = 'acct-B';
  ctrl.reset();
  state.uid = 'acct-A';
  ctrl.reset();
  resolveSlow({ ok: true, text: '过期的译文' });
  assert.equal(await pending, false);
  assert.equal(ctrl.getState(slowTw).hasTranslation, false);
});

test('translation controller enforces target-language matching (incl. zh-CN vs zh-TW), stops queued tasks on 429, and settles queued promises on reset', async () => {
  const { createMasonryTranslationController, state } = loadTranslationApi();
  state.targetLang = 'zh-CN';

  // Mismatched target language precomputed translation is rejected by both seedFromTweet and getState
  const ctrlLang = createMasonryTranslationController({
    getAccountUid: () => state.uid,
    getTargetLang: () => state.targetLang,
    requestTranslation: async () => ({ ok: true, text: '简体中文译文' }),
  });
  const frenchAuto = {
    id: 'fr1',
    text: 'Hello world',
    lang: 'en',
    isTranslatable: true,
    translation: { text: 'bonjour', sourceLang: 'en', targetLang: 'fr', autoTranslated: true },
  };
  assert.equal(ctrlLang.seedFromTweet(frenchAuto), false);
  const frState = ctrlLang.getState(frenchAuto);
  assert.equal(frState.hasTranslation, false);
  assert.equal(frState.isShowingTranslation, false);

  // zh-CN and zh-TW are kept strictly distinct in cache
  const zhTw = { id: 'zh-script', text: 'Hello', lang: 'en', isTranslatable: true };
  assert.equal(await ctrlLang.fetchTranslation(zhTw), true);
  assert.equal(ctrlLang.getState(zhTw).hasTranslation, true);
  state.targetLang = 'zh-TW';
  assert.equal(ctrlLang.getState(zhTw).hasTranslation, false);
  state.targetLang = 'zh-CN';

  // Queued tasks re-check rateLimitedUntil before executing (429 stops subsequent queued calls)
  let rlCalls = 0;
  const ctrlRl = createMasonryTranslationController({
    getAccountUid: () => state.uid,
    getTargetLang: () => state.targetLang,
    maxConcurrency: 1,
    requestTranslation: async () => {
      rlCalls++;
      return { ok: false, status: 429, rateLimitedUntil: Date.now() + 60_000, error: 'rate limited' };
    },
  });
  const [a, b, c] = await Promise.all([
    ctrlRl.fetchTranslation({ id: 'rl1', text: 'one', lang: 'en', isTranslatable: true }),
    ctrlRl.fetchTranslation({ id: 'rl2', text: 'two', lang: 'en', isTranslatable: true }),
    ctrlRl.fetchTranslation({ id: 'rl3', text: 'three', lang: 'en', isTranslatable: true }),
  ]);
  assert.deepEqual([a, b, c], [false, false, false]);
  assert.equal(rlCalls, 1);

  // Queued tasks waiting in waitQueue settle cleanly to false on reset()
  let finishFirst;
  const ctrlReset = createMasonryTranslationController({
    getAccountUid: () => state.uid,
    getTargetLang: () => state.targetLang,
    maxConcurrency: 1,
    requestTranslation: () => new Promise((resolve) => { finishFirst = resolve; }),
  });
  const p1 = ctrlReset.fetchTranslation({ id: 'q1', text: 'first', lang: 'en', isTranslatable: true });
  const p2 = ctrlReset.fetchTranslation({ id: 'q2', text: 'second', lang: 'en', isTranslatable: true });
  const p3 = ctrlReset.fetchTranslation({ id: 'q3', text: 'third', lang: 'en', isTranslatable: true });
  await Promise.resolve();
  ctrlReset.reset();
  assert.equal(await p2, false);
  assert.equal(await p3, false);
  finishFirst({ ok: true, text: 'late' });
  assert.equal(await p1, false);

  // Hung requests abort via signal and do not starve new requests after reset()
  let abortedCount = 0;
  let newAccountCalls = 0;
  const ctrlHung = createMasonryTranslationController({
    getAccountUid: () => state.uid,
    getTargetLang: () => state.targetLang,
    maxConcurrency: 2,
    requestTranslation: ({ expectedAccountUid, signal }) => {
      if (expectedAccountUid === 'A') {
        return new Promise(() => {
          if (signal) signal.addEventListener('abort', () => { abortedCount++; }, { once: true });
        });
      }
      newAccountCalls++;
      return Promise.resolve({ ok: true, text: 'Account B translation' });
    },
  });
  state.uid = 'A';
  ctrlHung.fetchTranslation({ id: 'h1', text: 'hang 1', lang: 'en', isTranslatable: true });
  ctrlHung.fetchTranslation({ id: 'h2', text: 'hang 2', lang: 'en', isTranslatable: true });
  await Promise.resolve();
  state.uid = 'B';
  ctrlHung.reset();
  assert.equal(abortedCount, 2);
  const okB = await ctrlHung.fetchTranslation({ id: 'b1', text: 'fresh B', lang: 'en', isTranslatable: true });
  assert.equal(okB, true);
  assert.equal(newAccountCalls, 1);
});

test('isTweetArticle rejects articles inside masonry root or lightbox even with data-testid="tweet"', () => {
  const { isTweetArticle } = loadTranslationApi();
  const makeArticle = (closestMatch, attrs = {}) => ({
    nodeType: 1,
    tagName: 'ARTICLE',
    classList: { contains: () => false },
    hasAttribute: (k) => Object.prototype.hasOwnProperty.call(attrs, k),
    getAttribute: (k) => (k in attrs ? attrs[k] : null),
    parentElement: { closest: () => null },
    closest: (sel) => (closestMatch && sel.includes(closestMatch) ? {} : null),
  });

  assert.equal(isTweetArticle(makeArticle('.xenh-masonry-root', { 'data-testid': 'tweet' })), false);
  assert.equal(isTweetArticle(makeArticle('#xenh-masonry-lightbox', { 'data-testid': 'tweet' })), false);
  assert.equal(isTweetArticle(makeArticle(null, { 'data-testid': 'tweet' })), true);
});
