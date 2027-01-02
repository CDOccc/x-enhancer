'use strict';
const {test} = require('node:test');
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
    ${region('  const revealedTweets =', '  const viewerActions =')}
    ${region('  const viewerActions =', '  const MASONRY_TIMELINE_GQL_RE =')}
    ${region('  const MASONRY_TIMELINE_GQL_RE =', '  let cachedClassicReduxRoot =')}
    ${region('  const MASONRY_MUTATION_GQL_RE =', '  function parseGqlRequestVariables(')}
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
  const gateRegion = region('  const revealedTweets =', '  const viewerActions =');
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
    ${region('  function normalizeFeedbackAction(', '  function parseClassicReduxTimeline(')}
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

test('postInlineReplyTweet blocks cross-account retry after 404 heal and blocks duplicate HTTP POST after Relay timeout', async () => {
  const api = new Function(`
    const state = {
      uid: 'A',
      accountSwitchGeneration: 0,
      likesQueryMeta: { CreateTweet: { isXweb: true, queryId: 'OLD_QID', base: 'https://api.x.com/graphql' } },
      likesActionQueryIds: {},
      capturedGqlBase: 'https://api.x.com/graphql',
    };
    const location = new URL('https://x.com/home');
    const DEFAULT_XWEB_CREATE_TWEET_GQL_ID = 'DEF_XWEB';
    const DEFAULT_LIKES_GQL_IDS = { CreateTweet: 'DEF_CLASSIC' };
    const t = (k) => k;
    const getLoggedInUserId = () => state.uid;
    const isNewXWebFrontend = () => true;
    const getRelayPvVars = () => ({});
    const clonePageDataToSandbox = (d) => d;
    const hasGraphqlErrors = (d) => Boolean(d && Array.isArray(d.errors) && d.errors.length);
    const convertRawDetailTweet = (r) => r;
    const extractMissingRelayVarsFrom422 = () => null;
    const captureRelayPvVarsFromObject = () => {};
    const scanWebpackForLikesQueryIds = () => {};
    const buildLikesTimelineFeaturesJson = () => '{}';
    const calls = [];
    let relayMode = '404_switch';
    let healSwitchAccount = true;
    const findLiveRelayEnvForAction = () => ({
      getNetwork: () => ({
        execute: (params, vars) => ({
          subscribe: ({ next, error }) => {
            calls.push({ transport: 'relay', uid: state.uid, qid: params.id, text: vars.tweet_text });
            if (relayMode === '404_switch') {
              queueMicrotask(() => error({ status: 404 }));
            } else if (relayMode === 'timeout') {
              // Never emits -> triggers executeXwebRelayMutation timeout
            }
            return { unsubscribe: () => {} };
          },
        }),
      }),
    });
    const scanXWebScriptsForQueryIds = async () => {
      if (healSwitchAccount) {
        state.uid = 'B';
        state.accountSwitchGeneration++;
      }
      state.likesQueryMeta.CreateTweet = { isXweb: true, queryId: 'HEALED_QID', base: 'https://api.x.com/graphql' };
      return { CreateTweet: 'HEALED_QID' };
    };
    const xApi = async (url, opts) => {
      calls.push({ transport: 'http', uid: state.uid, url, expectedAccountUid: opts.expectedAccountUid });
      return { ok: true, status: 200, data: { data: { create_tweet: { tweet_results: { result: { id: '999' } } } } } };
    };
    ${region('  function isWriteAccountStillActive(', '  /**\n   * Authenticated request to x.com')}
    ${region('  function executeXwebRelayMutation(', '  function isIdempotentViewerError(')}
    ${region('  async function postInlineReplyTweet(', '  function formatNativePostTimestamp(')}
    return {
      state, calls,
      setRelayMode: (m) => { relayMode = m; },
      setHealSwitch: (b) => { healSwitchAccount = b; },
      postInlineReplyTweet,
      executeXwebRelayMutation,
    };
  `)();

  // P0-01: 404 heal during account switch A -> B MUST NOT post as B (neither Relay nor HTTP)
  const r1 = await api.postInlineReplyTweet({ replyToTweetId: '101', text: 'hello from A', expectedAccountUid: 'A', expectedAccountGen: 0 });
  assert.equal(r1.ok, false);
  assert.equal(r1.accountMismatch, true);
  assert.equal(api.calls.some((c) => c.uid === 'B'), false);
  assert.equal(api.calls.filter((c) => c.transport === 'http').length, 0);

  // A -> B -> A generation mismatch also blocks stale post
  api.state.uid = 'A';
  const rAba = await api.postInlineReplyTweet({ replyToTweetId: '101', text: 'stale A', expectedAccountUid: 'A', expectedAccountGen: 0 });
  assert.equal(rAba.ok, false);
  assert.equal(rAba.accountMismatch, true);

  // P1-01: Relay mutation timeout (dispatched: true, status: 0) MUST NOT fall back to HTTP POST
  api.calls.length = 0;
  api.setRelayMode('timeout');
  const origSetTimeout = global.setTimeout;
  global.setTimeout = (fn) => origSetTimeout(fn, 10);
  try {
    const r2 = await api.postInlineReplyTweet({
      replyToTweetId: '101',
      text: 'timeout reply',
      expectedAccountUid: 'A',
      expectedAccountGen: api.state.accountSwitchGeneration,
    });
    assert.equal(r2.ok, false);
    assert.equal(r2.timeout, true);
    assert.equal(api.calls.filter((c) => c.transport === 'relay').length, 1);
    assert.equal(api.calls.filter((c) => c.transport === 'http').length, 0);
  } finally {
    global.setTimeout = origSetTimeout;
  }
});

test('blocked user filter hides and restores Masonry store entries, and growing threads update in-place without losing tweets', () => {
  const api = new Function(`
    const state = {
      config: { hideBlockedTweetsInDom: true },
      blockedUserIds: new Set(),
      unblockedInSession: new Set(),
    };
    const viewerActions = {
      favorited: ['favoriteCount', 'FavoriteTweet', 'UnfavoriteTweet'],
      bookmarked: ['bookmarkCount', 'CreateBookmark', 'DeleteBookmark'],
      retweeted: ['retweetCount', 'CreateRetweet', 'DeleteRetweet'],
    };
    ${region('  function createFeedStore(', '  function createMasonryLayoutEngine(')}
    const store = createFeedStore();
    const events = [];
    store.subscribe((ev) => events.push(ev));
    return { state, store, events };
  `)();

  const tw1 = { id: '1', authorId: 'u1', media: [] };
  const tw2 = { id: '2', authorId: 'u2', media: [] };
  const tw3 = { id: '3', authorId: 'u2', media: [] };

  // Initial thread [2] + post [1]
  api.store.syncSnapshot({
    feedKey: 'home:for_you:A',
    accountUid: 'A',
    normalizedEntries: [
      { key: 'e:1', kind: 'tweet', tweetId: '1', mediaTweetId: '1' },
      { key: 'th:M', kind: 'thread', tweetId: '2', mediaTweetId: '2', threadTweetIds: ['2'] },
    ],
    tweets: [tw1, tw2],
    viewers: [],
    mode: 'replace',
  });
  assert.deepEqual(api.store.getEntries().map((e) => e.key), ['e:1', 'th:M']);

  // P1-02: Blocking author u1 hides e:1 immediately; unblocking restores it in original order
  api.state.blockedUserIds.add('u1');
  assert.equal(api.store.refreshBlockedFilter(), true);
  assert.deepEqual(api.store.getEntries().map((e) => e.key), ['th:M']);
  api.state.blockedUserIds.delete('u1');
  assert.equal(api.store.refreshBlockedFilter(), true);
  assert.deepEqual(api.store.getEntries().map((e) => e.key), ['e:1', 'th:M']);

  // P1-03: Thread th:M grows in-place from ['2'] -> ['2', '3'] and emits updatedKeys with bumped layoutRevision
  const res = api.store.syncSnapshot({
    feedKey: 'home:for_you:A',
    accountUid: 'A',
    normalizedEntries: [
      { key: 'th:M', kind: 'thread', tweetId: '3', mediaTweetId: '3', threadTweetIds: ['2', '3'] },
    ],
    tweets: [tw3],
    viewers: [],
    mode: 'append',
  });
  assert.equal(res.updatedCount, 1);
  const updated = api.store.getEntry('th:M');
  assert.deepEqual(updated.threadTweetIds, ['2', '3']);
  assert.equal(updated.tweetId, '3');
  assert.ok((updated.layoutRevision || 0) >= 1);
  const lastEv = api.events[api.events.length - 1];
  assert.deepEqual(lastEv.updatedKeys, ['th:M']);
});

test('inlineLikes active state preserves Classic Likes overlay, t() preserves empty-string i18n values, and heal ops include feedback/delete', () => {
  const api = new Function(`
    const PROFILE_LIKES_QUERY_PARAM = 'xenh_tab';
    const PROFILE_LIKES_QUERY_VALUE = 'likes';
    let wasInlineLikesActive = true;
    const state = {
      uid: 'A',
      inlineLikes: { active: true, accountUid: 'A', handle: 'alice', loading: false },
    };
    const location = new URL('https://x.com/i/lists/add_member?user_id=42');
    const history = { state: null };
    const document = {
      getElementById: (id) => (id === 'xenh-profile-likes-feed' ? { isConnected: true } : null),
      querySelectorAll: (sel) => (sel.includes('dialog') ? [{ closest: () => null, offsetParent: {}, getBoundingClientRect: () => ({ width: 400, height: 300 }) }] : []),
    };
    const getComputedStyle = () => ({ display: 'block', visibility: 'visible' });
    const getLoggedInUserId = () => state.uid;
    const isNewXWebFrontend = () => false;
    const findTanStackRouterFast = () => null;
    const I18N_MESSAGES = { rl_retry_in_suffix: { 'zh-CN': ' 后重试', en: '', es: '' } };
    let locale = 'en';
    const getActiveLocale = () => locale;
    ${region('  let cachedLocaleTable = null;', '  function getSidebarFallbackLabel(')}
    ${region('  const MASONRY_OVERLAY_ROUTE_RE =', '  function parseProfileRoute(')}
    ${region('  function isInlineLikesCurrentlyActive(', '  function buildUrlWithInlineLikes(')}
    const ALL_OPS_SRC = ${JSON.stringify(region('  const ALL_XWEB_HEAL_OPS =', '  const lastXWebBundleScanAtByOp ='))};
    return {
      isInlineLikesViewRequested,
      isInlineLikesCurrentlyActive,
      t,
      setLocale: (l) => { locale = l; },
      ALL_OPS_SRC,
    };
  `)();

  // P1-05: Classic Likes overlay keeps inline likes requested when active + mounted
  assert.equal(api.isInlineLikesCurrentlyActive(), true);
  assert.equal(api.isInlineLikesViewRequested(), true);

  // P2-07: Intentional empty string i18n translations never fall back to key name
  assert.equal(api.t('rl_retry_in_suffix'), '');
  api.setLocale('es');
  assert.equal(api.t('rl_retry_in_suffix'), '');
  api.setLocale('zh-CN');
  assert.equal(api.t('rl_retry_in_suffix'), ' 后重试');

  // P2-04: feedbackContextApplyMutation and deleteTweetMutation are registered in ALL_XWEB_HEAL_OPS
  assert.ok(api.ALL_OPS_SRC.includes("'feedbackContextApplyMutation'"));
  assert.ok(api.ALL_OPS_SRC.includes("'deleteTweetMutation'"));
});

