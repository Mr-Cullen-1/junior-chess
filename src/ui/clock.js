// Shaxmat soati: sof funksiyalar (React/DOM yo'q), vaqt tashqaridan beriladi (`now`, ms, monoton: performance.now()).
// Holat o'zgarmas obyekt; har amal yangi obyekt qaytaradi, shuning uchun Undo uchun snapshot saqlash oson.
// Testlari: tests/clock.test.js

export const TIME_CONTROLS = [
  { id: 'bullet', base: 60, inc: 0, label: '1+0', nameKey: 'tcBullet' },
  { id: 'blitz3', base: 180, inc: 2, label: '3+2', nameKey: 'tcBlitz' },
  { id: 'blitz5', base: 300, inc: 0, label: '5+0', nameKey: 'tcBlitz' },
  { id: 'rapid', base: 600, inc: 0, label: '10+0', nameKey: 'tcRapid' },
  { id: 'none', base: null, inc: 0, label: '∞', nameKey: 'tcNone' },
];
export const DEFAULT_TIME_CONTROL = 'blitz5';

export const timeControlById = (id) => TIME_CONTROLS.find((t) => t.id === id) || TIME_CONTROLS.find((t) => t.id === DEFAULT_TIME_CONTROL);

const other = (c) => (c === 'w' ? 'b' : 'w');

/** Cheksiz (base == null) uchun null qaytaradi — soat umuman yo'q. Vaqtlar millisekundda. */
export function createClock(tc) {
  if (!tc || tc.base == null) return null;
  return { w: tc.base * 1000, b: tc.base * 1000, inc: tc.inc * 1000, active: null, since: null };
}

/** `color` ning soati yurishni boshlaydi. */
export function startClock(c, now, color = 'w') {
  return { ...c, active: color, since: now };
}

/** Qolgan vaqt (ms, yig'ilgan, manfiy bo'lishi mumkin). */
export function rawRemaining(c, color, now) {
  let r = c[color];
  if (c.active === color && c.since != null) r -= now - c.since;
  return r;
}

/** Ko'rsatish uchun: manfiy emas. */
export const remaining = (c, color, now) => Math.max(0, rawRemaining(c, color, now));

/** Vaqti tugagan o'yinchi (faqat soati yurib turgan tomon tugatishi mumkin) yoki null. */
export function flagged(c, now) {
  if (!c || !c.active || c.since == null) return null;
  return rawRemaining(c, c.active, now) <= 0 ? c.active : null;
}

/** `mover` yurish qildi: uning vaqtidan sarflangani ayiriladi, inkrement qo'shiladi, navbat raqibga o'tadi. */
export function switchClock(c, now, mover) {
  const left = rawRemaining(c, mover, now) + c.inc;
  return { ...c, [mover]: left, active: other(mover), since: now };
}

/** To'xtatish (vkladka yashirildi): yurgan vaqt yig'iladi, `active` saqlanadi. */
export function pauseClock(c, now) {
  if (!c.active || c.since == null) return c;
  return { ...c, [c.active]: rawRemaining(c, c.active, now), since: null };
}

/** Davom ettirish: pauza davomida vaqt sarflanmaydi. */
export function resumeClock(c, now) {
  if (!c.active || c.since != null) return c;
  return { ...c, since: now };
}

/** O'yin tugadi: oxirgi sarf yig'iladi, soat to'xtaydi. Qolgan vaqt manfiy bo'lsa 0 ga tushiriladi. */
export function stopClock(c, now) {
  const p = pauseClock(c, now);
  return { ...p, w: Math.max(0, p.w), b: Math.max(0, p.b), active: null, since: null };
}

/** `m:ss`; 10 soniyadan kam — `0:07.4`; 1 soatdan ko'p — `h:mm:ss`. Soniya tepaga yaxlitlanadi (0:00 faqat vaqt tugaganda). */
export function formatClock(ms) {
  if (ms <= 0) return '0:00';
  if (ms < 10000) {
    const tenths = Math.ceil(ms / 100);
    if (tenths >= 100) return '0:10';
    return `0:0${Math.floor(tenths / 10)}.${tenths % 10}`;
  }
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
