// Pozitsiya bahosi (santipiyoda). Sof JS (React/DOM yo'q). Natija — NAVBATDAGI tomon nuqtai nazaridan (negamax uchun):
// musibat = navbatdagi tomon ustun. Rejimlar:
//   'material' — faqat dona qiymatlari (Easy)
//   'pst'      — material + dona-katak jadvallari (Normal); qirol jadvali o'yin oxirida almashadi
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
  return pos.side === 0 ? score : 0 - score;   // 0 - 0 = +0 (-0 emas)
}