test('injectDownloadButton preserves data-only/card media while skipping pure text tweets, and share menu honors live mediaIndex', () => {
  const api = new Function(`
    const state = { config: { enableMediaDownloadBtn: true }, downloadedMediaEpoch: 1 };
    let createdBundles = [];
    const findActionGroup = () => ({ appendChild: (el) => { createdBundles.push(el); } });
    const findDirectChildByAttr = () => null;
    const extractTweetMediaItems = (_art, info) => (info && info.media ? info.media : []);
    const getTweetUrl = () => 'https://x.com/u/status/1';
    const getActionBarMetrics = () => ({ iconColor: '#fff', svgWidth: '18.75px' });
    const createDownloadButtonWrap = ({ initialBundle }) => ({ initialBundle, querySelector: () => null });
    const getDownloadBundleTweetId = () => '1';
    const ensureActionBarButtonOrder = () => {};
    const getThemePalette = () => ({ mode: 'dark' });
    const getRootFontSizeKey = () => '15';
    ${region('  function hasTweetMediaInDom(', '  function gmFetchRaw(')}
    ${region('  function injectDownloadButton(', '  function isUserBlockedNow(')}
    return { hasTweetMediaInDom, injectDownloadButton, createdBundles };
  `)();

  // P1-06: Data-only card media (domHasMedia=false, hasMediaHint=true) MUST check fiberInfo.media and create button
  let cardMediaReads = 0;
  const fakeGroup = { appendChild: (el) => api.createdBundles.push(el) };
  const fakeArticle = { querySelector: () => null };
  const cardFiber = {
    tweetId: '10',
    screenName: 'alice',
    hasMediaHint: true,
    get media() {
      cardMediaReads++;
      return [{ kind: 'photo', url: 'https://pbs.twimg.com/card_img/123', ext: 'jpg' }];
    },
  };
  api.injectDownloadButton(fakeArticle, cardFiber, fakeGroup, false, false);
  assert.ok(cardMediaReads >= 1);
  assert.equal(api.createdBundles.length, 1);

  // Pure text-only tweet (domHasMedia=false, hasMediaHint=false) still skips lazy media getter completely
  let textMediaReads = 0;
  const textFiber = {
    tweetId: '11',
    screenName: 'bob',
    hasMediaHint: false,
    get media() {
      textMediaReads++;
      return [];
    },
  };
  api.injectDownloadButton(fakeArticle, textFiber, fakeGroup, false, false);
  assert.equal(textMediaReads, 0);
  assert.equal(api.createdBundles.length, 1);

  // hasTweetMediaInDom also matches card_img
  assert.equal(
    api.hasTweetMediaInDom({ querySelector: (sel) => (sel.includes('pbs.twimg.com/card_img/') ? {} : null) }),
    true
  );
});

test('round-2 audit regressions: menu/undo cross-account guard, top-refresh thread merge & O(1) ingest, filter event, and real hasMediaHint extractors', async () => {
  // 1. R2 P0-01: Menu feedback + undo toast bound to account A must block writes if live account becomes B or empty
  const menuApi = new Function(`
    const state = { uid: '11', accountSwitchGeneration: 0, likesQueryMeta: {}, blockedUserIds: new Set(), unblockedInSession: new Set() };
    const location = new URL('https://x.com/home');
    const document = { querySelector: () => null, querySelectorAll: () => [] };
    const t = (k) => k;
    const ICONS = new Proxy({}, { get: () => '<svg></svg>' });
    const getLoggedInUserId = () => state.uid;
    const getLoggedInHandle = () => 'alice';
    const isNewXWebFrontend = () => false;
    const canShowTweet = () => true;
    const isSafeHttpUrl = () => true;
    const isUserBlockedNow = () => false;
    const openConfirmDialog = () => {};
    const callFollowApi = async () => ({ ok: true });
    const executeBlockUser = async () => ({ ok: true });
    const executeUnblockUser = async () => ({ ok: true });
    const findLiveRelayEnvForAction = () => null;
    const hasGraphqlErrors = () => false;
    const scanXWebScriptsForQueryIds = async () => ({});
    const sendViewerIntent = async () => true;
    const copyText = async () => true;
    const runMediaDownload = () => {};
    const findMasonryReplyButton = () => null;
    const openXwebReplyModal = () => false;
    const hasNativeOverlayDialog = () => false;
    const buildDownloadBundle = () => null;
    const createViewerQueue = () => ({ toggle: () => {}, clear: () => {} });
    const toasts = [];
    const showToast = (msg, btnLabel, onAction) => { toasts.push({ msg, btnLabel, onAction }); };
    const apiCalls = [];
    const xApi = async (url, opts) => {
      if (opts.expectedAccountUid && !isWriteAccountStillActive(opts.expectedAccountUid, opts.expectedAccountGen)) {
        return { ok: false, status: 0, accountMismatch: true, error: 'err_acct_switched' };
      }
      apiCalls.push({ url, body: opts.body, expectedAccountUid: opts.expectedAccountUid, liveUid: state.uid });
      return { ok: true, status: 200, data: {} };
    };
    const store = { getAccountUid: () => '11', getTweet: () => null, getViewer: () => null, setViewerState: () => ({ ok: true, version: 1 }), reconcile: () => {}, revision: () => 0 };
    ${region('  function isWriteAccountStillActive(', '  /**\n   * Authenticated request to x.com')}
    ${region('  function createMasonryActions(', '  function createMediaPlaybackController(')}
    const actions = createMasonryActions({
      store,
      getSpaContext: () => ({}),
      getActionContext: (tid) => ({ mode: 'timeline', accountUid: '11', feedKey: 'home:for_you:11', tweetId: tid }),
      onDismissTweet: () => ({ feedKey: 'home:for_you:11', entry: { key: 'e1' }, index: 0, tweetId: '500', accountUid: '11' }),
      onUndoDismissTweet: () => {},
    });
    return { state, actions, apiCalls, toasts };
  `)();

  const fbTweet = {
    id: '500',
    authorId: '999',
    authorHandle: 'other',
    tweetPath: '/other/status/500',
    feedbackAction: {
      feedbackType: 'DontLike',
      feedbackUrl: '/2/timeline/feedback.json?feedback_type=DontLike',
      prompt: 'Not interested',
      confirmation: 'Hidden',
      hasUndoAction: true,
    },
  };
  const itemsA = menuApi.actions.buildMoreMenuItems(fbTweet);
  const notIntItem = itemsA.find((it) => it.label === 'Not interested');
  assert.ok(notIntItem);

  // Switch live cookie to account B BEFORE clicking Not interested (onAccountChange hasn't fired yet)
  menuApi.state.uid = '22';
  await notIntItem.onSelect();
  assert.equal(menuApi.apiCalls.length, 0);

  // Restore A, execute Not interested -> get Undo toast -> switch to B -> click Undo -> MUST NOT send under B
  menuApi.state.uid = '11';
  await notIntItem.onSelect();
  assert.equal(menuApi.apiCalls.length, 1);
  const undoToast = menuApi.toasts.find((x) => typeof x.onAction === 'function');
  assert.ok(undoToast);
  menuApi.state.uid = '22';
  menuApi.state.accountSwitchGeneration++;
  await undoToast.onAction();
  assert.equal(menuApi.apiCalls.length, 1);

  // 2. R2 P1-01 + R2 P1-02 + R2 P2-03: Top-refresh merges growing thread in-place, filter emits 'filter' (not 'replace'), and 5000-item ingest stays O(1)
  const feedApi = new Function(`
    const state = { config: { enableMasonryFeed: true, hideBlockedTweetsInDom: true }, uid: '11', blockedUserIds: new Set(), unblockedInSession: new Set() };
    const location = new URL('https://x.com/home');
    const getLoggedInUserId = () => state.uid, t = (s) => s, showToast = () => {};
    const isInlineLikesViewRequested = () => false, parseProfileRoute = () => null;
    const getAccountCooldownUntil = () => 0;
    const MAX_CACHED_SESSIONS = 5;
    const viewerActions = {
      favorited: ['favoriteCount', 'FavoriteTweet', 'UnfavoriteTweet'],
      bookmarked: ['bookmarkCount', 'CreateBookmark', 'DeleteBookmark'],
      retweeted: ['retweetCount', 'CreateRetweet', 'DeleteRetweet'],
    };
    ${region('  function createFeedStore(', '  function createMasonryLayoutEngine(')}
    const store = createFeedStore();
    const events = [];
    store.subscribe((ev) => events.push(ev));
    const syncNewPostsNotice = () => {};
    const scheduleScan = () => {};
    const syncTimelinePage = () => {};
    const view = { isMounted: () => false, setNewPostsNotice: () => {}, scrollToTop: () => {} };
    const findClassicTimelineController = () => null;
    const relayTimelineFor = () => null;
    const refreshRelayHomeFeed = () => {};
    ${region('    const timelineSessions = new Map()', '    const actions = createMasonryActions(')}
    activeMode = 'timeline';
    activeTimelineCtx = { feedKey: 'home:for_you:11', nativeSec: null };
    const pushTimelineSessionToStore = (sess, { forceReplace = false } = {}) => store.syncSession(sess, forceReplace);
    ${region('    const collectNormTweetIds =', '    const collectNewPostAvatars =')}
    ${region('    const applyPendingTopItems =', '    const compareSortIndexDesc =')}
    ${region('    const ingestParsedPayload =', '    const ingestParsedTimelinePage =')}
    return { state, store, events, getOrCreateTimelineSession, ingestParsedPayload, applyPendingTopItems, pushTimelineSessionToStore };
  `)();

  const sess = feedApi.getOrCreateTimelineSession('home:for_you:11', '11', { kind: 'home' });
  const mkTw = (id, authorId = 'u2') => ({ id, authorId, media: [] });
  feedApi.ingestParsedPayload(sess, {
    items: [
      {
        entry: { key: 'th:M', kind: 'thread', tweetId: '2', mediaTweetId: '2', threadTweetIds: ['1', '2'] },
        tweet: mkTw('2'),
        viewer: { id: '2' },
        extraTweets: [mkTw('1'), mkTw('2')],
        extraViewers: [{ id: '1' }, { id: '2' }],
      },
    ],
  });
  feedApi.pushTimelineSessionToStore(sess);
  assert.deepEqual(feedApi.store.getEntry('th:M').threadTweetIds, ['1', '2']);

  // Top poll brings grown [1, 2, 3] for the SAME thread key th:M
  feedApi.ingestParsedPayload(
    sess,
    {
      items: [
        {
          entry: { key: 'th:M', kind: 'thread', tweetId: '3', mediaTweetId: '3', threadTweetIds: ['1', '2', '3'] },
          tweet: mkTw('3'),
          viewer: { id: '3' },
          extraTweets: [mkTw('1'), mkTw('2'), mkTw('3')],
          extraViewers: [{ id: '1' }, { id: '2' }, { id: '3' }],
        },
      ],
    },
    '',
    { isTopPoll: true }
  );
  feedApi.applyPendingTopItems(sess);
  assert.equal(sess.entries.length, 1);
  assert.deepEqual(sess.entries[0].threadTweetIds, ['1', '2', '3']);
  assert.deepEqual(feedApi.store.getEntry('th:M').threadTweetIds, ['1', '2', '3']);

  // R2 P1-02: Blocking author emits 'filter' (not 'replace') and preserves rawAllCount
  feedApi.state.blockedUserIds.add('u2');
  assert.equal(feedApi.store.refreshBlockedFilter(), true);
  assert.equal(feedApi.events[feedApi.events.length - 1].type, 'filter');
  assert.equal(feedApi.store.getRawAllCount(), 1);
  assert.equal(feedApi.store.getAllCount(), 0);
  feedApi.state.blockedUserIds.delete('u2');
  assert.equal(feedApi.store.refreshBlockedFilter(), true);
  assert.equal(feedApi.store.getAllCount(), 1);

  // R2 P2-03: 4,000-entry incremental ingest remains O(1) per item
  const bulkItems = [];
  for (let i = 1000; i < 5000; i++) {
    const id = String(i);
    bulkItems.push({
      entry: { key: `tw:${id}`, kind: 'tweet', tweetId: id, mediaTweetId: id },
      tweet: mkTw(id, 'u9'),
      viewer: { id },
    });
  }
  const t0 = performance.now();
  feedApi.ingestParsedPayload(sess, { items: bulkItems });
  const dt = performance.now() - t0;
  assert.equal(sess.entries.length, 4001);
  assert.ok(dt < 500, `4000-item ingest should stay fast O(1)/item, got ${dt.toFixed(1)}ms`);

  // 3. R2 P1-03: Real Classic & Relay metadata extractors set hasMediaHint accurately across all shapes
  const metaApi = new Function(`
    const getMediaForTweetObject = () => [];
    const extractMediaFromRelayTweet = () => [];
    const getRelayRecord = (src, ref) => (ref && ref.__ref ? src.get(ref.__ref) : ref);
    ${region('  function normalizeTweetMetaFromFiberProps(', '  function findRelayEnvOnFiber(')}
    ${region('  function extractTweetMetaFromRelay(', '  const tweetMetaFiberCache =')}
    return { normalizeTweetMetaFromFiberProps, extractTweetMetaFromRelay };
  `)();

  const classicTopExt = metaApi.normalizeTweetMetaFromFiberProps({
    tweet: {
      id_str: '1',
      extended_entities: { media: [{ type: 'photo', media_url_https: 'https://pbs.twimg.com/media/a.jpg' }] },
      user: { id_str: 'u1', screen_name: 'a', name: 'A' },
    },
  });
  assert.equal(classicTopExt.hasMediaHint, true);

  const classicLegacyCard = metaApi.normalizeTweetMetaFromFiberProps({
    tweet: {
      id_str: '2',
      legacy: { card: { name: 'summary_large_image' } },
      user: { id_str: 'u1', screen_name: 'a', name: 'A' },
    },
  });
  assert.equal(classicLegacyCard.hasMediaHint, true);

  const classicPureText = metaApi.normalizeTweetMetaFromFiberProps({
    tweet: { id_str: '3', legacy: { full_text: 'just text' }, user: { id_str: 'u1', screen_name: 'a', name: 'A' } },
  });
  assert.equal(classicPureText.hasMediaHint, false);

  const relayDirectArrSrc = new Map([
    ['t1', { rest_id: '10', media_entities2: [{ type: 'photo' }], core: { __ref: 'c1' }, legacy: { full_text: 'hi' } }],
    ['t2', { rest_id: '11', core: { __ref: 'c1' }, legacy: { full_text: 'plain text' } }],
    ['c1', { user_results: { result: { rest_id: 'u1', core: { screen_name: 'a', name: 'A' } } } }],
  ]);
  assert.equal(metaApi.extractTweetMetaFromRelay(relayDirectArrSrc, 't1').hasMediaHint, true);
  assert.equal(metaApi.extractTweetMetaFromRelay(relayDirectArrSrc, 't2').hasMediaHint, false);
});

