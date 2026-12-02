// Pozitsiya bahosi (santipiyoda). Sof JS (React/DOM yo'q). Natija — NAVBATDAGI tomon nuqtai nazaridan (negamax uchun):
// musibat = navbatdagi tomon ustun. Rejimlar:
//   'material' — faqat dona qiymatlari (Easy)
//   'pst'      — material + dona-katak jadvallari (Normal); qirol jadvali o'yin oxirida almashadi
//   'full'     — pst + piyoda tuzilishi (qo'sh, yakka, o'tgan), fil juftligi, rux ustunlari (Hard)
// Jadvallar: Tomasz Michniewski "Simplified Evaluation Function" (umumiy foydalanishdagi standart jadval).
import { PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, BLACK } from '../engine/board.js';

export const VALUE = [0, 100, 320, 330, 500, 900, 0];   // indeks = dona turi (1..6); qirol baholanmaydi

// Oq nuqtai nazaridan, indeks 0 = a8 ... 63 = h1
const PST_PAWN = [
  0, 0, 0, 0, 0, 0, 0, 0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5, 5, 10, 25, 25, 10, 5, 5,
  0, 0, 0, 20, 20, 0, 0, 0,
  5, -5, -10, 0, 0, -10, -5, 5,
  5, 10, 10, -20, -20, 10, 10, 5,
  0, 0, 0, 0, 0, 0, 0, 0,
];
const PST_KNIGHT = [
  -50, -40, -30, -30, -30, -30, -40, -50,
  -40, -20, 0, 0, 0, 0, -20, -40,
  -30, 0, 10, 15, 15, 10, 0, -30,
  -30, 5, 15, 20, 20, 15, 5, -30,
  -30, 0, 15, 20, 20, 15, 0, -30,
  -30, 5, 10, 15, 15, 10, 5, -30,
  -40, -20, 0, 5, 5, 0, -20, -40,
  -50, -40, -30, -30, -30, -30, -40, -50,
];
const PST_BISHOP = [
  -20, -10, -10, -10, -10, -10, -10, -20,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -10, 0, 5, 10, 10, 5, 0, -10,
  -10, 5, 5, 10, 10, 5, 5, -10,
  -10, 0, 10, 10, 10, 10, 0, -10,
  -10, 10, 10, 10, 10, 10, 10, -10,
  -10, 5, 0, 0, 0, 0, 5, -10,
  -20, -10, -10, -10, -10, -10, -10, -20,
];
const PST_ROOK = [
  0, 0, 0, 0, 0, 0, 0, 0,
  5, 10, 10, 10, 10, 10, 10, 5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  0, 0, 0, 5, 5, 0, 0, 0,
];
const PST_QUEEN = [
  -20, -10, -10, -5, -5, -10, -10, -20,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -10, 0, 5, 5, 5, 5, 0, -10,
  -5, 0, 5, 5, 5, 5, 0, -5,
  0, 0, 5, 5, 5, 5, 0, -5,
  -10, 5, 5, 5, 5, 5, 0, -10,
  -10, 0, 5, 0, 0, 0, 0, -10,
  -20, -10, -10, -5, -5, -10, -10, -20,
];
const PST_KING_MID = [
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -20, -30, -30, -40, -40, -30, -30, -20,
  -10, -20, -20, -20, -20, -20, -20, -10,
  20, 20, 0, 0, 0, 0, 20, 20,
  20, 30, 10, 0, 0, 10, 30, 20,
];
const PST_KING_END = [
  -50, -40, -30, -20, -20, -30, -40, -50,
  -30, -20, -10, 0, 0, -10, -20, -30,
  -30, -10, 20, 30, 30, 20, -10, -30,
  -30, -10, 30, 40, 40, 30, -10, -30,
  -30, -10, 30, 40, 40, 30, -10, -30,
  -30, -10, 20, 30, 30, 20, -10, -30,
  -30, -30, 0, 0, 0, 0, -30, -30,
  -50, -30, -30, -30, -30, -30, -30, -50,
];
const PST = [null, PST_PAWN, PST_KNIGHT, PST_BISHOP, PST_ROOK, PST_QUEEN, PST_KING_MID];

/** O'yin oxiri: ikkala tomonda farzin yo'q yoki har tomonning (piyodasiz) og'ir/yengil donalari kam. */
const ENDGAME_MATERIAL = 2600;   // ikkala tomonning piyodasiz va qirolsiz materiali yig'indisi shundan kam bo'lsa

/**
 * Baho (cp), navbatdagi tomon nuqtai nazaridan. `mode`: 'material' | 'pst'.
 * Taxtani bir marta aylanadi (0x88; chetki kataklar o'tkazib yuboriladi).
 */
