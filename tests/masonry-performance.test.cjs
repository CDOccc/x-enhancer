'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const mainSource = require('node:fs').readFileSync(require.resolve('../x-enhancer.user.js'),'utf8');
const libSource = require('node:fs').readFileSync(require.resolve('../libs/x-enhancer-masonry.lib.js'),'utf8');
function region(start,end) {
  for (const src of [mainSource, libSource]) {
    const i=src.indexOf(start);
    if (i>=0) {
      const j=src.indexOf(end,i+1);
      if (j>i) return src.slice(i,j);
    }
  }
  assert.fail(`missing region: ${start} -> ${end}`);
}
const {createFeedStore,createMasonryLayoutEngine,insertBatch,computeMasonryAutoColumns,planMasonryColumns}=Function(
  region('  function computeMasonryAutoColumns(', '  const revealedTweets =')+
  region('  function createFeedStore()', '  // ---- Adapter Layer')+
  region('  const viewerActions =','  const MASONRY_TIMELINE_GQL_RE =')+
  region('    const appendNormTweetsAndViewers =','    const syncNewPostsNotice =')+
  'return {createFeedStore,createMasonryLayoutEngine,insertBatch,computeMasonryAutoColumns,planMasonryColumns}')();

test('column thresholds drive author, body, quote, conversation and media estimates',()=>{
  const engine=createMasonryLayoutEngine();
  for(const [width,avatar,body,header] of [
    [240,24,220,28],[349,28,329,32],[350,32,322,36],[439,32,411,36],[440,40,360,22]
  ]) {
    const m=engine.cardMetrics(width);
    assert.deepEqual([m.avatar,m.body,m.header],[avatar,body,header]);
    const post={id:'a',text:'one\ntwo',media:[{width:640,height:360}],quoted:{text:'short'}};
    const media=engine.computeMediaBoxMetrics(post,width);
    const sub=engine.computeMediaBoxMetrics(post,width,true);
    assert.equal(media.width,body-2);
    assert.equal(sub.width,width-2*m.pad-avatar-8-2);
    const entries=[{key:'a',tweetId:'a'},{key:'b',tweetId:'a',kind:'thread',threadTweetIds:['a','b','c','d']}];
    engine.layoutAll({entries,columnCount:1,containerWidth:width,colWidth:width,
      getTweet:id=>id==='d'?{text:'last'}:post});
    assert.equal(engine.getItem('a').height,25+header+32+40+media.height+10+76);
    assert.equal(engine.getItem('b').top,engine.getItem('a').height);
    assert.equal(engine.getItem('b').height,25+32+28+30+22+40+sub.height+10+10+22+20+2);
  }
});

test('metadata, thread append, pinned batch, isolated viewer update and replacement',()=>{
  const store=createFeedStore(), events=[];
  store.subscribe(ev=>events.push(ev.type));
  const session={feedKey:'home',accountUid:'A',entries:[{key:'p',tweetId:'p',pinned:true}],
    tweets:[{id:'p'}],viewers:[{id:'p',favorited:false}]};
  store.syncSession(session);
  session.loading=true;
  // Replaying any historical viewer on a loading change is a bug.
  Object.defineProperty(session.viewers[0],'favorited',{get(){throw Error('historical read')}});
  store.syncSession(session);
  session.entries.push({key:'t',tweetId:'1',kind:'thread',threadTweetIds:['1','2']});
  session.tweets.push({id:'1'},{id:'2',media:[{}]});
  session.viewers.push({id:'1'},{id:'2'});
  store.syncSession(session);
  insertBatch(session,['3','4'].map(id=>({entry:{key:id,tweetId:id},tweet:{id,media:[{}]},viewer:{id}})));
  store.syncSession(session);
  assert.deepEqual(store.getEntries().map(e=>e.key),['p','3','4','t']);
  assert.deepEqual(store.getEntries('media').map(e=>e.key),['3','4','t']);
  assert.equal(store.getEntry('t').mediaTweetId,'2');
  store.reconcile({id:'2',favorited:true});
  assert.equal(store.getViewer('2').favorited,true);
  store.syncSession({...session,entries:[],tweets:[],viewers:[],accountUid:'B'});
  assert.deepEqual(events,['replace','meta','append','prepend','viewer','replace']);
  assert.equal(store.getAllCount(),0);
  assert.equal(store.getMediaCount(),0);
});

