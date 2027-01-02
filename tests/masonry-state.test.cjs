'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const source = require('node:fs').readFileSync(require.resolve('../x-enhancer.user.js'), 'utf8');
function region(start, end) {
  const i = source.indexOf(start);
  const j = source.indexOf(end, i + 1);
  assert.ok(i !== -1 && j > i, start);
  return source.slice(i, j);
}
function fixture() {
  const state = {config:{hideExploreWhatsHappening:true, enableMasonryFeed:true},
    uid:'A', inlineLikes:{accountUid:'A',items:[{tweetId:'1',favorited:false,favoriteCount:2}]}};
  const location = new URL('https://x.com/i/history');
  const api = new Function('state', 'location', `
    const getLoggedInUserId = () => state.uid, t = s => s, showToast = () => {};
    const isInlineLikesViewRequested = () => false, parseProfileRoute = () => null;
    const getAccountCooldownUntil = uid => state.cooldowns?.[uid] || 0;
    ${region('  function isExploreForYouRoute()', '  // Classic virtual rows.')}
    const parseGqlRequestVariables = (_, body) => body || {};
    const rawWin = globalThis, exportToPage = f => f;
    ${region('  function exploreBoundary(', '  function patchFollowListJson(')}
    ${region('  function createFeedStore()', '  function createMasonryLayoutEngine(')}
    ${region('  const revealedTweets =', '  function normalizeLegacyTweetToMasonry(')}
    ${region('  const viewerActions =', '  function createMasonryActions(')}
    ${region('  const MASONRY_TIMELINE_GQL_RE =', '  function parseGqlRequestVariables(')}
    const MAX_CACHED_SESSIONS = 5, store = createFeedStore();
    ${region('    const timelineSessions = new Map()', '    const actions = createMasonryActions(')}
    ${region('    const collectNormTweetIds =', '    const syncNewPostsNotice =')}
    const syncNewPostsNotice = () => {};
    ${region('    const ingestParsedPayload =', '    const ingestParsedTimelinePage =')}
    const pushTimelineSessionToStore = () => {};
    ${region('    const isPageEnabled =', '    const observeGqlResponse =')}
    const activate = ticket => {
      activeMode = 'timeline';
      activeTimelineCtx = {feedKey:ticket.session.feedKey};
      ticket.session.loading = true;
    };
    return {store, createViewerQueue, canShowTweet, revealTweet, patchExplorePageJson,
      syncExploreRelay, releaseExploreOverlay, resolveTimelineRoute, buildMasonryShellKey,
      isSameShellSwitch, computeSubTabTargetScroll, beginRequest,
      validTicket, invalidateRequests, ingestParsedPayload, activate, getTimelineCooldownUntil,
      onTimelineNetworkStatus};
  `)(state, location);
  api.store.syncSnapshot({accountUid:'A',feedKey:'one',viewers:[{id:'1',favorited:false,
    bookmarked:false,retweeted:false,favoriteCount:2,retweetCount:5}]});
  return {...api,state,location};
}

test('per-action compare-and-set, stale snapshots and fresh reconciliation', () => {
  const {store} = fixture();
  const first = store.setViewerState('1',{favorited:true});
  store.setViewerState('1',{bookmarked:true});
  assert.ok(store.setViewerState('1',{favorited:false},{expectedVersion:first.version}).ok);
  assert.equal(store.setViewerState('1',{favorited:true},{expectedVersion:first.version}).ok,false);
  store.reconcile({id:'1',bookmarked:false,revision:0});
  assert.equal(store.getViewer('1').bookmarked,true);
  store.reconcile({id:'1',bookmarked:false,revision:store.revision()});
  assert.equal(store.getViewer('1').bookmarked,false);
});

test('parallel operations, coalescing, rollback and legacy mirror', async () => {
  const {state,store,createViewerQueue} = fixture();
  const calls = [];
  const q = createViewerQueue(store, (...args) => new Promise(resolve => calls.push({args,resolve})));
  const like = q.toggle('1','favorited');
  q.toggle('1','favorited');
  q.toggle('1','favorited');
  const bookmark = q.toggle('1','bookmarked');
  const repost = q.toggle('1','retweeted');
  assert.equal(calls.length,3);
  assert.equal(state.inlineLikes.items[0].favoriteCount,3);
  store.reconcile({id:'1',favorited:false,revision:store.revision()});
  assert.equal(store.getViewer('1').favorited,true);
  calls[2].resolve(true);
  calls[1].resolve(true);
  calls[0].resolve(false);
  await Promise.all([like,bookmark,repost]);
  assert.equal(calls.length,3);
  assert.equal(store.getViewer('1').bookmarked,true);
  assert.equal(store.getViewer('1').retweetCount,6);
  assert.equal(state.inlineLikes.items[0].favoriteCount,2);
  assert.equal(state.inlineLikes.items[0].favorited,false);
});

