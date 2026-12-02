import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TIME_CONTROLS, createClock, startClock, remaining, rawRemaining, flagged, switchClock, pauseClock, resumeClock, stopClock,
  formatClock, timeControlById,
} from '../src/ui/clock.js';

const tc = (id) => timeControlById(id);

test('createClock: cheksiz -> null; boshqalarda ikkala tomon bir xil, inkrement ms da', () => {
  assert.equal(createClock(tc('none')), null);
  const c = createClock(tc('blitz3'));
  assert.deepEqual(c, { w: 180000, b: 180000, inc: 2000, active: null, since: null });
  assert.equal(TIME_CONTROLS.length, 5);
});

test('soat faqat faol tomon uchun yuradi', () => {
  let c = startClock(createClock(tc('rapid')), 1000, 'w');
  assert.equal(remaining(c, 'w', 1000), 600000);
  assert.equal(remaining(c, 'w', 6000), 595000);
  assert.equal(remaining(c, 'b', 6000), 600000);
});

test('switchClock: sarflangan vaqt ayriladi, inkrement qo\'shiladi, navbat o\'tadi', () => {
  let c = startClock(createClock(tc('blitz3')), 0, 'w');
  c = switchClock(c, 5000, 'w');            // oq 5 s o'ylab yurdi: 180 - 5 + 2
  assert.equal(c.w, 177000);
  assert.equal(c.active, 'b');
  assert.equal(remaining(c, 'b', 8000), 177000);   // qora 3 s sarfladi
  c = switchClock(c, 8000, 'b');
  assert.equal(c.b, 179000);                // 180 - 3 + 2
  assert.equal(c.active, 'w');
});

test('flagged: vaqt tugaganda faol tomon qaytadi, aks holda null; to\'xtatilgan soat tugamaydi', () => {
  let c = startClock(createClock(tc('bullet')), 0, 'w');
  assert.equal(flagged(c, 59999), null);
  assert.equal(flagged(c, 60000), 'w');
  assert.equal(flagged(c, 999999), 'w');
  assert.equal(remaining(c, 'w', 999999), 0);   // ko'rsatishda manfiy yo'q
  assert.ok(rawRemaining(c, 'w', 999999) < 0);
  const p = pauseClock(c, 10000);
  assert.equal(flagged(p, 9_999_999), null);
  assert.equal(flagged(createClock(tc('bullet')), 1e9), null);   // boshlanmagan soat
  assert.equal(flagged(null, 1), null);
});

test('pauza: vkladka yashirinsa vaqt sarflanmaydi, qaytganda darhol tugamaydi', () => {
  let c = startClock(createClock(tc('bullet')), 0, 'w');
  c = pauseClock(c, 20000);                 // 20 s o'tdi
  assert.equal(c.w, 40000);
  assert.equal(remaining(c, 'w', 5_000_000), 40000);   // pauzada soat turibdi (5000 s o'tsa ham)
  c = resumeClock(c, 5_000_000);
  assert.equal(flagged(c, 5_000_000), null);
  assert.equal(remaining(c, 'w', 5_010_000), 30000);
  assert.equal(flagged(c, 5_040_000), 'w');
});

test('pauzani takror chaqirish/resume takror chaqirish zarar qilmaydi', () => {
  let c = startClock(createClock(tc('rapid')), 0, 'w');
  const p1 = pauseClock(c, 1000);
  assert.equal(pauseClock(p1, 9000), p1);
  const r1 = resumeClock(p1, 2000);
  assert.equal(resumeClock(r1, 9000), r1);
  assert.equal(resumeClock(createClock(tc('rapid')), 5).since, null);   // faol tomon yo'q — hech narsa
});

test('stopClock: oxirgi sarf yig\'iladi, soat to\'xtaydi, manfiy 0 ga tushadi', () => {
  let c = startClock(createClock(tc('bullet')), 0, 'b');
  const s = stopClock(c, 25000);
  assert.equal(s.b, 35000);
  assert.equal(s.active, null);
  assert.equal(s.since, null);
  assert.equal(stopClock(c, 99999999).b, 0);
});

test('Undo uchun: snapshot saqlab qaytarish vaqtni tiklaydi (o\'zgarmas obyektlar)', () => {
  const c0 = startClock(createClock(tc('blitz3')), 0, 'w');
  const snap = c0;
  const c1 = switchClock(c0, 7000, 'w');
  assert.equal(c0.w, 180000);                // asl obyekt o'zgarmagan
  assert.notEqual(c1.w, snap.w);
  assert.equal(snap.w, 180000);
});

test('formatClock', () => {
  assert.equal(formatClock(0), '0:00');
  assert.equal(formatClock(-5), '0:00');
  assert.equal(formatClock(600000), '10:00');
  assert.equal(formatClock(599001), '10:00');     // yuqoriga yaxlitlanadi
  assert.equal(formatClock(59000), '0:59');
  assert.equal(formatClock(10000), '0:10');
  assert.equal(formatClock(9999), '0:10');
  assert.equal(formatClock(9900), '0:09.9');
  assert.equal(formatClock(7400), '0:07.4');
  assert.equal(formatClock(50), '0:00.1');
  assert.equal(formatClock(3661000), '1:01:01');
  assert.equal(formatClock(180000), '3:00');
});