test('round-3 audit regressions: same-batch & multi-poll thread fragments, undo merge, and Relay legacy.card/top-level RT media extraction', () => {
  // 1. R3 P1-01 & P2-02: Same-batch duplicate-key fragments + reverse-ordered multi-poll fragments + undo merge
  const api = new Function(`
    const state = { config: { enableMasonryFeed: true, hideBlockedTweetsInDom: true }, uid: '11', blockedUserIds: new Set(), unblockedInSession: new Set() };
    const location = new URL('https://x.com/home');
    const getLoggedInUserId = () => state.uid, t = (s) => s, showToast = () => {};
    const isInlineLikesViewRequested = () => false, parseProfileRoute = () => null;
    const getAccountCooldownUntil = () => 0;
    const MAX_CACHED_SESSIONS = 5;
    const viewerActions = {
      favorited: ['favoriteCount', 'FavoriteTweet', 'UnfavoriteTweet'],
      bookmarked: ['bookmarkCount', 'CreateBookmark', 'DeleteBookmark'],
      retweeted: ['retweetCount', 'CreateRetweet', 'DeleteRetweet'],
    };
    ${region('  function createFeedStore(', '  function createMasonryLayoutEngine(')}
    const store = createFeedStore();
    const syncNewPostsNotice = () => {};
    const scheduleScan = () => {};
    const syncTimelinePage = () => {};
    const view = { isMounted: () => false, setNewPostsNotice: () => {}, scrollToTop: () => {} };
    const findClassicTimelineController = () => null;
    const relayTimelineFor = () => null;
    const refreshRelayHomeFeed = () => {};
    ${region('    const timelineSessions = new Map()', '    const actions = createMasonryActions(')}
    activeMode = 'timeline';
    activeTimelineCtx = { feedKey: 'home:for_you:11', nativeSec: null };
    const pushTimelineSessionToStore = (sess, { forceReplace = false } = {}) => store.syncSession(sess, forceReplace);
    ${region('    const collectNormTweetIds =', '    const collectNewPostAvatars =')}
    ${region('    const applyPendingTopItems =', '    const compareSortIndexDesc =')}
    ${region('    const ingestParsedPayload =', '    const ingestParsedTimelinePage =')}
    return { store, getOrCreateTimelineSession, ingestParsedPayload, applyPendingTopItems, pushTimelineSessionToStore, mergeEntryRecords };
  `)();

  const mkTw = (id) => ({ id, authorId: 'u1', media: [] });
  const mkThread = (key, ids) => ({
    entry: { key, kind: 'thread', tweetId: ids[ids.length - 1], mediaTweetId: ids[ids.length - 1], threadTweetIds: ids },
    tweet: mkTw(ids[ids.length - 1]),
    viewer: { id: ids[ids.length - 1] },
    extraTweets: ids.map(mkTw),
    extraViewers: ids.map((id) => ({ id })),
  });

  // Scenario A: New thread arrives in ONE top poll as two same-key fragments [1,2] and [3,4]
  const sessA = api.getOrCreateTimelineSession('home:for_you:11', '11', { kind: 'home' });
  api.ingestParsedPayload(sessA, { items: [mkThread('th:batch', ['1', '2']), mkThread('th:batch', ['3', '4'])] }, '', { isTopPoll: true });
  api.applyPendingTopItems(sessA);
  assert.equal(sessA.entries.length, 1);
  assert.deepEqual(sessA.entries[0].threadTweetIds, ['1', '2', '3', '4']);
  assert.equal(sessA.entries[0].tweetId, '4');
  assert.equal(sessA.entryByKey.get('th:batch'), sessA.entries[0]);
  assert.deepEqual(api.store.getEntry('th:batch').threadTweetIds, ['1', '2', '3', '4']);

  // Scenario B: Two separate top polls deliver [10, 11] then [11, 12], then applyPendingTopItems runs once
  const sessB = api.getOrCreateTimelineSession('home:following:11', '11', { kind: 'home' });
  api.ingestParsedPayload(sessB, { items: [mkThread('th:multi', ['10', '11'])] }, '', { isTopPoll: true });
  api.ingestParsedPayload(sessB, { items: [mkThread('th:multi', ['11', '12'])] }, '', { isTopPoll: true });
  api.applyPendingTopItems(sessB);
  assert.equal(sessB.entries.length, 1);
  assert.deepEqual(sessB.entries[0].threadTweetIds, ['10', '11', '12']);
  assert.equal(sessB.entries[0].tweetId, '12');
  assert.equal(sessB.entryByKey.get('th:multi'), sessB.entries[0]);

  // Scenario C (R3 P2-02): Undo dismiss merges restored [1, 2] with current grown [1, 3] -> [1, 2, 3]
  const mergedUndo = api.mergeEntryRecords(
    { key: 'th:u', kind: 'thread', tweetId: '3', mediaTweetId: '3', threadTweetIds: ['1', '3'], layoutRevision: 1 },
    { key: 'th:u', kind: 'thread', tweetId: '2', mediaTweetId: '2', threadTweetIds: ['1', '2'], layoutRevision: 0 }
  );
  assert.deepEqual(mergedUndo.threadTweetIds, ['1', '2', '3']);
  assert.equal(mergedUndo.tweetId, '3');
  assert.equal(mergedUndo.layoutRevision, 2);

  // 2. R3 P2-04: Real extractMediaFromRelayTweet extracts media from legacy.card AND top-level retweeted_status_results
  const relayMediaApi = new Function(`
    const relayTweetMediaCache = new WeakMap();
    const getRelayRecord = (src, ref) => (ref && ref.__ref ? src.get(ref.__ref) : ref);
    const buildOrigPhotoRecord = (url, mediaId, meta) => ({ kind: 'photo', url, ext: 'jpg', mediaId, ...(meta || {}) });
    const collectMediaEntriesFromArray = (arr, out, seen, meta) => {
      if (!Array.isArray(arr)) return;
      for (const m of arr) {
        if (m && m.media_url_https && !seen.has(m.media_url_https)) {
          seen.add(m.media_url_https);
          out.push({ kind: 'photo', url: m.media_url_https, ext: 'jpg', ...(meta || {}) });
        }
      }
    };
    ${region('  function extractRelayCardMedia(', '  function extractTweetMetaFromRelay(')}
    return { extractMediaFromRelayTweet };
  `)();

  const legacyCardSrc = new Map([
    ['t_card', {
      rest_id: '201',
      legacy: {
        card: {
          binding_values: [
            { key: 'photo_image_full_size_original', value: { image_value: { url: 'https://pbs.twimg.com/card_img/999/photo?format=jpg' } } },
          ],
        },
      },
    }],
    ['t_rt', {
      rest_id: '202',
      retweeted_status_results: {
        result: {
          rest_id: '203',
          media_entities2: [{ type: 'photo', media_url_https: 'https://pbs.twimg.com/media/rt_photo.jpg' }],
        },
      },
    }],
  ]);
  const cardMedia = relayMediaApi.extractMediaFromRelayTweet(legacyCardSrc, legacyCardSrc.get('t_card'), { tweetId: '201' });
  assert.equal(cardMedia.length, 1);
  assert.ok(cardMedia[0].url.includes('pbs.twimg.com/card_img/999'));
  const rtMedia = relayMediaApi.extractMediaFromRelayTweet(legacyCardSrc, legacyCardSrc.get('t_rt'), { tweetId: '202' });
  assert.equal(rtMedia.length, 1);
  assert.ok(rtMedia[0].url.includes('rt_photo.jpg'));
});

test('poll and Community Notes parsers extract choices, Grok translation, entities, and Relay birdwatch_pivot', () => {
  const parserApi = new Function(`
    ${region('  function readCardBindingMap(', '  function extractTweetLinkCard(')}
    return { readCardBindingMap, extractTweetPoll, extractTweetCommunityNote, normalizeBirdwatchUrl };
  `)();

  // 1. Poll with Relay array binding_values
  const poll = parserApi.extractTweetPoll({
    card: {
      legacy: {
        name: '12345:poll2choice_text_only',
        url: 'card://1604617641297051648',
        binding_values: [
          { key: 'choice1_label', value: { string_value: 'Yes' } },
          { key: 'choice2_label', value: { string_value: 'No' } },
          { key: 'choice1_count', value: { string_value: '100' } },
          { key: 'choice2_count', value: { string_value: '50' } },
          { key: 'counts_are_final', value: { boolean_value: true } },
          { key: 'end_datetime_utc', value: { string_value: '2022-12-19T11:20:32Z' } },
          { key: 'selected_choice', value: { string_value: '1' } },
        ],
      },
    },
  });
  assert.ok(poll);
  assert.equal(poll.choices.length, 2);
  assert.equal(poll.choices[0].label, 'Yes');
  assert.equal(poll.choices[0].count, 100);
  assert.equal(poll.choices[1].count, 50);
  assert.equal(poll.isFinal, true);
  assert.equal(poll.selectedChoiceIndex, 1);
  assert.equal(poll.cardUri, 'card://1604617641297051648');

  // 2. CAPI object binding_values map
  const capiMap = parserApi.readCardBindingMap({
    binding_values: { choice1_count: { string_value: '101' }, selected_choice: { string_value: '1' } },
  });
  assert.equal(capiMap.choice1_count.string_value, '101');

  // 3. Community Note with Grok translation + rich_text_entities + SPA destination URL normalization
  const cn = parserApi.extractTweetCommunityNote(null, {
    birdwatch_pivot: {
      title: '读者添加了他们认为大家可能想知道的背景信息',
      shorttitle: '读者添加了背景信息',
      destination_url: 'https://twitter.com/i/birdwatch/n/2138874947212579014',
      call_to_action: {
        prompt: '你觉得此信息是否有帮助？',
        title: '请进行评价',
        destination_url: 'https://x.com/i/birdwatch/n/2138874947212579014',
      },
      subtitle: {
        text: 'Original text x.com/foo',
        entities: [{ from_index: 14, to_index: 23, ref: { url: 'https://t.co/orig' } }],
      },
      note: {
        rest_id: '2138874947212579014',
        language: 'en',
        grok_translated_community_note_with_availability: {
          is_available: true,
          data: {
            source_language: 'en',
            translation: '@foo 翻译内容 https://t.co/tr',
            rich_text_entities: [
              { from_index: '0', to_index: '4', ref: { screen_name: 'foo' } },
              { from_index: '10', to_index: '25', ref: { url: 'https://t.co/tr', display_url: 'x.com/foo' } },
            ],
          },
        },
      },
    },
  });
  assert.ok(cn);
  assert.equal(cn.translated, true);
  assert.equal(cn.text, '@foo 翻译内容 https://t.co/tr');
  assert.equal(cn.destinationUrl, '/i/birdwatch/n/2138874947212579014');
  assert.equal(cn.ctaTitle, '请进行评价');
  assert.equal(cn.entities.length, 2);
  assert.equal(cn.entities[0].screenName, 'foo');
  assert.equal(cn.entities[1].displayUrl, 'x.com/foo');

  // 4. readRelayEntries preserves birdwatch_pivot + grok_translated_community_note_with_availability
  const relayReader = new Function(`
    const getPageObjectKeys = (o) => Object.keys(o);
    ${region('  function readRelayEntries(', '  // Incrementally measure Relay timeline outer entries')}
    return { readRelayEntries };
  `)();
  const src = new Map([
    ['e1', { entry_id: 'tweet-1', content: { __ref: 'c1' } }],
    ['c1', { itemContent: { __ref: 'ic1' } }],
    ['ic1', { tweet_results: { result: { __ref: 'tw1' } } }],
    ['tw1', { rest_id: '1', birdwatch_pivot: { __ref: 'bw1' }, edit_control: { __ref: 'skip1' } }],
    ['bw1', { shorttitle: '读者添加了背景信息', note: { __ref: 'n1' } }],
    ['n1', {
      rest_id: '999',
      'grok_translated_community_note_with_availability(lang:"zh")': { __ref: 'g1' },
      'grok_translated_community_note_with_availability(lang:"en")': { __ref: 'g0' },
    }],
    ['g1', { is_available: true, data: { translation: '中文附注' } }],
    ['g0', { is_available: false, data: null }],
    ['skip1', { ignored: true }],
  ]);
  const [expanded] = relayReader.readRelayEntries(src, ['e1']);
  const twOut = expanded.content.itemContent.tweet_results.result;
  assert.equal(twOut.edit_control, undefined);
  assert.equal(twOut.birdwatch_pivot.shorttitle, '读者添加了背景信息');
  assert.equal(twOut.birdwatch_pivot.note.grok_translated_community_note_with_availability.data.translation, '中文附注');
});

