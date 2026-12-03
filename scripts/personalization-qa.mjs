import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']});
const page=await browser.newPage(),errors=[],checks=[];
const base=process.env.QA_URL||pathToFileURL(resolve('preview-test/index.html')).href;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const click=async s=>{await page.click(s);await wait(90);};
page.on('pageerror',e=>errors.push(e.message));
mkdirSync('output/playwright',{recursive:true});
try{
  for(const [width,height] of [[1530,850],[1280,720],[800,600],[390,844],[360,560]]){
    await page.setViewport({width,height});await page.goto(base);await page.waitForSelector('.ch-start');await wait(650);
    for(const theme of ['dark','light']){
      if(theme==='light'){
        if(await page.$('[data-setup="theme"]'))await click('[data-setup="theme"]');
        else{await click('[data-setup="profile"]');await click('[data-profile-ui="light"]');await click('[data-profile="back"]');}
      }
      const cards=await page.$$eval('.ch-seg-btn',es=>es.map(e=>{const r=e.getBoundingClientRect(),i=e.querySelector('.ch-mode-banner img'),b=i.getBoundingClientRect();return{w:r.width,h:r.height,loaded:i.naturalWidth>0,visible:b.width>0&&b.height>10};}));
      assert.equal(cards.length,2);assert.ok(cards.every(c=>c.loaded&&c.visible),`Banners visible ${width} ${theme}`);
      assert.ok(Math.abs(cards[0].w-cards[1].w)<2&&Math.abs(cards[0].h-cards[1].h)<2,'Uniform cards');
      assert.equal(await page.$('.ch-brand filter'),null,'Logo keeps original colors');
      await page.screenshot({path:`output/playwright/personalization-${width}-${theme}-setup.png`});
    }
    await click('[data-setup="profile"]');await page.waitForSelector('[data-profile-name]');
    assert.equal(await page.$$eval('[data-personalization]',es=>es.length),27);
    assert.ok(await page.$$eval('.ch-personalization-choice img',es=>es.every(i=>i.naturalWidth>0)));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.querySelector('.ch-profile-scroll').scrollWidth>document.querySelector('.ch-profile-scroll').clientWidth),false);
    await page.screenshot({path:`output/playwright/personalization-${width}-profile.png`});
    checks.push(`${width}x${height}: both themes, equal cards, loaded visible banners, profile fit`);
  }
  await page.setViewport({width:1530,height:850});await page.goto(base);await page.waitForSelector('.ch-start');await click('[data-setup="profile"]');
  const ids=await page.$$eval('[data-personalization]',es=>es.map(e=>e.dataset.personalization));
  for(const id of ids){await click(`[data-personalization="${id}"]`);assert.equal(await page.$eval(`[data-personalization="${id}"]`,e=>e.getAttribute('aria-checked')),'true');}
  await click('[data-personalization="knights-avatar-2"]');await click('[data-personalization="knights-frame"]');await click('[data-personalization="knights-cover"]');await click('[data-personalization="knights-medal"]');
  await page.type('[data-profile-name]','Aziza');
  assert.equal(await page.$eval('.ch-identity-main h2',e=>e.textContent),'Aziza');
  const avatar=await page.$eval('.ch-identity-main .ch-person-portrait',e=>e.src);
  await page.$eval('.ch-profile-scroll',e=>e.scrollTop=0);await page.screenshot({path:'output/playwright/personalization-complete-profile.png'});
  await click('[data-profile="back"]');assert.equal(await page.$eval('.ch-profile-link .ch-person-portrait',e=>e.src),avatar);
  await click('.ch-start');await page.waitForSelector('.ch-board');
  assert.ok(await page.$('.ch-card .ch-person-frame'));assert.equal(await page.$eval('.ch-card .ch-person-portrait',e=>e.src),avatar);
  for(const [width,height] of [[1530,850],[390,844]]){
  await page.setViewport({width,height});await wait(250);
  for(const id of ['origins','classic','cyborg','knights','robotchalar','chelovechki']){
    if(await page.$('[data-top="profile"]'))await click('[data-top="profile"]');
    else{await click('[data-act="menu"]');await click('[data-setting="profile"]');}
    await click(`[data-collection="${id}"]`);
    for(const view of ['2d','3d']){
      await click(`[data-view="${view}"]`);await click('[data-profile="back"]');
      const sizes=await page.$$eval('.ch-grid .ch-piece',es=>es.map(e=>({type:e.className,ratio:parseFloat(getComputedStyle(e).height)/e.parentElement.clientHeight,width:parseFloat(getComputedStyle(e).width)/e.parentElement.clientWidth,loaded:e.naturalWidth>0})));
      assert.equal(sizes.length,32);assert.ok(sizes.every(e=>e.loaded&&e.ratio>=(id==='origins'?.9:1)&&e.ratio<=1.25&&e.width<=.95),'Readable piece size without crossing file boundaries');
      assert.equal(await page.$$eval('[data-sq]',es=>es.filter(e=>{const r=e.getBoundingClientRect();return !document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).includes(e);}).length),0,'Larger art keeps all64 square hit targets');
      await page.screenshot({path:`output/playwright/pieces-${width}-${id}-${view}.png`});
      if(await page.$('[data-top="profile"]'))await click('[data-top="profile"]');
      else{await click('[data-act="menu"]');await click('[data-setting="profile"]');}
      await click(`[data-collection="${id}"]`);
    }
    await click('[data-profile="back"]');
  }
  }
  if(await page.$('[data-top="profile"]'))await click('[data-top="profile"]');
  else{await click('[data-act="menu"]');await click('[data-setting="profile"]');}
  await click('[data-profile="reset"]');
  assert.equal(await page.$eval('[data-profile-name]',e=>e.value),'');
  assert.equal(await page.$('.ch-identity-medal'),null);assert.equal(await page.$('.ch-identity-main .ch-person-frame'),null);
  checks.push('All25 assets +2 removal choices; nickname; game avatar and frame; reset; 32 larger pieces in all6 collections and both views at desktop/mobile sizes');
  assert.deepEqual(errors,[]);console.log(checks.join('\n'));
}finally{writeFileSync('output/playwright/personalization-qa.json',JSON.stringify({checks,errors},null,2));await browser.close();}
