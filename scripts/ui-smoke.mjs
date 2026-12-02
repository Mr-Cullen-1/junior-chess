// UI tekshiruvi haqiqiy brauzerda (Chrome headless): `npm run test:ui`. Chrome yo'li: CHROME_PATH yoki standart o'rnatish.
// Mock platforma (scripts/preview/entry.jsx) callbacklarni window.__log ga yozadi. Bu LMS backend ini isbotlamaydi.
// Vaqt: performance.now() ga `window.__skew` qo'shiladi — soat/pauza/timeout testlari real kutishsiz.
import puppeteer from 'puppeteer-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PAGE_URL = pathToFileURL(resolve(process.argv[2] || 'preview', 'index.html')).href;   // test:ui alohida papkadan (preview-test) ishlaydi
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
let failed = 0;
let passed = 0;
const errors = [];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// maket ikki bosqichda o'rnashadi (o'lcham o'lchanadi -> compact/katta); o'lchashdan oldin kutamiz
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Sozlash ekranini ochadi (boshlamaydi). */
async function openSetup(w, h, { lang = 'en', touch = false, audioFail = false, reduceMotion = false } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
  await page.evaluateOnNewDocument(() => {
    const real = performance.now.bind(performance);
    window.__skew = 0;
    performance.now = () => real() + window.__skew;
  });
  // Soxta AudioContext: nechta kontekst/osilyator yaratilganini sanaydi (haqiqiy ovoz chalinmaydi)
  await page.evaluateOnNewDocument((fail) => {
    window.__osc = 0;
    window.__ctx = 0;
    window.__closed = 0;
    // WAAPI chaqiruvlarini yozib boramiz (vaqtga bog'liq tekshiruv beqaror): qaysi katakdagi dona animatsiya qilindi
    window.__anim = [];
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = function animate(...a) {
      const sq = this.closest && this.closest('[data-sq]');
      window.__anim.push(sq ? sq.dataset.sq : '?');
      return origAnimate.apply(this, a);
    };
    window.AudioContext = class {
      constructor() { if (fail) throw new Error('audio yo\'q'); window.__ctx++; this.currentTime = 0; this.state = 'running'; this.destination = {}; }
      resume() { return Promise.resolve(); }
      close() { window.__closed++; return Promise.resolve(); }
      createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
      createOscillator() { window.__osc++; return { type: '', frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() {}, stop() {} }; }
    };
  }, audioFail);
  if (reduceMotion) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${PAGE_URL}?lang=${lang}`);
  await page.waitForSelector('.ch-setup');
  await settle(page);
  return page;
}
const TIMES = { bullet: 1, blitz3: 2, blitz5: 3, rapid: 4, none: 5 };
/** Sozlash ekranida vaqt va Auto-Flip ni tanlab "O'yinni boshlash" ni bosadi. */
async function startGame(page, { time = 'none', autoFlip = false, names } = {}) {
  await page.click(`.ch-times .ch-time:nth-child(${TIMES[time]})`);
  const on = await page.$eval('.ch-switch', (e) => e.getAttribute('aria-checked') === 'true');
  if (on !== autoFlip) await page.click('.ch-switch');
  if (names) {
    const inputs = await page.$$('.ch-input');
    for (let i = 0; i < 2; i++) if (names[i] != null) { await inputs[i].click({ clickCount: 3 }); await inputs[i].type(names[i]); }
  }
  await page.click('.ch-start');
  await page.waitForSelector('.ch-board');
  await settle(page);
}
/** Kompyuterga qarshi: rejim, daraja, rang, vaqt tanlab boshlaydi. */
async function startPvc(page, { level = 'easy', color = 'w', time = 'none' } = {}) {
  await page.click('.ch-seg-btn:nth-child(2)');
  await page.click(`[data-level="${level}"]`);
  await page.click(`[data-color="${color}"]`);
  await page.click(`.ch-times .ch-time:nth-child(${TIMES[time]})`);
  await page.click('.ch-start');
  await page.waitForSelector('.ch-board');
  await settle(page);
}
const openPvc = async (w, h, opts = {}) => {
  const { lang, touch, ...game } = opts;
  const page = await openSetup(w, h, { lang, touch });
  await startPvc(page, game);
  return page;
};
const waitMoves = (page, n, timeout = 6000) => page.waitForFunction((k) => document.querySelectorAll('.ch-move').length >= 0 && [...document.querySelectorAll('.ch-move')].filter((e) => e.textContent).length >= k, { timeout }, n);

const open = async (w, h, opts = {}) => {
  const { lang, touch, audioFail, reduceMotion, ...game } = opts;
  const page = await openSetup(w, h, { lang, touch, audioFail, reduceMotion });
  await startGame(page, game);
  return page;
};

const center = (page, sq) => page.evaluate((s) => {
  const r = document.querySelector(`[data-sq="${s}"]`).getBoundingClientRect();
  return [r.x + r.width / 2, r.y + r.height / 2];
}, sq);
const click = async (page, sq) => { const [x, y] = await center(page, sq); await page.mouse.click(x, y); };
const drag = async (page, from, to) => {
  const [x1, y1] = await center(page, from);
  const [x2, y2] = await center(page, to);
  await page.mouse.move(x1, y1);
  await page.mouse.down();
  await page.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 4 });
  await page.mouse.move(x2, y2, { steps: 4 });
  await page.mouse.up();
};
const sans = (page) => page.$$eval('.ch-move', (els) => els.map((e) => e.textContent).filter(Boolean));
const count = (page, sel) => page.$$eval(sel, (e) => e.length);
const text = (page, sel) => page.$eval(sel, (e) => e.textContent);
const playClicks = async (page, seq) => { for (const mv of seq.split(' ')) { await click(page, mv.slice(0, 2)); await click(page, mv.slice(2, 4)); } };
const dlg = (page, label) => page.evaluate((l) => { const b = [...document.querySelectorAll('.ch-dialog .ch-btn')].find((x) => x.textContent.trim() === l); if (!b) throw new Error('dialog tugmasi topilmadi: ' + l); b.click(); }, label);
const act = (page, id) => page.click(`[data-act="${id}"]`);
const log = (page, type) => page.evaluate((ty) => window.__log.filter((e) => e.type === ty), type);
const skew = (page, ms) => page.evaluate((m) => { window.__skew += m; }, ms);
const clocks = (page) => page.$$eval('.ch-clock', (e) => e.map((x) => x.textContent));
const FOOL = 'f2f3 e7e5 g2g4 d8h4';   // ahmoq mati: qora g'alaba

async function setHidden(page, hidden) {
  await page.evaluate((hd) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hd });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hd ? 'hidden' : 'visible') });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
}

async function test(name, fn) {
  try { await fn(); passed++; console.log('  ok   ', name); }
  catch (e) { failed++; console.log('  FAIL ', name, '\n        ', e.message.split('\n')[0]); }
}

// ================= MAKET =================
const SIZES = [[360, 640], [360, 560], [390, 844], [412, 915], [768, 1024], [1024, 600], [1280, 720], [1920, 1080], [800, 600]];
const layoutProbe = () => {
  const app = document.querySelector('.chess-app');
  const sel = document.querySelector('.ch-board') ? '.ch-board, .ch-card, .ch-actions, .ch-moves' : '.ch-setup-card';
  const rects = [...document.querySelectorAll(sel)].map((e) => e.getBoundingClientRect());
  const btns = [...document.querySelectorAll('.ch-btn, .ch-time, .ch-switch, .ch-input')].map((b) => { const r = b.getBoundingClientRect(); return [r.width, r.height]; });
  const sq = document.querySelector('.ch-sq');
  return {
    sq: sq ? sq.getBoundingClientRect().width : 99,
    overflowX: app.scrollWidth > app.clientWidth, overflowY: app.scrollHeight > app.clientHeight,
    docScroll: document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth,
    out: rects.some((r) => r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5),
    btns,
  };
};
for (const [w, h] of SIZES) {
  await test(`maket ${w}x${h}: sozlash va o'yin ekrani skrollsiz, kataklar >= 40px, tugmalar >= 44px (soat bilan)`, async () => {
    const page = await openSetup(w, h);
    let m = await page.evaluate(layoutProbe);
    assert.ok(!m.overflowX && !m.overflowY && !m.docScroll && !m.out, `sozlash ekrani: ${JSON.stringify(m)}`);
    assert.ok(m.btns.every(([bw, bh]) => bw >= 44 && bh >= 44), `sozlash: tugma < 44px: ${JSON.stringify(m.btns)}`);
    await startGame(page, { time: 'blitz3' });
    m = await page.evaluate(layoutProbe);
    assert.ok(!m.overflowX && !m.overflowY && !m.docScroll, `skroll bor: ${JSON.stringify(m)}`);
    assert.ok(!m.out, 'blok ekrandan chiqib ketgan');
    assert.ok(m.sq >= 40, `katak ${m.sq}px < 40`);
    assert.ok(m.btns.every(([bw, bh]) => bw >= 44 && bh >= 44), `tugma < 44px: ${JSON.stringify(m.btns)}`);
    const clk = await page.$$eval('.ch-clock', (e) => e.map((x) => { const r = x.getBoundingClientRect(); return r.right <= innerWidth && r.width > 0; }));
    assert.deepEqual(clk, [true, true], 'soat ko\'rinmayapti');
    await page.close();
  });
}