test('pre-release audit regressions: poll account binding & strict response validation (P0-01, P1-04)', async () => {
  const harness = new Function(`
    let currentUid = '22';
    let currentGen = 1;
    let storeUid = '11';
    let apiCalls = 0;
    let nextApiRes = { ok: true, data: null };
    const toasts = [];
    const state = { get accountSwitchGeneration() { return currentGen; } };
    const getLoggedInUserId = () => currentUid;
    const isWriteAccountStillActive = (uid, gen) => uid === currentUid && gen === currentGen;
    const showToast = (msg) => toasts.push(msg);
    const t = (k) => k;
    const location = { hostname: 'x.com' };
    const hasGraphqlErrors = (d) => Boolean(d && Array.isArray(d.errors) && d.errors.length > 0);
    const xApi = async (url, opts) => {
      apiCalls++;
      return nextApiRes;
    };
    const store = {
      getAccountUid: () => storeUid,
      getTweet: (id) => storeTweets.get(String(id)) || null,
    };
    const storeTweets = new Map();
    ${region('  function readCardBindingMap(', '  function extractTweetPoll(')}
    ${region('    const inFlightPollVotes = new Set();', '    return {\n      reply, cancelReply,')}
    return {
      votePoll,
      subscribePollUpdate,
      setEnv(u, g, su) { currentUid = u; currentGen = g; storeUid = su; },
      setRes(r) { nextApiRes = r; },
      setStoreTweet(tw) { storeTweets.set(String(tw.id), tw); },
      getStoreTweet(id) { return storeTweets.get(String(id)); },
      getCalls: () => apiCalls,
      toasts,
    };
  `)();

  const makeTweet = () => ({
    id: '9001',
    poll: {
      cardUri: 'card://9001',
      cardName: 'poll2choice_text_only',
      isFinal: false,
      selectedChoiceIndex: 0,
      choices: [
        { index: 1, label: 'A', count: 4 },
        { index: 2, label: 'B', count: 2 },
      ],
    },
  });

  // 1. P0-01: Store belongs to account 11, cookie switched to account 22 -> MUST block write
  const t1 = makeTweet();
  harness.setStoreTweet(t1);
  const r1 = await harness.votePoll(t1, 1);
  assert.equal(r1.ok, false);
  assert.equal(harness.getCalls(), 0);
  assert.equal(t1.poll.selectedChoiceIndex, 0);

  // 2. P0-01: Card bound to account 11/gen 0 while active is 11/gen 1 -> MUST block write
  harness.setEnv('11', 1, '11');
  const r2 = await harness.votePoll(t1, 1, { expectedAccountUid: '11', expectedAccountGen: 0 });
  assert.equal(r2.ok, false);
  assert.equal(harness.getCalls(), 0);

  // 3. P1-04: HTTP 200 with business errors -> MUST NOT mark selected or increment count
  harness.setRes({ ok: true, data: { errors: [{ message: 'not accepted' }] } });
  const r3 = await harness.votePoll(t1, 1, { expectedAccountUid: '11', expectedAccountGen: 1 });
  assert.equal(r3.ok, false);
  assert.equal(harness.getCalls(), 1);
  assert.equal(t1.poll.selectedChoiceIndex, 0);
  assert.equal(t1.poll.choices[0].count, 4);

  // 4. P1-04 / R2 P1-02: HTTP 200 with counts only and selected_choice=0 -> MUST NOT mark selected
  harness.setRes({
    ok: true,
    data: {
      card: {
        binding_values: {
          choice1_count: { string_value: '4' },
          selected_choice: { string_value: '0' },
        },
      },
    },
  });
  const r4 = await harness.votePoll(t1, 1, { expectedAccountUid: '11', expectedAccountGen: 1 });
  assert.equal(r4.ok, false);
  assert.equal(t1.poll.selectedChoiceIndex, 0);

  // 5. R2 P1-01: Store replaces tweet with fresh object before vote; voting via old closure updates LIVE store tweet and notifies subscribers
  const tFresh = makeTweet();
  harness.setStoreTweet(tFresh);
  let notified = 0;
  harness.subscribePollUpdate('9001', () => notified++);
  harness.setRes({
    ok: true,
    data: {
      card: {
        binding_values: {
          choice1_count: { string_value: '5' },
          choice2_count: { string_value: '2' },
          selected_choice: { string_value: '1' },
        },
      },
    },
  });
  const r5 = await harness.votePoll(t1, 1, { expectedAccountUid: '11', expectedAccountGen: 1 });
  assert.equal(r5.ok, true);
  assert.equal(tFresh.poll.selectedChoiceIndex, 1);
  assert.equal(tFresh.poll.choices[0].count, 5);
  assert.equal(t1.poll.selectedChoiceIndex, 1);
  assert.equal(notified, 1);
});

test('pre-release audit regressions: Community Notes URL security, trim-safe entities, legacy fallback & multi-lang Relay (P2-02, P2-07, P2-08)', () => {
  const parserApi = new Function(`
    ${region('  function readCardBindingMap(', '  function extractTweetLinkCard(')}
    return { extractTweetCommunityNote, normalizeBirdwatchUrl };
  `)();

  // P2-02: Block protocol-relative and backslash tricks
  assert.equal(parserApi.normalizeBirdwatchUrl('javascript:alert(1)'), '');
  assert.equal(parserApi.normalizeBirdwatchUrl('//example.org/n'), '');
  assert.equal(parserApi.normalizeBirdwatchUrl('https://x.com//example.org/n'), '');
  assert.equal(parserApi.normalizeBirdwatchUrl('\\\\example.org/n'), '');
  assert.equal(parserApi.normalizeBirdwatchUrl('https://x.com/i/birdwatch/n/123'), '/i/birdwatch/n/123');

  // P2-07 + P2-08: legacy.birdwatch_pivot fallback & leading-space + emoji entity index preservation
  const cn = parserApi.extractTweetCommunityNote(null, {
    legacy: {
      birdwatch_pivot: {
        title: 'Context',
        subtitle: {
          text: ' 😀 @foo! ',
          entities: [{ from_index: 3, to_index: 7, ref: { screen_name: 'foo' } }],
        },
      },
    },
  });
  assert.ok(cn);
  assert.equal(cn.text, '😀 @foo!');
  const chars = Array.from(cn.text);
  assert.equal(chars.slice(cn.entities[0].fromIndex, cn.entities[0].toIndex).join(''), '@foo');

  // P2-08: Relay multi-language selection picks target language regardless of key order
  const relayReader = new Function(`
    const getPageObjectKeys = (o) => Object.keys(o);
    const resolveXTranslationTargetLang = () => 'zh-cn';
    ${region('  function normalizeTranslationTargetTag(', '  function parseGrokTranslationNdjson(')}
    ${region('  function readRelayEntries(', '  // Incrementally measure Relay timeline outer entries')}
    return { readRelayEntries };
  `)();
  for (const order of ['zh-first', 'en-first']) {
    const n1 =
      order === 'zh-first'
        ? {
            rest_id: '999',
            'grok_translated_community_note_with_availability(lang:"zh")': { __ref: 'gzh' },
            'grok_translated_community_note_with_availability(lang:"en")': { __ref: 'gen' },
          }
        : {
            rest_id: '999',
            'grok_translated_community_note_with_availability(lang:"en")': { __ref: 'gen' },
            'grok_translated_community_note_with_availability(lang:"zh")': { __ref: 'gzh' },
          };
    const src = new Map([
      ['e1', { entry_id: 'tweet-1', content: { __ref: 'c1' } }],
      ['c1', { itemContent: { __ref: 'ic1' } }],
      ['ic1', { tweet_results: { result: { __ref: 'tw1' } } }],
      ['tw1', { rest_id: '1', birdwatch_pivot: { __ref: 'bw1' } }],
      ['bw1', { shorttitle: 'CN', note: { __ref: 'n1' } }],
      ['n1', n1],
      ['gzh', { is_available: true, data: { translation: '中文附注' } }],
      ['gen', { is_available: true, data: { translation: 'English note' } }],
    ]);
    const [expanded] = relayReader.readRelayEntries(src, ['e1']);
    const tr = expanded.content.itemContent.tweet_results.result.birdwatch_pivot.note
      .grok_translated_community_note_with_availability.data.translation;
    assert.equal(tr, '中文附注', `expected zh translation for ${order}`);
  }
});