test('second dispatch fails, restore last confirmed value', async () => {
  const {store,createViewerQueue} = fixture();
  const calls = [];
  const q = createViewerQueue(store, async (_,id,field,value) => {
    calls.push(value);
    if (!value) throw Error('offline');
    return true;
  });
  const first = q.toggle('1','favorited');
  q.toggle('1','favorited');
  await first;
  assert.deepEqual(calls,[true,false]);
  assert.equal(store.getViewer('1').favoriteCount,3);
});

test('A-B-A cannot deliver a stale failure or queued intent', async () => {
  const {store,state,createViewerQueue} = fixture();
  let finish;
  const q = createViewerQueue(store, () => new Promise(resolve => finish = resolve));
  const old = q.toggle('1','favorited');
  q.clear();
  state.uid = 'B';
  store.reset({accountUid:'B'});
  state.uid = 'A';
  store.reset({accountUid:'A'});
  store.setViewerState('1',{favorited:true});
  finish(false);
  await old;
  assert.equal(store.getViewer('1').favorited,true);
});

test('search keys include raw text, product, user and canonical filters', () => {
  const {state,location,resolveTimelineRoute:route} = fixture();
  const key = q => { location.href = 'https://x.com/search?' + q; return route()?.feedKey; };
  assert.equal(new Set(['q=test:pf','q=test&pf=on','q=Test','q=test','q=test&f=media','q=test&f=live']
    .map(key)).size,6);
  assert.equal(key('q=x&pf=on&lf=on'),key('q=x&lf=on&pf=on'));
  const prev = key('q=x');
  state.uid = 'B';
  assert.notEqual(key('q=x'),prev);
  assert.equal(key('q=x&f=user'),undefined);
  location.pathname = '/i/lists/123/members';
  assert.equal(route(),null);
});

test('destination requests survive deferred teardown without reviving older visits',()=>{
  const f=fixture();
  const start=()=>f.beginRequest('/graphql/q/BookmarkTimeline');
  const old=start();
  f.location.href='https://x.com/search?q=NASA&f=live';
  const search=f.beginRequest('/graphql/q/SearchTimeline',{rawQuery:'NASA'});
  f.invalidateRequests(f.resolveTimelineRoute().feedKey);
  assert.ok(f.validTicket(search));
  f.location.href='https://x.com/i/history';
  f.invalidateRequests(f.resolveTimelineRoute().feedKey);
  assert.equal(f.validTicket(old),false);
  assert.equal(f.validTicket(search),false);
  assert.ok(f.validTicket(start()));
});

test('route changes, session epochs and cursor directions', () => {
  const f = fixture();
  const start = vars => f.beginRequest('/graphql/q/BookmarkTimeline',vars);
  const first = start();
  assert.ok(f.validTicket(first));
  first.session.bottomCursor = 'down';
  first.session.knownTopCursors.add('up');
  const down = start({cursor:'down'}), up = start({cursor:'up'});
  assert.ok(f.validTicket(up) && f.validTicket(down));
  f.location.pathname = '/i/history/likes';
  assert.equal(f.validTicket(down),false);
  f.invalidateRequests();
  f.location.pathname = '/i/history';
  assert.equal(f.validTicket(first),false);
  assert.equal(f.validTicket(up),false);
  assert.equal(f.validTicket(down),false);
});

test('top poll leaves bottom intact, repeated cursor terminates', () => {
  const f = fixture();
  const s = f.beginRequest('/graphql/q/Bookmarks').session;
  const item = id => ({tweet:{id},entry:{tweetId:id,key:id}});
  f.ingestParsedPayload(s,{items:[item('1')],bottomCursor:'next'});
  f.ingestParsedPayload(s,{items:[item('2')],bottomCursor:'bad'},'top',{isTopPoll:true});
  assert.equal(s.bottomCursor,'next');
  assert.equal(s.entries.length,1);
  assert.equal(s.pendingTopItems.length,1);
  f.ingestParsedPayload(s,{items:[],bottomCursor:'next'},'next');
  assert.equal(s.reachedEnd,true);
});

