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
    ${region('    const pageKeyForGqlOp =', '    const observeGqlResponse =')}
    const activate = ticket => {
      activeMode = 'timeline';
      activeTimelineCtx = {feedKey:ticket.session.feedKey};
      ticket.session.loading = true;
    };
    return {store, createViewerQueue, canShowTweet, revealTweet, patchExplorePageJson,
      syncExploreRelay, releaseExploreOverlay, resolveTimelineRoute, beginRequest,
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
