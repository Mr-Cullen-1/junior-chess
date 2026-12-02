// Skrinshot: node scripts/shot.mjs <chiqish.png> [w] [h] [lang] [yurishlar, vergul bilan: e2e4,e7e5] [cream|royal|wood|marble|cyber]
// Muhit: TIME=1..5 (vaqt chipi, 5 = cheksiz), AUTOFLIP=1, SETUP_ONLY=1 (faqat sozlash ekrani), DARK=1 (qorong'i mavzu),
//   PVC=easy|normal|hard (kompyuterga qarshi), PAGE=preview-dev (boshqa yig'ma papka), RESIGN=1 (taslim -> natija oynasi), MENU=1 (menyu oynasi)
import puppeteer from 'puppeteer-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const [out, w = '360', h = '640', lang = 'uz', seq = '', theme = 'cream'] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: +w, height: +h, deviceScaleFactor: 2 });
page.on('console', (m) => console.log('[console]', m.text()));
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(pathToFileURL(resolve(process.env.PAGE || 'preview', 'index.html')).href + `?w=100%25&h=100%25&lang=${lang}`);
await page.waitForSelector('.ch-setup');
if (process.env.DARK) { await page.click('[data-setup="settings"]'); await page.click('[data-uitheme="dark"]'); await page.keyboard.press('Escape'); }
if (process.env.PVC) { await page.click('.ch-seg-btn[data-mode="pvc"]'); await page.click(`.ch-level-btn[data-level="${process.env.PVC}"]`); }
if (process.env.SETUP_ONLY) { await new Promise((r) => setTimeout(r, 300)); await page.screenshot({ path: out }); await browser.close(); process.exit(0); }
await page.click(`.ch-time:nth-child(${process.env.TIME || 5})`);
if (!process.env.PVC && (await page.$eval('.ch-switch', (e) => e.getAttribute('aria-checked'))) === 'true' && !process.env.AUTOFLIP) await page.click('.ch-switch');
await page.click('.ch-start');
await page.waitForSelector('.ch-board');
await new Promise((r) => setTimeout(r, 200));
const center = async (sq) => page.evaluate((s) => { const r = document.querySelector(`[data-sq="${s}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sq);
for (const mv of seq.split(',').filter(Boolean)) {
  const [fx, fy] = await center(mv.slice(0, 2));
  await page.mouse.click(fx, fy);
  if (mv.length > 2) {
    const [tx, ty] = await center(mv.slice(2, 4));
    await page.mouse.click(tx, ty);
  }
}
if (theme !== 'cream') {
  await page.click('[data-act="menu"]');
  await page.click(`.ch-theme:nth-child(${{ royal: 2, wood: 3, marble: 4, cyber: 5 }[theme]})`);
  await page.keyboard.press('Escape');
}
if (process.env.RESIGN) {
  await page.click('[data-act="resign"]');
  await new Promise((r) => setTimeout(r, 200));
  await page.evaluate(() => { const b = document.querySelector('.ch-dialog .ch-btn.is-primary') || document.querySelectorAll('.ch-dialog .ch-btn')[0]; b.click(); });
  await new Promise((r) => setTimeout(r, 1800));
}
if (process.env.MENU) { await page.click('[data-act="menu"]'); await new Promise((r) => setTimeout(r, 500)); }
await new Promise((r) => setTimeout(r, 400));
await page.screenshot({ path: out });
await browser.close();
console.log('saved', out);
