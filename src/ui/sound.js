// Tovushlar: Web Audio (OscillatorNode) bilan sintez — tashqi fayl yo'q (CLAUDE.md). Sof JS, DOM faqat standart parametrda.
// Qoidalar (guide §9): ovoz foydalanuvchi harakatidan keyin yoqiladi (AudioContext birinchi `unlock()`/`play()` da,
// ya'ni bosish ichida yaratiladi), o'chirib qo'yish mumkin, ishlamasa o'yin bloklanmaydi (hamma xato yutiladi).
// Testlari: tests/sound.test.js (soxta AudioContext bilan)

/** Tovush turlari -> [{ type, f0, f1, at, dur, gain }] (at — boshlanish kechikishi, soniya). */
export const RECIPES = {
  move: [{ type: 'triangle', f0: 200, f1: 95, at: 0, dur: 0.09, gain: 0.3 }, { type: 'square', f0: 1100, f1: 700, at: 0, dur: 0.02, gain: 0.06 }],
  capture: [{ type: 'sawtooth', f0: 320, f1: 60, at: 0, dur: 0.15, gain: 0.26 }, { type: 'square', f0: 1400, f1: 500, at: 0, dur: 0.03, gain: 0.08 }],
  castle: [
    { type: 'triangle', f0: 200, f1: 95, at: 0, dur: 0.09, gain: 0.3 },
    { type: 'triangle', f0: 240, f1: 110, at: 0.13, dur: 0.09, gain: 0.3 },
  ],
  check: [{ type: 'square', f0: 880, f1: 880, at: 0, dur: 0.08, gain: 0.12 }, { type: 'square', f0: 1175, f1: 1175, at: 0.1, dur: 0.1, gain: 0.12 }],
  win: [523, 659, 784, 1047].map((f, i) => ({ type: 'sine', f0: f, f1: f, at: i * 0.12, dur: 0.22, gain: 0.22 })),
  lose: [392, 330, 262, 196].map((f, i) => ({ type: 'sine', f0: f, f1: f, at: i * 0.15, dur: 0.26, gain: 0.22 })),
  draw: [{ type: 'sine', f0: 523, f1: 523, at: 0, dur: 0.22, gain: 0.2 }, { type: 'sine', f0: 392, f1: 392, at: 0.16, dur: 0.3, gain: 0.2 }],
};

/**
 * @param opts.AudioContext  konstruktor (testlar uchun); standart: window.AudioContext / webkitAudioContext
 * @returns { play(kind), unlock(), setEnabled(on), enabled, dispose() }
 */
export function createSound(opts = {}) {
  const Ctor = opts.AudioContext !== undefined
    ? opts.AudioContext
    : (typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null);
  let ctx = null;
  let enabled = true;
  let broken = !Ctor;

  function ensure() {
    if (broken) return null;
    try {
      if (!ctx) ctx = new Ctor();
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        const p = ctx.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
      return ctx;
    } catch {
      broken = true;
      ctx = null;
      return null;
    }
  }

  function voice(c, v, t0) {
    const o = c.createOscillator();
    const g = c.createGain();
    const t = t0 + v.at;
    o.type = v.type;
    o.frequency.setValueAtTime(v.f0, t);
    if (v.f1 !== v.f0) o.frequency.exponentialRampToValueAtTime(v.f1, t + v.dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v.gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + v.dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + v.dur + 0.03);
  }

  return {
    get enabled() { return enabled; },
    setEnabled(on) { enabled = !!on; },
    /** Birinchi bosishda chaqiriladi: kontekstni yaratadi/yoqadi (brauzer avto-ijroga ruxsat bermaydi). */
    unlock() { if (enabled) ensure(); },
    play(kind) {
      if (!enabled) return;
      const recipe = RECIPES[kind];
      if (!recipe) return;
      const c = ensure();
      if (!c) return;
      try {
        const t0 = c.currentTime;
        for (const v of recipe) voice(c, v, t0);
      } catch {
        broken = true;                                  // ovoz buzilsa o'yin davom etadi, qayta urinilmaydi
      }
    },
    dispose() {
      const c = ctx;
      ctx = null;
      broken = true;
      try { if (c && typeof c.close === 'function') { const p = c.close(); if (p && typeof p.catch === 'function') p.catch(() => {}); } } catch { /* yo'q */ }
    },
  };
}
