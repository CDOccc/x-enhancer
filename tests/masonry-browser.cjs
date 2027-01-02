// Run with playwright-core on NODE_PATH and CHROME_PATH pointing at a Chromium executable.
// All requests are intercepted. No real profile, service workers or social writes.
'use strict';
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const cp = require('node:child_process');
const readGitFile = (ref, file, optional = false) => {
  if (optional) {
    const check = cp.spawnSync('git', ['cat-file', '-e', `${ref}:${file}`], { stdio: 'ignore' });
    if (check.status !== 0) return '';
  }
  return cp.execFileSync('git', ['show', `${ref}:${file}`], { encoding: 'utf8', maxBuffer: 8e6 });
};
const source = process.env.MASONRY_BASELINE
  ? readGitFile(process.env.MASONRY_BASELINE, 'libs/x-enhancer-masonry.lib.js', true) + '\n' + readGitFile(process.env.MASONRY_BASELINE, 'x-enhancer.user.js', false)
  : fs.readFileSync(require.resolve('../libs/x-enhancer-masonry.lib.js'), 'utf8') + '\n' + fs.readFileSync(require.resolve('../x-enhancer.user.js'), 'utf8');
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
  if (location.pathname==='/home') {
    const bar=document.createElement('div');
    bar.setAttribute('role','tablist');
    bar.innerHTML='<button role="tab" aria-selected="true">A</button><button role="tab" aria-selected="false">B</button>';
    document.querySelector('section').before(bar);
    const entries=data.feed.entries.__refs.map(key=>data[key]);
    const following=structuredClone(entries.slice(0,60));
    const fresh=structuredClone(entries[1]);
    fresh.entry_id='tweet-9999';
    fresh.content.content.tweet_results.result.rest_id='9999';
    for(const [i,row] of following.entries()) {
      row.entry_id='tweet-'+(700+i);
      row.content.content.tweet_results.result.rest_id=String(700+i);
    }
    const response=entries=>({data:{home:{home_timeline_urt:{instructions:[{entries}]}}}});
    window.feeds=[response(entries),response(following),response([fresh])];
    if(document.querySelector('li[data-index]')) {
      data.latest={...data.feed, entries:{__refs:following.map(row=>row.entry_id)}};
      for(const row of following) data[row.entry_id]=row;
    }
    window.requestFeed=i=>{
      const xhr=new XMLHttpRequest();
      const op=i===1?'HomeLatestTimelineQuery':'HomeTimeline';
      if(i!==2 && data.latest) {
        const environment={getStore:()=>({getSource:()=>({get:key=>data[key]})})};
        const fiber={dependencies:{firstContext:{memoizedValue:{environment}}},
          memoizedProps:{timeline:{__id:i?'latest':'feed',__fragmentOwner:{node:{params:{name:op}}}},fetchPage(){}},
          updateQueue:{memoCache:{data:[[{isBottomLoading:false,async fetchBottom(){}}]]}}};
        for(const tag of ['main','li','article']) document.querySelector(tag).__reactFiber$fixture=fiber;
        return;
      }
      const vars=i===2?{requestContext:'poll'}:{};
      xhr.onload=()=>{
        const body=JSON.parse(xhr.responseText);
        if(i===2 && data.latest) {
          data.fresh=body.data.home.home_timeline_urt.instructions[0].entries[0];
          data.feed.entries.__refs.unshift('fresh');
        }
      };
      xhr.open('GET','/i/api/graphql/q/'+op+'?variables='+encodeURIComponent(JSON.stringify(vars))+'&fixture='+i);
      xhr.send();
    };
    [...bar.children].forEach((btn,i)=>btn.onclick=()=>{
      for(const tab of bar.children) tab.ariaSelected=String(btn===tab);
      window.requestFeed(i);
    });
    window.requestFeed(0);
    return;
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
    memoizedProps:{timeline:{__id:'feed',__fragmentOwner:{node:{params:{name:location.pathname==='/X/media'?'UserPhotoTimeline':'BookmarkTimeline'}}}},
      fetchPage(){}},updateQueue:{memoCache:{data:[[{isBottomLoading:false,async fetchBottom(){
        window.calls++;
        await new Promise(resolve=>setTimeout(resolve,80));
        data.feed.is_terminated_at_bottom=true;
        data.feed.bottom_cursor=null;
      }}]]}}};
  for (const tag of ['main','li','article']) document.querySelector(tag).__reactFiber$fixture=fiber;
}

