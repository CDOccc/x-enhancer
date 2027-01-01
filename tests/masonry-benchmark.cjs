'use strict';
// node tests/masonry-benchmark.cjs [baseline-commit]
const assert = require('node:assert/strict');
const source = process.argv[2]
  ? require('node:child_process').execFileSync('git',['show',process.argv[2]+':x-enhancer.user.js'],{encoding:'utf8',maxBuffer:8e6})
  : require('node:fs').readFileSync(require.resolve('../x-enhancer.user.js'),'utf8');
const {createFeedStore,createMasonryLayoutEngine} = Function(
  source.slice(source.indexOf('  function createFeedStore()'),source.indexOf('  // ---- Adapter Layer')) +
  source.slice(source.indexOf('  const viewerActions ='),source.indexOf('  function createMasonryActions(')) +
  'return {createFeedStore,createMasonryLayoutEngine}')();
function stats(xs) {
  xs.sort((a,b)=>a-b);
  return [(xs[49]+xs[50])/2,xs[94]].map(v=>+v.toFixed(4));
}
function run(n) {
  const store=createFeedStore(), layout=createMasonryLayoutEngine();
  const session={feedKey:'home',accountUid:'A',entries:[],tweets:[],viewers:[]};
  function grow(count) {
    for(let i=0;i<count;i++) {
      const id=String(session.entries.length+1);
      session.entries.push({key:id,tweetId:id});
      session.tweets.push({id,text:'test',media:[]});
      session.viewers.push({id,favorited:false});
    }
  }
  const sync=()=>store.syncSession ? store.syncSession(session) :
    store.syncSnapshot({...session,normalizedEntries:session.entries});
  grow(n);
  sync();
  layout.layoutAll({entries:store.getEntries(),getTweet:store.getTweet,columnCount:4,containerWidth:1440});
  const data=[],place=[],total=[],height=[];
  for(let i=0;i<100;i++) {
    grow(20);
    const measurement=new Map([['1',200+i%2]]);
    const start=performance.now();
    const result=sync();
    const mid=performance.now();
    const res=layout.appendEntries({entries:store.getEntries().slice(-20),getTweet:store.getTweet});
    const end=performance.now();
    layout.applyMeasuredHeights(measurement);
    height.push(performance.now()-end);
    data.push(mid-start);
    place.push(end-mid);
    total.push(end-start);
    assert.equal(result.appendedCount,20);
    assert.equal(res.added,20);
    assert.equal(layout.getState().itemCount,n+20*(i+1));
    assert.equal(layout.getItem('1').height,200+i%2);
  }
  console.log(n,JSON.stringify({sync:stats(data),layout:stats(place),total:stats(total),first:stats(height)}));
}
for(const n of [200,1000,10000,20000]) run(n);