// ================= SOZLASH EKRANI VA URINISH =================
await test("sozlash ekrani: standart qiymatlar; 'O'yinni boshlash' roppa-rosa bitta onAttemptStart (levelId: null, UUID, modeId pvp)", async () => {
  const p = await openSetup(360, 640);
  assert.equal(await count(p, '.ch-board'), 0);
  assert.equal(await p.$eval('.ch-times .ch-time.is-on strong', (e) => e.textContent), '5+0');
  assert.equal(await p.$eval('.ch-switch', (e) => e.getAttribute('aria-checked')), 'true');
  assert.equal((await log(p, 'start')).length, 0, 'ekran ochilganda urinish boshlanmasligi kerak');
  await p.click('.ch-start');
  await p.waitForSelector('.ch-board');
  const starts = await log(p, 'start');
  assert.equal(starts.length, 1);
  const s = starts[0].p;
  assert.deepEqual(Object.keys(s).sort(), ['attemptId', 'levelId', 'modeId', 'startedAt']);
  assert.equal(s.levelId, null);
  assert.equal(s.modeId, 'pvp');
  assert.match(s.attemptId, UUID_RE);
  assert.ok(!Number.isNaN(Date.parse(s.startedAt)));
  await p.close();
});

await test("ismlar kartalarga o'tadi, bo'sh qoldirilsa standart (Oq/Qora)", async () => {
  const p = await openSetup(360, 640);
  await startGame(p, { time: 'none', names: ['Ali', ''] });
  const names = await p.$$eval('.ch-card .ch-name', (e) => e.map((x) => x.textContent));
  assert.deepEqual(names.sort(), ['Ali', 'Black'].sort());
  await p.close();
});

// ================= SOAT =================
await test("soat: boshlang'ich vaqt, faqat yuruvchi tomon sanaydi, inkrement qo'shiladi, Undo vaqtni qaytaradi", async () => {
  const p = await open(360, 640, { time: 'blitz3' });
  assert.deepEqual(await clocks(p), ['3:00', '3:00']);
  await skew(p, 10000);                      // oq 10 s o'yladi
  await click(p, 'e2'); await click(p, 'e4');
  await sleep(150);
  const [top, bottom] = await clocks(p);     // yuqorida qora (o'zgarmagan), pastda oq: 180 - 10 + 2
  assert.equal(top, '3:00');
  assert.ok(['2:52', '2:51'].includes(bottom), `oq soati ${bottom}`);
  await skew(p, 4000);                        // qora 4 s o'yladi
  const [t2] = await clocks(p);
  await sleep(150);
  assert.ok(['2:56', '2:55'].includes((await clocks(p))[0]), `qora soati ${(await clocks(p))[0]} (oldin ${t2})`);
  await act(p, 'undo');                       // ikkinchi emas, birinchi yurishni emas — oxirgi yurish (e4) qaytadi
  await sleep(150);
  assert.deepEqual(await sans(p), []);
  assert.ok(['3:00', '2:59'].includes((await clocks(p))[1]), `Undo dan keyin oq soati ${(await clocks(p))[1]}`);
  await p.close();
});

await test("cheksiz: soat ko'rinmaydi", async () => {
  const p = await open(360, 640, { time: 'none' });
  assert.equal(await count(p, '.ch-clock'), 0);
  await p.close();
});

await test("timeout: vaqti tugagan tomon yutqazadi; modal, bitta onAttemptEnd (finished/timeout), durationSeconds >= 60", async () => {
  const p = await open(360, 640, { time: 'bullet' });
  await skew(p, 61000);
  await p.waitForSelector('.ch-dialog', { timeout: 3000 });
  assert.equal(await text(p, '.ch-dialog-title'), 'Black wins');
  assert.ok((await text(p, '.ch-chips')).includes('Time out'));
  const ends = await log(p, 'end');
  assert.equal(ends.length, 1);
  const r = ends[0].r;
  assert.equal(r.outcome, 'finished');
  assert.equal(r.reason, 'timeout');
  assert.deepEqual(r.metrics, { moves: 0 });
  assert.ok(r.durationSeconds >= 60 && r.durationSeconds < 70, `durationSeconds ${r.durationSeconds}`);
  assert.equal(r.data.result, '0-1');
  assert.equal(r.data.winner, 'b');
  assert.equal(r.data.timeControl, '1+0');
  assert.equal((await clocks(p))[1], '0:00');
  await sleep(400);
  assert.equal((await log(p, 'end')).length, 1, 'qo\'shimcha end yuborilmasligi kerak');
  await p.close();
});

await test("vkladka yashirinsa: soat va faol vaqt to'xtaydi, qaytganda darhol yutqazilmaydi, 'Davom etish' bilan davom", async () => {
  const p = await open(360, 640, { time: 'bullet' });
  await skew(p, 20000);
  await sleep(150);
  await setHidden(p, true);
  await p.waitForSelector('.ch-dialog');
  assert.ok((await text(p, '.ch-dialog-title')).includes('Paused'));
  const before = await clocks(p);
  await skew(p, 600000);                     // 10 daqiqa fonda
  await setHidden(p, false);                 // qaytdi — qoplama hamon turadi
  await sleep(400);
  assert.equal(await count(p, '.ch-dialog'), 1);
  assert.deepEqual(await clocks(p), before, 'pauzada soat o\'zgargan');
  assert.equal((await log(p, 'end')).length, 0, 'qaytganda mag\'lubiyat bo\'lmasligi kerak');
  assert.equal(await p.$eval('.ch-grid', (g) => g.querySelectorAll('.is-own').length), 0, 'pauzada taxta qotishi kerak');
  await p.click('.ch-dialog .ch-btn');      // Davom etish
  await sleep(300);
  assert.equal(await count(p, '.ch-dialog'), 0);
  assert.equal((await log(p, 'end')).length, 0);
  // endi o'yinni tugatamiz: faol vaqtga 10 daqiqa fon kirmasligi kerak
  await act(p, 'resign'); await p.waitForSelector('.ch-dialog'); await dlg(p, 'White resigns');
  await p.waitForSelector('.ch-dialog .ch-over-icon, .ch-over');
  const r = (await log(p, 'end'))[0].r;
  assert.ok(r.durationSeconds < 45, `durationSeconds ${r.durationSeconds} (fon vaqti kirib qolgan)`);
  assert.ok(r.durationSeconds >= 19, `durationSeconds ${r.durationSeconds}`);
  await p.close();
});

// ================= TUGASH VA URINISH =================
await test("mot: bitta onAttemptEnd (finished/checkmate, moves 4, san, faqat ruxsat etilgan maydonlar); qayta chizish/modal/tugmalar dublikat bermaydi", async () => {
  const p = await open(360, 640);
  await playClicks(p, FOOL);
  await p.waitForSelector('.ch-dialog');
  assert.equal(await text(p, '.ch-dialog-title'), 'Black wins');
  assert.ok((await text(p, '.ch-chips')).includes('Checkmate'));
  assert.equal(await count(p, '.ch-glow'), 1);
  await dlg(p, 'View board');
  await act(p, 'result');                             // natijani qayta ochish
  await p.waitForSelector('.ch-dialog');
  await dlg(p, 'View board');
  await act(p, 'flip');
  await p.evaluate(() => window.__setLang('ru'));
  await sleep(300);
  const ends = await log(p, 'end');
  assert.equal(ends.length, 1, `end ${ends.length} marta yuborildi`);
  const r = ends[0].r;
  assert.deepEqual(Object.keys(r), ['attemptId', 'outcome', 'reason', 'endedAt', 'durationSeconds', 'metrics', 'data']);
  assert.equal(r.attemptId, (await log(p, 'start'))[0].p.attemptId);
  assert.equal(r.outcome, 'finished');
  assert.equal(r.reason, 'checkmate');
  assert.deepEqual(r.metrics, { moves: 4 });
  assert.deepEqual(r.data.san, ['f3', 'e5', 'g4', 'Qh4#']);
  assert.equal(r.data.result, '0-1');
  assert.equal(r.data.playerColor, null);
  assert.ok(Number.isFinite(r.durationSeconds) && r.durationSeconds >= 0);
  assert.equal((await log(p, 'start')).length, 1);
  await p.close();
});

