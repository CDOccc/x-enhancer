// Run with playwright-core on NODE_PATH and CHROME_PATH pointing at a Chromium executable.
// All requests are intercepted. No real profile, service workers or social writes.
'use strict';
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const source = process.env.MASONRY_BASELINE
  ? require('node:child_process').execFileSync('git',['show',process.env.MASONRY_BASELINE+':x-enhancer.user.js'],{encoding:'utf8',maxBuffer:8e6})
  : fs.readFileSync(require.resolve('../x-enhancer.user.js'), 'utf8');
const digest = crypto.createHash('sha256').update(source).digest('hex');

function installFixture(stress, size) {
  const tw = { __typename:'Tweet',rest_id:'101',legacy:{full_text:'Fixture',possibly_sensitive:true,
    favorite_count:3,extended_entities:{media:[{type:'photo',media_url_https:'https://pbs.twimg.com/media/fixture.jpg',
      original_info:{width:640,height:360}}]}},core:{user_results:{result:{__typename:'User',rest_id:'100',
      legacy:{name:'Fixture',screen_name:'fixture'}}}} };
  const entry = {entry_id:'tweet-101',content:{__typename:'TimelineTimelineItem',
    content:{__typename:'TimelineTweet',tweet_results:{result:tw}}}};
  const data = {feed:{entries:{__refs:['row']},bottom_cursor:'abc',is_terminated_at_bottom:false},row:entry};
  window.calls = 0;
  if(stress || size) {
    data.feed.bottom_cursor=null;
    data.feed.is_terminated_at_bottom=true;
    for(let i=0;i<(size ? size-1 : 400);i++) {
      const row=structuredClone(entry);
      const post=row.content.content.tweet_results.result;
      post.rest_id=String(200+i);
      post.legacy.possibly_sensitive=false;
      post.legacy.full_text='Fixture '.repeat(2+i%27);
      if(size) {
        post.core.user_results.result.legacy.name='Long name 长用户名 '.repeat(15);
        post.core.user_results.result.legacy.screen_name='LongHandle12345';
        post.legacy.favorite_count=post.legacy.retweet_count=post.legacy.reply_count=99999999;
        post.views={count:'987654321'};
        post.legacy.created_at='Mon Jan 01 10:00:00 +0000 2024';
      }
      if(i%3) delete post.legacy.extended_entities;
      if(size>2 && i===0) {
        const quoted=structuredClone(post);
        quoted.rest_id='501';
        quoted.legacy.full_text='Quoted text '.repeat(50);
        post.quoted_status_result={result:quoted};
      }
      if(size>2 && i===1) {
        const second=structuredClone(row.content.content);
        second.tweet_results.result.rest_id='502';
        row.content={__typename:'TimelineTimelineModule',displayType:'VerticalConversation',
          items:[row.content.content,second].map(content=>({item:{content}}))};
      }
      row.entry_id='tweet-'+post.rest_id;
      data[post.rest_id]=row;
      data.feed.entries.__refs.push(post.rest_id);
    }
  }
  if (document.querySelector('#react-root')) {
    const xhr = new XMLHttpRequest();
    xhr.open('GET','/i/api/graphql/q/Bookmarks?variables=%7B%7D');
    xhr.onload = () => { window.payload = xhr.responseText.length; };
    xhr.send();
    const entries=data.feed.entries.__refs.map(key=>data[key]);
    window.responseBody = {data:{bookmark_timeline_v2:{timeline:{instructions:[{entries}]}}}};
    return;
  }
  for (const id of size ? [] : ['102','103']) {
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

async function check(browser, classic, enabled, unknown=false, stress=false, columns=0, size=0) {
  const context = await browser.newContext({serviceWorkers:'block',viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const errors=[],media=[],writes=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('console',msg=>{if (['error','warning'].includes(msg.type()) && msg.text().includes('Enhancer')) errors.push(msg.text());});
  await context.addCookies([{url:'https://x.com',name:'twid',value:'u%3D42'}]);
  await page.addInitScript({content:`
    window.unsafeWindow = window;
    window.GM_getValue = (k,d) => k==='xenh_config_v2'?JSON.stringify({enableMasonryFeed:${enabled},masonryColumns:${columns}}):d;
    window.GM_setValue=window.GM_registerMenuCommand=()=>{};
    window.GM_addStyle=css=>{const s=document.createElement('style');s.textContent=css;
      (document.head||document.documentElement).appendChild(s);return s;};
    window.startState=[document.readyState,!!document.body];
    if (${stress}) {
      const raf=window.requestAnimationFrame.bind(window);
      window.frameCosts=[];
      window.requestAnimationFrame=fn=>fn.name!=='renderVisibleWindow'?raf(fn):raf(now=>{
        const start=performance.now();
        try { fn(now); } finally { window.frameCosts.push(performance.now()-start); }
      });
    }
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
        <body><style>body{margin:0}main:not([role]),[data-testid=primaryColumn]{box-sizing:border-box;border-inline:1px solid transparent}</style>
        ${content}<script>window.firstScriptHash=window.scriptHash;${unknown?'':'('+installFixture.toString()+')('+stress+','+size+')'}</script></body></html>`});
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
    if(size) {
      assert.deepEqual(result.early,['loading',false]);
      assert.equal(result.hash,digest);
      assert.deepEqual([result.root,result.host,result.hidden],[1,1,1]);
      const widths=[1280,1440,1920,2560,3440];
      const rows=[];
      for (const width of widths) {
        await page.setViewportSize({width,height:900});
        await page.waitForTimeout(280);
        const row=await page.evaluate(async()=>{
          const q=s=>document.querySelector(s), css=e=>getComputedStyle(e);
          const root=q('.xenh-masonry-root'), card=q('.xenh-masonry-card');
          const colors=[];
          for(const mode of ['light','dim','dark']) {
            document.documentElement.dataset.theme=mode;
            await new Promise(requestAnimationFrame);
            colors.push(css(card).color);
          }
          const w=card.offsetWidth;
          const cols=document.querySelectorAll('.xenh-masonry-col-divider').length+1;
          const rect=el=>el.getBoundingClientRect();
          const bad=[];
          for(const el of root.querySelectorAll('.xenh-masonry-card')) {
            const avatar=el.querySelector('.xenh-mc-avatar-link');
            const thread=el.classList.contains('is-thread');
            const line=el.querySelector('.xenh-mc-text');
            if(avatar.offsetWidth!==(w>=440?40:w>=350?32:w>=300?28:24)) bad.push('avatar');
            if(line && (css(line).fontSize!=='15px'||css(line).lineHeight!=='20px'||
              Math.round(rect(line).left-rect(avatar).left)!==(w>=440||thread?avatar.offsetWidth+8:0))) bad.push('body');
            const buttons=[...el.querySelectorAll('.xenh-mc-actions button')].filter(b=>b.offsetWidth);
            if(buttons.some((b,i)=>rect(b).right>rect(el).right+1 ||
              (i && rect(b).left<rect(buttons[i-1]).right-1))) bad.push('actions');
            const views=el.querySelector('[data-xenh-mc-act=views]');
            if(views && Boolean(views.offsetWidth)!==(w>=350)) bad.push('views');
            if(el.scrollWidth>el.clientWidth || css(el).borderBottomWidth!=='1px') bad.push('overflow');
          }
          const stage=q('.xenh-masonry-stage').clientWidth;
          if(Math.abs(stage-w*cols)>1) bad.push('grid '+stage);
          return {cols,w,colors,bad:[...new Set(bad)],text:!!q('.xenh-mc-text'),
            thread:!!q('.xenh-mc-thread-line'),quote:!!q('.xenh-mc-quote')};
        });
        const info=JSON.stringify({width,columns,size,classic,row});
        assert.deepEqual(row.bad,[],info);
        assert.deepEqual(row.colors,['rgb(15, 20, 25)','rgb(247, 249, 249)',classic?'rgb(231, 233, 234)':'rgb(255, 255, 255)'],info);
        if(size>1) assert.ok(row.text,info);
        if(size>2) assert.ok(row.thread && row.quote,info);
        if(size<=2) assert.equal(row.cols,size,info);
        if(columns && width===3440) assert.equal(row.cols,columns,info);
        rows.push([width,row.cols,row.w]);
      }
      console.log('layout',classic,columns,size,JSON.stringify(rows));
      assert.deepEqual(errors,[]);
      assert.deepEqual(writes,[]);
      return;
    }
    if(stress) {
      assert.equal(result.root,1);
      assert.equal(result.host,1);
      assert.equal(result.hidden,1);
      assert.deepEqual(result.early,['loading',false]);
      assert.equal(result.hash,digest);
      const scroll=await page.evaluate(async()=>{
        const el=document.querySelector('[data-xenh-masonry-scroller]');
        const cards=()=>[...document.querySelectorAll('.xenh-masonry-card')];
        const initial=cards();
        window.frameCosts.length=0;
        const frames=[], positions=new Set();
        let peak=0,last=0,removed=0;
        for(let i=0;i<=240;i++) {
          const now=await new Promise(requestAnimationFrame);
          if(last) frames.push(now-last);
          last=now;
          positions.add(el.scrollTop);
          peak=Math.max(peak,cards().length);
          if(i===120) removed=initial.filter(c=>!c.isConnected).length;
          el.scrollTop=48*(120-Math.abs(120-i));
        }
        frames.sort((a,b)=>a-b);
        const costs=window.frameCosts.sort((a,b)=>a-b);
        return {frames:[frames[119],frames[227]],positions:positions.size,peak,removed,
          renders:costs.length,renderP95:costs[Math.ceil(costs.length*.95)-1]};
      });
      console.log('scroll',scroll);
      assert.ok(scroll.positions>=100 && scroll.peak<120 && scroll.removed>0);
      if(!process.env.MASONRY_BASELINE) {
        const drift=await page.evaluate(async()=>{
          const scroller=document.querySelector('[data-xenh-masonry-scroller]');
          scroller.scrollTop=1800;
          const settle=()=>new Promise(resolve=>setTimeout(resolve,400));
          await settle();
          const cards=[...document.querySelectorAll('.xenh-masonry-card')];
          const y=scroller.getBoundingClientRect().top+53;
          const rect=card=>card.getBoundingClientRect();
          const anchor=cards.filter(card=>rect(card).top<=y && rect(card).bottom>=y)
            .sort((a,b)=>rect(b).top-rect(a).top)[0];
          const before=rect(anchor);
          const above=cards.find(card=>rect(card).left===before.left && rect(card).bottom<=before.top+0.5);
          above.style.height=(rect(above).height+90)+'px';
          await settle();
          return Math.abs(rect(anchor).top-before.top);
        });
        console.log('anchor drift',drift);
        assert.ok(drift<3);
      }
      await page.evaluate(()=>history.pushState({},'', '/i/lists/123/members'));
      await page.waitForTimeout(700);
      const after=await stats();
      assert.equal(after.root+after.host+after.hidden+after.lock+after.cards,0);
      assert.deepEqual(errors,[]);
      assert.deepEqual(writes,[]);
      return;
    }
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
      if(process.env.MASONRY_LAYOUT) {
        for(const cols of [0,2,3,4,5,6,7,8]) await check(browser,classic,true,false,false,cols,20);
        for(const size of [1,2]) await check(browser,classic,true,false,false,0,size);
        continue;
      }
      if(process.env.MASONRY_SCROLL) {
        await check(browser,classic,true,false,true);
        continue;
      }
      await check(browser,classic,true);
      await check(browser,classic,false);
      await check(browser,classic,true,true);
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
