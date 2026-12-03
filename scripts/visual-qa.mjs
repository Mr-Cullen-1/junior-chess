// Focused end-to-end checks for the Origins redesign, using the project's Chrome tooling.
import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const out = 'output/playwright';
mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const base = process.env.QA_URL || pathToFileURL(resolve('preview-test/index.html')).href;
const errors = [], checks = [];
const settle = () => new Promise(r => setTimeout(r, 350));
const page = await browser.newPage();
page.on('pageerror', e => errors.push(e.message));
const clickSquare = async s => {
  const p = await page.$eval(`[data-sq="${s}"]`, el => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.mouse.click(p.x, p.y);
};
try {
  for (const [w,h] of [[1440,900],[1024,600],[800,600],[768,1024],[390,844],[360,640],[360,560]]) {
    await page.setViewport({ width:w,height:h });
    await page.goto(`${base}?lang=uz`, { waitUntil:'domcontentloaded' });
    await page.waitForSelector('.ch-start'); await settle();
    for (const mode of ['pvp','pvc']) {
      await page.click(`[data-mode="${mode}"]`); await settle();
      const geometry = await page.evaluate(() => {
        const start = document.querySelector('.ch-start').getBoundingClientRect();
        const setup = document.querySelector('.ch-setup');
        return { start:start.bottom<=innerHeight && start.top>=0, overflow:document.documentElement.scrollWidth>innerWidth, scroll:setup.scrollHeight-setup.clientHeight };
      });
      assert.ok(geometry.start && !geometry.overflow, `${w}x${h} ${mode}: ${JSON.stringify(geometry)}`);
      if (w >= 800) assert.equal(geometry.scroll,0, `${w}x${h} setup scroll`);
      if ([1440,390,360].includes(w)) await page.screenshot({path:`${out}/final-${w}x${h}-${mode}.png`});
    }
    await page.click('[data-mode="pvp"]');
    await page.click('.ch-switch');
    await page.click('.ch-start'); await settle();
    // Verify every rendered square maps back to itself through the new hit test.
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('[data-sq]')].filter(cell => {
      const r=cell.getBoundingClientRect();
      return !document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).includes(cell);
    }).map(e=>e.dataset.sq)), []);
    await clickSquare('e2'); await clickSquare('e4'); await settle();
    assert.ok(await page.$('[data-sq="e4"] .ch-piece'));
    await clickSquare('e7'); await clickSquare('e5'); await settle();
    const original = await page.evaluate(() => ({id:window.__log[0].p.attemptId, moves:[...document.querySelectorAll('.ch-move')].map(e=>e.textContent)}));
    await page.click('[data-act="menu"]');
    await page.click('[data-view="2d"]'); await page.keyboard.press('Escape');
    assert.ok(await page.$('.ch-board.is-2d'));
    assert.equal(await page.$eval('.ch-board', e=>getComputedStyle(e).transform),'none');
    await clickSquare('g1'); await clickSquare('f3'); await settle();
    assert.ok(await page.$('[data-sq="f3"] .ch-piece'));
    await page.click('[data-act="menu"]'); await page.click('[data-view="3d"]');
    for(let i=1;i<=5;i++) { await page.click(`.ch-theme:nth-child(${i})`); assert.equal(await page.$$eval('.ch-piece', e=>e.length),32); }
    await page.click('.ch-theme:nth-child(3)'); await page.keyboard.press('Escape');
    await page.click('[data-act="flip"]'); await settle();
    await clickSquare('b8'); await clickSquare('c6'); await settle();
    assert.ok(await page.$('[data-sq="c6"] .ch-piece'));
    assert.equal(await page.evaluate(()=>window.__log.filter(e=>e.type==='start').length),1);
    assert.equal(await page.evaluate(()=>window.__log[0].p.attemptId),original.id);
    await page.click('[data-act="flip"]'); await settle();
    const dragPoints = await page.evaluate(() => ['f1','b5'].map(s => {
      const r = document.querySelector(`[data-sq="${s}"]`).getBoundingClientRect();
      return [r.x+r.width/2,r.y+r.height/2];
    }));
    await page.mouse.move(...dragPoints[0]); await page.mouse.down();
    await page.mouse.move(...dragPoints[1], {steps:10}); await page.mouse.up(); await settle();
    assert.ok(await page.$('[data-sq="b5"] .ch-piece'), 'Projected drag f1-b5');
    if([1440,390,360].includes(w)) await page.screenshot({path:`${out}/final-${w}x${h}-game-3d.png`});
    await page.click('[data-act="menu"]'); await page.click('[data-view="2d"]'); await page.keyboard.press('Escape');
    if(w===1440) await page.screenshot({path:`${out}/final-desktop-2d.png`});
    checks.push(`${w}x${h}: setup PvP/PvC, 64 hit targets, 2D/3D moves, projected drag, five themes, flip, stable attempt`);
  }
  await page.goto(`${base}?lang=en`,{waitUntil:'domcontentloaded'}); await page.waitForSelector('.ch-start');
  assert.equal(await page.title(),'Junior Chess — Chess');
  assert.ok(await page.$('link[rel="icon"]'));
  await page.click('[data-setup="exit"]'); await page.waitForSelector('.host-exit button');
  await page.click('.host-exit button'); await page.waitForSelector('.ch-start');
  checks.push('Browser title, favicon declaration, standalone exit and return');
  assert.deepEqual(errors,[]);
  writeFileSync(`${out}/visual-qa.json`,JSON.stringify({checks,errors},null,2));
  console.log(checks.join('\n')); console.log('Visual QA passed; browser errors: 0');
} finally { await browser.close(); }