await test("taslim: tomon tanlanadi; reason resign; PvP da outcome finished; g'olib data da", async () => {
  const p = await open(360, 640);
  await playClicks(p, 'e2e4');
  await act(p, 'resign');
  await p.waitForSelector('.ch-dialog');
  assert.equal(await count(p, '.ch-dialog .ch-btn'), 3);
  await dlg(p, 'White resigns');
  await p.waitForFunction(() => document.querySelector('.ch-dialog-title')?.textContent === 'Black wins');
  assert.ok((await text(p, '.ch-chips')).includes('Resignation'));
  const r = (await log(p, 'end'))[0].r;
  assert.equal(r.outcome, 'finished');
  assert.equal(r.reason, 'resign');
  assert.equal(r.data.result, '0-1');
  assert.equal(r.data.winner, 'b');
  assert.equal(r.metrics.moves, 1);
  await p.close();
});

await test("kelishilgan durang: tasdiqlash so'raladi, bekor qilsa davom, rozi bo'lsa agreed_draw", async () => {
  const p = await open(360, 640);
  await act(p, 'draw');
  await p.waitForSelector('.ch-dialog');
  await dlg(p, 'Cancel');
  await p.waitForFunction(() => !document.querySelector('.ch-dialog'));
  assert.equal((await log(p, 'end')).length, 0);
  await act(p, 'draw');
  await dlg(p, 'Yes, draw');
  await p.waitForFunction(() => document.querySelector('.ch-dialog-title')?.textContent === 'Draw');
  assert.ok((await text(p, '.ch-chips')).includes('Draw by agreement'));
  assert.equal((await log(p, 'end'))[0].r.reason, 'agreed_draw');
  await p.close();
});

await test("uch marta takrorlanish: Draw modali, reason repetition, finished", async () => {
  const p = await open(360, 640);
  await playClicks(p, 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8');
  await p.waitForSelector('.ch-dialog');
  assert.equal(await text(p, '.ch-dialog-title'), 'Draw');
  assert.ok((await text(p, '.ch-chips')).includes('Threefold'));
  const ends = await log(p, 'end');
  assert.equal(ends.length, 1);
  assert.equal(ends[0].r.reason, 'repetition');
  await p.close();
});

await test("chiqish (menyu -> Chiqish): tasdiq dialogi; bekor qilinsa hech narsa yuborilmaydi; tasdiqlansa aborted/player_exit va keyin onExit", async () => {
  const p = await open(360, 640);
  await playClicks(p, 'e2e4 e7e5');
  await act(p, 'menu');
  await p.waitForSelector('.ch-dialog');
  await dlg(p, 'Exit');
  await p.waitForFunction(() => document.querySelector('.ch-dialog-title')?.textContent === 'Stop the game?');
  await dlg(p, 'Cancel');
  await sleep(100);
  assert.equal((await log(p, 'end')).length, 0);
  assert.equal(await p.evaluate(() => window.__exits), 0);
  await act(p, 'menu');
  await dlg(p, 'Exit');
  await p.waitForSelector('.ch-dialog [class*="is-primary"]');
  await p.click('.ch-dialog .ch-btn.is-primary');     // To'xtatish
  await sleep(150);
  const all = await p.evaluate(() => window.__log.map((e) => e.type));
  assert.deepEqual(all, ['start', 'end', 'exit'], `tartib: ${all}`);
  const r = (await log(p, 'end'))[0].r;
  assert.equal(r.outcome, 'aborted');
  assert.equal(r.reason, 'player_exit');
  assert.deepEqual(r.metrics, { moves: 2 });
  assert.equal(r.data.result, null);
  await p.close();
});

await test("chiqish: yurish qilinmagan urinishda tasdiqsiz aborted + onExit; o'yin tugagach faqat onExit (ikkinchi end yo'q)", async () => {
  const p = await open(360, 640);
  await act(p, 'menu');
  await dlg(p, 'Exit');
  await sleep(150);
  assert.deepEqual(await p.evaluate(() => window.__log.map((e) => e.type)), ['start', 'end', 'exit']);
  assert.equal((await log(p, 'end'))[0].r.outcome, 'aborted');
  await p.close();
  const q = await open(360, 640);
  await playClicks(q, FOOL);
  await q.waitForSelector('.ch-dialog');
  await dlg(q, 'View board');
  await act(q, 'menu');
  await dlg(q, 'Exit');
  await sleep(150);
  assert.deepEqual(await q.evaluate(() => window.__log.map((e) => e.type)), ['start', 'end', 'exit']);
  assert.equal((await log(q, 'end'))[0].r.outcome, 'finished');
  await q.close();
});

await test("'Qayta o'ynash': yangi UUID, yangi urinish; eski natija bitta; yangi o'yin toza", async () => {
  const p = await open(360, 640);
  await playClicks(p, FOOL);
  await p.waitForSelector('.ch-dialog');
  await p.click('.ch-dialog .ch-btn.is-primary');
  await p.waitForFunction(() => !document.querySelector('.ch-dialog'));
  assert.equal(await count(p, '.ch-piece'), 32);
  assert.deepEqual(await sans(p), []);
  const starts = await log(p, 'start');
  assert.equal(starts.length, 2);
  assert.notEqual(starts[0].p.attemptId, starts[1].p.attemptId);
  assert.equal((await log(p, 'end')).length, 1);
  await playClicks(p, FOOL);
  await p.waitForSelector('.ch-dialog');
  const ends = await log(p, 'end');
  assert.equal(ends.length, 2);
  assert.equal(ends[1].r.attemptId, starts[1].p.attemptId);
  await p.close();
});

await test("faol o'yindan 'Yangi o'yin' (bosh menyu): tasdiq -> aborted; keyin yangi urinish bitta tugallanmagan", async () => {
  const p = await open(360, 640);
  await playClicks(p, 'e2e4');
  await act(p, 'menu');
  await dlg(p, 'New game');
  await p.waitForSelector('.ch-dialog .ch-btn.is-primary');
  await p.click('.ch-dialog .ch-btn.is-primary');
  await p.waitForSelector('.ch-setup');
  assert.equal((await log(p, 'end')).length, 1);
  assert.equal((await log(p, 'end'))[0].r.outcome, 'aborted');
  await p.click('.ch-start');
  await p.waitForSelector('.ch-board');
  const starts = await log(p, 'start');
  assert.equal(starts.length, 2);
  await p.close();
});

// ================= SAQLASH HOLATI =================
await test("saqlash holati: saving/queued/error hech qachon 'Saved' emas; xatoda 'Retry' shu UUID ni qayta yuboradi", async () => {
  const p = await open(360, 640);
  await p.evaluate(() => { window.__saveMode = 'error'; });
  await playClicks(p, FOOL);
  await p.waitForSelector('.ch-save');
  await p.waitForSelector('.ch-save.is-error');
  const t1 = await text(p, '.ch-dialog .ch-save');
  assert.ok(!/Saved/.test(t1), `xato holatda "Saved" ko'rinyapti: ${t1}`);
  assert.ok(t1.includes('Not saved'));
  await p.click('.ch-retry');
  await p.waitForSelector('.ch-save.is-saved');
  const retries = await log(p, 'retry');
  assert.equal(retries.length, 1);
  assert.equal(retries[0].id, (await log(p, 'end'))[0].r.attemptId);
  assert.equal((await log(p, 'end')).length, 1, 'retry yangi end yaratmasligi kerak');
  assert.ok((await text(p, '.ch-dialog .ch-save')).includes('Saved'));
  await p.close();
  const q = await open(360, 640);
  await q.evaluate(() => { window.__saveMode = 'queued'; });
  await playClicks(q, FOOL);
  await q.waitForSelector('.ch-save.is-queued');
  assert.ok(!/Saved/.test(await text(q, '.ch-dialog .ch-save')));
  await q.close();
});

await test("tasdiqlanmagan eski natija yangi o'yin boshlanganda yo'qolmaydi: sozlash ekranida va o'yin tugash oynasida ro'yxat + Retry", async () => {
  const p = await open(360, 640);
  await p.evaluate(() => { window.__saveMode = 'error'; });
  await playClicks(p, FOOL);
  await p.waitForSelector('.ch-save.is-error');
  await dlg(p, 'Main menu');
  await p.waitForSelector('.ch-setup');
  await p.waitForSelector('.ch-pending-row .ch-save.is-error');
  assert.ok((await text(p, '.ch-pending-row')).includes('Black wins'));
  const oldId = (await log(p, 'end'))[0].r.attemptId;
  assert.equal(await p.$eval('.ch-pending-row', (e) => e.dataset.attempt), oldId);
  // yangi o'yin: o'yinchi tugatgach eski natija ro'yxatda hamon turadi
  await p.evaluate(() => { window.__saveMode = 'ok'; });
  await p.click('.ch-start');
  await p.waitForSelector('.ch-board');
  await playClicks(p, FOOL);
  await p.waitForSelector('.ch-dialog .ch-save.is-saved');
  await p.waitForSelector('.ch-others .ch-pending-row .ch-save.is-error');
  await p.click('.ch-others .ch-retry');
  await p.waitForFunction(() => !document.querySelector('.ch-others'));
  assert.equal((await log(p, 'retry'))[0].id, oldId);
  await p.close();
});

// ================= AUTO-FLIP =================
await test("Auto-Flip: har yurishdan keyin yuruvchi tomon pastda; Undo qaytaradi; o'chirilsa aylanmaydi", async () => {
  const p = await open(360, 640, { autoFlip: true });
  assert.equal(await p.$eval('.ch-sq', (e) => e.dataset.sq), 'a8');
  await click(p, 'e2'); await click(p, 'e4');
  await p.waitForFunction(() => document.querySelector('.ch-sq').dataset.sq === 'h1');
  await click(p, 'e7'); await click(p, 'e5');
  await p.waitForFunction(() => document.querySelector('.ch-sq').dataset.sq === 'a8');
  await act(p, 'undo');
  await p.waitForFunction(() => document.querySelector('.ch-sq').dataset.sq === 'h1');
  await p.close();
  const q = await open(360, 640, { autoFlip: false });
  await click(q, 'e2'); await click(q, 'e4');
  await sleep(200);
  assert.equal(await q.$eval('.ch-sq', (e) => e.dataset.sq), 'a8');
  await q.close();
});

// ================= TAXTA (asosiy o'yin) =================
const page = await open(360, 640);

await test("boshlang'ich holat: 32 dona, oq yuradi, undo o'chirilgan", async () => {
  assert.equal(await count(page, '.ch-piece'), 32);
  assert.equal(await count(page, '.ch-card.is-active'), 1);
  assert.equal(await page.$eval('[aria-label="White"]', (e) => e.classList.contains('is-active')), true);
  assert.equal(await page.$eval('[data-act="undo"]', (b) => b.disabled), true);
});

await test('click-to-move: tanlash -> nuqtalar -> yurish', async () => {
  await click(page, 'e2');
  assert.equal(await count(page, '.ch-sq.is-selected'), 1);
  assert.equal(await count(page, '.ch-dot'), 2);
  await click(page, 'e4');
  assert.deepEqual(await sans(page), ['e4']);
  assert.equal(await count(page, '.ch-dot'), 0);
  assert.equal(await count(page, '.ch-sq.is-last'), 2);
});

await test("qora navbati: oq donani tanlab bo'lmaydi", async () => {
  await click(page, 'd2');
  assert.equal(await count(page, '.ch-sq.is-selected'), 0);
});

await test("qayta bosish tanlovni bekor qiladi; boshqa o'z donasini bosish tanlovni almashtiradi", async () => {
  await click(page, 'e7');
  assert.equal(await count(page, '.ch-sq.is-selected'), 1);
  await click(page, 'e7');
  assert.equal(await count(page, '.ch-sq.is-selected'), 0);
  await click(page, 'e7');
  await click(page, 'd7');
  assert.equal(await page.$eval('.ch-sq.is-selected', (e) => e.dataset.sq), 'd7');
  await click(page, 'd7');
});

await test("noqonuniy katak: yurish yo'q, tanlov tozalanadi", async () => {
  await click(page, 'e7');
  await click(page, 'e3');
  assert.deepEqual(await sans(page), ['e4']);
  assert.equal(await count(page, '.ch-sq.is-selected'), 0);
});

await test('drag & drop (sichqoncha): d7 -> d5', async () => {
  await drag(page, 'd7', 'd5');
  assert.deepEqual(await sans(page), ['e4', 'd5']);
  assert.equal(await count(page, '.ch-ghost'), 0);
});

await test("drag noqonuniy katakka tashlansa — yurish yo'q", async () => {
  await drag(page, 'g1', 'g5');
  assert.deepEqual(await sans(page), ['e4', 'd5']);
});

await test("urish: halqa ko'rsatiladi va exd5 bajariladi, urilgan dona kartada", async () => {
  await click(page, 'e4');
  assert.equal(await count(page, '.ch-ring'), 1);
  await click(page, 'd5');
  assert.deepEqual(await sans(page), ['e4', 'd5', 'exd5']);
  assert.equal(await count(page, '.ch-piece'), 31);
  assert.ok((await text(page, '[aria-label="White"] .ch-adv')).includes('+1'));
});

await test('undo: oxirgi yarim yurishni qaytaradi', async () => {
  const before = await count(page, '.ch-piece');
  await act(page, 'undo');
  assert.deepEqual(await sans(page), ['e4', 'd5']);
  assert.equal(await count(page, '.ch-piece'), before + 1);
});

await test('flip: taxta aylanadi (h1 chap-yuqorida), yana bosilsa qaytadi', async () => {
  await act(page, 'flip');
  assert.equal(await page.$eval('.ch-sq', (e) => e.dataset.sq), 'h1');
  await act(page, 'flip');
  assert.equal(await page.$eval('.ch-sq', (e) => e.dataset.sq), 'a8');
});

await test('klaviatura: strelkalar + Enter bilan yurish (oq e4 -> e5)', async () => {
  await page.focus('[data-sq="e4"]');
  await page.keyboard.press('Enter');
  assert.equal(await page.$eval('.ch-sq.is-selected', (e) => e.dataset.sq), 'e4');
  await page.keyboard.press('ArrowUp');
  await page.waitForFunction(() => document.activeElement && document.activeElement.dataset.sq === 'e5');   // fokus rAF da ko'chadi
  await page.keyboard.press('Enter');
  assert.deepEqual(await sans(page), ['e4', 'd5', 'e5']);
});

await test("lang prop o'zgarsa partiya qayta boshlanmaydi va urinish qayta boshlanmaydi (qoida 10), matnlar yangilanadi", async () => {
  await page.evaluate(() => window.__setLang('ru'));
  await page.waitForFunction(() => document.querySelector('[data-act="menu"] span').textContent === 'Меню');
  assert.deepEqual(await sans(page), ['e4', 'd5', 'e5']);
  await page.evaluate(() => window.__setLang('uz'));
  await page.waitForFunction(() => document.querySelector('[data-act="menu"] span').textContent === 'Menyu');
  assert.deepEqual(await sans(page), ['e4', 'd5', 'e5']);
  await page.evaluate(() => window.__setLang('en'));
  assert.equal((await log(page, 'start')).length, 1);
  assert.equal((await log(page, 'end')).length, 0);
});

await test('menyu: mavzu almashadi, Esc yopadi, fokus qaytadi', async () => {
  await act(page, 'menu');
  await page.waitForSelector('.ch-dialog');
  assert.equal(await count(page, '.theme-royal'), 1);                 // standart taxta — binafsha (royal)
  await page.click('.ch-theme:nth-child(3)');
  assert.equal(await count(page, '.theme-marble'), 1);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('.ch-dialog'));
  assert.equal(await page.evaluate(() => document.activeElement.dataset.act), 'menu');
  await act(page, 'menu');
  await page.click('.ch-theme:nth-child(1)');
  await page.keyboard.press('Escape');
  assert.equal(await count(page, '.theme-royal'), 1);
});
await page.close();