test('pre-release audit regressions: stitch cleanup, store advanceRevision, seen_tweet_ids guard & thread helpers (P1-02, P1-05, P2-01, P2-03, P2-04, P2-05, P2-06, P3-02)', () => {
  // P1-02: openStitchWorkbench cleanup must never reference undefined onWindowKeyDown
  const stitchCleanupRegion = region('    session.cleanup = () => {', '    // Toolbar button handlers');
  assert.equal(stitchCleanupRegion.includes('onWindowKeyDown'), false);

  // P2-06: store.reconcile with advanceRevision prevents older snapshots from reverting native mutations
  const storeApi = new Function(`
    const viewerActions = {
      favorited: ['favoriteCount'],
      bookmarked: ['bookmarkCount'],
      retweeted: ['retweetCount'],
    };
    ${region('  function createFeedStore()', '  function createMasonryLayoutEngine(')}
    return { createFeedStore };
  `)();
  const store = storeApi.createFeedStore();
  store.syncSnapshot({
    feedKey: 'home:for_you:11',
    accountUid: '11',
    normalizedEntries: [{ key: 'e1', kind: 'tweet', tweetId: '100' }],
    tweets: [{ id: '100', text: 'hi', media: [] }],
    viewers: [{ id: '100', favorited: false, favoriteCount: 3 }],
    mode: 'replace',
  });
  const staleSnapRev = store.revision();
  store.reconcile({ id: '100', favorited: true, favoriteCount: 4, advanceRevision: true });
  assert.equal(store.getViewer('100').favorited, true);
  assert.equal(store.getViewer('100').favoriteCount, 4);
  assert.ok(store.revision() > staleSnapRev);
  // Stale timeline snapshot from before mutation MUST NOT overwrite confirmed native like
  store.reconcile({ id: '100', favorited: false, favoriteCount: 3, revision: staleSnapRev });
  assert.equal(store.getViewer('100').favorited, true);
  assert.equal(store.getViewer('100').favoriteCount, 4);

  // P1-05 + P2-01: Classic seen_tweet_ids gating, native preservation, and exact injectedIds
  const seenApi = new Function(`
    const state = { config: { enableMasonryFeed: true } };
    let homeEnabled = true;
    let isXweb = false;
    let currentUid = '11';
    const isPageEnabled = (k) => k === 'home' && homeEnabled;
    const isNewXWebFrontend = () => isXweb;
    const getLoggedInUserId = () => currentUid;
    const sessionStorage = { getItem: () => null, setItem: () => {} };
    ${region('    const CLASSIC_SEEN_STORAGE_PREFIX =', '    const collectImpressionRecordsForCard =')}
    return {
      recordClassicHomeSeenIds,
      augmentHomeSeenTweetIds,
      confirmHomeSeenTweetIds,
      getClassicSeenBucket,
      setFlags(en, hm, xw, uid) { state.config.enableMasonryFeed = en; homeEnabled = hm; isXweb = xw; currentUid = uid; },
    };
  `)();
  const pending200 = Array.from({ length: 200 }, (_, i) => String(1000 + i));
  seenApi.recordClassicHomeSeenIds('11', pending200);
  const native100 = Array.from({ length: 100 }, (_, i) => String(i === 0 ? 1000 : 5000 + i));
  const reqBody = JSON.stringify({ variables: { seenTweetIds: native100 } });
  const homeUrl = 'https://x.com/i/api/graphql/abc/HomeTimeline';

  // Blocked when disabled / x-web / wrong account
  seenApi.setFlags(false, true, false, '11');
  assert.equal(seenApi.augmentHomeSeenTweetIds(homeUrl, reqBody, '11'), null);
  seenApi.setFlags(true, false, false, '11');
  assert.equal(seenApi.augmentHomeSeenTweetIds(homeUrl, reqBody, '11'), null);
  seenApi.setFlags(true, true, true, '11');
  assert.equal(seenApi.augmentHomeSeenTweetIds(homeUrl, reqBody, '11'), null);
  seenApi.setFlags(true, true, false, '22');
  assert.equal(seenApi.augmentHomeSeenTweetIds(homeUrl, reqBody, '11'), null);

  // Active Classic home: preserves ALL 100 native IDs and caps total at 250; injectedIds only contains IDs actually sent
  seenApi.setFlags(true, true, false, '11');
  const aug = seenApi.augmentHomeSeenTweetIds(homeUrl, reqBody, '11');
  assert.ok(aug);
  const sentIds = JSON.parse(aug.body).variables.seenTweetIds;
  assert.equal(sentIds.length, 250);
  for (const nid of native100) assert.ok(sentIds.includes(nid), 'native seenTweetIds must never be truncated');
  const sentSet = new Set(sentIds);
  for (const iid of aug.injectedIds) assert.ok(sentSet.has(iid), 'every confirmed ID must be in sent payload');
  assert.equal(aug.injectedIds.length, 151); // 1 duplicate (1000) + 150 newly appended

  // P2-03 + P2-05: thread merge metadata, moduleId removal, partial member prune & mediaTweetId refresh
  const threadApi = new Function(`
    const compareNumericIdAsc = (a, b) => (a.length !== b.length ? a.length - b.length : a < b ? -1 : a > b ? 1 : 0);
    const collectNormTweetIds = (norm) => (norm?.entry?.threadTweetIds || (norm?.tweet?.id ? [norm.tweet.id] : []));
    ${region('    const buildSessionTweetMap =', '    const actions = createMasonryActions({')}
    ${region('    const mergeEntryRecords =', '    const mergeExistingSessionEntry =')}
    return { rebuildPrunedThreadEntry, removeEntryIdsFromSession, mergeEntryRecords };
  `)();

  const merged = threadApi.mergeEntryRecords(
    {
      key: 't1',
      kind: 'thread',
      tweetId: '2',
      mediaTweetId: '1',
      threadTweetIds: ['1', '2'],
      threadEntryMeta: [
        { tweetId: '1', nativeEntryId: 'tweet-1', retweetingTweetId: '', suggestionDetails: { suggestion_type: 's1' } },
        { tweetId: '2', nativeEntryId: 'tweet-2', retweetingTweetId: '', suggestionDetails: { suggestion_type: 's2' } },
      ],
    },
    {
      key: 't1',
      kind: 'thread',
      tweetId: '3',
      mediaTweetId: '3',
      threadTweetIds: ['2', '3'],
      threadEntryMeta: [
        { tweetId: '2', nativeEntryId: 'tweet-2', retweetingTweetId: '', suggestionDetails: { suggestion_type: 's2' } },
        { tweetId: '3', nativeEntryId: 'tweet-3', retweetingTweetId: '', suggestionDetails: { suggestion_type: 's3' } },
      ],
    }
  );
  assert.deepEqual(merged.threadTweetIds, ['1', '2', '3']);
  assert.deepEqual(merged.threadEntryMeta.map((m) => m.tweetId), ['1', '2', '3']);

  // Deleting member 1 updates threadEntryMeta AND recalculates mediaTweetId away from deleted 1
  const pruned = threadApi.rebuildPrunedThreadEntry(
    { ...merged, mediaTweetId: '1' },
    ['2', '3'],
    new Map([
      ['2', { id: '2', media: [] }],
      ['3', { id: '3', media: [{ type: 'photo' }] }],
    ])
  );
  assert.deepEqual(pruned.threadTweetIds, ['2', '3']);
  assert.deepEqual(pruned.threadEntryMeta.map((m) => m.tweetId), ['2', '3']);
  assert.equal(pruned.mediaTweetId, '3');

  // Module ID removal matches conversation module entry
  const sess = {
    entries: [{ key: 'm1', kind: 'thread', moduleId: 'home-conversation-777', tweetId: '2', threadTweetIds: ['1', '2'] }],
    entryByKey: new Map(),
    tweets: [],
    pendingTopItems: [],
    orderVersion: 0,
  };
  assert.equal(threadApi.removeEntryIdsFromSession(sess, new Set(['home-conversation-777'])), true);
  assert.equal(sess.entries.length, 0);

  // P3-02: onWindowKeyDown checks IME composition and confirm modal / alertdialog
  const keydownRegion = region('    const onWindowKeyDown = (e) => {', '    const attach = () => {');
  assert.ok(keydownRegion.includes('e.isComposing'));
  assert.ok(keydownRegion.includes('xenh-confirm-backdrop'));
  assert.ok(keydownRegion.includes('alertdialog'));
});

