import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const out = 'output/playwright';
mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
const errors = [], results = [];
page.on('pageerror', e => errors.push(e.message));
const base = process.env.QA_URL || pathToFileURL(resolve('preview-test/index.html')).href;
try {
  for (const [width, height] of [[1912,913],[1530,730],[1280,720],[1024,600],[800,600],[390,844],[360,640],[360,560]]) {
    await page.setViewport({ width, height });
    await page.goto(`${base}?lang=uz`, { waitUntil: 'load' });
    await page.waitForSelector('.ch-start');
    await new Promise(r => setTimeout(r, 650));
    for (const mode of ['pvp','pvc']) {
      await page.click(`[data-mode="${mode}"]`);
      await new Promise(r => setTimeout(r, 100));
      const layout = await page.evaluate(() => {
        const rect = selector => {
          const r = document.querySelector(selector).getBoundingClientRect();
          return { top:r.top, left:r.left, right:r.right, bottom:r.bottom, width:r.width, height:r.height };
        };
        const setup = document.querySelector('.ch-setup');
        return {
          nav:rect('.ch-topbar'), start:rect('.ch-start'), art:rect('.ch-mode-art'), panel:rect('.ch-panel'),
          scroll:setup.scrollHeight-setup.clientHeight,
          overflow:document.documentElement.scrollWidth>innerWidth || setup.scrollWidth>setup.clientWidth,
          controls:[...document.querySelectorAll('.ch-topbar button')].map(b => {
            const r = b.getBoundingClientRect();
            return { visible:r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight, svg:b.querySelector('svg')?.getAttribute('viewBox'), avatar:!!b.querySelector('.ch-person-portrait')?.naturalWidth };
          }),
        };
      });
      results.push({ width, height, mode, ...layout });
      await page.screenshot({path:`${out}/revision1-${width}x${height}-${mode}.png`});
      assert.ok(layout.nav.top >= 0 && layout.nav.top <= 1, `Navbar at viewport top: ${width}x${height}`);
      assert.ok(layout.controls.every(c => c.visible && (c.svg==='0 0 24 24'||c.avatar)), `Navbar controls visible: ${width}x${height}`);
      assert.ok(!layout.overflow, `No horizontal overflow: ${width}x${height}`);
      assert.ok(layout.start.bottom<=height && layout.start.top>=0, `Start visible: ${width}x${height} ${JSON.stringify(layout)}`);
      if(width>=800) assert.equal(layout.scroll,0, `No desktop scroll: ${width}x${height}`);
      else assert.ok(layout.panel.bottom<=layout.start.top, `Start does not cover settings: ${width}x${height} ${mode}`);
      if(width>=1280) assert.ok(layout.art.height>=150, `Desktop illustrations retain size: ${width}x${height}`);
    }
    await page.click('[data-mode="pvp"]');
    const originalArt = await page.$$eval('.ch-mode-art img', imgs => imgs.map(i => i.src));
    await page.click('[data-view="2d"]');
    assert.deepEqual(await page.$$eval('.ch-mode-art img', imgs => imgs.map(i => i.src)), originalArt, 'Menu artwork independent of board view');
    await page.click('[data-setup="help"]');
    await page.waitForSelector('.ch-dialog');
    await page.keyboard.press('Escape');
    await page.click('[data-setup="settings"]');
    await page.waitForSelector('.ch-dialog');
    await page.keyboard.press('Escape');
    if(width>=800) {
      const sound = await page.$eval('[data-setup="sound"]', e => e.getAttribute('aria-pressed'));
      await page.click('[data-setup="sound"]');
      assert.notEqual(await page.$eval('[data-setup="sound"]', e => e.getAttribute('aria-pressed')), sound);
      await page.click('[data-setup="theme"]');
      assert.equal(await page.$('.chess-app.is-dark'), null);
      await page.click('[data-setup="theme"]');
    }
    await page.click('.ch-start');
    await page.waitForSelector('.ch-board.is-2d');
  }
  assert.deepEqual(errors,[]);
  console.log('Setup layout QA passed: 8 viewports, both modes, navbar controls, independent menu artwork, 2D selection. Browser errors: 0.');
} finally {
  writeFileSync(`${out}/setup-layout-qa.json`,JSON.stringify({results,errors},null,2));
  await browser.close();
}