// ================= PROMOTION / TOUCH =================
await test('promotion: axb8 -> 4 dona, hech biri oldindan tanlanmagan, Esc bekor qiladi, tanlov yurish qiladi', async () => {
  const p = await open(360, 640);
  await playClicks(p, 'a2a4 b7b5 a4b5 a7a6 b5a6 e7e6 a6a7 e6e5');
  await click(p, 'a7');
  await click(p, 'b8');
  await p.waitForSelector('.ch-promo');
  assert.equal(await count(p, '.ch-promo-btn'), 4);
  assert.deepEqual(await p.$$eval('.ch-promo-btn', (b) => b.map((x) => x.getAttribute('aria-label'))), ['Queen', 'Rook', 'Bishop', 'Knight']);
  const box = await p.evaluate(() => {
    const f = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
    return { r: f(document.querySelector('.ch-promo')), b: f(document.querySelector('.ch-board')), btn: document.querySelector('.ch-promo-btn').getBoundingClientRect().height };
  });
  assert.ok(box.btn >= 44, 'promotion tugmasi < 44px');
  assert.ok(box.r[0] >= box.b[0] - 1 && box.r[2] <= box.b[2] + 1 && box.r[1] >= box.b[1] - 1 && box.r[3] <= box.b[3] + 1, 'promotion taxtadan chiqib ketgan');
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('.ch-promo'));
  assert.equal((await sans(p)).length, 8);
  await click(p, 'a7');
  await click(p, 'b8');
  await p.waitForSelector('.ch-promo');
  await p.click('.ch-promo-btn:nth-child(4)');   // Ot
  assert.equal((await sans(p)).pop(), 'axb8=N');
  await p.close();
});

