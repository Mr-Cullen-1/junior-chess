// Urinish (attempt) modeli: LMS kontrakti (docs/GameLab-AUTHOR-GUIDE.md §6, CLAUDE.md "Urinish modeli").
// Sof JS. Bir `Attempt` = bitta partiya: start() -> (pause/resume)* -> end() roppa-rosa bir marta.
// Testlari: tests/attempt.test.js

/** crypto.randomUUID (xavfsiz kontekstda) yoki RFC 4122 v4 zaxirasi. */
export function makeUuid() {
  const c = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  const b = new Uint8Array(16);
  if (c && typeof c.getRandomValues === 'function') c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export class Attempt {
  /**
   * @param {{ modeId: string, now?: () => number, iso?: () => string, uuid?: () => string }} o
   * `now` — monoton millisekund (performance.now), `iso` — ISO vaqt (startedAt/endedAt uchun).
   */
  constructor({ modeId, now, iso, uuid }) {
    this.modeId = modeId;
    this._now = now || (() => performance.now());
    this._iso = iso || (() => new Date().toISOString());
    this._uuid = uuid || makeUuid;
    this.id = null;
    this.state = 'idle';        // idle | active | ended
    this._acc = 0;              // yig'ilgan faol millisekundlar (pauzasiz)
    this._since = null;         // faol segment boshlangan vaqt (pauzada null)
  }

  get active() { return this.state === 'active'; }
  get paused() { return this.state === 'active' && this._since == null; }

  /** `onAttemptStart` yuki. `levelId` doim null (yozilishi shart). */
  start() {
    if (this.state === 'active') throw new Error('oldingi urinish tugallanmagan');
    this.id = this._uuid();
    this.state = 'active';
    this._acc = 0;
    this._since = this._now();
    return { attemptId: this.id, modeId: this.modeId, levelId: null, startedAt: this._iso() };
  }

  pause() {
    if (this.state === 'active' && this._since != null) {
      this._acc += this._now() - this._since;
      this._since = null;
    }
  }

  resume() {
    if (this.state === 'active' && this._since == null) this._since = this._now();
  }

  /** Faol soniyalar (pauza va fon kirmaydi). */
  activeSeconds() {
    let ms = this._acc;
    if (this.state === 'active' && this._since != null) ms += this._now() - this._since;
    return Math.max(0, Math.round(ms)) / 1000;
  }

  /**
   * `onAttemptEnd` yuki yoki — urinish faol bo'lmasa (allaqachon tugagan / boshlanmagan) — null.
   * Shu tufayli ikki marta bosish, qayta chizish, ikkita effekt dublikat natija bermaydi.
   * Faqat kontrakt maydonlari: attemptId, outcome, reason?, endedAt, durationSeconds, metrics, data.
   */
  end({ outcome, reason, metrics, data }) {
    if (this.state !== 'active') return null;
    const durationSeconds = this.activeSeconds();
    if (this._since != null) this._acc += this._now() - this._since;   // tugagandan keyin ham activeSeconds() yakuniy qiymatni beradi
    this.state = 'ended';
    this._since = null;
    const payload = { attemptId: this.id, outcome };
    if (reason) payload.reason = reason;
    payload.endedAt = this._iso();
    payload.durationSeconds = durationSeconds;
    payload.metrics = metrics || {};
    payload.data = data === undefined ? null : data;
    return payload;
  }
}

/** Natija xaritasi (CLAUDE.md): PvP — har doim finished; PvPC — o'yinchi yutsa success, yutqazsa failure, durang finished. */
export function outcomeFor(modeId, result, playerColor) {
  if (modeId === 'pvp' || result === '1/2-1/2' || !playerColor) return 'finished';
  const playerWon = (result === '1-0' && playerColor === 'w') || (result === '0-1' && playerColor === 'b');
  return playerWon ? 'success' : 'failure';
}