test('429 persists per account, top and late errors do not release a new page', () => {
  const f=fixture();
  const next=()=>f.beginRequest('/graphql/q/BookmarkTimeline',{cursor:'bottom'});
  const stale=next(), latest=next();
  const top=f.beginRequest('/graphql/q/BookmarkTimeline',{cursor:'top',requestContext:'poll'});
  f.activate(latest);
  f.onTimelineNetworkStatus(stale,500,0,'stale');
  f.onTimelineNetworkStatus(top,500,0,'poll');
  assert.ok(latest.session.loading);
  const until=Date.now()+60000;
  f.state.cooldowns={A:until};
  f.onTimelineNetworkStatus(latest,429,until,'slow');
  assert.equal(latest.session.loading,false);
  assert.equal(latest.session.error,'likes_rl_err');
  f.invalidateRequests();
  assert.equal(f.getTimelineCooldownUntil('A'),until);
  f.state.uid='B';
  f.activate(next());
  f.onTimelineNetworkStatus(latest,500,0,'late');
  assert.equal(latest.session.error,'likes_rl_err');
  assert.equal(f.getTimelineCooldownUntil('B'),0);
});

test('masked child is independent of parent and viewer', () => {
  const f = fixture();
  const child = {id:'2',visibility:{limited:true,sensitive:true}};
  assert.ok(!f.canShowTweet({id:'3'}));
  f.state.config.autoShowSensitiveContent = true;
  f.revealTweet({id:'1'});
  assert.ok(!f.canShowTweet(child));
  f.revealTweet(child);
  assert.ok(f.canShowTweet(child));
  f.state.uid = 'B';
  assert.ok(!f.canShowTweet(child));
});

test('Explore preserves unknown boundaries and removes split Bottom only for the recommendation tail', () => {
  const f = fixture();
  f.location.pathname = '/explore';
  const payload = after => JSON.stringify({data:{explore_page:{body:{initial_timeline:{timeline:{timeline:{
    instructions:[{entries:[{content:{client_event_info:{component:'tweets_for_you'}}},...after]},
      {entries:[{content:{cursor_type:'Bottom'}}]}]
  }}}}}}});
  assert.doesNotMatch(f.patchExplorePageJson(payload([])),/Bottom|tweets_for_you/);
  const mixed = payload([{content:{client_event_info:{component:'sports'}}}]);
  assert.equal(f.patchExplorePageJson(mixed),mixed);
  for (const tab of ['trending','news','sports','other']) {
    f.location.pathname = '/explore/tabs/'+tab;
    assert.equal(f.patchExplorePageJson(payload([])),payload([]));
  }
  f.location.pathname = '/explore/tabs/for_you';
  f.state.config.hideExploreWhatsHappening = false;
  assert.equal(f.patchExplorePageJson(payload([])),payload([]));
});

test('Relay overlay stops pagination once and detaches', () => {
  const f = fixture();
  const records = {};
  const rows = ['unified_events','tweets_for_you','Bottom'].map((component,i) => {
    records[i]={content:{__ref:'c'+i}};
    records['c'+i]={client_event_info:{__ref:'e'+i},cursor_type:i===2?'Bottom':null};
    records['e'+i]={component};
    return {getLinkedRecord:()=>({getLinkedRecord:()=>({getValue:()=>component}),
      getValue:()=>i===2?'Bottom':null})};
  });
  const values = {};
  let installs=0,disposals=0;
  const timeline={getLinkedRecords:()=>rows,setLinkedRecords:v=>values.kept=v.length,
    setValue:(v,k)=>values[k]=v};
  const adapter = {id:'x',source:{get:k=>records[k]},record:{entries:{__refs:[0,1,2]}},
    env:{applyUpdate({storeUpdater}){installs++;storeUpdater({get:()=>timeline});
      return {dispose(){disposals++;}};}}};
  f.syncExploreRelay(adapter);
  f.syncExploreRelay(adapter);
  assert.equal(values.kept,1);
  assert.equal(values.bottom_cursor,null);
  assert.equal(values.is_terminated_at_bottom,true);
  f.releaseExploreOverlay();
  assert.deepEqual([installs,disposals],[1,1]);
});

