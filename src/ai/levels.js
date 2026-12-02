// AI darajalari (CHESS_PLAN.md "AI darajalari konfiguratsiyasi"). Sof JS.
//
// depth        — qidiruv chuqurligi (yarim yurish)
// eval         — 'material' | 'pst'
// alphaBeta    — false: oddiy minimax (Easy), true: alpha-beta kesish
// ordering     — yurishlarni tartiblash (urishlar oldin, MVV-LVA)
// qs           — quiescence: oxirgi chuqurlikda urish zanjirlari tugaguncha davom etadi (gorizont effektini kamaytiradi)
// drawDetect   — qidiruv ichida 50 yurish / takrorlanishni durang deb biladi
// blunderRate  — shu ehtimol bilan eng yaxshi yurish emas, topN ta eng yaxshisidan tasodifiy biri o'ynaladi
// blunderMargin— xato yurish eng yaxshidan shuncha cp dan ko'p yomon bo'lmasin (Infinity = cheklov yo'q)
// tieMargin    — eng yaxshidan shuncha cp ichidagi yurishlardan tasodifiy biri (o'yin xilma-xil bo'lishi uchun)
// delay        — [min, max] ms: "o'ylash" sun'iy kechikishi (qidiruv tez bitsa ham shuncha kutiladi)
// sliceMs      — step() bo'lagi uzunligi (UI chizishi uchun orasida navbat beriladi)
// splitPlies   — daraxtning nechta tepa qatlami aniq stekda yuradi (to'xtash nuqtalari). Berilmasa: iteratsiya chuqurligi - unitDepth
// unitDepth    — rekursiv (bo'linmas) pastki daraxt chuqurligi; kichikroq = mayda bo'laklar (Hard: 1, boshqalar: 0; o'lchangan: 2 da eng uzun step ~60 ms, 1 da ~26 ms)
// Faqat Hard:
// iterative    — iterative deepening (1..depth), `depth` = maksimal chuqurlik
// timeMs       — qidiruv vaqt limiti (ms); keyingi iteratsiya sig'masa boshlanmaydi, limitga yetsa to'xtatiladi
// tt           — transposition table; killers — killer yurishlar + history tartibi
// book         — debyut kitobi (`bookPlies` yarim yurishgacha)
export const LEVELS = {
  easy: {
    id: 'easy', depth: 2, eval: 'material', alphaBeta: false, ordering: false, qs: false, drawDetect: false,
    blunderRate: 0.25, topN: 4, blunderMargin: Infinity, tieMargin: 0, delay: [400, 600], sliceMs: 25,
  },
  normal: {
    id: 'normal', depth: 3, eval: 'pst', alphaBeta: true, ordering: true, qs: true, drawDetect: true,
    blunderRate: 0.05, topN: 3, blunderMargin: 30, tieMargin: 10, delay: [500, 900], sliceMs: 25, splitPlies: 3,
  },
  hard: {
    id: 'hard', depth: 6, iterative: true, timeMs: 2000, eval: 'full', alphaBeta: true, ordering: true, qs: true,
    tt: true, killers: true, book: true, bookPlies: 12, drawDetect: true,
    blunderRate: 0, topN: 1, blunderMargin: 0, tieMargin: 0, delay: [700, 1200], sliceMs: 25, unitDepth: 1,
  },
};

export const LEVEL_IDS = Object.keys(LEVELS);

/** Daraja obyekti (id yoki obyekt berilishi mumkin). Noma'lum id — Error. */
export function levelConfig(level) {
  if (level && typeof level === 'object') return level;
  const cfg = LEVELS[level];
  if (!cfg) throw new Error(`noma'lum AI darajasi: ${level}`);
  return cfg;
}

/** Sun'iy "o'ylash" kechikishi (ms), `rng` — [0,1) beruvchi funksiya. */
export function thinkDelay(level, rng = Math.random) {
  const [lo, hi] = levelConfig(level).delay;
  return Math.round(lo + (hi - lo) * rng());
}
