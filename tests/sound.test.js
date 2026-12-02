import test from 'node:test';
import assert from 'node:assert/strict';
import { createSound, RECIPES } from '../src/ui/sound.js';

function fakeCtx(state = 'running') {
  const log = { created: 0, osc: 0, started: 0, stopped: 0, resumed: 0, closed: 0, freqs: [] };
  class Ctx {
    constructor() { log.created++; this.currentTime = 1; this.state = state; this.destination = {}; }
    resume() { log.resumed++; this.state = 'running'; return Promise.resolve(); }
    close() { log.closed++; return Promise.resolve(); }
    createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
    createOscillator() {
      log.osc++;
      return {
        type: '', frequency: { setValueAtTime(f) { log.freqs.push(f); }, exponentialRampToValueAtTime() {} },
        connect() {}, start() { log.started++; }, stop() { log.stopped++; },
      };
    }
  }
  return { Ctx, log };
}

test('sound: AudioContext faqat birinchi unlock/play da yaratiladi (foydalanuvchi harakatidan keyin)', () => {
  const { Ctx, log } = fakeCtx();
  const s = createSound({ AudioContext: Ctx });
  assert.equal(log.created, 0);
  s.unlock();
  assert.equal(log.created, 1);
  s.play('move');
  assert.equal(log.created, 1);
});

test('sound: har tur uchun ovozlar chaladi (osilyatorlar soni retseptga teng); noma\'lum tur — hech narsa', () => {
  for (const kind of Object.keys(RECIPES)) {
    const { Ctx, log } = fakeCtx();
    const s = createSound({ AudioContext: Ctx });
    s.play(kind);
    assert.equal(log.osc, RECIPES[kind].length, kind);
    assert.equal(log.started, log.osc);
    assert.equal(log.stopped, log.osc);
  }
  const { Ctx, log } = fakeCtx();
  const s = createSound({ AudioContext: Ctx });
  s.play('nope');
  assert.equal(log.osc, 0);
});

test('sound: o\'chirilgan bo\'lsa hech narsa chalinmaydi va kontekst yaratilmaydi; qayta yoqish ishlaydi', () => {
  const { Ctx, log } = fakeCtx();
  const s = createSound({ AudioContext: Ctx });
  s.setEnabled(false);
  s.unlock();
  s.play('capture');
  assert.equal(log.created, 0);
  assert.equal(log.osc, 0);
  assert.equal(s.enabled, false);
  s.setEnabled(true);
  s.play('capture');
  assert.equal(log.osc, RECIPES.capture.length);
});

test('sound: to\'xtatilgan (suspended) kontekst yoqiladi', () => {
  const { Ctx, log } = fakeCtx('suspended');
  const s = createSound({ AudioContext: Ctx });
  s.play('move');
  assert.equal(log.resumed, 1);
});

test('sound: AudioContext yo\'q yoki konstruktor xato tashlasa — o\'yin bloklanmaydi (xato yo\'q)', () => {
  const none = createSound({ AudioContext: null });
  assert.doesNotThrow(() => { none.unlock(); none.play('move'); none.dispose(); });
  class Bad { constructor() { throw new Error('ruxsat yo\'q'); } }
  const bad = createSound({ AudioContext: Bad });
  assert.doesNotThrow(() => { bad.unlock(); bad.play('win'); });
  class BadOsc { constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {}; } createOscillator() { throw new Error('boom'); } createGain() { return {}; } }
  const s = createSound({ AudioContext: BadOsc });
  assert.doesNotThrow(() => { s.play('move'); s.play('move'); });
});

test('sound: dispose kontekstni yopadi va keyin chalinmaydi', () => {
  const { Ctx, log } = fakeCtx();
  const s = createSound({ AudioContext: Ctx });
  s.play('move');
  s.dispose();
  assert.equal(log.closed, 1);
  const before = log.osc;
  s.play('move');
  assert.equal(log.osc, before);
});

test('sound: retseptlar to\'g\'ri — chastotalar musbat, davomiylik qisqa (< 1 s jami)', () => {
  for (const [kind, rec] of Object.entries(RECIPES)) {
    for (const v of rec) {
      assert.ok(v.f0 > 0 && v.f1 > 0 && v.dur > 0 && v.gain > 0 && v.gain <= 0.5, kind);
    }
    const end = Math.max(...rec.map((v) => v.at + v.dur));
    assert.ok(end < 1, `${kind} ${end}s`);
  }
});
