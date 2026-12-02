import test from 'node:test';
import assert from 'node:assert/strict';
import { Attempt, makeUuid, outcomeFor } from '../src/ui/attempt.js';
import { describeSave, unconfirmed } from '../src/ui/save.js';
import { timeoutResult, resignResult, agreedDrawResult, buildData, winnerOf } from '../src/ui/outcome.js';
import { Position } from '../src/engine/position.js';

function make(modeId = 'pvp') {
  let t = 1000;
  const clock = { advance: (ms) => { t += ms; } };
  let n = 0;
  const a = new Attempt({ modeId, now: () => t, iso: () => `2026-12-02T10:00:${String(n++).padStart(2, '0')}.000Z`, uuid: () => '11111111-2222-4333-8444-555555555555' });
  return { a, clock };
}

test('start(): kontrakt maydonlari, levelId null (yozilgan), startedAt ISO', () => {
  const { a } = make();
  const p = a.start();
  assert.deepEqual(Object.keys(p).sort(), ['attemptId', 'levelId', 'modeId', 'startedAt']);
  assert.equal(p.levelId, null);
  assert.ok('levelId' in p);
  assert.equal(p.modeId, 'pvp');
  assert.match(p.startedAt, /^\d{4}-\d\d-\d\dT/);
  assert.ok(a.active);
});

test('makeUuid: v4 formati va har safar yangi', () => {
  const re = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  const s = new Set();
  for (let i = 0; i < 50; i++) { const u = makeUuid(); assert.match(u, re); s.add(u); }
  assert.equal(s.size, 50);
});

test('end(): roppa-rosa bir marta — ikkinchi chaqiruv null (ikki marta bosish / qayta chizish dublikat bermaydi)', () => {
  const { a, clock } = make();
  a.start();
  clock.advance(5000);
  const first = a.end({ outcome: 'finished', reason: 'checkmate', metrics: { moves: 7 }, data: { x: 1 } });
  assert.ok(first);
  assert.equal(a.end({ outcome: 'finished', metrics: { moves: 8 } }), null);
  assert.equal(a.end({ outcome: 'aborted', reason: 'player_exit', metrics: { moves: 8 } }), null);
  assert.ok(!a.active);
});

test('end(): faqat ruxsat etilgan maydonlar (levelId/modeId/gameId yo\'q), metrics har doim obyekt', () => {
  const { a } = make();
  a.start();
  const p = a.end({ outcome: 'finished', reason: 'stalemate', metrics: { moves: 3 }, data: { r: 1 } });
  assert.deepEqual(Object.keys(p), ['attemptId', 'outcome', 'reason', 'endedAt', 'durationSeconds', 'metrics', 'data']);
  for (const bad of ['levelId', 'modeId', 'gameId', 'status', 'completedAt']) assert.ok(!(bad in p));
  const b = make().a;
  b.start();
  const q = b.end({ outcome: 'aborted' });          // reason, metrics, data berilmagan
  assert.ok(!('reason' in q));
  assert.deepEqual(q.metrics, {});
  assert.equal(q.data, null);
});

test('durationSeconds: pauza va fon vaqti kirmaydi', () => {
  const { a, clock } = make();
  a.start();
  clock.advance(4000);
  a.pause();
  clock.advance(600000);                            // 10 daqiqa vkladka yashirin
  a.pause();                                        // takror pauza zarar qilmaydi
  assert.equal(a.activeSeconds(), 4);
  assert.ok(a.paused);
  a.resume();
  a.resume();
  clock.advance(2500);
  assert.equal(a.activeSeconds(), 6.5);
  const p = a.end({ outcome: 'finished', metrics: { moves: 0 } });
  assert.equal(p.durationSeconds, 6.5);
  assert.ok(Number.isFinite(p.durationSeconds) && p.durationSeconds >= 0);
});

test('tugagan urinishdan keyin pauza/resume vaqtni o\'zgartirmaydi; yangi start() yangi urinish', () => {
  const { a, clock } = make();
  a.start();
  clock.advance(1000);
  a.end({ outcome: 'finished', metrics: {} });
  a.resume(); clock.advance(5000); a.pause();
  assert.equal(a.activeSeconds(), 1);
  a.start();                                        // "qayta o'ynash" — yangi urinish
  assert.ok(a.active);
  assert.equal(a.activeSeconds(), 0);
});

test('faol urinish tugamay turib yangi start() — xato (bir vaqtda bitta urinish)', () => {
  const { a } = make();
  a.start();
  assert.throws(() => a.start());
});

test('boshlanmagan urinishda end() null (chiqishda "tugagan urinish" uchun qo\'shimcha natija yo\'q)', () => {
  const { a } = make();
  assert.equal(a.end({ outcome: 'aborted' }), null);
});

test('outcomeFor: PvP finished; PvPC success/failure/finished', () => {
  assert.equal(outcomeFor('pvp', '1-0', null), 'finished');
  assert.equal(outcomeFor('pvp', '0-1', 'w'), 'finished');
  assert.equal(outcomeFor('easy', '1-0', 'w'), 'success');
  assert.equal(outcomeFor('hard', '0-1', 'w'), 'failure');
  assert.equal(outcomeFor('normal', '0-1', 'b'), 'success');
  assert.equal(outcomeFor('normal', '1-0', 'b'), 'failure');
  assert.equal(outcomeFor('easy', '1/2-1/2', 'w'), 'finished');
});

