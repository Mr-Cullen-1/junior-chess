import test from 'node:test';
import assert from 'node:assert/strict';
import { runSearch } from '../src/ui/aiRunner.js';
import { createSearch } from '../src/ai/search.js';
import { Position } from '../src/engine/position.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function fakeSearch(steps, move = { from: 'e2', to: 'e4' }) {
  let i = 0;
  return { calls: () => i, step() { i++; return i < steps ? { done: false, progress: i / steps } : { done: true, move, progress: 1 }; } };
}

test('runSearch: step() ni ketma-ket chaqiradi va oxirida yurishni onMove ga beradi (bir marta)', async () => {
  const s = fakeSearch(5);
  const got = [];
  const prog = [];
  await new Promise((res) => runSearch(s, { onMove: (m) => { got.push(m); res(); }, onProgress: (p) => prog.push(p) }));
  await sleep(20);                    // ortiqcha chaqiruvlar bo'lmasligini tekshirish uchun
  assert.equal(s.calls(), 5);
  assert.deepEqual(got, [{ from: 'e2', to: 'e4' }]);
  assert.deepEqual(prog, [0.2, 0.4, 0.6, 0.8]);
});

test('runSearch: step() lar orasida event loop ga navbat beriladi (boshqa taymerlar ishlaydi)', async () => {
  const s = fakeSearch(2000);
  let ticks = 0;
  const iv = setInterval(() => { ticks++; }, 1);
  const done = new Promise((res) => runSearch(s, { onMove: res }));
  await done;
  clearInterval(iv);
  assert.ok(ticks > 0, 'qidiruv event loop ni to\'sib qo\'ydi');
});

test('runSearch: minDelayMs — qidiruv tez tugasa ham yurish erta berilmaydi', async () => {
  const s = fakeSearch(1);
  const t0 = performance.now();
  await new Promise((res) => runSearch(s, { minDelayMs: 120, onMove: res }));
  assert.ok(performance.now() - t0 >= 115, `${performance.now() - t0} ms`);
});

test('runSearch: cancel() — keyin hech narsa chaqirilmaydi (qidiruv paytida ham, kechikish paytida ham)', async () => {
  const s = fakeSearch(100000);
  let moved = 0;
  const job = runSearch(s, { onMove: () => moved++ });
  await sleep(5);
  job.cancel();
  const calls = s.calls();
  await sleep(30);
  assert.equal(s.calls(), calls, 'cancel dan keyin step() chaqirilgan');
  assert.equal(moved, 0);

  const s2 = fakeSearch(1);
  const job2 = runSearch(s2, { minDelayMs: 80, onMove: () => moved++ });
  await sleep(20);                    // qidiruv tugadi, kechikish kutilmoqda
  job2.cancel();
  await sleep(120);
  assert.equal(moved, 0);
});

test('runSearch: step() xato tashlasa onError, qayta chaqirilmaydi', async () => {
  let n = 0;
  const bad = { step() { n++; throw new Error('boom'); } };
  const errs = [];
  await new Promise((res) => runSearch(bad, { onError: (e) => { errs.push(e.message); res(); }, onMove: () => errs.push('move') }));
  await sleep(30);
  assert.deepEqual(errs, ['boom']);
  assert.equal(n, 1);
});

test('runSearch + haqiqiy qidiruv: Normal start pozitsiyasidan legal yurish beradi va pos asl holatda', async () => {
  const pos = Position.fromFen();
  const move = await new Promise((res) => runSearch(createSearch(pos, 'normal', { rng: () => 0.5 }), { onMove: res }));
  assert.ok(pos.legalMoves().some((m) => m.from === move.from && m.to === move.to));
  assert.equal(pos.toFen(), Position.fromFen().toFen());
});
