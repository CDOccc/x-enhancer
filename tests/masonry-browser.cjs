// Run with playwright-core on NODE_PATH and CHROME_PATH pointing at a Chromium executable.
// All requests are intercepted. No real profile, service workers or social writes.
'use strict';
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const source = fs.readFileSync(require.resolve('../x-enhancer.user.js'), 'utf8');
const digest = crypto.createHash('sha256').update(source).digest('hex');

function installFixture() {
  const tw = { __typename:'Tweet',rest_id:'101',legacy:{full_text:'Fixture',possibly_sensitive:true,
    favorite_count:3,extended_entities:{media:[{type:'photo',media_url_https:'https://pbs.twimg.com/media/fixture.jpg',
      original_info:{width:640,height:360}}]}},core:{user_results:{result:{__typename:'User',rest_id:'100',
      legacy:{name:'Fixture',screen_name:'fixture'}}}} };
  const entry = {entry_id:'tweet-101',content:{__typename:'TimelineTimelineItem',
    content:{__typename:'TimelineTweet',tweet_results:{result:tw}}}};
  const data = {feed:{entries:{__refs:['row']},bottom_cursor:'abc',is_terminated_at_bottom:false},row:entry};
  window.calls = 0;
  if (document.querySelector('#react-root')) {
    const xhr = new XMLHttpRequest();
    xhr.open('GET','/i/api/graphql/q/Bookmarks?variables=%7B%7D');
    xhr.onload = () => { window.payload = xhr.responseText.length; };
    xhr.send();
    window.responseBody = {data:{bookmark_timeline_v2:{timeline:{instructions:[{entries:[entry]}]}}}};
    return;
  }
  for (const id of ['102','103']) {
    const row = structuredClone(entry);
    const tweet = row.content.content.tweet_results.result;
    tweet.rest_id = id;
    const photo = {...tweet.legacy.extended_entities.media[0], media_url_https:'https://pbs.twimg.com/media/sample'+id+'.jpg'};
    if (id === '102') photo.sensitive_media_warning = null;
    tweet.legacy = {};
    tweet.media_entities2 = [photo];
    row.entry_id = 'tweet-'+id;
    data[id] = row;
    data.feed.entries.__refs.push(id);
  }
  const environment = {getStore:()=>({getSource:()=>({get:key=>data[key]})})};
  const fiber = {dependencies:{firstContext:{memoizedValue:{environment}}},
    memoizedProps:{timeline:{__id:'feed',__fragmentOwner:{node:{params:{name:'BookmarkTimeline'}}}},
      fetchPage(){}},updateQueue:{memoCache:{data:[[{isBottomLoading:false,async fetchBottom(){
        window.calls++;
        await new Promise(resolve=>setTimeout(resolve,80));
        data.feed.is_terminated_at_bottom=true;
        data.feed.bottom_cursor=null;
      }}]]}}};
  for (const tag of ['main','li','article']) document.querySelector(tag).__reactFiber$fixture=fiber;
}