test('pre-release audit regressions: mutation A-B/A-B-A isolation, card contentSig, and visible-only thread impressions (P1-01, P1-03, P2-03)', () => {
  // P1-01: observeMutationResponse rejects cross-account A->B and stale-generation A->B->A
  const mutApi = new Function(`
    let currentUid = '22';
    let currentGen = 1;
    const state = { config: { enableMasonryFeed: true }, get accountSwitchGeneration() { return currentGen; } };
    const timelineSessions = new Map();
    const activeMode = 'timeline';
    let activeTimelineCtx = { feedKey: 'home:for_you:22', route: { kind: 'home', homeTab: 'for_you' } };
    const MASONRY_MUTATION_GQL_RE = /\\/graphql\\/[^/]+\\/(CreateTweet|DeleteTweet|deleteTweetMutation|FavoriteTweet|favoriteTweet|UnfavoriteTweet|unfavoriteTweet|likeButtonControlUnfavoriteMutation|CreateRetweet|createRetweet|DeleteRetweet|deleteRetweet|retweetButtonUnretweetMutation|CreateBookmark|createBookmark|BookmarkAdd|DeleteBookmark|deleteBookmark|BookmarkDelete)(?:[/?#]|$)/i;
    const viewerActions = { favorited: ['favoriteCount'], bookmarked: ['bookmarkCount'], retweeted: ['retweetCount'] };
    const deletedTweetIds = new Set();
    const getLoggedInUserId = () => currentUid;
    const getLoggedInHandle = () => 'acctB';
    const isWriteAccountStillActive = (uid, gen) => uid === currentUid && gen === currentGen;
    const hasGraphqlErrors = (j) => Boolean(j && Array.isArray(j.errors) && j.errors.length > 0);
    const isIdempotentViewerError = () => false;
    const clonePageDataToSandbox = (x) => x;
    const location = { origin: 'https://x.com' };
    ${region('  function parseGqlVariablesFromUrl(', '  function isPromotedTimelineEntry(')}
    const parseSingleTweetModel = (tw) => ({
      tweetId: tw.rest_id,
      authorUid: String(tw.core?.user_results?.result?.rest_id || tw.author_uid || ''),
      inReplyToScreenName: String(
        tw.legacy?.in_reply_to_screen_name ||
          tw.reply_to_user_results?.result?.core?.screen_name ||
          ''
      ),
    });
    const recentCreated = [];
    const markRecentCreatedTweetId = (id) => recentCreated.push(id);
    const normalizeLegacyTweetToMasonry = (m) => ({ entry: { key: 'e-' + m.tweetId, tweetId: m.tweetId }, tweet: { id: m.tweetId } });
    const insertBatch = (sess, arr) => { sess.entries.unshift(...arr.map((n) => n.entry)); };
    const pushTimelineSessionToStore = () => {};
    const syncNewPostsNotice = () => {};
    const buildSessionTweetMap = () => new Map();
    const rebuildPrunedThreadEntry = () => null;
    const removeEntryIdsFromSession = (sess, set) => {
      const before = sess.entries.length;
      sess.entries = sess.entries.filter((e) => !set.has('tweet-' + e.tweetId));
      return sess.entries.length !== before;
    };
    const reconciled = [];
    const store = {
      getAccountUid: () => currentUid,
      getViewer: (id) => ({ id, bookmarked: true, bookmarkCount: 1 }),
      reconcile: (v) => reconciled.push(v),
    };
    const sessB = {
      feedKey: 'bookmarks:22',
      accountUid: '22',
      routeKind: 'bookmarks',
      entries: [{ key: 'k1', tweetId: '500' }],
      viewers: [{ id: '500', bookmarked: true, bookmarkCount: 1 }],
      seenIds: new Set(),
    };
    const sessHome = {
      feedKey: 'home:for_you:22',
      accountUid: '22',
      routeKind: 'home',
      entries: [],
      viewers: [],
      seenIds: new Set(),
    };
    timelineSessions.set(sessB.feedKey, sessB);
    timelineSessions.set(sessHome.feedKey, sessHome);
    ${region('    const wantsObserveMutationUrl =', '    const tickets = new Map();')}
    return {
      observeMutationResponse,
      reconciled,
      recentCreated,
      sessB,
      sessHome,
      setEnv(u, g) { currentUid = u; currentGen = g; },
    };
  `)();

  const delBmUrl = 'https://x.com/i/api/graphql/xyz/DeleteBookmark';
  const delBmBody = JSON.stringify({ variables: { tweet_id: '500' } });
  // Account A (11/gen 0) delayed response arrives after switch to B (22/gen 1) -> MUST ignore
  mutApi.observeMutationResponse(delBmUrl, '{}', delBmBody, { accountUid: '11', accountGen: 0 });
  assert.equal(mutApi.reconciled.length, 0);
  assert.equal(mutApi.sessB.entries.length, 1);

  // Switch back to A (11/gen 2): stale gen 0 response from A -> MUST still ignore (A->B->A guard)
  mutApi.setEnv('11', 2);
  mutApi.observeMutationResponse(delBmUrl, '{}', delBmBody, { accountUid: '11', accountGen: 0 });
  assert.equal(mutApi.reconciled.length, 0);

  // Back to B (22/gen 1): matching B/gen 1 unbookmark DOES reconcile with advanceRevision: true
  mutApi.setEnv('22', 1);
  mutApi.observeMutationResponse(delBmUrl, '{}', delBmBody, { accountUid: '22', accountGen: 1 });
  assert.equal(mutApi.reconciled.length, 1);
  assert.equal(mutApi.reconciled[0].advanceRevision, true);
  assert.equal(mutApi.sessB.entries.length, 0);

  // R2 P2-01: CreateTweet authored by 11 while active is 22 MUST be rejected (and NOT marked recent)
  const createUrl = 'https://x.com/i/api/graphql/xyz/CreateTweet';
  mutApi.observeMutationResponse(
    createUrl,
    JSON.stringify({
      data: {
        create_tweet: {
          tweet_results: {
            result: { rest_id: '776', core: { user_results: { result: { rest_id: '11' } } }, legacy: {} },
          },
        },
      },
    }),
    JSON.stringify({ variables: { tweet_text: 'wrong author' } }),
    { accountUid: '22', accountGen: 1 }
  );
  assert.equal(mutApi.sessHome.entries.length, 0);
  assert.equal(mutApi.recentCreated.length, 0);

  // R2 P2-02: Reply via reply_to_user_results with empty sendBody MUST NOT insert OR markRecentCreatedTweetId
  mutApi.observeMutationResponse(
    createUrl,
    JSON.stringify({
      data: {
        create_tweet: {
          tweet_results: {
            result: {
              rest_id: '777',
              core: { user_results: { result: { rest_id: '22' } } },
              reply_to_user_results: { result: { core: { screen_name: 'alice' } } },
              legacy: {},
            },
          },
        },
      },
    }),
    '',
    { accountUid: '22', accountGen: 1 }
  );
  assert.equal(mutApi.sessHome.entries.length, 0);
  assert.equal(mutApi.recentCreated.length, 0);

  // Valid top-level post by 22 inserts and marks recent
  mutApi.observeMutationResponse(
    createUrl,
    JSON.stringify({
      data: {
        create_tweet: {
          tweet_results: {
            result: { rest_id: '778', core: { user_results: { result: { rest_id: '22' } } }, legacy: {} },
          },
        },
      },
    }),
    JSON.stringify({ variables: { tweet_text: 'hello world' } }),
    { accountUid: '22', accountGen: 1 }
  );
  assert.equal(mutApi.sessHome.entries.length, 1);
  assert.deepEqual(mutApi.recentCreated, ['778']);

  // P1-03 / R2 P2-07: computeEntryContentSig detects viewsCount, CN entity URL, balancedVideoUrl, poll & mask changes
  const sigApi = new Function(`
    let allowSensitive = true;
    const canShowTweet = (tw) => (tw && tw.possiblySensitive ? allowSensitive : true);
    const tweets = new Map();
    const store = { getTweet: (id) => tweets.get(id) };
    ${region('    const computeTweetContentSig =', '    const mountedCards = new Map();')}
    return {
      computeEntryContentSig,
      setTweet: (tw) => tweets.set(tw.id, tw),
      setAllowSensitive: (v) => { allowSensitive = v; },
    };
  `)();
  const entry = { key: 'e1', kind: 'tweet', tweetId: '1', mediaTweetId: '1', layoutRevision: 0 };
  const baseTw = () => ({
    id: '1',
    text: 'hello',
    viewsCount: 2,
    media: [{ type: 'video', videoUrl: 'https://v/hi.mp4', balancedVideoUrl: 'https://v/mid1.mp4' }],
    possiblySensitive: true,
    poll: { isFinal: false, selectedChoiceIndex: 0, choices: [{ index: 1, label: 'A', count: 1 }] },
    communityNote: {
      noteId: 'n1',
      text: 'See link',
      entities: [{ fromIndex: 4, toIndex: 8, url: 'https://t.co/old', displayUrl: 'x.com/old' }],
    },
  });
  sigApi.setTweet(baseTw());
  const sig1 = sigApi.computeEntryContentSig(entry);
  sigApi.setAllowSensitive(false);
  assert.notEqual(sig1, sigApi.computeEntryContentSig(entry));
  sigApi.setAllowSensitive(true);
  sigApi.setTweet({ ...baseTw(), viewsCount: 20 });
  assert.notEqual(sig1, sigApi.computeEntryContentSig(entry));
  sigApi.setTweet({ ...baseTw(), media: [{ type: 'video', videoUrl: 'https://v/hi.mp4', balancedVideoUrl: 'https://v/mid2.mp4' }] });
  assert.notEqual(sig1, sigApi.computeEntryContentSig(entry));
  sigApi.setTweet({
    ...baseTw(),
    communityNote: {
      noteId: 'n1',
      text: 'See link',
      entities: [{ fromIndex: 4, toIndex: 8, url: 'https://t.co/new', displayUrl: 'x.com/new' }],
    },
  });
  assert.notEqual(sig1, sigApi.computeEntryContentSig(entry));

  // P2-03: collectImpressionRecordsForCard only reports displayed first+last tweets for >3-tweet threads
  const impApi = new Function(`
    const tweets = new Map([
      ['1', { id: '1' }],
      ['2', { id: '2' }],
      ['3', { id: '3' }],
      ['4', { id: '4' }],
    ]);
    const store = { getTweet: (id) => tweets.get(String(id)) };
    const buildRelayImpressionItem = (e, tw) => ({ item_id: tw.id });
    ${region('    const collectImpressionRecordsForCard =', '    const reportHomeCardImpression =')}
    return { collectImpressionRecordsForCard };
  `)();
  const recs = impApi.collectImpressionRecordsForCard({
    entry: {
      key: 'th1',
      kind: 'thread',
      tweetId: '4',
      threadTweetIds: ['1', '2', '3', '4'],
      threadEntryMeta: [
        { tweetId: '1', nativeEntryId: 'tweet-1' },
        { tweetId: '2', nativeEntryId: 'tweet-2' },
        { tweetId: '3', nativeEntryId: 'tweet-3' },
        { tweetId: '4', nativeEntryId: 'tweet-4' },
      ],
    },
    tweet: { id: '4' },
    position: 0,
  });
  assert.deepEqual(recs.map((r) => r.tweetId), ['1', '4']);
});

test('round-2 audit regressions: real buildThreadAggregateNorm focal removal, persistent mute filter, seenResponseOk, Relay middle replace, visSig, and shared poll ticker (R2 P1-03, P2-03, P2-04, P2-05, P2-06, P2-08, P3-01)', () => {
  // 1. R2 P1-03 + P2-05 + P2-06: Use REAL buildThreadAggregateNorm, removeEntryIdsFromSession, filterNormForDismissals, mergeEntryRecords
  const realThreadApi = new Function(`
    const state = { config: { enableMasonryFeed: true }, uid: '11' };
    const location = new URL('https://x.com/home');
    const getLoggedInUserId = () => state.uid, t = (s) => s, showToast = () => {};
    const isInlineLikesViewRequested = () => false, parseProfileRoute = () => null;
    const getAccountCooldownUntil = () => 0;
    const store = { getAccountUid: () => '11', reconcile: () => {}, revision: () => 0 };
    const MAX_CACHED_SESSIONS = 5;
    const collectNormTweetIds = (norm) => norm?.entry?.threadTweetIds?.length ? norm.entry.threadTweetIds.map(String) : norm?.tweet?.id ? [String(norm.tweet.id)] : [];
    const appendNormTweetsAndViewers = (sess, norm) => { sess.tweets.push(...(norm.extraTweets || [norm.tweet])); };
    const insertBatch = () => {};
    const syncNewPostsNotice = () => {};
    const scheduleScan = () => {};
    const syncTimelinePage = () => {};
    const compareNumericIdAsc = (a, b) => (a.length !== b.length ? a.length - b.length : a < b ? -1 : a > b ? 1 : 0);
    ${region('  function buildThreadAggregateNorm(', '  function normalizeFeedbackAction(')}
    ${region('    const timelineSessions = new Map()', '    const actions = createMasonryActions(')}
    ${region('    const mergeEntryRecords =', '    const mergeExistingSessionEntry =')}
    return {
      buildThreadAggregateNorm,
      removeEntryIdsFromSession,
      markAuthorMuted,
      unmarkAuthorMuted,
      filterNormForDismissals,
      mergeEntryRecords,
    };
  `)();

  const mkNorm = (id, authorId, authorHandle = 'u' + authorId, hasMedia = false) => ({
    entry: {
      key: `k:${id}`,
      kind: 'tweet',
      tweetId: id,
      mediaTweetId: id,
      nativeEntryId: `child-${id}`,
      retweetingTweetId: '',
      suggestionDetails: { suggestion_type: `sug-${id}` },
      sortIndex: id,
    },
    tweet: { id, authorId, authorHandle, media: hasMedia ? [{ type: 'photo' }] : [] },
    viewer: { id },
  });

  const agg = realThreadApi.buildThreadAggregateNorm(
    [mkNorm('1', 'A', 'authora'), mkNorm('2', 'B', 'authorb'), mkNorm('3', 'B', 'authorb')],
    'module-1',
    '100',
    'tl:home:for_you:11'
  );
  // Real aggregate inherits focal nativeEntryId='child-3' alongside moduleId='module-1'
  assert.equal(agg.entry.moduleId, 'module-1');
  assert.equal(agg.entry.nativeEntryId, 'child-3');

  // Removing focal child-3 MUST prune only 3 (keeping [1, 2]) and update top-level nativeEntryId to child-2!
  const sess1 = { entries: [agg.entry], entryByKey: new Map([[agg.entry.key, agg.entry]]), tweets: agg.extraTweets, pendingTopItems: [], orderVersion: 0 };
  assert.equal(realThreadApi.removeEntryIdsFromSession(sess1, new Set(['child-3'])), true);
  assert.equal(sess1.entries.length, 1);
  assert.deepEqual(sess1.entries[0].threadTweetIds, ['1', '2']);
  assert.equal(sess1.entries[0].tweetId, '2');
  assert.equal(sess1.entries[0].nativeEntryId, 'child-2');
  assert.equal(sess1.entries[0].suggestionDetails.suggestion_type, 'sug-2');

  // Removing middle child-2 leaves [1, 3]
  const sessMid = { entries: [agg.entry], entryByKey: new Map([[agg.entry.key, agg.entry]]), tweets: agg.extraTweets, pendingTopItems: [], orderVersion: 0 };
  assert.equal(realThreadApi.removeEntryIdsFromSession(sessMid, new Set(['child-2'])), true);
  assert.deepEqual(sessMid.entries[0].threadTweetIds, ['1', '3']);

  // Removing module-1 deletes the entire thread
  const sessMod = { entries: [agg.entry], entryByKey: new Map([[agg.entry.key, agg.entry]]), tweets: agg.extraTweets, pendingTopItems: [], orderVersion: 0 };
  assert.equal(realThreadApi.removeEntryIdsFromSession(sessMod, new Set(['module-1'])), true);
  assert.equal(sessMod.entries.length, 0);

  // R2 P2-05: Muting author A prevents member 1 from resurrecting when growing thread [1, 2, 3, 4] arrives
  realThreadApi.markAuthorMuted('11', 'A');
  const filteredInitial = realThreadApi.filterNormForDismissals('home:for_you:11', agg);
  assert.deepEqual(filteredInitial.entry.threadTweetIds, ['2', '3']);
  const growingAgg = realThreadApi.buildThreadAggregateNorm(
    [mkNorm('1', 'A', 'authora'), mkNorm('2', 'B', 'authorb'), mkNorm('3', 'B', 'authorb'), mkNorm('4', 'B', 'authorb')],
    'module-1',
    '101',
    'tl:home:for_you:11'
  );
  const filteredGrowing = realThreadApi.filterNormForDismissals('home:for_you:11', growingAgg);
  const mergedAfterMute = realThreadApi.mergeEntryRecords(filteredInitial.entry, filteredGrowing.entry);
  assert.deepEqual(mergedAfterMute.threadTweetIds, ['2', '3', '4']);
  // Author A's own profile page remains intact while muted
  const profileKeep = realThreadApi.filterNormForDismissals('profile_posts:authora:11', mkNorm('1', 'A', 'authora'));
  assert.ok(profileKeep);
  // Unmuting author A lifts filter
  realThreadApi.unmarkAuthorMuted('11', 'A');
  assert.ok(realThreadApi.filterNormForDismissals('home:for_you:11', mkNorm('1', 'A', 'authora')));

  // 2. R2 P2-03: Exact seenResponseOk validation rejects empty/null/{}/partial-error and accepts valid HomeTimeline
  const seenCheckRegion = region('                    if (meta.injectedSeenIds) {', '                    // Snapshot rate-limit headers');
  const evalSeenOk = new Function('status', 'responseType', 'responseText', 'response', `
    const meta = { injectedSeenIds: ['1'] };
    const clonePageDataToSandbox = (x) => x;
    const hasGraphqlErrors = (j) => Boolean(j && Array.isArray(j.errors) && j.errors.length > 0);
    const ctx = { responseType, responseText, response };
    (function() {
      ${seenCheckRegion}
    }).call(ctx);
    return meta.seenResponseOk;
  `);
  assert.equal(evalSeenOk(200, 'text', '', null), false);
  assert.equal(evalSeenOk(200, 'text', 'null', null), false);
  assert.equal(evalSeenOk(200, 'text', '{}', null), false);
  assert.equal(evalSeenOk(200, 'text', JSON.stringify({ errors: [{ message: 'err' }], data: { home: {} } }), null), false);
  assert.equal(evalSeenOk(200, 'text', JSON.stringify({ errors: [{ message: 'err' }] }), null), false);
  assert.equal(evalSeenOk(200, 'text', JSON.stringify({ data: { home: { home_timeline_urt: {} } } }), null), false);
  assert.equal(evalSeenOk(200, 'text', JSON.stringify({ data: { home: { home_timeline_urt: true } } }), null), false);
  assert.equal(
    evalSeenOk(200, 'text', JSON.stringify({ data: { home: { home_timeline_urt: { instructions: [] } } } }), null),
    true
  );

  // 3. R2 P2-04: Relay middle same-length replacement [a,b,c] -> [a,d,c] sets shouldReadRelay = true
  const shouldReadRegion = region('        let hasUnseenRelayRef = false;', '        if (shouldReadRelay) {');
  const evalShouldRead = new Function('sess', 'relay', 'curRefs', `
    const forceReplaceSession = false;
    const curClearedLen = 0;
    const curFirstRef = curRefs[0] || '';
    const curLastRef = curRefs[curRefs.length - 1] || '';
    const relayMeasure = { contentCount: 3, moduleItemsCount: 0 };
    ${shouldReadRegion}
    return shouldReadRelay;
  `);
  assert.equal(
    evalShouldRead(
      {
        loading: false,
        homeRefresh: '',
        reachedEnd: false,
        relayClearedCount: 0,
        relayFirstRef: 'a',
        relayLastRef: 'c',
        relayContentCount: 3,
        relayModuleItemsCount: 0,
        relayRefs: new Set(['a', 'b', 'c']),
        bottomCursor: 'bot',
        topCursor: 'top',
      },
      { record: { bottom_cursor: 'bot', top_cursor: 'top' } },
      ['a', 'd', 'c']
    ),
    true
  );

  // 4. R2 P2-08: getCardVisibilitySig distinguishes growing threads under the same entryKey
  const visSigApi = new Function(`
    const store = { getEntry: () => null };
    ${region('    const getCardVisibilitySig =', '    const finishCardVisibility =')}
    return { getCardVisibilitySig };
  `)();
  const sA = visSigApi.getCardVisibilitySig('th:1', { kind: 'thread', tweetId: '2', threadTweetIds: ['1', '2'] });
  const sB = visSigApi.getCardVisibilitySig('th:1', { kind: 'thread', tweetId: '3', threadTweetIds: ['1', '2', '3'] });
  assert.notEqual(sA, sB);

  // 5. R2 P3-01: Shared poll ticker refreshes BOTH feed and lightbox views sharing the same poll object upon expiry
  const tickerApi = new Function(`
    let tickFn = null;
    let cleared = 0;
    const setInterval = (fn) => { tickFn = fn; return 1; };
    const clearInterval = () => { cleared++; tickFn = null; };
    const formatPollRemaining = () => 'final';
    ${region('    const activeLivePolls = new Set();', '    const buildPollCard =')}
    return { activeLivePolls, ensureLivePollTicker, runTick: () => tickFn && tickFn(), getCleared: () => cleared };
  `)();
  const sharedPoll = { isFinal: false, endAtMs: Date.now() - 1000 };
  const refreshed = [];
  tickerApi.activeLivePolls.add({
    box: { isConnected: true },
    poll: sharedPoll,
    getPoll: () => sharedPoll,
    renderPollState: () => refreshed.push('feed'),
    renderedFinal: false,
  });
  tickerApi.activeLivePolls.add({
    box: { isConnected: true },
    poll: sharedPoll,
    getPoll: () => sharedPoll,
    renderPollState: () => refreshed.push('lightbox'),
    renderedFinal: false,
  });
  tickerApi.ensureLivePollTicker();
  tickerApi.runTick();
  assert.deepEqual(refreshed, ['feed', 'lightbox']);
  assert.equal(tickerApi.activeLivePolls.size, 0);
  assert.equal(tickerApi.getCleared(), 1);
});