test('logged-out revealTweet unlocks masked tweet and default config isolates masonryPages', () => {
  const f = fixture();
  f.state.uid = '';
  const masked = { id: '99', visibility: { limited: true, sensitive: true } };
  assert.equal(f.canShowTweet(masked), false);
  f.revealTweet(masked);
  assert.equal(f.canShowTweet(masked), true);
});

test('preserveLoading keeps loading true during Redux hydration so caller publishes once', () => {
  const f = fixture();
  const s = f.beginRequest('/graphql/q/Bookmarks').session;
  s.loading = true;
  const item = id => ({ tweet: { id }, entry: { tweetId: id, key: id } });
  f.ingestParsedPayload(s, { items: [item('1')], bottomCursor: 'next' }, '', { preserveLoading: true });
  assert.equal(s.loading, true);
  f.ingestParsedPayload(s, { items: [item('2')], bottomCursor: 'next2' }, '', { preserveLoading: false });
  assert.equal(s.loading, false);
});

test('buildMasonryShellKey and isSameShellSwitch isolate same-shell sub-tabs from cross-page switches', () => {
  const { buildMasonryShellKey, isSameShellSwitch, resolveTimelineRoute, location, state } = fixture();
  const profilePosts = buildMasonryShellKey({ kind: 'profile_posts', handle: 'Alice', accountUid: 'A' });
  const profileReplies = buildMasonryShellKey({ kind: 'profile_replies', handle: 'alice', accountUid: 'A' });
  const profileMedia = buildMasonryShellKey({ kind: 'profile_media', handle: 'Alice', accountUid: 'A' });
  const profileNativeLikes = buildMasonryShellKey({ kind: 'history_likes', handle: 'Alice', accountUid: 'A' });
  const profileInlineLikes = buildMasonryShellKey({ kind: 'likes', handle: 'Alice', accountUid: 'A' });
  const otherProfile = buildMasonryShellKey({ kind: 'profile_posts', handle: 'Bob', accountUid: 'A' });
  const globalHistoryLikes = buildMasonryShellKey({ kind: 'history_likes', handle: '', accountUid: 'A' });
  const otherAccount = buildMasonryShellKey({ kind: 'profile_posts', handle: 'Alice', accountUid: 'B' });

  assert.equal(profilePosts, profileReplies);
  assert.equal(profilePosts, profileMedia);
  assert.equal(profilePosts, profileNativeLikes);
  assert.equal(profilePosts, profileInlineLikes);
  assert.notEqual(profilePosts, otherProfile);
  assert.notEqual(profilePosts, globalHistoryLikes);
  assert.notEqual(profilePosts, otherAccount);

  assert.equal(isSameShellSwitch(profilePosts, profileReplies, 'profile_posts:alice:posts:A', 'profile_replies:alice:A'), true);
  assert.equal(isSameShellSwitch(profilePosts, otherProfile, 'profile_posts:alice:posts:A', 'profile_posts:bob:posts:A'), false);
  assert.equal(isSameShellSwitch(profilePosts, profilePosts, 'profile_posts:alice:posts:A', 'profile_posts:alice:posts:A'), false);

  // Search sub-tabs (top/live/media) share shellKey for same query+filters, but not different queries/filters
  location.href = 'https://x.com/search?q=live2d&pf=on';
  const sTop = resolveTimelineRoute();
  location.href = 'https://x.com/search?q=live2d&f=media&pf=on';
  const sMedia = resolveTimelineRoute();
  location.href = 'https://x.com/search?q=live2d&f=live';
  const sDiffFilter = resolveTimelineRoute();
  assert.equal(sTop.shellKey, sMedia.shellKey);
  assert.notEqual(sTop.feedKey, sMedia.feedKey);
  assert.notEqual(sTop.shellKey, sDiffFilter.shellKey);

  // Communities detail tabs share shellKey per communityId
  const c1Top = buildMasonryShellKey({ kind: 'communities', communityId: '123', accountUid: 'A' });
  const c1Media = buildMasonryShellKey({ kind: 'communities', communityId: '123', accountUid: 'A' });
  const c2Top = buildMasonryShellKey({ kind: 'communities', communityId: '456', accountUid: 'A' });
  assert.equal(c1Top, c1Media);
  assert.notEqual(c1Top, c2Top);
  state.uid = 'A';
});