async function interactions(page, classic) {
  page.setDefaultTimeout(3500);
  const card = page.locator('[data-xenh-mc-tid="101"]').first();
  const cell = card.locator('.xenh-mc-media-cell').first();
  const dialog = page.locator('#xenh-masonry-lightbox:not([inert])');
  const top = () => cell.evaluate(el => el.getBoundingClientRect().top);
  await cell.focus();
  const before = await top();
  await page.keyboard.press('Enter');
  await dialog.waitFor();
  assert.equal(await dialog.getAttribute('role'),'dialog');
  assert.ok(await dialog.getAttribute('aria-label'));
  assert.equal(await dialog.getAttribute('aria-modal'),'true');
  const active = () => dialog.evaluate(el=>el.contains(document.activeElement));
  for(const key of ['Shift+Tab',...Array(16).fill('Tab')]) {
    await page.keyboard.press(key);
    assert.ok(await active());
  }
  const img = dialog.locator('.xenh-mlb-img[data-ready]');
  await img.dblclick();
  assert.match(await img.evaluate(el=>el.style.transform),/scale\(2.5\)/);
  await page.mouse.down();
  await page.mouse.move(510,360);
  await page.mouse.up();
  assert.doesNotMatch(await img.evaluate(el=>el.style.transform),/translate\(0px, 0px\)/);
  await img.dispatchEvent('wheel',{deltaY:-1});
  assert.match(await img.evaluate(el=>el.style.transform),/scale\(3.125\)/);
  await page.keyboard.press('0');
  assert.match(await img.evaluate(el=>el.style.transform),/scale\(1\)/);
  if (!classic) {
    await page.keyboard.press('ArrowRight');
    await dialog.locator('.xenh-mlb-img[data-ready][src*="sample102"]').waitFor();
    assert.equal(await dialog.locator('.is-next').count(),0);
    await page.keyboard.press('ArrowLeft');
    await dialog.locator('.xenh-mlb-img[data-ready][src*="fixture"]').waitFor();
  }
  await dialog.locator('[data-xenh-mc-act=retweet]').click();
  await dialog.locator('[role=menu]').waitFor();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  assert.ok(await active());
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'detached'});
  assert.ok(await cell.evaluate(el=>el===document.activeElement));
  assert.ok(Math.abs(await top()-before)<3);
  const originalTop=await top();
  await cell.locator('img').evaluate(async img=>{
    img.src='https://pbs.twimg.com/media/fixture-reload.jpg';
    await img.decode();
  });
  await page.waitForTimeout(200);
  const loadDrift=Math.abs(await top()-originalTop);
  assert.ok(loadDrift<3);
  console.log('preview and image drift',Math.abs(originalTop-before),loadDrift);
  await page.evaluate(classic=>{
    const row=document.querySelector('main [data-testid=cellInnerDiv] article, main li[data-index] article');
    row.innerHTML='<a href="/fixture/status/101"></a>'+(classic?'<button data-testid="reply"></button>':'<button><svg><use href="#icon-reply"/></svg></button>');
    window.replyClicks=0;
    row.querySelector('button').onclick=()=>{
      window.replyClicks++;
      const d=document.createElement('div');
      d.setAttribute('role','dialog');
      d.id='fixture-dialog';
      document.body.append(d);
    };
  },classic);
  await card.locator('[data-xenh-mc-act=reply]').click();
  assert.equal(await page.evaluate(()=>window.replyClicks),1);
  await page.waitForTimeout(1450);
  await page.evaluate(()=>document.querySelector('#fixture-dialog').remove());
  await page.evaluate(()=>window.openFixturePanel());
  await page.locator('[data-tab-id=masonry]').click();
  const cols = page.locator('[data-panel-focus=columns]');
  await cols.focus();
  await cols.selectOption('7');
  await page.waitForTimeout(300);
  assert.equal(await cols.inputValue(),'7');
  assert.ok(await cols.evaluate(el=>el===document.activeElement));
  await cols.selectOption('0');
  const width=page.locator('[data-panel-focus=width]');
  await width.press('ArrowRight');
  assert.equal(await width.getAttribute('aria-valuetext'),'601px');
  const label = await card.locator('[data-xenh-mc-act=reply]').getAttribute('aria-label');
  await page.locator('[data-tab-id=general]').click();
  await page.locator('.xenh-lang-select').selectOption(label==='Reply'?'zh-CN':'en');
  await page.waitForTimeout(400);
  assert.notEqual(await card.locator('[data-xenh-mc-act=reply]').getAttribute('aria-label'),label);
  await page.locator('.xenh-panel-close').click();
  await page.waitForTimeout(250);
  await page.evaluate(()=>{
    const row=document.querySelector('main [data-testid=cellInnerDiv] article, main li[data-index] article');
    row.querySelector('a').href='/fixture/status/555';
  });
  await card.locator('[data-xenh-mc-act=reply]').click();
  if (classic) {
    await page.locator('#xenh-toast.show').waitFor();
  } else {
    await page.waitForURL(/\/compose\/post(?:\?|$)/);
    await page.goBack();
    await card.waitFor();
  }
}