await test("touch: bosib-yurish va sudrash (barmoq), touch-action: none; sozlash ekrani ham touch bilan", async () => {
  const p = await openSetup(360, 640, { touch: true });
  await p.tap('.ch-times .ch-time:nth-child(5)');
  await p.tap('.ch-start');
  await p.waitForSelector('.ch-board');
  await settle(p);
  const tap = async (sq) => { const [x, y] = await center(p, sq); await p.touchscreen.tap(x, y); };
  await tap('e2'); await tap('e4');
  assert.deepEqual(await sans(p), ['e4']);
  const [x1, y1] = await center(p, 'd7');
  const [x2, y2] = await center(p, 'd5');
  const lift = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.ch-sq')).width) * 0.55);
  const h = await p.touchscreen.touchStart(x1, y1);
  await h.move((x1 + x2) / 2, (y1 + y2) / 2 + lift);
  await h.move(x2, y2 + lift);
  await h.end();
  assert.deepEqual(await sans(p), ['e4', 'd5']);
  assert.equal(await p.$eval('.ch-grid', (g) => getComputedStyle(g).touchAction), 'none');
  await p.close();
});

// ================= KOMPYUTERGA QARSHI (PvPC) =================
await test("PvPC sozlash: rejim tanlagich, 3 daraja, 3 rang; ismlar va Auto-Flip yo'q", async () => {
  const p = await openSetup(360, 640);
  await p.click('.ch-seg-btn:nth-child(2)');
  assert.equal(await count(p, '[data-level]'), 3);
  assert.equal(await count(p, '[data-color]'), 3);
  assert.equal(await count(p, '.ch-input'), 0);
  assert.equal(await count(p, '.ch-switch'), 0);
  const m = await p.evaluate(layoutProbe);
  assert.ok(!m.overflowX && !m.docScroll, 'PvPC sozlash ekrani gorizontal skroll');
  assert.ok(m.btns.every(([bw, bh]) => bw >= 44 && bh >= 44), `tugma < 44px: ${JSON.stringify(m.btns)}`);
  await p.click('.ch-seg-btn:nth-child(1)');
  assert.equal(await count(p, '.ch-input'), 2);
  await p.close();
});

await test("PvPC Easy (oq): modeId easy; kompyuter o'ylayotganda 'O'ylamoqda' chipi va taxta qotgan; keyin javob beradi, taxta ochiladi", async () => {
  const p = await openPvc(360, 640, { level: 'easy', color: 'w' });
  const start = (await log(p, 'start'))[0].p;
  assert.equal(start.modeId, 'easy');
  assert.equal(start.levelId, null);
  assert.equal(await count(p, '.ch-card.is-ai'), 1);
  assert.ok((await text(p, '.ch-card.is-ai')).includes('Easy'));
  await click(p, 'e2'); await click(p, 'e4');
  await p.waitForSelector('.ch-card.is-ai .ch-chip.think', { timeout: 2000 });
  assert.equal(await count(p, '.is-own'), 0, 'kompyuter yurayotganda taxta qotishi kerak');
  assert.equal(await count(p, '.ch-sq.is-selected'), 0);
  await waitMoves(p, 2);
  await p.waitForFunction(() => !document.querySelector('.ch-chip.think') && document.querySelectorAll('.is-own').length > 0);
  assert.equal((await sans(p)).length, 2);
  assert.equal(await p.$eval('.ch-card.is-ai', (e) => e.classList.contains('is-active')), false);
  await p.close();
});

await test("PvPC: harakatlar paneli (Orqaga, Maslahat, Burish, Taslim, Menyu) — Durang yo'q; taslim -> failure, data.playerColor, reason resign", async () => {
  const p = await openPvc(360, 640, { level: 'easy', color: 'w' });
  assert.deepEqual(await p.$$eval('[data-act]', (b) => b.map((x) => x.dataset.act)), ['undo', 'hint', 'flip', 'resign', 'menu']);
  await act(p, 'resign');
  await p.waitForSelector('.ch-dialog');
  assert.ok((await text(p, '.ch-dialog-title')).includes('Resign?'));
  await dlg(p, 'Cancel');
  await sleep(100);
  assert.equal((await log(p, 'end')).length, 0);
  await act(p, 'resign');
  await dlg(p, 'Resign');
  await p.waitForFunction(() => document.querySelector('.ch-dialog-title')?.textContent === 'Computer wins');
  const ends = await log(p, 'end');
  assert.equal(ends.length, 1);
  assert.equal(ends[0].r.outcome, 'failure');
  assert.equal(ends[0].r.reason, 'resign');
  assert.equal(ends[0].r.data.playerColor, 'w');
  assert.equal(ends[0].r.data.result, '0-1');
  await p.close();
});

await test("PvPC: odam qora tanlasa kompyuter (oq) birinchi yuradi, taxta qora pastda aylangan", async () => {
  const p = await openPvc(360, 640, { level: 'easy', color: 'b' });
  assert.equal(await p.$eval('.ch-sq', (e) => e.dataset.sq), 'h1');
  assert.equal(await p.$eval('.ch-card.is-ai', (e) => e.classList.contains('is-active')), true);
  await waitMoves(p, 1);
  await p.waitForFunction(() => document.querySelectorAll('.is-own').length > 0);
  assert.equal((await sans(p)).length, 1);
  // endi qora yuradi: oq dona tanlanmaydi, qora tanlanadi
  await click(p, 'e7');
  assert.equal(await count(p, '.ch-sq.is-selected'), 1);
  await p.close();
});

await test("PvPC tasodifiy rang: ikki natijadan biri izchil (kompyuter oq bo'lsa birinchi yurish qiladi)", async () => {
  const p = await openPvc(360, 640, { level: 'easy', color: 'r' });
  const flipped = (await p.$eval('.ch-sq', (e) => e.dataset.sq)) === 'h1';
  if (flipped) { await waitMoves(p, 1); assert.equal((await sans(p)).length, 1); }
  else { await sleep(300); assert.equal((await sans(p)).length, 0); assert.equal(await p.$eval('[aria-label="You"]', (e) => e.classList.contains('is-active')), true); }
  await p.close();
});