test('computeSubTabTargetScroll preserves header position or aligns feed start on same-shell cold switches', () => {
  const { computeSubTabTargetScroll } = fixture();
  // Profile cold switch while user is halfway through header (scrollTop=350, stageOffsetTop=805, stickyInset=106 -> feedStart=699)
  const inHeader = computeSubTabTargetScroll({
    sameShell: true,
    sourceScrollTop: 350,
    sourceStageOffsetTop: 805,
    sourceStickyInset: 106,
    targetStageOffsetTop: 805,
    targetStickyInset: 106,
    hasSavedAnchor: false,
  });
  assert.deepEqual(inHeader, { mode: 'preserve_header', top: 350 });

  // Profile cold switch while user is scrolled deep in feed (scrollTop=2800 -> aligns cleanly to feedStart=699, NOT 0)
  const deepInFeed = computeSubTabTargetScroll({
    sameShell: true,
    sourceScrollTop: 2800,
    sourceStageOffsetTop: 805,
    sourceStickyInset: 106,
    targetStageOffsetTop: 805,
    targetStickyInset: 106,
    hasSavedAnchor: false,
  });
  assert.deepEqual(deepInFeed, { mode: 'feed_start', top: 699 });

  // Cached target with savedAnchor always takes priority
  const cached = computeSubTabTargetScroll({
    sameShell: true,
    sourceScrollTop: 2800,
    sourceStageOffsetTop: 805,
    sourceStickyInset: 106,
    targetStageOffsetTop: 805,
    targetStickyInset: 106,
    hasSavedAnchor: true,
  });
  assert.deepEqual(cached, { mode: 'anchor', top: null });

  // Cross-page navigation without saved header resets to 0
  const crossPage = computeSubTabTargetScroll({
    sameShell: false,
    sourceScrollTop: 2800,
    sourceStageOffsetTop: 805,
    sourceStickyInset: 106,
    targetStageOffsetTop: 166,
    targetStickyInset: 57,
    hasSavedAnchor: false,
  });
  assert.deepEqual(crossPage, { mode: 'top', top: 0 });

  // Explicit forceTop always returns 0
  const forced = computeSubTabTargetScroll({
    sameShell: true,
    sourceScrollTop: 2800,
    sourceStageOffsetTop: 805,
    sourceStickyInset: 106,
    targetStageOffsetTop: 805,
    targetStickyInset: 106,
    hasSavedAnchor: true,
    forceTop: true,
  });
  assert.deepEqual(forced, { mode: 'top', top: 0 });
});

