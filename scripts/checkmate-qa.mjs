import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdirSync} from 'node:fs';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']});
const base=pathToFileURL(resolve('preview-test/index.html')).href;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const errors=[];
mkdirSync('output/playwright',{recursive:true});
async function start(width,height,reduced=false,light=false){
 const p=await browser.newPage();p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width,height});
 if(reduced===true)await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await p.goto(`${base}?lang=en`);await p.waitForSelector('.ch-start');
 if(reduced==='off'||light){await p.click('[data-setup="profile"]');if(reduced==='off')await p.click('[data-profile-setting="motion"]');if(light){await p.click('[data-profile-ui="light"]');await p.click('[data-collection="cyborg"]');await p.click('[data-profile-board="collection-cyborg"]');await p.click('[data-view="2d"]');}await p.click('[data-profile="back"]');}
 await p.click('.ch-switch');await p.click('.ch-start');await p.waitForSelector('.ch-board');return p;
}
async function mate(p){for(const m of ['f2f3','e7e5','g2g4','d8h4']){await p.click(`[data-sq="${m.slice(0,2)}"]`);await p.click(`[data-sq="${m.slice(2)}"]`);}await p.waitForSelector('.ch-mate-banner',{timeout:1500});}
const hidden=(p,value)=>p.evaluate(v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});document.dispatchEvent(new Event('visibilitychange'));},value);
try{
 for(const [width,height,reduced,light] of [[1530,850,false,false],[360,560,false,false],[390,844,true,false],[800,600,'off',true]]){
  const p=await start(width,height,reduced,light);await mate(p);
  assert.equal(await p.$('.ch-dialog'),null,'Checkmate must be explained before the result modal');
  assert.ok(await p.$('[data-sq="e1"].is-checkmated .piece-k'));
  assert.match(await p.$eval('.ch-mate-banner',e=>e.textContent),/Game over.*Checkmate.*Black wins/);
  assert.match(await p.$eval('.ch-sr[role="status"]',e=>e.textContent),/No legal move can save the king/);
  assert.equal(await p.evaluate(()=>window.__log.filter(e=>e.type==='end').length),1,'Attempt ends immediately, once');
  const clocks=await p.$$eval('.ch-clock',es=>es.map(e=>e.textContent));await wait(700);
  if(reduced)assert.equal(await p.$eval('.is-checkmated .ch-piece',e=>getComputedStyle(e).animationName),'none');
  else assert.notEqual(await p.$eval('.is-checkmated .ch-piece',e=>getComputedStyle(e).animationName),'none');
  assert.ok(await p.evaluate(()=>{const k=document.querySelector('.is-checkmated').getBoundingClientRect(),b=document.querySelector('.ch-mate-banner').getBoundingClientRect();return b.bottom<k.top||b.top>k.bottom;}),'Announcement does not cover the mated king');
  await p.screenshot({path:`output/playwright/checkmate-reveal-${width}.png`});
  assert.equal(await p.$('.ch-dialog'),null);await p.waitForSelector('.ch-over',{timeout:5000});
  assert.deepEqual(await p.$$eval('.ch-clock',es=>es.map(e=>e.textContent)),clocks,'Clock stops before presentation');
  await p.evaluate(()=>[...document.querySelectorAll('.ch-dialog button')].find(e=>e.textContent.includes('View board')).click());
  assert.equal(await p.$('.ch-mate-banner'),null);await p.click('[data-act="result"]');await p.waitForSelector('.ch-over',{timeout:700});
  assert.equal(await p.evaluate(()=>window.__log.filter(e=>e.type==='end').length),1);await p.close();
 }
 const p=await start(800,600);await mate(p);await hidden(p,true);await wait(3300);assert.equal(await p.$('.ch-over'),null,'Hidden-tab time cannot consume the reveal');await hidden(p,false);await wait(200);assert.ok(await p.$('.ch-mate-banner'));await p.waitForSelector('.ch-over',{timeout:5000});await p.close();
 const q=await start(800,600);await mate(q);await q.click('[data-act="again"]');await wait(3300);assert.equal(await q.$('.ch-mate-banner'),null);assert.equal(await q.$('.ch-over'),null);assert.equal(await q.evaluate(()=>window.__log.filter(e=>e.type==='start').length),2);await q.close();
 const profile=await start(1530,850);await mate(profile);await wait(1600);await profile.click('[data-top="profile"]');await wait(1600);assert.equal(await profile.$('.ch-over'),null);await profile.click('[data-profile="back"]');await profile.waitForSelector('.ch-over',{timeout:2200});await profile.close();
 const r=await start(800,600);await mate(r);await r.evaluate(()=>window.__setLang('uz'));assert.match(await r.$eval('.ch-mate-banner',e=>e.textContent),/Mot/);await r.evaluate(()=>window.__setLang('ru'));assert.match(await r.$eval('.ch-mate-banner',e=>e.textContent),/Мат/);await r.click('[data-act="result"]');await r.waitForSelector('.ch-over',{timeout:700});await r.close();
 const u=await start(800,600);await mate(u);await u.evaluate(()=>window.__unmount());await wait(3300);assert.equal(await u.$('.ch-over'),null);assert.equal(await u.evaluate(()=>window.__log.filter(e=>e.type==='end').length),1);await u.close();
 assert.deepEqual(errors,[]);console.log('Checkmate QA passed: board-first sequence, animation/reduced motion/profile motion off, 4 viewports, 2 themes/collections/views, UZ/RU/EN, immediate single result, stopped clock, hidden-tab pause, replay/unmount cleanup, manual skip and instant result reopen.');
}finally{await browser.close();}