async function checkReview(page, classic, home) {
  page.setDefaultTimeout(2500);
  const scroller=page.locator('[data-xenh-masonry-scroller="1"]');
  const pop=page.locator('#xenh-masonry-popover');
  for(const selector of ['[data-xenh-mc-act=retweet]','button[data-xenh-tbtn=share]','.xenh-mc-more-btn']) {
    await page.locator('.xenh-masonry-card '+selector).first().click();
    await pop.waitFor();
    await scroller.evaluate(el=>el.scrollTop=400);
    await page.waitForTimeout(100);
    assert.equal(await pop.count(),0,selector);
    await scroller.evaluate(el=>el.scrollTop=0);
    await page.waitForTimeout(120);
  }
  if(!classic) {
    for(const mode of ['standard','maximize']) {
      if(mode==='maximize') {
        await page.evaluate(()=>window.openFixturePanel());
        await page.locator('[data-tab-id=masonry]').click();
        await page.locator(`[data-panel-focus="canvas-${mode}"]`).click();
        await page.waitForTimeout(300);
        await page.locator('.xenh-panel-close').click();
      }
      assert.equal(await page.locator('html.xenh-masonry-wide-max').count(),Number(mode==='maximize'));
      const geometry=await page.evaluate(()=>{
        const q=s=>document.querySelector(s);
        const main=q('main'), nav=q('nav');
        const boxes=[...document.querySelectorAll('.fixture-cap')];
        return [parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--xenh-masonry-nav-w')),
          nav.getBoundingClientRect().right<=main.getBoundingClientRect().left+1,
          main.clientWidth>760,boxes.length,boxes.every(el=>el.offsetWidth===760 &&
            Math.abs(el.getBoundingClientRect().left-main.getBoundingClientRect().left-(main.clientWidth-760)/2)<2),
          q('.xenh-masonry-stage').offsetWidth>760];
      });
      const expectedNavW = mode === 'maximize' ? 72 : 256;
      assert.deepEqual(geometry,[expectedNavW,true,true,home?1:3,true,true],mode+JSON.stringify(geometry));
    }
  }
  if(classic) {
    if(home) {
      await page.evaluate(()=>document.querySelectorAll('[role=tab]')[1].click());
    } else {
      await page.evaluate(()=>{
        history.pushState({},'', '/search?q=NASA&f=live');
        const xhr=new XMLHttpRequest();
        xhr.open('GET','/i/api/graphql/q/SearchTimeline?variables=%7B%22rawQuery%22%3A%22NASA%22%7D');
        xhr.onload=()=>{window.received=xhr.responseText.length};
        xhr.send();
        document.querySelector('section').append(document.createElement('div'));
      });
    }
    await page.waitForTimeout(100);
    assert.equal(await page.locator('.xenh-masonry-root').count(),0);
    await page.locator('[data-xenh-mc-tid="'+(home?'700':'9999')+'"]').waitFor();
    assert.equal(await page.locator('.xenh-masonry-root').count(),1);
  }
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
    window.GM_setValue=()=>{};
    window.GM_registerMenuCommand=(name,fn)=>{window.openFixturePanel ||= fn};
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
    if(req.url().startsWith('https://pbs.twimg.com/media/'))return route.fulfill({
      contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="768"><rect width="1024" height="768" fill="blue"/></svg>'});
    if(req.isNavigationRequest()) {
      const content = classic ? '<div id="react-root"><main role="main"><div data-testid="primaryColumn"><section role="region"><div data-testid="cellInnerDiv"><article></article></div></section></div></main></div>'
        : '<div style="max-width:1280px"><div style="display:grid;grid-template-columns:256px 1024px"><nav></nav>' +
          '<div style="display:grid;grid-template-columns:600px 424px"><main style="display:flex;flex-direction:column">' +
          '<div style="width:600px;overflow:clip"><section><div><ul><li data-index="0"><article></article></li></ul></div></section></div>' +
          '</main><aside></aside></div></div></div>';
      return route.fulfill({contentType:'text/html',body:`<!doctype html><html><head><script src="/${classic?'responsive-web':'x-web'}/fixture.js"></script></head>
        <body><style>body{margin:0}main:not([role]),[data-testid=primaryColumn]{box-sizing:border-box;border-inline:1px solid transparent}</style>
        ${content}<script>window.firstScriptHash=window.scriptHash;
          if(${!!process.env.MASONRY_REVIEW && !classic}) {
            document.querySelector('nav').innerHTML='<a href="/home">Home</a>';
            document.querySelector('nav').style.width='256px';
            const wrap=document.querySelector('main>div');
            const inner=document.createElement('div');
            inner.append(wrap.querySelector('section'));
            wrap.innerHTML=location.pathname==='/home'?'<div><form class="fixture-cap"><textarea></textarea></form></div>':
              '<a class="fixture-cap" style="display:block" href="/X/header_photo"></a><div class="fixture-cap"></div><div class="fixture-cap"></div>';
            wrap.append(inner);
          }
          ${unknown?'':'('+installFixture.toString()+')('+stress+','+size+')'}</script></body></html>`});
    }
    if(req.url().includes('/graphql/q/Bookmarks'))return route.fulfill({json:await page.evaluate(()=>window.responseBody)});
    if(req.url().includes('/graphql/q/SearchTimeline')) {
      await new Promise(r=>setTimeout(r,200));
      return route.fulfill({json:await page.evaluate(()=>{
        const entry=structuredClone(window.responseBody.data.bookmark_timeline_v2.timeline.instructions[0].entries[1]);
        entry.entry_id='tweet-9999';
        entry.content.content.tweet_results.result.rest_id='9999';
        return {data:{search_by_raw_query:{search_timeline:{timeline:{instructions:[{entries:[entry]}]}}}}};
      })});
    }
    if(req.url().includes('/graphql/q/Home')) {
      if(req.url().includes('Latest')) await new Promise(r=>setTimeout(r,200));
      return route.fulfill({json:await page.evaluate(i=>window.feeds[i],new URL(req.url()).searchParams.get('fixture'))});
    }
    return route.fulfill({status:200,body:''});
  });
  try {
    const home=stress && !!process.env.MASONRY_HOME;
    await page.goto(home?'https://x.com/home':process.env.MASONRY_REVIEW&&!classic?'https://x.com/X/media':'https://x.com/i/history');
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
    if(process.env.MASONRY_REVIEW) {
      assert.deepEqual(result.early,['loading',false]);
      assert.equal(result.hash,digest);
      assert.deepEqual([result.host,result.root,result.hidden],[1,1,1]);
      await checkReview(page,classic,home);
      const after=await stats();
      assert.deepEqual([after.host,after.root,after.hidden],[1,1,1]);
      await page.evaluate(()=>history.pushState({},'', '/i/lists/123/members'));
      await page.waitForTimeout(500);
      const exited=await stats();
      assert.equal(exited.host+exited.root+exited.hidden+exited.lock,0);
      assert.equal(await page.locator('#xenh-masonry-popover,html.xenh-masonry-wide-max').count(),0);
      assert.deepEqual(errors,[]);
      assert.deepEqual(writes,[]);
      console.log('review passed',{classic,home,digest});
      return;
    }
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
        const capture=()=>page.evaluate(()=>{
          const scroller=document.querySelector('[data-xenh-masonry-scroller]');
          const y=scroller.getBoundingClientRect().top+53;
          const rect=card=>card.getBoundingClientRect();
          const anchor=[...document.querySelectorAll('.xenh-masonry-card')]
            .filter(card=>rect(card).top<=y && rect(card).bottom>=y)
            .sort((a,b)=>rect(b).top-rect(a).top)[0];
          return {key:anchor.dataset.xenhMcKey,top:rect(anchor).top};
        });
        const offset=async a=>page.evaluate(({key,top})=>{
          const el=[...document.querySelectorAll('.xenh-masonry-card')].find(c=>c.dataset.xenhMcKey===key);
          return el ? Math.abs(el.getBoundingClientRect().top-top) : -1;
        },a);
        await page.evaluate(()=>{
          const el=document.querySelector('[data-xenh-masonry-scroller]');
          el.scrollTop=3200;
        });
        await page.waitForTimeout(400);
        const anchor=await capture();
        const expanded=await page.evaluate(()=>{
          const b=[...document.querySelectorAll('.xenh-mc-expand-btn')].find(btn=>btn.getBoundingClientRect().top>150);
          b?.click();
          return b?.getAttribute('aria-expanded');
        });
        assert.equal(expanded,'true');
        await page.waitForTimeout(400);
        const expandDrift=await offset(anchor);
        console.log('expand drift',expandDrift);
        assert.ok(expandDrift>=0 && expandDrift<3);
        await page.evaluate(()=>history.pushState({},'', '/fixture/status/101'));
        await page.waitForTimeout(500);
        assert.equal((await stats()).root,0);
        await page.evaluate(()=>history.back());
        await page.waitForTimeout(1000);
        const detailDrift=await offset(anchor);
        console.log('detail return drift',detailDrift);
        assert.ok(detailDrift>=0 && detailDrift<3);
        if(home) {
          const reading=await capture();
          await page.evaluate(()=>window.requestFeed(2));
          await page.waitForTimeout(600);
          console.log('poll',await page.evaluate(()=>[document.querySelectorAll('li[data-index]').length,
            document.querySelectorAll('.xenh-masonry-newposts-slot').length,performance.getEntriesByType('resource').filter(e=>e.name.includes('graphql/q/Home')).map(e=>e.responseStatus)]),errors);
          await page.locator('.xenh-masonry-newposts-pill').waitFor({timeout:3000});
          assert.equal(await offset(reading),0);
          await page.evaluate(()=>document.querySelectorAll('[role=tab]')[1].click());
          await page.waitForTimeout(650);
          await page.locator('[data-xenh-mc-tid="700"]').waitFor({timeout:3000});
          await page.evaluate(()=>document.querySelectorAll('[role=tab]')[0].click());
          await page.waitForTimeout(950);
          const tabDrift=await offset(reading);
          console.log('new post drift 0, tab drift',tabDrift);
          assert.ok(tabDrift>=0 && tabDrift<3);
        }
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
      if(!process.env.MASONRY_BASELINE) await interactions(page, classic);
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
      if(process.env.MASONRY_REVIEW) {
        for(const home of [false,true]) {
          process.env.MASONRY_HOME=home?'1':'';
          await check(browser,classic,true,false,true);
        }
        continue;
      }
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