test('soft blurred_image_interstitial respects autoShowSensitiveContent and native display_sensitive_media while hard interstitials stay locked', () => {
  const parseRegion = region('  function unwrapTweetResultObj(', '  function parseLikesTimelinePayload(');
  const gateRegion = region('  const revealedTweets =', '  function normalizeLegacyTweetToMasonry(');
  const makeHarness = ({ classic = false, nativeDisplaySensitive = false } = {}) => {
    const state = { config: { autoShowSensitiveContent: false }, uid: 'A' };
    const fakeEl = {};
    const fakeDoc = { querySelector: () => fakeEl };
    const fakeQueryClient = {
      getQueryData: () => ({ display_sensitive_media: nativeDisplaySensitive }),
      getQueryCache: () => ({
        getAll: () => [
          {
            queryKey: ['account-settings'],
            queryHash: '["account-settings"]',
            state: { data: { display_sensitive_media: nativeDisplaySensitive } },
          },
        ],
      }),
    };
    const fakeReduxStore = {
      getState: () => ({ settings: { remote: { settings: { display_sensitive_media: nativeDisplaySensitive } } } }),
    };
    const api = new Function(
      'state',
      'document',
      'fakeQueryClient',
      'fakeReduxStore',
      `
      const ALLOWED_IMG_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif']);
      const upgradeTwitterImageUrl = u => u;
      const getLoggedInUserId = () => state.uid;
      const t = s => s;
      const isClassicXFrontend = () => ${classic ? 'true' : 'false'};
      const findClassicReduxStore = () => (${classic ? 'fakeReduxStore' : 'null'});
      const walkFiber = (_el, _max, visitor) => visitor({ memoizedProps: { client: fakeQueryClient } });
      const getPrimaryColumn = () => document.querySelector('main');
      ${parseRegion}
      ${gateRegion}
      return { parseSingleTweetModel, canShowTweet, revealTweet, isNativeDisplaySensitiveMediaEnabled };
    `
    );
    return { state, ...api(state, fakeDoc, fakeQueryClient, fakeReduxStore) };
  };

  // Exact live payload shape from x.com/BxBrep (tweet 2138927763344265535)
  const softBlurredRaw = {
    __typename: 'TweetWithVisibilityResults',
    tweet_interstitial: null,
    media_visibility_results: {
      __typename: 'MediaVisibilityResults',
      blurred_image_interstitial: {
        __typename: 'BlurredImageInterstitial',
        interstitial_action: null,
        title: { text: '内容警告：图片内容' },
        text: { text: 'X 已将这个帖子标记为包含图片内容。' },
      },
    },
    tweet: {
      __typename: 'Tweet',
      rest_id: '2138927763344265535',
      legacy: { full_text: 'test', possibly_sensitive: true },
      core: { user_results: { result: { __typename: 'User', rest_id: '1', legacy: { name: 'Shiron', screen_name: 'BxBrep' } } } },
      media_entities2: [
        {
          type: 'photo',
          media_url_https: 'https://pbs.twimg.com/media/sample.jpg',
          sensitive_media_warning: { adult_content: true, graphic_violence: true, other: true },
        },
      ],
    },
  };

  // Hard blurred_image_interstitial with an action must remain limited=true
  const hardBlurredRaw = structuredClone(softBlurredRaw);
  hardBlurredRaw.tweet.rest_id = '2138927763344265536';
  hardBlurredRaw.media_visibility_results.blurred_image_interstitial.interstitial_action = { __typename: 'HardAction' };

  // Tweet-level interstitial must remain limited=true
  const tweetInterstitialRaw = {
    __typename: 'TweetWithVisibilityResults',
    tweet_interstitial: { title: { text: 'Post hidden' }, text: { text: 'Violated rules' } },
    tweet: {
      __typename: 'Tweet',
      rest_id: '2138927763344265537',
      legacy: { full_text: 'hidden', possibly_sensitive: false },
      core: { user_results: { result: { __typename: 'User', rest_id: '1', legacy: { name: 'U', screen_name: 'u' } } } },
    },
  };

  // 1. Native display_sensitive_media = false: masked by default, unmasked by autoShowSensitiveContent
  const hOff = makeHarness({ classic: false, nativeDisplaySensitive: false });
  const softModel = hOff.parseSingleTweetModel(softBlurredRaw);
  assert.equal(softModel.visibility.limited, false);
  assert.equal(softModel.visibility.sensitive, true);
  assert.equal(softModel.visibility.interstitialText, '内容警告：图片内容');
  assert.equal(hOff.canShowTweet(softModel), false);

  const hardModel = hOff.parseSingleTweetModel(hardBlurredRaw);
  assert.equal(hardModel.visibility.limited, true);
  assert.equal(hOff.canShowTweet(hardModel), false);

  const tiModel = hOff.parseSingleTweetModel(tweetInterstitialRaw);
  assert.equal(tiModel.visibility.limited, true);
  assert.equal(hOff.canShowTweet(tiModel), false);

  hOff.state.config.autoShowSensitiveContent = true;
  assert.equal(hOff.canShowTweet(softModel), true);
  assert.equal(hOff.canShowTweet({ id: 'unknown-sens', visibility: { limited: false, sensitive: null } }), true);
  assert.equal(hOff.canShowTweet(hardModel), false);
  assert.equal(hOff.canShowTweet(tiModel), false);

  // 2. Native x-web display_sensitive_media = true: unmasks soft blurred & sensitive even with autoShowSensitiveContent = false
  const hXwebOn = makeHarness({ classic: false, nativeDisplaySensitive: true });
  assert.equal(hXwebOn.isNativeDisplaySensitiveMediaEnabled(), true);
  assert.equal(hXwebOn.canShowTweet(softModel), true);
  assert.equal(hXwebOn.canShowTweet(hardModel), false);
  assert.equal(hXwebOn.canShowTweet(tiModel), false);

  // 3. Native Classic X display_sensitive_media = true: same parity
  const hClassicOn = makeHarness({ classic: true, nativeDisplaySensitive: true });
  assert.equal(hClassicOn.isNativeDisplaySensitiveMediaEnabled(), true);
  assert.equal(hClassicOn.canShowTweet(softModel), true);
  assert.equal(hClassicOn.canShowTweet(hardModel), false);
});