test('dirty columns match linear visibility, anchor and height cache revisions',()=>{
  const layout=createMasonryLayoutEngine();
  const entries=Array.from({length:600},(_,i)=>({key:String(i),tweetId:String(i)}));
  const input={entries,columnCount:4,containerWidth:1440,getTweet:id=>({id,text:'test',media:[]})};
  layout.layoutAll(input);
  const anchor=layout.captureAnchor(2000,53);
  const batch=new Map(entries.slice(0,50).map((e,i)=>[e.key,100+(i*37)%550]));
  layout.applyMeasuredHeights(batch);
  const top=layout.resolveAnchorScrollTop(anchor,53);
  assert.equal(layout.getItem(anchor.entryKey).top-top-53,anchor.offsetInView);
  for(let y=0;y<12000;y+=137) {
    const expected=entries.map(e=>layout.getItem(e.key)).filter(i=>i.bottom>=y && i.top<=y+900);
    assert.deepEqual(new Set(layout.queryVisible(y,y+900,0,0)),new Set(expected));
  }
  layout.layoutAll(input);
  assert.equal(layout.getItem('0').height,100);
  layout.invalidate(entries[0]);
  layout.layoutAll(input);
  assert.equal(layout.getItem('0').measured,false);
  layout.layoutAll({...input,expandedKeys:new Set(['1'])});
  assert.equal(layout.getItem('1').measured,false);
  layout.layoutAll({...input,containerWidth:1200});
  assert.equal(layout.getItem('2').measured,false);
  assert.equal(layout.applyMeasuredHeights(new Map([['0',Infinity]])).changed,false);
});

test('manual priority, pause, throttling, offscreen eviction, background and cleanup',()=>{
  const listeners=new Map();
  const document={hidden:false,addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:k=>listeners.delete(k)};
  let next,auto=false;
  const connection={saveData:false};
  const media=Function('document','window','navigator','setTimeout','clearTimeout','enabled',`
    const getInlineLikesPlayerState=()=>null, isVideoProtectedFromRelease=()=>false;
    const videoVolumeSync={}, applySyncedVolumeToLikesVideo=()=>{}, isZeroVideoVolume=()=>false;
    ${region('  function computeInlineLikesVideoViewportScore(', '  function evaluateInlineLikesPlayback(')}
    ${region('  function createMediaPlaybackController(', '  function createMasonryCardRenderer(')}
    return createMediaPlaybackController({getAutoplayEnabled:enabled});
  `)(document,{innerWidth:1280,innerHeight:900},{connection},fn=>(next=fn,1),()=>{next=null},()=>auto);
  function video(top, isGif=true) {
    const v={top,isConnected:true,paused:true,pause(){this.paused=true},play(){this.paused=false},
      getBoundingClientRect(){return {top:this.top,bottom:this.top+200,height:200,width:200,left:0,right:200}},
      setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},removeAttribute(k){delete this[k]},load(){}};
    media.register(v,{src:isGif?'fixture':'movie',isGif});
    return v;
  }
  const a=video(300), b=video(600);
  const settle=()=>{media.scheduleEvaluate();next()};
  media.setHover(b,true);
  settle();
  assert.equal(media.getStats().warm,0);
  media.playVideo(a,{source:'manual'});
  auto=true;
  settle();
  assert.equal(a.paused,false);
  assert.equal(b.paused,true);
  media.pauseVideo(a,{byUser:true});
  settle();
  assert.equal(b.paused,false);
  // Visible user-paused video stays warm (retains paused frame) instead of snapping back to poster
  assert.equal(media.isAttached(a),true);
  media.scheduleEvaluate({velocity:5});
  assert.equal(b.paused,true);
  next();
  a.top=2200;
  b.top=2200;
  settle();
  assert.equal(media.getStats().warm,0);
  b.top=300;
  connection.saveData=true;
  settle();
  assert.equal(media.getStats().warm,0);
  connection.saveData=false;
  settle();
  document.hidden=true;
  listeners.get('visibilitychange')();
  assert.equal(media.getStats().warm,0);
  media.unregister(a);
  media.unregister(b);
  document.hidden=false;
  const inline=video(300,false);
  media.playVideo(inline,{source:'manual'});
  inline.currentTime=8;
  media.acquireLightbox(null);
  media.scheduleEvaluate({immediate:true});
  assert.equal(inline.paused,true);
  const preview=video(300,false);
  media.acquireLightbox(preview);
  assert.equal(media.getSavedTime(preview),8);
  preview.readyState=2;
  preview.currentTime=15;
  // Tab switch while lightbox video plays pauses on hide and resumes on return
  document.hidden=true;
  listeners.get('visibilitychange')();
  assert.equal(preview.paused,true);
  document.hidden=false;
  listeners.get('visibilitychange')();
  assert.equal(preview.paused,false);
  media.releaseLightbox(preview,true);
  media.acquireLightbox(null);
  assert.equal(inline.currentTime,15);
  assert.equal(inline.paused,true);
  assert.equal(preview.src,undefined);
  media.releaseLightbox(null);
  settle();
  assert.equal(inline.paused,false);
  media.unregister(inline);

  // P1-04: Video just outside viewport (within nearby warm zone) pauses immediately,
  // offscreen manual video releases manual priority so next visible video autoplays,
  // and disabling autoplay pauses currently playing video immediately.
  auto=true;
  const nearA=video(200,false), nearB=video(1200,false);
  media.playVideo(nearA,{source:'manual'});
  assert.equal(nearA.paused,false);
  nearA.top=-210; // bottom=-10px: just offscreen, still within nearby warm zone (-450px)
  nearB.top=200;
  settle();
  assert.equal(nearA.paused,true);
  assert.equal(media.isAttached(nearA),true);
  assert.equal(nearB.paused,false);
  // Move nearB just offscreen with no other visible video: must pause immediately
  nearB.top=-210;
  settle();
  assert.equal(nearB.paused,true);
  // Move nearB back onscreen, autoplay starts, then toggle autoplay off: must pause immediately
  nearB.top=200;
  settle();
  assert.equal(nearB.paused,false);
  auto=false;
  settle();
  assert.equal(nearB.paused,true);
  media.unregister(nearA);
  media.unregister(nearB);

  assert.equal(listeners.size,0);
  assert.deepEqual(media.getStats(),{registered:0,warm:0,playing:0});
});