test('round-3 audit regressions: cross-session poll sync, Relay middle replace E2E, module remeasure, quote poll cleanup, null suggestionDetails, native unmute, member impression dedupe, and recursive quote sig (R3 P1-01, P2-01..06, P3-02)', async () => {
  // 1. R3 P1-01: Cross-session poll persistence (Following -> For You vote -> back to cached Following) + pre-send cardUri mismatch guard
  const pollCrossApi = new Function(`
    const viewerActions = { favorited: ['favoriteCount'], bookmarked: ['bookmarkCount'], retweeted: ['retweetCount'] };
    const state = { accountSwitchGeneration: 1 };
    const getLoggedInUserId = () => '22';
    const isWriteAccountStillActive = (uid, gen) => uid === '22' && gen === 1;
    const showToast = () => {};
    const t = (k) => k;
    const location = { hostname: 'x.com' };
    const hasGraphqlErrors = (d) => Boolean(d && Array.isArray(d.errors) && d.errors.length > 0);
    let apiCalls = 0;
    const xApi = async () => {
      apiCalls++;
      return {
        ok: true,
        data: {
          card: {
            binding_values: {
              choice1_count: { string_value: '5' },
              choice2_count: { string_value: '2' },
              selected_choice: { string_value: '1' },
            },
          },
        },
      };
    };
    const timelineSessions = new Map();
    ${region('  function readCardBindingMap(', '  function extractTweetPoll(')}
    ${region('  function createFeedStore()', '  function createMasonryLayoutEngine(')}
    const store = createFeedStore();
    ${region('    const syncConfirmedPollAcrossSessions =', '    const actions = createMasonryActions({')}
    const onPollConfirmed = syncConfirmedPollAcrossSessions;
    ${region('    const inFlightPollVotes = new Set();', '    return {\n      reply, cancelReply,')}
    return { store, votePoll, timelineSessions, getCalls: () => apiCalls };
  `)();

  const mkPollTweet = (cardUri = 'card://9001') => ({
    id: '9001',
    text: 'vote!',
    media: [],
    poll: {
      cardUri,
      cardName: 'poll2choice_text_only',
      isFinal: false,
      selectedChoiceIndex: 0,
      choices: [
        { index: 1, label: 'Yes', count: 4 },
        { index: 2, label: 'No', count: 2 },
      ],
    },
  });
  const sessFollowing = {
    feedKey: 'home:following:22',
    accountUid: '22',
    orderVersion: 1,
    entries: [{ key: 'e1', kind: 'tweet', tweetId: '9001' }],
    tweets: [mkPollTweet()],
    viewers: [{ id: '9001' }],
    pendingTopItems: [],
    bottomCursor: '',
    loading: false,
    reachedEnd: false,
    error: '',
    errorKind: '',
    homeRefresh: '',
  };
  const sessForYou = {
    feedKey: 'home:for_you:22',
    accountUid: '22',
    orderVersion: 1,
    entries: [{ key: 'e1', kind: 'tweet', tweetId: '9001' }],
    tweets: [mkPollTweet()],
    viewers: [{ id: '9001' }],
    pendingTopItems: [],
    bottomCursor: '',
    loading: false,
    reachedEnd: false,
    error: '',
    errorKind: '',
    homeRefresh: '',
  };
  pollCrossApi.timelineSessions.set(sessFollowing.feedKey, sessFollowing);
  pollCrossApi.timelineSessions.set(sessForYou.feedKey, sessForYou);

  // Load Following, switch to For You, vote in For You
  pollCrossApi.store.syncSession(sessFollowing, true);
  pollCrossApi.store.syncSession(sessForYou, true);
  // Pre-send cardUri mismatch guard rejects without API call
  const badCardRes = await pollCrossApi.votePoll(mkPollTweet('card://OTHER'), 1, { expectedAccountUid: '22', expectedAccountGen: 1 });
  assert.equal(badCardRes.ok, false);
  assert.equal(pollCrossApi.getCalls(), 0);
  // Valid vote in For You
  const voteRes = await pollCrossApi.votePoll(sessForYou.tweets[0], 1, { expectedAccountUid: '22', expectedAccountGen: 1 });
  assert.equal(voteRes.ok, true);
  assert.equal(pollCrossApi.getCalls(), 1);
  // Switch BACK to cached Following -> MUST retain selectedChoiceIndex=1 and reject repeat vote!
  pollCrossApi.store.syncSession(sessFollowing, true);
  assert.equal(sessFollowing.tweets[0].poll.selectedChoiceIndex, 1);
  assert.equal(pollCrossApi.store.getTweet('9001').poll.selectedChoiceIndex, 1);
  const dupRes = await pollCrossApi.votePoll(pollCrossApi.store.getTweet('9001'), 1, { expectedAccountUid: '22', expectedAccountGen: 1 });
  assert.equal(dupRes.ok, false);
  assert.equal(pollCrossApi.getCalls(), 1);

  // 2. R3 P2-01 + P2-02: End-to-end Relay middle replacement [1,2,3] -> [1,4,3] -> [1,2,3] & interior module remeasurement
  const relayE2e = new Function(`
    const state = { config: { enableMasonryFeed: true }, uid: '11' };
    const location = new URL('https://x.com/explore');
    const getLoggedInUserId = () => state.uid, t = (s) => s, showToast = () => {};
    const isInlineLikesViewRequested = () => false, parseProfileRoute = () => null;
    const getAccountCooldownUntil = () => 0;
    const store = { getAccountUid: () => '11', reconcile: () => {}, revision: () => 0 };
    const MAX_CACHED_SESSIONS = 5;
    const pushTimelineSessionToStore = () => {};
    const getPageObjectKeys = (o) => Object.keys(o);
    const syncNewPostsNotice = () => {};
    const scheduleScan = () => {};
    const syncTimelinePage = () => {};
    const insertBatch = () => {};
    const collectNormTweetIds = (norm) => norm?.entry?.threadTweetIds?.length ? norm.entry.threadTweetIds.map(String) : norm?.tweet?.id ? [String(norm.tweet.id)] : [];
    const appendNormTweetsAndViewers = (sess, norm) => { sess.tweets.push(...(norm.extraTweets || [norm.tweet])); };
    const ensureSessionEntryMap = (sess) => {
      if (!(sess.entryByKey instanceof Map)) sess.entryByKey = new Map();
      return sess.entryByKey;
    };
    const mergeExistingSessionEntry = () => false;
    const relayTimelinePage = (adapter, prefix, prevRefs) => {
      const refs = Array.from(adapter.record.entries.__refs);
      const fresh = prevRefs ? refs.filter((r) => !prevRefs.has(r)) : refs;
      const items = fresh
        .map((r) => adapter.source.get(r))
        .filter((rec) => rec && rec.tid)
        .map((rec) => ({
          entry: { key: prefix + ':t:' + rec.tid, kind: 'tweet', tweetId: rec.tid, nativeEntryId: rec.entry_id, sortIndex: rec.tid },
          tweet: { id: rec.tid, media: [] },
          viewer: { id: rec.tid },
        }));
      return { items, bottomCursor: 'bot', topCursor: 'top', atBottom: false, refs: new Set(refs) };
    };
    ${region('  function measureRelayTimelineState(', '  function countRelayContentEntries(')}
    ${region('    const timelineSessions = new Map()', '    const actions = createMasonryActions(')}
    ${region('    const ingestParsedPayload =', '    const ingestParsedTimelinePage =')}
    ${region('    const readRelayPage =', '    const requestRelayBottom =')}
    return { measureRelayTimelineState, readRelayPage, getOrCreateTimelineSession };
  `)();

  const src = new Map([
    ['r1', { entry_id: 'tweet-1', tid: '1', content: { __ref: 'c1' } }],
    ['c1', { __typename: 'TimelineTimelineItem' }],
    ['r2', { entry_id: 'tweet-2', tid: '2', content: { __ref: 'c2' } }],
    ['c2', { __typename: 'TimelineTimelineItem' }],
    ['r3', { entry_id: 'tweet-3', tid: '3', content: { __ref: 'c3' } }],
    ['c3', { __typename: 'TimelineTimelineItem' }],
    ['r4', { entry_id: 'tweet-4', tid: '4', content: { __ref: 'c4' } }],
    ['c4', { __typename: 'TimelineTimelineItem' }],
  ]);
  const sessR = relayE2e.getOrCreateTimelineSession('explore:11', '11', { kind: 'explore', pageKey: 'explore' });
  const adapter = { id: 'rel-1', source: src, record: { entries: { __refs: ['r1', 'r2', 'r3'] }, bottom_cursor: 'bot', top_cursor: 'top' } };
  relayE2e.readRelayPage(sessR, adapter);
  assert.deepEqual(sessR.entries.map((e) => e.tweetId), ['1', '2', '3']);
  adapter.record.entries.__refs = ['r1', 'r4', 'r3'];
  relayE2e.readRelayPage(sessR, adapter);
  assert.deepEqual(sessR.entries.map((e) => e.tweetId), ['1', '4', '3']);
  adapter.record.entries.__refs = ['r1', 'r2', 'r3'];
  relayE2e.readRelayPage(sessR, adapter);
  assert.deepEqual(sessR.entries.map((e) => e.tweetId), ['1', '2', '3']);

  // R3 P2-02: Interior module replacement updates moduleRefs and detects subsequent in-place module growth
  const mSrc = new Map([
    ['a', { content: { __ref: 'ca' } }],
    ['ca', { __typename: 'TimelineTimelineItem' }],
    ['b', { content: { __ref: 'cb' } }],
    ['cb', { __typename: 'TimelineTimelineItem' }],
    ['c', { content: { __ref: 'cc' } }],
    ['cc', { __typename: 'TimelineTimelineItem' }],
    ['d', { content: { __ref: 'cd' } }],
    ['cd', { __typename: 'TimelineTimelineModule', items: { __refs: ['i1', 'i2'] } }],
  ]);
  const m1 = relayE2e.measureRelayTimelineState(mSrc, ['a', 'b', 'c'], null);
  assert.equal(m1.moduleItemsCount, 0);
  const m2 = relayE2e.measureRelayTimelineState(mSrc, ['a', 'd', 'c'], m1);
  assert.equal(m2.moduleItemsCount, 2);
  mSrc.get('cd').items.__refs.push('i3');
  const m3 = relayE2e.measureRelayTimelineState(mSrc, ['a', 'd', 'c'], m2);
  assert.equal(m3.moduleItemsCount, 3);

  // 3. R3 P2-04: Explicit null suggestionDetails on surviving focal member MUST NOT inherit deleted focal's suggestionDetails
  const metaApi = new Function(`
    const collectNormTweetIds = () => [];
    ${region('  function buildRelayImpressionItem(', '  function normalizeFeedbackAction(')}
    ${region('    const buildSessionTweetMap =', '    const actions = createMasonryActions({')}
    return { buildRelayImpressionItem, buildThreadAggregateNorm, removeEntryIdsFromSession };
  `)();
  const mkS = (id, sd) => ({
    entry: { key: 'k' + id, kind: 'tweet', tweetId: id, mediaTweetId: id, nativeEntryId: 'child-' + id, suggestionDetails: sd, sortIndex: id },
    tweet: { id, media: [] },
    viewer: { id },
  });
  const aggNull = metaApi.buildThreadAggregateNorm([mkS('1', null), mkS('2', null), mkS('3', { suggestion_type: 'removed3' })], 'mod-9', '9', 'tl:h');
  const sNull = { entries: [aggNull.entry], entryByKey: new Map(), tweets: aggNull.extraTweets, pendingTopItems: [], orderVersion: 0 };
  metaApi.removeEntryIdsFromSession(sNull, new Set(['child-3']));
  assert.equal(sNull.entries[0].nativeEntryId, 'child-2');
  assert.equal(sNull.entries[0].suggestionDetails, null);
  const imp1 = metaApi.buildRelayImpressionItem(sNull.entries[0], { id: '1' }, 0, sNull.entries[0].threadEntryMeta[0]);
  assert.equal(imp1.suggestion_details, undefined);

  // 4. R3 P2-05: Native /1.1/mutes/users/destroy.json clears mutedAuthorIdsByAccount & grace-window auto-heal
  const muteSyncApi = new Function(`
    const state = { config: { enableMasonryFeed: true }, accountSwitchGeneration: 1 };
    const MASONRY_MUTATION_GQL_RE = /\\/graphql\\/[^/]+\\/(CreateTweet)(?:[/?#]|$)/i;
    const viewerActions = { favorited: ['favoriteCount'] };
    const getLoggedInUserId = () => '11';
    const isWriteAccountStillActive = () => true;
    const hasGraphqlErrors = () => false;
    const clonePageDataToSandbox = (x) => x;
    const parseGqlRequestVariables = () => ({});
    const parseSingleTweetModel = () => null;
    const isInlineLikesViewRequested = () => false, parseProfileRoute = () => null, getAccountCooldownUntil = () => 0;
    const t = (s) => s, showToast = () => {}, scheduleScan = () => {}, syncTimelinePage = () => {}, syncNewPostsNotice = () => {};
    const collectNormTweetIds = (n) => [n.tweet.id];
    const appendNormTweetsAndViewers = () => {}, insertBatch = () => {}, pushTimelineSessionToStore = () => {};
    const location = new URL('https://x.com/home');
    const store = { getAccountUid: () => '11', reconcile: () => {}, revision: () => 0 };
    const MAX_CACHED_SESSIONS = 5;
    ${region('    const timelineSessions = new Map()', '    const actions = createMasonryActions(')}
    ${region('    const wantsObserveMutationUrl =', '    const tickets = new Map();')}
    return { markAuthorMuted, filterNormForDismissals, observeMutationResponse, wantsObserveMutationUrl };
  `)();
  const normMuted = { entry: { key: 'eA', kind: 'tweet', tweetId: '10' }, tweet: { id: '10', authorId: 'A', authorHandle: 'a', authorMuting: false } };
  // Fresh mute (<15s) keeps author A filtered even if a stale snapshot has authorMuting: false
  muteSyncApi.markAuthorMuted('11', 'A', Date.now());
  assert.equal(muteSyncApi.filterNormForDismissals('home:for_you:11', normMuted), null);
  // Native REST unmute immediately clears filter
  const unmuteUrl = 'https://x.com/i/api/1.1/mutes/users/destroy.json';
  assert.equal(muteSyncApi.wantsObserveMutationUrl(unmuteUrl), true);
  muteSyncApi.observeMutationResponse(unmuteUrl, JSON.stringify({ id_str: 'A' }), 'user_id=A', { accountUid: '11', accountGen: 1 });
  assert.ok(muteSyncApi.filterNormForDismissals('home:for_you:11', normMuted));
  // Expired grace window (>15s) auto-heals when fresh payload explicitly reports authorMuting: false
  muteSyncApi.markAuthorMuted('11', 'A', Date.now() - 20_000);
  assert.ok(muteSyncApi.filterNormForDismissals('home:for_you:11', normMuted));

  // 5. R3 P2-06: Member-level impression & linger dedupe sends ONLY newly added member [3] when thread grows [1,2] -> [1,2,3]
  const impDedupeApi = new Function(`
    const activeMode = 'timeline';
    const activeTimelineCtx = { feedKey: 'home:for_you:11', route: { kind: 'home', accountUid: '11' }, nativeSec: {} };
    const tweets = new Map([['1', { id: '1' }], ['2', { id: '2' }], ['3', { id: '3' }]]);
    const store = { getTweet: (id) => tweets.get(String(id)) };
    const dispatched = [];
    const lingered = [];
    const sink = {
      dispatch: (p) => dispatched.push(p),
      onLinger: (id, item) => lingered.push(id),
    };
    const findRelayImpressionSink = () => sink;
    const cloneToPageSafe = (x) => x;
    const getLoggedInUserId = () => '11';
    const recordClassicHomeSeenIds = () => {};
    ${region('  function buildRelayImpressionItem(', '  function buildThreadAggregateNorm(')}
    ${region('    const collectImpressionRecordsForCard =', '    const readRelayPage =')}
    return { reportHomeCardImpression, reportHomeCardLinger, dispatched, lingered };
  `)();
  const th2 = {
    key: 'th:1',
    kind: 'thread',
    tweetId: '2',
    threadTweetIds: ['1', '2'],
    threadEntryMeta: [
      { tweetId: '1', nativeEntryId: 'tweet-1' },
      { tweetId: '2', nativeEntryId: 'tweet-2' },
    ],
  };
  const th3 = {
    key: 'th:1',
    kind: 'thread',
    tweetId: '3',
    threadTweetIds: ['1', '2', '3'],
    threadEntryMeta: [
      { tweetId: '1', nativeEntryId: 'tweet-1' },
      { tweetId: '2', nativeEntryId: 'tweet-2' },
      { tweetId: '3', nativeEntryId: 'tweet-3' },
    ],
  };
  impDedupeApi.reportHomeCardImpression({ entry: th2, tweet: { id: '2' }, position: 0 });
  impDedupeApi.reportHomeCardImpression({ entry: th3, tweet: { id: '3' }, position: 0 });
  assert.deepEqual(impDedupeApi.dispatched[0].impressions.map((x) => x.id), ['tweet-1', 'tweet-2']);
  assert.deepEqual(impDedupeApi.dispatched[1].impressions.map((x) => x.id), ['tweet-3']);
  impDedupeApi.reportHomeCardLinger({ entry: th2, tweet: { id: '2' }, position: 0, phase: 'linger' });
  impDedupeApi.reportHomeCardLinger({ entry: th3, tweet: { id: '3' }, position: 0, phase: 'linger' });
  assert.deepEqual(impDedupeApi.lingered, ['tweet-1', 'tweet-2', 'tweet-3']);

  // 6. R3 P2-03 & P3-02: Lightbox quote poll cleanup hook & recursive quoted tweet content signature
  const quoteRegion = region('    const buildQuote =', '    const buildAuthorInlineLine =');
  assert.ok(quoteRegion.includes('opts.registerCleanup'));
  assert.ok(quoteRegion.includes('qPollEl._xenhDestroy'));
  const sigApi2 = new Function(`
    const canShowTweet = () => true;
    const tweets = new Map();
    const store = { getTweet: (id) => tweets.get(id) };
    ${region('    const computeTweetContentSig =', '    const mountedCards = new Map();')}
    return { computeTweetContentSig };
  `)();
  const baseQ = {
    id: '1',
    quoted: {
      id: '2',
      authorName: 'Alice',
      avatar: 'https://a/1.jpg',
      communityNote: { noteId: 'n1', text: 'ctx', ctaUrl: '/i/birdwatch/n/1', destinationUrl: '/i/birdwatch/n/1', entities: [] },
    },
  };
  const sQ1 = sigApi2.computeTweetContentSig(baseQ);
  const sQ2 = sigApi2.computeTweetContentSig({
    ...baseQ,
    quoted: { ...baseQ.quoted, communityNote: { ...baseQ.quoted.communityNote, ctaUrl: '/i/birdwatch/n/2' } },
  });
  const sQ3 = sigApi2.computeTweetContentSig({
    ...baseQ,
    quoted: { ...baseQ.quoted, authorName: 'Alice Updated' },
  });
  assert.notEqual(sQ1, sQ2);
  assert.notEqual(sQ1, sQ3);
});