export function evaluate(pos, mode) {
  const b = pos.board;
  let score = 0;            // oq nuqtai nazaridan
  if (mode === 'material') {
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const p = b[sq];
      if (!p) continue;
      const v = VALUE[p & 7];
      score += p & BLACK ? -v : v;
    }
    return pos.side === 0 ? score : 0 - score;   // 0 - 0 = +0 (-0 emas)
  }
  // 'pst': avval material (o'yin oxirini aniqlash uchun), keyin jadvallar
  let nonPawn = 0;
  for (let sq = 0; sq < 128; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = b[sq];
    if (!p) continue;
    const t = p & 7;
    if (t !== PAWN && t !== KING) nonPawn += VALUE[t];
  }
  const endgame = nonPawn < ENDGAME_MATERIAL;
  for (let sq = 0; sq < 128; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = b[sq];
    if (!p) continue;
    const t = p & 7;
    const file = sq & 7;
    const rank = sq >> 4;
    const table = t === KING && endgame ? PST_KING_END : PST[t];
    if (p & BLACK) score -= VALUE[t] + table[rank * 8 + file];            // qora uchun jadval ko'zguda
    else score += VALUE[t] + table[(7 - rank) * 8 + file];
  }
  if (mode === 'full') score += structure(b, endgame);
  return pos.side === 0 ? score : 0 - score;   // 0 - 0 = +0 (-0 emas)
}

// ---------- 'full' (Hard): piyoda tuzilishi, fil juftligi, rux ustunlari ----------
const BISHOP_PAIR = 30;
const DOUBLED = -12;                 // har ortiqcha piyoda uchun
const ISOLATED = -14;
const PASSED = [0, 8, 14, 26, 46, 78, 124, 0];   // siljish (1..6 qator) bo'yicha; o'yin oxirida 1.6x
const ROOK_OPEN = 18;
const ROOK_SEMI = 8;

// Vaqtinchalik buferlar (qayta ishlatiladi): [rang][ustun]
const pawnCnt = [new Int8Array(8), new Int8Array(8)];
const pawnHigh = [new Int8Array(8), new Int8Array(8)];   // eng ilgari surilgan piyoda qatori (oq: eng yuqori, qora: eng past)
const pawnLow = [new Int8Array(8), new Int8Array(8)];    // eng orqadagi
const pawnList = [new Int16Array(8), new Int16Array(8)];
const rookFiles = [new Int8Array(10), new Int8Array(10)];   // promotion tufayli 2 tadan ko`p rux bo`lishi mumkin

/** Oq nuqtai nazaridan qo'shimcha baho (cp). */
function structure(b, endgame) {
  let wp = 0; let bp = 0; let wr = 0; let br = 0; let wb = 0; let bbs = 0;
  for (let c = 0; c < 2; c++) { pawnCnt[c].fill(0); pawnHigh[c].fill(-1); pawnLow[c].fill(8); }
  for (let sq = 0; sq < 128; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = b[sq];
    if (!p) continue;
    const t = p & 7;
    const c = p & BLACK ? 1 : 0;
    const f = sq & 7;
    const r = sq >> 4;
    if (t === PAWN) {
      pawnCnt[c][f]++;
      if (r > pawnHigh[c][f]) pawnHigh[c][f] = r;
      if (r < pawnLow[c][f]) pawnLow[c][f] = r;
      if (c) pawnList[1][bp++] = sq; else pawnList[0][wp++] = sq;
    } else if (t === ROOK) {
      if (c) rookFiles[1][br++] = f; else rookFiles[0][wr++] = f;
    } else if (t === BISHOP) {
      if (c) bbs++; else wb++;
    }
  }
  let s = 0;
  if (wb >= 2) s += BISHOP_PAIR;
  if (bbs >= 2) s -= BISHOP_PAIR;
  for (let f = 0; f < 8; f++) {
    if (pawnCnt[0][f] > 1) s += DOUBLED * (pawnCnt[0][f] - 1);
    if (pawnCnt[1][f] > 1) s -= DOUBLED * (pawnCnt[1][f] - 1);
  }
  const mul = endgame ? 1.6 : 1;
  for (let i = 0; i < wp; i++) {                       // oq piyodalar
    const sq = pawnList[0][i];
    const f = sq & 7;
    const r = sq >> 4;
    if (!(f > 0 && pawnCnt[0][f - 1]) && !(f < 7 && pawnCnt[0][f + 1])) s += ISOLATED;
    let passed = pawnHigh[1][f] <= r;
    if (f > 0 && pawnHigh[1][f - 1] > r) passed = false;
    if (f < 7 && pawnHigh[1][f + 1] > r) passed = false;
    if (passed) s += Math.round(PASSED[r] * mul);
  }
  for (let i = 0; i < bp; i++) {                       // qora piyodalar (ko'zguda)
    const sq = pawnList[1][i];
    const f = sq & 7;
    const r = sq >> 4;
    if (!(f > 0 && pawnCnt[1][f - 1]) && !(f < 7 && pawnCnt[1][f + 1])) s -= ISOLATED;
    let passed = pawnLow[0][f] >= r;
    if (f > 0 && pawnLow[0][f - 1] < r) passed = false;
    if (f < 7 && pawnLow[0][f + 1] < r) passed = false;
    if (passed) s -= Math.round(PASSED[7 - r] * mul);
  }
  for (let i = 0; i < wr; i++) {
    const f = rookFiles[0][i];
    if (!pawnCnt[0][f]) s += pawnCnt[1][f] ? ROOK_SEMI : ROOK_OPEN;
  }
  for (let i = 0; i < br; i++) {
    const f = rookFiles[1][i];
    if (!pawnCnt[1][f]) s -= pawnCnt[0][f] ? ROOK_SEMI : ROOK_OPEN;
  }
  return s;
}