test('measureRelayTimelineState tracks outer entries incrementally and detects in-place module growth', () => {
  const measure = Function(
    region('  function measureRelayTimelineState(', '  function countRelayContentEntries(') +
    'return measureRelayTimelineState'
  )();
  const recs = {
    e1: { content: { __ref: 'c1' } },
    c1: { __typename: 'TimelineTimelineModule', items: { __refs: ['i1', 'i2'] } },
    cur: { content: { __ref: 'cc' } },
    cc: { __typename: 'TimelineTimelineCursor' },
  };
  let gets = 0;
  const source = { get: (id) => { gets++; return recs[id]; } };
  const m1 = measure(source, ['e1', 'cur']);
  assert.equal(m1.contentCount, 1);
  assert.equal(m1.moduleItemsCount, 2);
  // In-place module growth (same outer refs, module grows from 2 -> 4 items)
  recs.c1.items.__refs.push('i3', 'i4');
  const beforeGets = gets;
  const m2 = measure(source, ['e1', 'cur'], m1);
  assert.equal(m2.contentCount, 1);
  assert.equal(m2.moduleItemsCount, 4);
  // Incremental path only re-reads the tracked module, not all outer refs
  assert.ok(gets - beforeGets <= 2);
  // Outer append adds 1 new entry without re-scanning old refs
  recs.e2 = { content: { __ref: 'c2' } };
  recs.c2 = { __typename: 'TimelineTimelineItem' };
  const m3 = measure(source, ['e1', 'cur', 'e2'], m2);
  assert.equal(m3.contentCount, 2);
  assert.equal(m3.moduleItemsCount, 4);
});

