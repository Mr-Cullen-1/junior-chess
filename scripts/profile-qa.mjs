import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']});
const page=await browser.newPage(), errors=[], checks=[];
page.on('pageerror',e=>errors.push(e.message));
const base=process.env.QA_URL||pathToFileURL(resolve('preview-test/index.html')).href;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out='output/playwright';mkdirSync(out,{recursive:true});
const click=async s=>{await page.waitForSelector(s);await page.click(s);await wait(70);};
const openProfile=async()=>{
  if(await page.$('[data-top="profile"]')) await click('[data-top="profile"]');
  else {await click('[data-act="menu"]');await click('[data-setting="profile"]');}
  await page.waitForSelector('.ch-profile');
};
try {
  for(const [width,height] of [[1530,730],[1024,600],[800,600],[390,844],[360,640],[360,560]]) {
    await page.setViewport({width,height});await page.goto(base,{waitUntil:'load'});await page.waitForSelector('.ch-start');await wait(250);
    assert.equal(await page.$('.ch-topbar .ch-mascot'),null);
    await page.screenshot({path:`${out}/profile-navbar-${width}.png`});
    await click('[data-setup="profile"]');
    assert.equal(await page.$$eval('[data-collection]',a=>a.length),6);
    assert.equal(await page.$$eval('[data-profile-board]',a=>a.length),15);
    await page.screenshot({path:`${out}/profile-page-${width}.png`});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.querySelector('.ch-profile-scroll').scrollWidth>document.querySelector('.ch-profile-scroll').clientWidth),false);
    await click('[data-collection="robotchalar"]');await click('[data-profile-board="collection-robotchalar"]');
    await click('[data-profile-setting="motion"]');await click('[data-profile-setting="coordinates"]');await click('[data-profile-setting="legalHints"]');
    await click('[data-profile-ui="light"]');assert.equal(await page.$('.chess-app.is-dark'),null);
    await click('[data-profile-ui="dark"]');
    await click('[data-view="2d"]');await page.keyboard.press('Escape');await page.waitForSelector('.ch-start');
    await click('.ch-start');await page.waitForSelector('.ch-board.theme-collection-robotchalar.is-2d');
    assert.ok(await page.$('.chess-app.ch-no-motion.ch-no-coordinates.ch-no-markers'));
    await click('[data-sq="e2"]');await click('[data-sq="e4"]');
    assert.ok(await page.$('[data-sq="e4"] .ch-piece'));
    await openProfile();
    assert.equal(await page.$eval('[data-collection="robotchalar"]',e=>e.getAttribute('aria-checked')),'true');
    await click('[data-profile="reset"]');
    await click('[data-profile="back"]');
    await page.waitForSelector('.ch-board.theme-wood.is-3d');
    assert.ok(await page.$('[data-sq="e4"] .ch-piece'));
    assert.equal(await page.evaluate(()=>window.__log.filter(e=>e.type==='start').length),1);
    assert.equal(await page.evaluate(()=>window.__log.filter(e=>e.type==='end').length),0);
    checks.push(`${width}x${height}: navbar, profile navigation, all controls, preference retention, reset without restarting game`);
  }
  await page.setViewport({width:1530,height:850});await page.goto(base,{waitUntil:'load'});await page.waitForSelector('.ch-start');
  await click('.ch-switch');await click('.ch-start');
  const seen=new Set();
  for(const id of ['origins','classic','cyborg','knights','robotchalar','chelovechki']) {
    await openProfile();await click(`[data-collection="${id}"]`);
    if(id!=='origins') await click(`[data-profile-board="collection-${id}"]`);
    await click('[data-profile="back"]');await wait(100);
    assert.equal(await page.$$eval('.ch-grid .ch-piece',a=>a.filter(i=>i.naturalWidth>0).length),32);
    seen.add(await page.$eval('[data-sq="e1"] img',i=>i.src));
    assert.equal(await page.$$eval('[data-sq]',a=>a.filter(e=>{const r=e.getBoundingClientRect();return !document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).includes(e);}).length),0);
    await page.screenshot({path:`${out}/profile-collection-${id}.png`});
  }
  assert.equal(seen.size,6);
  await openProfile();const boardIds=await page.$$eval('[data-profile-board]',a=>a.map(e=>e.dataset.profileBoard));
  for(const id of boardIds){await click(`[data-profile-board="${id}"]`);assert.equal(await page.$eval('[data-preview-board]',e=>e.dataset.previewBoard),id);}
  await click('[data-profile="back"]');
  const before=await page.$$eval('.ch-clock',a=>a.map(e=>e.textContent));
  await openProfile();await wait(3200);await click('[data-profile="back"]');
  const after=await page.$$eval('.ch-clock',a=>a.map(e=>e.textContent));
  const seconds=s=>s.split(':').reduce((n,v)=>n*60+Number(v),0);
  assert.ok(after.every((s,i)=>seconds(before[i])-seconds(s)<=1),'Clock pauses while profile is open; allow one displayed-second boundary during clicks');
  await click('[data-sq="e2"]');await click('[data-sq="e4"]');await click('[data-sq="e7"]');await click('[data-sq="e5"]');
  assert.ok(await page.$('[data-sq="e5"] .ch-piece'));
  for(const lang of ['ru','en']){await page.evaluate(l=>window.__setLang(l),lang);await openProfile();assert.ok((await page.$eval('.ch-profile h1',e=>e.textContent)).length>3);await click('[data-profile="back"]');}
  // Supplied decorative frames must not offset the promotion picker.
  await page.goto(`${base}?lang=en`,{waitUntil:'load'});await page.waitForSelector('.ch-start');
  await click('[data-setup="profile"]');await click('[data-collection="knights"]');await click('[data-profile-board="collection-knights"]');await click('[data-profile="back"]');
  await click('.ch-switch');await click('.ch-start');
  for(const move of 'a2a4 b7b5 a4b5 a7a6 b5a6 e7e6 a6a7 e6e5'.split(' ')){await click(`[data-sq="${move.slice(0,2)}"]`);await click(`[data-sq="${move.slice(2)}"]`);}
  await click('[data-sq="a7"]');await click('[data-sq="b8"]');await page.waitForSelector('.ch-promo');
  assert.ok(await page.evaluate(()=>{const p=document.querySelector('.ch-promo').getBoundingClientRect(),b=document.querySelector('.ch-board').getBoundingClientRect();return p.left>=b.left&&p.right<=b.right&&p.top>=b.top&&p.bottom<=b.bottom;}));
  assert.equal(await page.$$eval('.ch-promo img',a=>a.filter(i=>i.naturalWidth>0).length),4);
  await click('.ch-promo-btn:nth-child(4)');assert.ok(await page.$('[data-sq="b8"] .piece-n'));
  // AI cannot make a move behind the Profile page.
  await page.goto(`${base}?lang=en`,{waitUntil:'load'});await page.waitForSelector('.ch-start');await click('[data-mode="pvc"]');await click('.ch-start');
  await click('[data-sq="e2"]');await click('[data-sq="e4"]');await openProfile();await wait(1800);await click('[data-profile="back"]');
  assert.equal(await page.$$eval('.ch-move',a=>a.filter(e=>e.textContent).length),1,'AI paused in profile');
  await page.waitForFunction(()=>[...document.querySelectorAll('.ch-move')].filter(e=>e.textContent).length===2);
  checks.push('6 distinct complete collections; 15 boards; 64 hit targets per collection; paused clock and AI; decorative-frame promotion; 2D/3D play; RU/EN profile');
  assert.deepEqual(errors,[]);console.log(checks.join('\n'));console.log('Profile QA passed; browser errors: 0');
} finally {writeFileSync(`${out}/profile-qa.json`,JSON.stringify({checks,errors},null,2));await browser.close();}