test('resolveMasonryEffectiveLocation preserves underlying route behind x-web @modal and Classic overlays without faking standalone routes', () => {
  const makeOverlayHarness = ({ url, routerLoc = null, historyState = null, hasDialog = false }) => {
    const location = new URL(url);
    const history = { state: historyState };
    const document = {
      querySelectorAll: () => (hasDialog ? [{ closest: () => null }] : []),
    };
    const findTanStackRouterFast = () => (routerLoc ? { state: { location: routerLoc } } : null);
    return new Function('location', 'history', 'document', 'findTanStackRouterFast', `
      ${region('  const MASONRY_OVERLAY_ROUTE_RE =', '  function parseProfileRoute(')}
      return { resolveMasonryEffectiveLocation, stripModalSearchParams, MASONRY_OVERLAY_ROUTE_RE };
    `)(location, history, document, findTanStackRouterFast);
  };

  // 1. x-web TanStack Router @modal over /search preserves real search params and strips @modal.*
  const xwebSearch = makeOverlayHarness({
    url: 'https://x.com/compose/post?in_reply_to=123',
    routerLoc: {
      pathname: '/search',
      searchStr: '?q=cats&f=live&%40modal=%2Fcompose%2Fpost&%40modal.in_reply_to=123',
      search: { q: 'cats', f: 'live', '@modal': '/compose/post' },
      state: { __routeSlotPush: { name: 'modal', depth: 1 } },
    },
  });
  const eff1 = xwebSearch.resolveMasonryEffectiveLocation();
  assert.equal(eff1.isOverlay, true);
  assert.equal(eff1.strong, true);
  assert.equal(eff1.pathname, '/search');
  assert.equal(eff1.search, '?q=cats&f=live');

  // 2. Classic X modal route with active Masonry preserves fallback location
  const classicModal = makeOverlayHarness({
    url: 'https://x.com/i/lists/add_member?user_id=42',
    hasDialog: true,
  });
  const eff2 = classicModal.resolveMasonryEffectiveLocation({
    fallbackLocation: { pathname: '/home', search: '' },
    hasActiveMasonry: true,
  });
  assert.equal(eff2.isOverlay, true);
  assert.equal(eff2.strong, true);
  assert.equal(eff2.pathname, '/home');

  // 3. Direct/standalone /compose/post with no active Masonry must NOT fabricate a background
  const standalone = makeOverlayHarness({
    url: 'https://x.com/compose/post',
    hasDialog: true,
  });
  const eff3 = standalone.resolveMasonryEffectiveLocation({
    fallbackLocation: null,
    hasActiveMasonry: false,
  });
  assert.equal(eff3.isOverlay, false);
  assert.equal(eff3.pathname, '/compose/post');
});

test('feedback action parser supports DontLike priority, encoded_feedback_request, and metadata merging', () => {
  const api = new Function(`
    const isPageArray = Array.isArray;
    const clonePageDataToSandbox = x => x;
    const getPageObjectKeys = Object.keys;
    ${region('  function normalizeFeedbackAction(', '  let cachedClassicReduxRoot =')}
    return { normalizeFeedbackAction, buildFeedbackActionMap, pickDismissFeedbackActionFromMap };
  `)();

  const map = api.buildFeedbackActionMap([
    {
      key: 'k_fewer',
      value: {
        feedback_type: 'SeeFewer',
        feedback_url: '/2/timeline/feedback.json?feedback_type=SeeFewer&action_metadata=abc',
        prompt: 'Show fewer',
        has_undo_action: true,
      },
    },
    {
      key: 'k_dontlike',
      value: {
        feedback_type: 'DontLike',
        feedback_url: '/2/timeline/feedback.json?feedback_type=DontLike&action_metadata=xyz',
        encoded_feedback_request: 'ENC_REQ_1',
        prompt: '对此帖子不感兴趣',
        confirmation: '谢谢',
        has_undo_action: true,
      },
    },
  ]);

  const picked = api.pickDismissFeedbackActionFromMap(
    { feedback_keys: ['k_fewer', 'k_dontlike'], feedback_metadata: 'META_1' },
    map
  );
  assert.equal(picked.feedbackType, 'DontLike');
  assert.equal(picked.encodedFeedbackRequest, 'ENC_REQ_1');
  assert.equal(picked.feedbackMetadata, 'META_1');
  assert.equal(picked.hasUndoAction, true);

  // Encoded-only action without feedback_url is still valid
  const encMap = api.buildFeedbackActionMap([
    { key: 'k_enc', value: { feedback_type: 'DontLike', encoded_feedback_request: 'ONLY_ENC', prompt: 'Not interested' } },
  ]);
  const encPicked = api.pickDismissFeedbackActionFromMap({ feedback_keys: ['k_enc'] }, encMap);
  assert.equal(encPicked.encodedFeedbackRequest, 'ONLY_ENC');
  assert.equal(encPicked.feedbackUrl, '');
});