test('planMasonryColumns preserves 600px native post width when wide and shrinks inner content with intact sidebars when narrow', () => {
  // Standard 1280px (x-web bodyClientW=1265, nav=256, aside=398): both sidebars stay intact, 2 cols shrink cleanly
  const xStd1280 = planMasonryColumns({
    viewportW: 1265, navW: 256, sidebarTotal: 398, gutter: 18,
    hasNativeSidebar: true, cardPref: 600, fixedCols: 2, itemCount: 20, canvasMode: 'standard',
  });
  assert.equal(xStd1280.showSidebar, true);
  assert.equal(xStd1280.effectiveCols, 2);
  assert.equal(xStd1280.colW, 296);
  assert.equal(xStd1280.leftReserveW, 256);
  assert.equal(xStd1280.rightReserveW, 398);

  // Standard 1280px with 3 fixed cols still keeps both sidebars intact and adapts inner columns instead of hiding sidebar
  const xStd1280Three = planMasonryColumns({
    viewportW: 1265, navW: 256, sidebarTotal: 398, gutter: 18,
    hasNativeSidebar: true, cardPref: 600, fixedCols: 3, itemCount: 20, canvasMode: 'standard',
  });
  assert.equal(xStd1280Three.showSidebar, true);
  assert.equal(xStd1280Three.effectiveCols, 2);
  assert.equal(xStd1280Three.colW, 296);

  // When the left sidebar collapses (<1280px x-web: nav=72) or hides (mobile: nav=0),
  // the right sidebar hides synchronously instead of staying open alone
  const xStd1100Collapsed = planMasonryColumns({
    viewportW: 1100, navW: 72, sidebarTotal: 352, gutter: 18,
    hasNativeSidebar: true, cardPref: 600, fixedCols: 2, itemCount: 20, canvasMode: 'standard',
  });
  assert.equal(xStd1100Collapsed.showSidebar, false);
  assert.equal(xStd1100Collapsed.leftReserveW, 72);
  assert.equal(xStd1100Collapsed.rightReserveW, 72);
  assert.equal(xStd1100Collapsed.effectiveCols, 2);
  assert.equal(xStd1100Collapsed.colW, 469);

  const xStd500Mobile = planMasonryColumns({
    viewportW: 500, navW: 0, sidebarTotal: 352, gutter: 18,
    hasNativeSidebar: false, cardPref: 600, fixedCols: 2, itemCount: 20, canvasMode: 'standard',
  });
  assert.equal(xStd500Mobile.showSidebar, false);
  assert.equal(xStd500Mobile.leftReserveW, 0);
  assert.equal(xStd500Mobile.rightReserveW, 0);
  assert.equal(xStd500Mobile.effectiveCols, 2);
  assert.equal(xStd500Mobile.colW, 241);

  // Standard 1920px & 2560px use X native default 600px post width (1200px for 2 cols, 1800px for 3 cols at 2560px)
  const std1920 = planMasonryColumns({
    viewportW: 1920, navW: 256, sidebarTotal: 398, gutter: 18,
    hasNativeSidebar: true, cardPref: 600, fixedCols: 2, itemCount: 20, canvasMode: 'standard',
  });
  assert.equal(std1920.colW, 600);
  const std2560Three = planMasonryColumns({
    viewportW: 2560, navW: 256, sidebarTotal: 398, gutter: 18,
    hasNativeSidebar: true, cardPref: 600, fixedCols: 3, itemCount: 20, canvasMode: 'standard',
  });
  assert.equal(std2560Three.colW, 600);

  // Full-width (maximize) keeps symmetric nav reserve so content stays centered at native 600px when wide,
  // and shrinks smoothly when narrower
  const max2560Two = planMasonryColumns({
    viewportW: 2560, navW: 72, sidebarTotal: 398, gutter: 18,
    hasNativeSidebar: false, cardPref: 600, fixedCols: 2, itemCount: 20, canvasMode: 'maximize',
  });
  assert.equal(max2560Two.showSidebar, false);
  assert.equal(max2560Two.leftReserveW, 72);
  assert.equal(max2560Two.rightReserveW, 72);
  assert.equal(max2560Two.colW, 600);

  const max1100Two = planMasonryColumns({
    viewportW: 1100, navW: 72, sidebarTotal: 398, gutter: 18,
    hasNativeSidebar: false, cardPref: 600, fixedCols: 2, itemCount: 20, canvasMode: 'maximize',
  });
  assert.equal(max1100Two.effectiveCols, 2);
  assert.equal(max1100Two.colW, 469);

  // Auto columns add more 600px columns as viewport widens without squeezing below 600px
  assert.equal(computeMasonryAutoColumns(1200, 600), 2);
  assert.equal(computeMasonryAutoColumns(1800, 600), 3);
  assert.equal(computeMasonryAutoColumns(1150, 600), 1);

  // Layout geometry stays strictly invariant across [0, 1, 2, 3, 4, 20, 100] items (zero single-column collapse jump)
  for (const cfg of [
    { viewportW: 2560, navW: 72, sidebarTotal: 398, gutter: 18, hasNativeSidebar: false, cardPref: 600, fixedCols: 4, canvasMode: 'maximize' },
    { viewportW: 1920, navW: 256, sidebarTotal: 398, gutter: 18, hasNativeSidebar: true, cardPref: 600, fixedCols: 2, canvasMode: 'standard' },
    { viewportW: 2560, navW: 256, sidebarTotal: 398, gutter: 18, hasNativeSidebar: true, cardPref: 600, fixedCols: 0, canvasMode: 'standard' },
  ]) {
    const baseline = planMasonryColumns({ ...cfg, itemCount: 20 });
    for (const count of [0, 1, 2, 3, 4, 20, 100]) {
      const cur = planMasonryColumns({ ...cfg, itemCount: count });
      assert.deepEqual(cur, baseline, `itemCount=${count} must preserve exact shell geometry`);
    }
  }
});