// ---------- saqlash holati ----------

const ss = (start, end) => ({ attempts: { A: { ...(start ? { start: { status: start } } : {}), ...(end ? { end: { status: end } } : {}) } } });

test('describeSave: "saved" faqat natija saqlangandagina', () => {
  assert.equal(describeSave(ss('saved', 'saved'), 'A').kind, 'saved');
  assert.equal(describeSave(ss(null, 'saved'), 'A').kind, 'saved');
  for (const st of ['idle', 'saving', 'queued']) {
    const k = describeSave(ss('saved', st), 'A').kind;
    assert.notEqual(k, 'saved', `end=${st}`);
  }
  assert.equal(describeSave(ss('saved', 'saving'), 'A').kind, 'saving');
  assert.equal(describeSave(ss('saved', 'queued'), 'A').kind, 'queued');
  assert.equal(describeSave(ss('saved', 'error'), 'A').kind, 'error');
});

test('describeSave: boshlash xatosi natija yuborilmagan bo\'lsa ham ko\'rinadi; start navbatda + end saqlandi != saved', () => {
  const d = describeSave(ss('error', null), 'A');
  assert.equal(d.kind, 'error');
  assert.ok(d.startError && !d.endError);
  assert.equal(describeSave(ss('queued', 'saved'), 'A').kind, 'queued');
  assert.equal(describeSave(ss('saving', 'saved'), 'A').kind, 'saving');
  assert.equal(describeSave(ss('error', 'saved'), 'A').kind, 'error');
});

test('describeSave: bo\'sh/noto\'g\'ri saveState va noma\'lum status — idle, hech qachon saved emas', () => {
  for (const s of [undefined, null, {}, { attempts: {} }, { attempts: { A: {} } }, ss('weird', 'weird'), { attempts: { A: { end: null } } }]) {
    assert.equal(describeSave(s, 'A').kind, 'idle');
  }
});

test('unconfirmed: yangi o\'yin eski tasdiqlanmagan natijalarni yashirmaydi; saved lar tushib qoladi', () => {
  const hist = [{ attemptId: 'A' }, { attemptId: 'B' }, { attemptId: 'C' }];
  const state = { attempts: { A: { end: { status: 'saved' } }, B: { end: { status: 'error' } }, C: { start: { status: 'saved' }, end: { status: 'queued' } } } };
  const list = unconfirmed(hist, state);
  assert.deepEqual(list.map((x) => [x.attemptId, x.save.kind]), [['B', 'error'], ['C', 'queued']]);
});

// ---------- natijalar ----------

test('timeoutResult: raqibda mot materiali bor -> raqib yutadi; yo\'q -> durang (reason doim timeout)', () => {
  const full = Position.fromFen();
  assert.deepEqual(timeoutResult('w', full), { result: '0-1', reason: 'timeout' });
  assert.deepEqual(timeoutResult('b', full), { result: '1-0', reason: 'timeout' });
  // oq vaqti tugadi, qora faqat shoh + ot (mot qilib bo'lmaydi) -> durang
  const knightOnly = Position.fromFen('4k3/8/8/8/8/8/8/n3K3 w - - 0 1');
  assert.equal(knightOnly.hasMatingMaterial('b'), false);
  assert.deepEqual(timeoutResult('w', knightOnly), { result: '1/2-1/2', reason: 'timeout' });
  // oq ruxi bor — qora vaqti tugasa oq yutadi
  const rook = Position.fromFen('4k3/8/8/8/8/8/8/n3K2R w - - 0 1');
  assert.deepEqual(timeoutResult('b', rook), { result: '1-0', reason: 'timeout' });
  // ikkala tomonda faqat shoh
  const kk = Position.fromFen('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
  assert.equal(timeoutResult('w', kk).result, '1/2-1/2');
  assert.equal(timeoutResult('b', kk).result, '1/2-1/2');
});

test('taslim va kelishilgan durang natijalari; winnerOf', () => {
  assert.deepEqual(resignResult('w'), { result: '0-1', reason: 'resign' });
  assert.deepEqual(resignResult('b'), { result: '1-0', reason: 'resign' });
  assert.deepEqual(agreedDrawResult(), { result: '1/2-1/2', reason: 'agreed_draw' });
  assert.equal(winnerOf('1-0'), 'w');
  assert.equal(winnerOf('0-1'), 'b');
  assert.equal(winnerOf('1/2-1/2'), null);
  assert.equal(winnerOf(null), null);
});

test('buildData: JSON-mos, nusxa (keyingi yurish natijani o\'zgartirmaydi), 1 MiB dan kichik', () => {
  const san = ['e4', 'e5'];
  const d = buildData({ result: '1-0', reason: 'resign', playerColor: null, timeControl: '3+2', san });
  san.push('Nf3');
  assert.deepEqual(d.san, ['e4', 'e5']);
  assert.equal(d.winner, 'w');
  assert.equal(d.playerColor, null);
  assert.deepEqual(JSON.parse(JSON.stringify(d)), d);
  const big = buildData({ result: '1/2-1/2', reason: 'fifty', timeControl: 'none', san: Array(600).fill('Nf3') });
  assert.ok(JSON.stringify(big).length < 1024 * 1024);
});