async function check(browser, classic, enabled, unknown=false) {
  const context = await browser.newContext({serviceWorkers:'block',viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const errors=[],media=[],writes=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('console',msg=>{if (['error','warning'].includes(msg.type()) && msg.text().includes('Enhancer')) errors.push(msg.text());});
  await context.addCookies([{url:'https://x.com',name:'twid',value:'u%3D42'}]);
  await page.addInitScript({content:`
    window.unsafeWindow = window;
    window.GM_getValue = (k,d) => k==='xenh_config_v2'?JSON.stringify({enableMasonryFeed:${enabled}}):d;
    window.GM_setValue=window.GM_registerMenuCommand=()=>{};
    window.GM_addStyle=css=>{const s=document.createElement('style');s.textContent=css;
      (document.head||document.documentElement).appendChild(s);return s;};
    window.startState=[document.readyState,!!document.body];
    ${source}
    window.scriptHash='${digest}';
  `});
  await page.route('**/*',async route=>{
    const req = route.request();
    if(req.method()!=='GET') {writes.push(req.method());return route.abort();}
    if(req.url().startsWith('https://pbs.twimg.com/media/fixture')) media.push(req.url());
    if(req.isNavigationRequest()) {
      const content = classic ? '<div id="react-root"><main role="main"><div data-testid="primaryColumn"><section role="region"><div data-testid="cellInnerDiv"><article></article></div></section></div></main></div>'
        : '<div style="max-width:1280px"><div style="display:grid;grid-template-columns:256px 1024px"><nav></nav>' +
          '<div style="display:grid;grid-template-columns:600px 424px"><main style="display:flex;flex-direction:column">' +
          '<div style="width:600px;overflow:clip"><section><div><ul><li data-index="0"><article></article></li></ul></div></section></div>' +
          '</main><aside></aside></div></div></div>';
      return route.fulfill({contentType:'text/html',body:`<!doctype html><html><head><script src="/${classic?'responsive-web':'x-web'}/fixture.js"></script></head>
        <body>${content}<script>window.firstScriptHash=window.scriptHash;${unknown?'':'('+installFixture.toString()+')()'}</script></body></html>`});
    }
    if(req.url().includes('/graphql/q/Bookmarks'))return route.fulfill({json:await page.evaluate(()=>window.responseBody)});
    return route.fulfill({status:200,body:''});
  });
  try {
    await page.goto('https://x.com/i/history');
    await page.waitForTimeout(900);
    const stats=()=>page.evaluate(()=>({
      early:window.startState,hash:window.firstScriptHash,
      host:document.querySelectorAll('#xenh-masonry-host').length,
      root:document.querySelectorAll('.xenh-masonry-root').length,
      cards:document.querySelectorAll('.xenh-masonry-card').length,
      hidden:document.querySelectorAll('[data-xenh-masonry-hidden-section]').length,
      lock:Number(document.documentElement.classList.contains('xenh-masonry-scroll-lock')),
      mask:document.querySelectorAll('.xenh-mc-sensitive').length
    }));
    const result = await stats();
    console.log(classic?'Classic':'Relay',{enabled,unknown},JSON.stringify(result),errors);
    const count=Number(enabled&&!unknown);
    assert.deepEqual(result,{early:['loading',false],hash:digest,host:count,root:count,cards:count*(classic?1:3),hidden:count,lock:count,mask:count*(classic?1:2)});
    assert.equal(media.length,0);
    if(count) {
      if (!classic) {
        const sizes=await page.evaluate(()=>[
          document.querySelector('.xenh-masonry-root').clientWidth,
          document.querySelector('main').clientWidth,document.documentElement.scrollWidth,innerWidth,
          document.querySelector('.xenh-masonry-stage').scrollWidth
        ]);
        assert.ok(sizes[0] > 600 && sizes[0] === sizes[1] && sizes[2] <= sizes[3] &&
          sizes[4] <= sizes[1],JSON.stringify(sizes));
        await page.evaluate(()=>{for(let i=0;i<12;i++)document.querySelector('main').dispatchEvent(new Event('scroll'));});
        await page.waitForTimeout(400);
        assert.equal(await page.evaluate(()=>window.calls),1);
        assert.equal(await page.locator('.xenh-masonry-footer button').count(),0);
      }
      await page.locator('.xenh-mc-sensitive button').first().click({timeout:2500});
      await page.waitForTimeout(300);
      assert.equal((await stats()).mask,classic?0:1);
      assert.ok(media.length>0);
      await page.evaluate(()=>history.pushState({},'', '/i/lists/123/members'));
      await page.waitForTimeout(600);
      const after = await stats();
      assert.equal(after.root+after.host+after.hidden+after.lock,0);
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(writes,[]);
  } finally {await context.close();}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
  try {
    for(const classic of [false,true]) {
      await check(browser,classic,true);
      await check(browser,classic,false);
      await check(browser,classic,true,true);
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