await test("PvPC Normal: modeId normal, javob beradi; o'ylash vaqtida sahifa qotmaydi (rAF oralig'i < 150 ms)", async () => {
  const p = await openPvc(360, 640, { level: 'normal', color: 'b' });   // kompyuter darhol o'ylaydi
  assert.equal((await log(p, 'start'))[0].p.modeId, 'normal');
  await p.evaluate(() => {
    window.__gap = 0;
    let last = performance.now();
    const loop = () => { const n = performance.now(); window.__gap = Math.max(window.__gap, n - last); last = n; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });
  await waitMoves(p, 1, 8000);
  await p.waitForFunction(() => document.querySelectorAll('.is-own').length > 0);
  await playClicks(p, 'e7e5');
  await waitMoves(p, 3, 8000);
  const gap = await p.evaluate(() => window.__gap);
  assert.ok(gap < 150, `eng uzun kadr oralig'i ${gap.toFixed(0)} ms`);
  await p.close();
});

await test("PvPC: vkladka yashirinsa kompyuter qidiruvi to'xtaydi (yurish qilmaydi), qaytib 'Davom etish' bosilsa davom etadi", async () => {
  const p = await openPvc(360, 640, { level: 'normal', color: 'b' });
  await setHidden(p, true);
  await sleep(1500);                         // kompyuter kechikishi (500-900 ms) dan uzoqroq
  assert.equal((await sans(p)).length, 0, 'yashirin vkladkada kompyuter yurmasligi kerak');
  await setHidden(p, false);
  await p.click('.ch-dialog .ch-btn');       // Davom etish
  await waitMoves(p, 1, 8000);
  assert.equal((await log(p, 'end')).length, 0);
  await p.close();
});

await test("PvPC: kompyuter o'ylayotganda chiqish — aborted + player_exit, keyin onExit; keyin xato/yurish yo'q", async () => {
  const p = await openPvc(360, 640, { level: 'normal', color: 'b' });
  await act(p, 'menu');
  await dlg(p, 'Exit');
  await sleep(1500);
  assert.deepEqual(await p.evaluate(() => window.__log.map((e) => e.type)), ['start', 'end', 'exit']);
  const r = (await log(p, 'end'))[0].r;
  assert.equal(r.outcome, 'aborted');
  assert.equal(r.reason, 'player_exit');
  assert.deepEqual(r.metrics, { moves: 0 });
  await p.close();
});

await test("PvPC: Easy bilan bir necha yurish almashinuvi; natija yuborilmaydi, urinish bitta", async () => {
  const p = await openPvc(360, 640, { level: 'easy', color: 'w' });
  const plan = ['e2e4', 'g1f3', 'f1c4', 'e1g1'];
  let n = 0;
  for (const mv of plan) {
    const before = (await sans(p)).length;
    const [from, to] = [mv.slice(0, 2), mv.slice(2)];
    await p.waitForFunction(() => document.querySelectorAll('.is-own').length > 0, { timeout: 6000 });
    if (!(await p.evaluate((f) => { const e = document.querySelector(`[data-sq="${f}"]`); return e && e.classList.contains('is-own'); }, from))) break;   // kompyuter yo'lni to'sgan bo'lishi mumkin
    await click(p, from);
    const legal = await count(p, '.ch-dot, .ch-ring');
    if (!legal) break;
    await click(p, to);
    if ((await sans(p)).length === before) break;       // noqonuniy bo'lib qoldi (tasodifiy javob) — to'xtatamiz
    await waitMoves(p, before + 2, 8000);
    n++;
  }
  assert.ok(n >= 1, 'hech bo\'lmaganda bitta yurish juftligi o\'ynalishi kerak');
  assert.equal((await log(p, 'start')).length, 1);
  assert.equal((await log(p, 'end')).length, 0);
  await p.close();
});

await test("PvPC Hard: modeId hard; kitobdan birinchi yurish; keyin har javob <= 3.5 s va sahifa qotmaydi (rAF oralig'i < 150 ms)", async () => {
  const p = await openPvc(360, 640, { level: 'hard', color: 'b' });
  assert.equal((await log(p, 'start'))[0].p.modeId, 'hard');
  assert.ok((await text(p, '.ch-card.is-ai')).includes('Hard'));
  await p.evaluate(() => {
    window.__gap = 0;
    let last = performance.now();
    const loop = () => { const n = performance.now(); window.__gap = Math.max(window.__gap, n - last); last = n; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });
  await waitMoves(p, 1, 8000);                              // kitob: 700-1200 ms
  await p.waitForFunction(() => document.querySelectorAll('.is-own').length > 0);
  // kitobdan chiqish uchun g'alati yurishlar; har javob vaqtini o'lchaymiz
  let worst = 0;
  for (const mv of ['a7a6', 'h7h6', 'b7b6']) {
    const before = (await sans(p)).length;
    const t0 = Date.now();
    await click(p, mv.slice(0, 2)); await click(p, mv.slice(2));
    if ((await sans(p)).length === before) break;          // yurish noqonuniy bo'lib qoldi (kompyuter yo'lni to'sgan)
    await waitMoves(p, before + 2, 8000);
    worst = Math.max(worst, Date.now() - t0);
    await p.waitForFunction(() => document.querySelectorAll('.is-own').length > 0);
  }
  assert.ok(worst <= 3500, `kompyuter javobi ${worst} ms`);
  const gap = await p.evaluate(() => window.__gap);
  assert.ok(gap < 150, `eng uzun kadr oralig'i ${gap.toFixed(0)} ms`);
  await p.close();
});

// ================= UNDO VA MASLAHAT (PvPC) =================
const disabled = (page, id) => page.$eval(`[data-act="${id}"]`, (b) => b.disabled);

await test("PvPC Orqaga: 2 yarim yurishni qaytaradi (kompyuterniki va o'zimiznikini), tugma yurishdan oldin o'chiq, qaytgach kompyuter qayta yurmaydi", async () => {
  const p = await openPvc(360, 640, { level: 'easy', color: 'w' });
  assert.equal(await disabled(p, 'undo'), true);
  await click(p, 'e2'); await click(p, 'e4');
  await waitMoves(p, 2);
  await p.waitForFunction(() => document.querySelectorAll('.is-own').length > 0);
  assert.equal(await disabled(p, 'undo'), false);
  await act(p, 'undo');
  assert.deepEqual(await sans(p), []);
  assert.equal(await count(p, '.ch-piece'), 32);
  assert.equal(await disabled(p, 'undo'), true);
  await sleep(1500);                                   // kompyuter qayta yurmasligi kerak
  assert.deepEqual(await sans(p), []);
  assert.equal(await p.$eval('[aria-label="You"]', (e) => e.classList.contains('is-active')), true);
  await click(p, 'd2'); await click(p, 'd4');          // qayta o'ynash mumkin
  await waitMoves(p, 2);
  assert.equal((await log(p, 'start')).length, 1);
  assert.equal((await log(p, 'end')).length, 0);
  await p.close();
});

await test("PvPC Orqaga/Maslahat: kompyuter o'ylayotganda bloklangan (tugma o'chiq)", async () => {
  const p = await openPvc(360, 640, { level: 'easy', color: 'w' });
  await click(p, 'e2'); await click(p, 'e4');
  await p.waitForSelector('.ch-card.is-ai .ch-chip.think', { timeout: 2000 });
  assert.equal(await disabled(p, 'undo'), true);
  assert.equal(await disabled(p, 'hint'), true);
  await p.evaluate(() => document.querySelector('[data-act="hint"]').click());   // disabled bo'lsa ham bosishga urinish
  await sleep(100);
  assert.equal(await count(p, '.ch-hint'), 0);
  await waitMoves(p, 2);
  await p.close();
});

await test("PvPC qora: kompyuterning ochilish yurishini qaytarib bo'lmaydi; 3 yarim yurishdan keyin Orqaga 1 yarim yurishga qaytaradi", async () => {
  const p = await openPvc(360, 640, { level: 'easy', color: 'b' });
  await waitMoves(p, 1);
  await p.waitForFunction(() => document.querySelectorAll('.is-own').length > 0);
  assert.equal(await disabled(p, 'undo'), true, 'ochilish yurishini qaytarib bo\'lmaydi');
  await click(p, 'a7'); await click(p, 'a6');
  await waitMoves(p, 3);
  await p.waitForFunction(() => document.querySelectorAll('.is-own').length > 0);
  assert.equal(await disabled(p, 'undo'), false);
  await act(p, 'undo');
  assert.equal((await sans(p)).length, 1);
  assert.equal(await disabled(p, 'undo'), true);
  await p.close();
});

await test("PvPC Orqaga soatni qaytaradi (3+2: sarflangan vaqt va inkrement qaytariladi)", async () => {
  const p = await openPvc(360, 640, { level: 'easy', color: 'w', time: 'blitz3' });
  await skew(p, 10000);
  await click(p, 'e2'); await click(p, 'e4');
  await waitMoves(p, 2);
  await p.waitForFunction(() => document.querySelectorAll('.is-own').length > 0);
  await act(p, 'undo');
  await sleep(200);
  const white = (await clocks(p))[1];                  // pastda — oq (odam)
  assert.ok(['3:00', '2:59', '2:58'].includes(white), `oq soati ${white}`);
  await p.close();
});

await test("Maslahat: strelka (legal yurish) chiqadi, hisoblash vaqtida taxta va tugmalar qotadi, 3 s dan keyin yoki yurishda o'chadi", async () => {
  const p = await openPvc(360, 640, { level: 'easy', color: 'w' });
  await click(p, 'a2'); await click(p, 'a3');          // kitobdan tashqari: qidiruv haqiqatan ishlaydi
  await waitMoves(p, 2);
  await p.waitForFunction(() => document.querySelectorAll('.is-own').length > 0);
  // Bosish va tekshiruv bitta sinxron blokda: qidiruv hali yurmagan, holat deterministik
  const frozen = await p.evaluate(async () => {
    document.querySelector('[data-act="hint"]').click();
    await new Promise((r) => setTimeout(r, 0));          // React yangilanishi; qidiruv (>= 300 ms) hali tugamagan
    return { hint: document.querySelector('[data-act="hint"]').disabled, undo: document.querySelector('[data-act="undo"]').disabled, own: document.querySelectorAll('.is-own').length };
  });
  assert.deepEqual(frozen, { hint: true, undo: true, own: 0 }, 'hisoblash vaqtida tugmalar o\'chiq va taxta qotadi');
  await p.waitForSelector('.ch-hint', { timeout: 4000 });
  const h = await p.$eval('.ch-hint', (e) => ({ from: e.dataset.from, to: e.dataset.to, label: e.getAttribute('aria-label') }));
  assert.equal(await count(p, '.ch-sq.is-hint'), 2);
  assert.ok(h.label.includes(h.from) && h.label.includes(h.to));
  assert.equal(await p.$eval(`[data-sq="${h.from}"]`, (e) => e.classList.contains('is-own')), true, 'strelka o\'z donamizdan boshlanishi kerak');
  assert.equal(await disabled(p, 'hint'), false);
  assert.equal(await count(p, '.is-own') > 0, true);
  await click(p, h.from); await click(p, h.to);        // tavsiya qilingan yurish legal bo'lishi kerak
  await p.waitForFunction(() => !document.querySelector('.ch-hint'));
  await waitMoves(p, 4, 8000);
  assert.equal((await sans(p)).length >= 4, true);
  await p.close();
  const q = await openPvc(360, 640, { level: 'easy', color: 'w' });
  await act(q, 'hint');
  await q.waitForSelector('.ch-hint', { timeout: 4000 });
  await sleep(3400);                                   // o'z-o'zidan o'chadi
  assert.equal(await count(q, '.ch-hint'), 0);
  await q.close();
});

await test("Maslahat: pauzada va chiqishda bekor qilinadi (xato/yurish yo'q); PvP da Maslahat tugmasi yo'q", async () => {
  const p = await openPvc(360, 640, { level: 'easy', color: 'w' });
  await click(p, 'a2'); await click(p, 'a3');
  await waitMoves(p, 2);
  await p.waitForFunction(() => document.querySelectorAll('.is-own').length > 0);
  await act(p, 'hint');
  await setHidden(p, true);
  await p.waitForSelector('.ch-dialog');
  await sleep(1200);
  assert.equal(await count(p, '.ch-hint'), 0, 'pauzada strelka chiqmasligi kerak');
  await setHidden(p, false);
  await p.click('.ch-dialog .ch-btn');
  await sleep(200);
  assert.equal(await disabled(p, 'hint'), false, 'pauzadan keyin Maslahat qayta ishlashi kerak');
  await p.close();
  const q = await open(360, 640);
  assert.deepEqual(await q.$$eval('[data-act]', (b) => b.map((x) => x.dataset.act)), ['undo', 'flip', 'draw', 'resign', 'menu']);
  await q.close();
});

// ================= 8-BOSQICH: tovush, animatsiya, mascot, yordam, ko'rib chiqish, saqlash =================
const osc = (page) => page.evaluate(() => window.__osc);

await test("tovush: kontekst faqat birinchi bosishdan keyin yaratiladi; yurish, urish, mot (yakun) ovozlari; Menyudan o'chirilsa jim", async () => {
  const p = await openSetup(360, 640);
  assert.equal(await p.evaluate(() => window.__ctx), 0, 'kontekst bosishdan oldin yaratilmasligi kerak');
  await startGame(p, { time: 'none', autoFlip: false });
  assert.equal(await p.evaluate(() => window.__ctx), 1);
  const base = await osc(p);
  await click(p, 'e2'); await click(p, 'e4');
  assert.equal((await osc(p)) - base, 2, 'oddiy yurish: 2 ovoz');
  await click(p, 'd7'); await click(p, 'd5');
  const b2 = await osc(p);
  await click(p, 'e4'); await click(p, 'd5');
  assert.equal((await osc(p)) - b2, 2, 'urish: 2 ovoz');
  await act(p, 'menu');
  await p.click('[data-setting="sound"]');
  assert.equal(await p.$eval('[data-setting="sound"]', (e) => e.getAttribute('aria-checked')), 'false');
  await p.keyboard.press('Escape');
  const b3 = await osc(p);
  await click(p, 'e7'); await click(p, 'e6');
  assert.equal((await osc(p)) - b3, 0, 'o\'chirilgan ovoz chalinmasligi kerak');
  await p.close();
  const q = await open(360, 640);
  await playClicks(q, 'f2f3 e7e5 g2g4');
  const b4 = await osc(q);
  await click(q, 'd8'); await click(q, 'h4');          // mot -> yakun ovozi (win: 4 nota), yurish ovozi emas
  await q.waitForSelector('.ch-dialog');
  assert.equal((await osc(q)) - b4, 4, 'mot: faqat g\'alaba ovozi');
  await q.close();
});

await test("tovush: sozlash ekranidagi Sozlamalar (gear) dan o'chirilsa o'yinda jim; AudioContext buzuq bo'lsa o'yin ishlaydi", async () => {
  const p = await openSetup(360, 640);
  await p.click('[data-setup="settings"]');
  await p.waitForSelector('.ch-dialog');
  assert.equal(await count(p, '.ch-dialog [data-setting="sound"]'), 1);
  assert.equal(await count(p, '.ch-dialog .ch-btn'), 1, 'sozlash ekranidagi dialogda o\'yin tugmalari yo\'q (faqat Yopish)');
  await p.click('[data-setting="sound"]');
  await p.keyboard.press('Escape');
  await startGame(p, { time: 'none' });
  await click(p, 'e2'); await click(p, 'e4');
  assert.equal(await osc(p), 0);
  await p.close();
  const q = await open(360, 640, { audioFail: true });
  await playClicks(q, 'e2e4 e7e5');
  assert.deepEqual(await sans(q), ['e4', 'e5']);
  await q.close();
});

await test("animatsiya: yurishda dona siljiydi (WAAPI) va tugaydi; sudrash va reduced-motion da yo'q; rokirovkada rux ham siljiydi", async () => {
  const p = await open(360, 640);
  const anims = () => p.evaluate(() => window.__anim.slice());
  await click(p, 'e2'); await click(p, 'e4');
  assert.deepEqual(await anims(), ['e4']);
  await sleep(350);
  assert.equal(await p.evaluate(() => document.querySelector('[data-sq="e4"] .ch-piece').getAnimations().length), 0, 'animatsiya tugashi kerak');
  assert.equal(await p.evaluate(() => document.querySelector('[data-sq="e4"] .ch-piece').style.zIndex), '', 'z-index tiklanishi kerak');
  await p.evaluate(() => { window.__anim.length = 0; });
  await drag(p, 'e7', 'e5');
  assert.deepEqual(await anims(), [], 'sudralgan dona animatsiyasiz');
  await playClicks(p, 'g1f3 b8c6 f1c4 g8f6');
  await p.evaluate(() => { window.__anim.length = 0; });
  await click(p, 'e1'); await click(p, 'g1');
  assert.deepEqual((await anims()).sort(), ['f1', 'g1'], 'rokirovka: shoh (g1) va rux (f1)');
  await p.close();
  const q = await open(360, 640, { reduceMotion: true });
  await click(q, 'e2'); await click(q, 'e4');
  assert.deepEqual(await q.evaluate(() => window.__anim.slice()), []);
  await q.close();
});

await test("mascot: sozlashda wave, kompyuter kartasida idle/think, natija oynasida reaksiya (g'alaba success, mag'lubiyat retry, durang explain)", async () => {
  const p = await openSetup(360, 640);
  assert.equal(await p.$eval('.ch-setup-mascot', (e) => e.dataset.pose), 'wave');
  assert.ok(await p.$eval('.ch-setup-mascot', (e) => e.naturalWidth > 0), 'mascot rasmi yuklanmagan');
  assert.ok(await p.$eval('.ch-logo-badge img', (e) => e.naturalWidth > 0), 'logo yuklanmagan');
  await startPvc(p, { level: 'easy', color: 'w' });
  assert.equal(await p.$eval('.ch-card.is-ai .ch-mascot', (e) => e.dataset.pose), 'idle');
  await click(p, 'e2'); await click(p, 'e4');
  await p.waitForSelector('.ch-card.is-ai .ch-mascot[data-pose="think"]', { timeout: 2000 });
  await waitMoves(p, 2);
  await p.waitForSelector('.ch-card.is-ai .ch-mascot[data-pose="idle"]');
  await act(p, 'resign'); await dlg(p, 'Resign');
  await p.waitForSelector('.ch-over-mascot');
  assert.equal(await p.$eval('.ch-over-mascot', (e) => e.dataset.pose), 'retry');
  await p.close();
  const w = await open(360, 640);
  await playClicks(w, FOOL);
  await w.waitForSelector('.ch-over-mascot');
  assert.equal(await w.$eval('.ch-over-mascot', (e) => e.dataset.pose), 'success');
  await w.close();
  const d = await open(360, 640);
  await act(d, 'draw'); await dlg(d, 'Yes, draw');
  await d.waitForSelector('.ch-over-mascot');
  assert.equal(await d.$eval('.ch-over-mascot', (e) => e.dataset.pose), 'explain');
  await d.close();
});

await test("yo'riqnoma: info tugmasi dialog ochadi (6 band), Esc yopadi, uz/ru/en matnlari, kichik ekranda ham ekranga sig'adi", async () => {
  for (const [lang, word] of [['en', 'How to play'], ['uz', 'Qanday o\'ynash'], ['ru', 'Как играть']]) {
    const p = await openSetup(360, 560, { lang });
    await p.click('[data-setup="help"]');
    await p.waitForSelector('.ch-help');
    assert.equal(await count(p, '.ch-help-list li'), 6);
    assert.ok((await text(p, '.ch-help .ch-dialog-title')).includes(word));
    const r = await p.evaluate(() => { const b = document.querySelector('.ch-help').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; });
    assert.ok(r[0] >= 0 && r[1] >= 0 && r[2] <= 360 && r[3] <= 560, `dialog ekrandan chiqib ketgan ${r}`);
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.querySelector('.ch-help'));
    await p.close();
  }
});

await test("taxtani ko'rish: tugagach Oldin/Keyin va yurishlar ro'yxati bo'yicha pozitsiyalar; chegarada tugmalar o'chiq; Natija qayta ochadi", async () => {
  const p = await open(360, 640);
  await playClicks(p, FOOL);
  await p.waitForSelector('.ch-dialog');
  await dlg(p, 'View board');
  await p.waitForFunction(() => !document.querySelector('.ch-dialog'));
  assert.deepEqual(await p.$$eval('[data-act]', (b) => b.map((x) => x.dataset.act)), ['prev', 'next', 'flip', 'result', 'again', 'menu']);
  assert.equal(await disabled(p, 'next'), true);
  assert.equal(await disabled(p, 'prev'), false);
  assert.equal(await count(p, '.ch-glow'), 1, 'oxirgi pozitsiyada mot nuri');
  await act(p, 'prev');                                // Qh4 dan oldin
  assert.equal(await count(p, '[data-sq="h4"] .ch-piece'), 0);
  assert.equal(await count(p, '[data-sq="d8"] .ch-piece'), 1);
  assert.equal(await count(p, '.ch-glow'), 0);
  assert.equal(await p.$eval('.ch-move.is-current', (e) => e.textContent), 'g4');
  await p.click('[data-ply="1"]');                     // faqat f3
  assert.equal(await count(p, '[data-sq="f3"] .ch-piece'), 1);
  assert.equal(await count(p, '[data-sq="e5"] .ch-piece'), 0);
  assert.equal(await p.$eval('.ch-move.is-current', (e) => e.textContent), 'f3');
  await act(p, 'prev');                                // boshlang'ich
  assert.equal(await count(p, '.ch-piece'), 32);
  assert.equal(await count(p, '.ch-sq.is-last'), 0);
  assert.equal(await disabled(p, 'prev'), true);
  await act(p, 'next');
  assert.equal(await count(p, '[data-sq="f3"] .ch-piece'), 1);
  await click(p, 'a2');                                // ko'rish rejimida taxta qotgan
  assert.equal(await count(p, '.ch-sq.is-selected'), 0);
  assert.equal((await log(p, 'end')).length, 1, 'ko\'rib chiqish yangi natija yubormasligi kerak');
  await act(p, 'result');
  await p.waitForSelector('.ch-dialog');
  await dlg(p, 'View board');
  assert.equal(await count(p, '.ch-glow'), 1, 'Natija qayta ochilgach oxirgi pozitsiyaga qaytadi');
  await p.close();
});

await test("boshlash xatosi o'yin davomida ko'rinadi (natija hali yuborilmagan bo'lsa ham); 'Qayta yuborish' shu urinishni qayta yuboradi", async () => {
  const p = await openSetup(360, 640);
  await p.evaluate(() => { window.__saveMode = 'error'; });
  await startGame(p, { time: 'none' });
  await p.waitForSelector('.ch-toast .ch-save.is-error');
  assert.ok((await text(p, '.ch-toast')).includes('Game start was not saved'));
  assert.ok(!/Saved/.test(await text(p, '.ch-toast')));
  await p.click('.ch-toast .ch-retry');
  await p.waitForFunction(() => !document.querySelector('.ch-toast'));
  const retries = await log(p, 'retry');
  assert.equal(retries.length, 1);
  assert.equal(retries[0].id, (await log(p, 'start'))[0].p.attemptId);
  await p.close();
});

// ================= KIRISH EKRANI DIZAYNI VA MAVZU =================
await test("kirish ekrani (desktop 1280x720, 1920x1080, 1024x600): ikkala rejimda skrollsiz, ikkita katta rejim kartasi, keng maket", async () => {
  for (const [w, h] of [[1280, 720], [1920, 1080], [1024, 600]]) {
    const p = await openSetup(w, h);
    for (const mode of ['pvp', 'pvc']) {
      await p.click(`[data-mode="${mode}"]`);
      await settle(p);
      const m = await p.evaluate(() => {
        const e = document.querySelector('.ch-setup');
        const cards = [...document.querySelectorAll('.ch-seg-btn')].map((c) => { const r = c.getBoundingClientRect(); return [r.width, r.height]; });
        const panel = document.querySelector('.ch-panel').getBoundingClientRect();
        const start = document.querySelector('.ch-start').getBoundingClientRect();
        return { scroll: e.scrollHeight - e.clientHeight, cards, wide: e.classList.contains('is-wide'), panelBottom: panel.bottom, startInPanel: start.left >= panel.left && start.right <= panel.right && start.top >= panel.top && start.bottom <= panel.bottom };
      });
      assert.equal(m.scroll, 0, `${w}x${h} ${mode}: skroll bor (${m.scroll}px)`);
      assert.ok(m.wide && m.startInPanel, `${w}x${h}: keng maket / boshlash tugmasi panelda emas`);
      assert.ok(m.cards.length === 2 && m.cards.every(([cw, ch]) => cw > w * 0.3 && ch >= 100), `kartalar kichik: ${JSON.stringify(m.cards)}`);
      assert.ok(m.panelBottom <= h, 'panel ekrandan chiqib ketgan');
    }
    await p.close();
  }
});

await test("kirish ekrani: karta bosilsa rejim almashadi (aria-checked), panel mazmuni o'zgaradi; mobilda ixcham, boshlash tugmasi doim ko'rinadi", async () => {
  const p = await openSetup(360, 640);
  assert.equal(await p.$eval('[data-mode="pvp"]', (e) => e.getAttribute('aria-checked')), 'true');
  assert.equal(await count(p, '.ch-input'), 2);
  await p.click('[data-mode="pvc"]');
  assert.equal(await p.$eval('[data-mode="pvc"]', (e) => e.getAttribute('aria-checked')), 'true');
  assert.equal(await p.$eval('[data-mode="pvp"]', (e) => e.getAttribute('aria-checked')), 'false');
  assert.equal(await count(p, '[data-level]'), 3);
  assert.equal(await count(p, '.ch-input'), 0);
  const vis = await p.evaluate(() => { const r = document.querySelector('.ch-start').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
  assert.ok(vis, 'boshlash tugmasi ko\'rinish maydonida bo\'lishi kerak (yopishib turadi)');
  assert.equal(await count(p, '.ch-setup:not(.is-wide)'), 1);
  await p.click('[data-setup="exit"]');
  assert.equal(await p.evaluate(() => window.__exits), 1);
  await p.close();
});

await test("mavzu: standart — och pastel (fon yorug'); Sozlamalardan qorong'iga o'tadi va o'yin ekrani ham o'zgaradi; fon qatlami bor", async () => {
  const p = await openSetup(1280, 720);
  const bgLum = () => p.evaluate(() => {
    const c = getComputedStyle(document.querySelector('.chess-app')).getPropertyValue('--stage-bg').trim();
    const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    return (v[0] + v[1] + v[2]) / 3;
  });
  assert.ok((await bgLum()) > 200, 'standart fon och bo\'lishi kerak');
  assert.equal(await count(p, '.ch-bg'), 1);
  assert.equal(await count(p, '.ch-bg-piece'), 3);
  await p.click('[data-setup="settings"]');
  assert.equal(await p.$eval('[data-uitheme="light"]', (e) => e.getAttribute('aria-checked')), 'true');
  await p.click('[data-uitheme="dark"]');
  assert.ok((await bgLum()) < 60, 'qorong\'i mavzuda fon to\'q');
  await p.keyboard.press('Escape');
  await startGame(p, { time: 'none' });
  assert.ok((await bgLum()) < 60, 'o\'yin ekrani ham qorong\'i mavzuda');
  assert.equal(await p.$eval('.ch-bg', (e) => e.classList.contains('is-game')), true);
  await p.close();
});

await test("unmount: AI qidiruvi, soat, taymerlar va audio tozalanadi; natija yuborilmaydi (cleanup da onAttemptEnd yo'q)", async () => {
  const p = await openPvc(360, 640, { level: 'hard', color: 'b', time: 'blitz3' });
  await sleep(300);                                    // kompyuter o'ylayapti, soat yurmoqda
  const before = await p.evaluate(() => window.__log.length);
  await p.evaluate(() => window.__unmount());
  await sleep(1800);                                   // kechikish + qidiruv vaqti o'tib ketadi
  assert.equal(await p.evaluate(() => window.__log.length), before, 'unmount dan keyin callback chaqirilmasligi kerak');
  assert.equal((await log(p, 'end')).length, 0, 'cleanup da natija yuborilmaydi');
  assert.ok((await p.evaluate(() => window.__closed)) >= 1, 'AudioContext yopilmagan');
  assert.equal(await count(p, '.chess-app'), 0);
  await p.close();
});

await test("konsolda xato yo'q", async () => { assert.equal(errors.length, 0, JSON.stringify(errors).slice(0, 400)); });

await browser.close();
console.log(`\n${passed} o'tdi, ${failed} yiqildi`);
process.exit(failed ? 1 : 0);
