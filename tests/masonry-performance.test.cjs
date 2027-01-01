'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const source = require('node:fs').readFileSync(require.resolve('../x-enhancer.user.js'),'utf8');
function region(start,end) {
  const i=source.indexOf(start), j=source.indexOf(end,i+1);
  assert.ok(i>=0 && i<j,start);
  return source.slice(i,j);
}
const {createFeedStore,createMasonryLayoutEngine,insertBatch}=Function(
  region('  function createFeedStore()', '  // ---- Adapter Layer')+
  region('  const viewerActions =','  function createMasonryActions(')+
  region('    const appendNormTweetsAndViewers =','    const syncNewPostsNotice =')+
  'return {createFeedStore,createMasonryLayoutEngine,insertBatch}')();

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
  media.scheduleEvaluate({velocity:5});
  assert.equal(b.paused,true);
  next();
  b.top=1100;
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
  media.releaseLightbox(preview,true);
  media.acquireLightbox(null);
  assert.equal(inline.currentTime,15);
  assert.equal(inline.paused,true);
  assert.equal(preview.src,undefined);
  media.releaseLightbox(null);
  settle();
  assert.equal(inline.paused,false);
  media.unregister(inline);
  assert.equal(listeners.size,0);
  assert.deepEqual(media.getStats(),{registered:0,warm:0,playing:0});
});

test('preview follows conversation order, skips masked rows and keeps the focal post once',()=>{
  const sequence=Function('canShowTweet',region('  function masonryMediaSequence(', '  function bindPreviewZoom(')+';return masonryMediaSequence')(t=>!!t && !t.masked);
  const entries=[{key:'a',tweetId:'3',threadTweetIds:['1','2','3']},{key:'b',tweetId:'4'}];
  const result=sequence({getEntries:mode=>{assert.equal(mode,'media');return entries},
    getTweet:id=>({id,masked:id==='2',media:[{},{}]})});
  assert.deepEqual(result.map(r=>r.key+r.tweet.id),['a1','a3','b4']);
});
