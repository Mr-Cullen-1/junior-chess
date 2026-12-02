// dist/chess.jsx (topshiriladigan FAYL) ni src ga qaramasdan tekshiradi: LMS uni qaysi JSX runtime bilan kompilyatsiya
// qilishi noma'lum, shuning uchun ikkalasi bilan (classic va automatic) yig'ib, Chrome da ishga tushiramiz.
// `npm run test:dist` (avval `npm run build`). Chrome yo'li: CHROME_PATH yoki standart o'rnatish.
import { build } from 'esbuild';
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const DIST = resolve('dist/chess.jsx');
const OUT = resolve('preview-dist');
mkdirSync(OUT, { recursive: true });

// Mock host: dist faylni import qiladi, props bermaydi (tasdiqlangan minimal to'plam)
writeFileSync(resolve(OUT, 'host.jsx'), `
import React from 'react';
import { createRoot } from 'react-dom/client';
import Game, { gameCenterManifest } from ${JSON.stringify(DIST.replace(/\\/g, '/'))};
window.__manifest = gameCenterManifest;
window.__log = [];
createRoot(document.getElementById('app')).render(
  <div style={{ width: '100%', height: '100%' }}>
    <Game
      lang="en"
      content={null}
      progress={{ completedLevelIds: [], scopes: [] }}
      saveState={{ attempts: {} }}
      context={{ gameId: 'chess', environment: 'preview' }}
      onAttemptStart={(p) => window.__log.push({ type: 'start', p })}
      onAttemptEnd={(r) => window.__log.push({ type: 'end', r })}
      onRetrySave={() => {}}
      onExit={() => window.__log.push({ type: 'exit' })}
      onEvent={() => {}}
    />
  </div>,
);
`);

let failed = 0;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
for (const mode of ['transform', 'automatic']) {            // transform = classic (React.createElement)
  const name = mode === 'transform' ? 'classic' : 'automatic';
  try {
    await build({
      entryPoints: [resolve(OUT, 'host.jsx')], outfile: resolve(OUT, `app-${name}.js`), bundle: true, format: 'iife',
      jsx: mode, loader: { '.jsx': 'jsx' }, define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'error', absWorkingDir: resolve('.'),
    });
    writeFileSync(resolve(OUT, `${name}.html`),
      `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,#app{margin:0;height:100%}</style></head><body><div id="app"></div><script src="app-${name}.js"></script></body></html>`);
    const page = await browser.newPage();
    await page.setViewport({ width: 360, height: 640 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(pathToFileURL(resolve(OUT, `${name}.html`)).href);
    await page.waitForSelector('.chess-app .ch-setup', { timeout: 5000 });
    const manifest = await page.evaluate(() => window.__manifest);
    assert.equal(manifest.gameId, 'chess');
    assert.deepEqual(manifest.modeIds, ['pvp', 'easy', 'normal', 'hard']);
    await page.click('.ch-times .ch-time:nth-child(5)');
    await page.click('.ch-start');
    await page.waitForSelector('.ch-board');
    const c = (sq) => page.evaluate((s) => { const r = document.querySelector(`[data-sq="${s}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sq);
    for (const sq of ['e2', 'e4']) { const [x, y] = await c(sq); await page.mouse.click(x, y); }
    await page.waitForFunction(() => [...document.querySelectorAll('.ch-move')].some((e) => e.textContent === 'e4'));
    const log = await page.evaluate(() => window.__log);
    assert.equal(log.filter((e) => e.type === 'start').length, 1);
    assert.equal(log[0].p.levelId, null);
    assert.deepEqual(errors, [], `konsol xatolari: ${errors.join(' | ')}`);
    await page.close();
    console.log(`  ok    dist/chess.jsx ${name} JSX runtime bilan ishlaydi (sozlash -> boshlash -> yurish, urinish bitta)`);
  } catch (e) {
    failed++;
    console.log(`  FAIL  ${name}: ${e.message.split('\n')[0]}`);
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