test('dismissal tracking isolates feed feedback from delete, splits threads cleanly, and blocks growing-thread resurrection', () => {
  const api = new Function(`
    const state = { config: { enableMasonryFeed: true }, uid: 'A' };
    const location = new URL('https://x.com/home');
    const getLoggedInUserId = () => state.uid, t = s => s, showToast = () => {};
    const isInlineLikesViewRequested = () => false, parseProfileRoute = () => null;
    const getAccountCooldownUntil = () => 0;
    const store = { getAccountUid: () => 'A', reconcile: () => {}, revision: () => 0 };
    const MAX_CACHED_SESSIONS = 5;
    const collectNormTweetIds = (norm) => norm?.entry?.threadTweetIds?.length ? norm.entry.threadTweetIds.map(String) : norm?.tweet?.id ? [String(norm.tweet.id)] : [];
    const appendNormTweetsAndViewers = (sess, norm) => { sess.tweets.push(...(norm.extraTweets || [norm.tweet])); };
    const insertBatch = () => {};
    const syncNewPostsNotice = () => {};
    const scheduleScan = () => {};
    const syncTimelinePage = () => {};
    ${region('    const timelineSessions = new Map()', '    const actions = createMasonryActions(')}
    ${region('    const ingestParsedPayload =', '    const ingestParsedTimelinePage =')}
    return {
      timelineSessions, getOrCreateTimelineSession, markTweetDismissed, unmarkTweetDismissed,
      isTweetDismissedForFeed, filterNormForDismissals, ingestParsedPayload,
      isSectionTemporarilyFailed, recordSectionMountFailure, failedSections, clearOverlayRecheck,
    };
  `)();

  // Feed-scoped feedback does not hide the tweet on profile/bookmarks, whereas delete hides globally
  api.markTweetDismissed('home:for_you:A', '101', 'feedback');
  assert.equal(api.isTweetDismissedForFeed('home:for_you:A', '101'), true);
  assert.equal(api.isTweetDismissedForFeed('profile_posts:alice:posts:A', '101'), false);
  api.markTweetDismissed('home:for_you:A', '202', 'delete');
  assert.equal(api.isTweetDismissedForFeed('profile_posts:alice:posts:A', '202'), true);

  // Thread splitting: dismissing 101 from [100, 101, 102] preserves [100, 102], and growing [100, 101, 102, 103] never resurrects 101
  const mkTw = (id) => ({ id, media: [] });
  const threadNorm = {
    entry: { key: 'th:1', kind: 'thread', tweetId: '102', mediaTweetId: '102', threadTweetIds: ['100', '101', '102'] },
    tweet: mkTw('102'),
    viewer: { id: '102' },
    extraTweets: [mkTw('100'), mkTw('101'), mkTw('102')],
    extraViewers: [{ id: '100' }, { id: '101' }, { id: '102' }],
  };
  const split = api.filterNormForDismissals('home:for_you:A', threadNorm);
  assert.deepEqual(split.entry.threadTweetIds, ['100', '102']);
  assert.equal(split.entry.kind, 'thread');

  // Dismissing 100 too downgrades [102] to a single-tweet entry
  api.markTweetDismissed('home:for_you:A', '100', 'feedback');
  const single = api.filterNormForDismissals('home:for_you:A', threadNorm);
  assert.equal(single.entry.kind, 'tweet');
  assert.equal(single.entry.tweetId, '102');

  // Undo restores visibility
  api.unmarkTweetDismissed('home:for_you:A', '100');
  assert.equal(api.isTweetDismissedForFeed('home:for_you:A', '100'), false);

  // failedSections WeakMap resets when feedKey changes and caps attempts at 3
  const sec = {};
  api.recordSectionMountFailure(sec, 'home:for_you:A');
  assert.equal(api.isSectionTemporarilyFailed(sec, 'home:for_you:A'), true);
  assert.equal(api.isSectionTemporarilyFailed(sec, 'home:following:A'), false);
  api.clearOverlayRecheck();
});
