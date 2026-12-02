// UI uchun sof (React/DOM siz) yordamchilar: kataklar tartibi, nuqta -> katak, urilgan donalar, SAN qatorlari.
// Testlari: tests/ui-model.test.js

export const FILES = 'abcdefgh';
export const PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const PROMO_ORDER = ['q', 'r', 'b', 'n'];   // piyoda almashtirish tartibi (hech biri oldindan tanlanmaydi)

/** Ekrandagi 64 katak, chap-yuqoridan qatorlab. flipped=false: oq pastda (8-qator tepada). */
export function squaresInOrder(flipped) {
  const out = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const rank = flipped ? row + 1 : 8 - row;
      const file = flipped ? 7 - col : col;
      out.push(FILES[file] + rank);
    }
  }
  return out;
}

/** Ekran ustun/qatori (0..7) -> katak nomi. */
export function squareAt(col, row, flipped) {
  const file = flipped ? 7 - col : col;
  const rank = flipped ? row + 1 : 8 - row;
  return FILES[file] + rank;
}

/** Katak nomi -> ekran ustun/qatori. */
export function screenPos(sq, flipped) {
  const file = FILES.indexOf(sq[0]);
  const rank = Number(sq[1]);
  return flipped ? { col: 7 - file, row: rank - 1 } : { col: file, row: 8 - rank };
}

/** Taxta ichidagi nuqta (x, y — tarmoq boshidan, px) -> katak nomi yoki null (tashqarida). */
export function squareFromPoint(x, y, gridSize, flipped) {
  if (!(gridSize > 0) || x < 0 || y < 0 || x >= gridSize || y >= gridSize) return null;
  const cell = gridSize / 8;
  return squareAt(Math.floor(x / cell), Math.floor(y / cell), flipped);
}

export const isCapture = (m) => m.flags.includes('c') || m.flags.includes('e');
export const isPromotion = (m) => !!m.promotion;

/** `legalMovesFrom` natijasi -> { to: [yurishlar] } (promotion da bitta katakka 4 ta yurish). */
export function groupTargets(moves) {
  const map = new Map();
  for (const m of moves) {
    if (!map.has(m.to)) map.set(m.to, []);
    map.get(m.to).push(m);
  }
  return map;
}

/**
 * Urilgan donalar: { w: [...] } — OQ urgan (qora) donalar, { b: [...] } — QORA urgan (oq) donalar.
 * Qiymati bo'yicha kamayish tartibida. diff > 0 — oq ustun (urilgan material bo'yicha).
 */
export function capturedSummary(moves) {
  const byWhite = [];
  const byBlack = [];
  for (const m of moves) {
    if (!m.captured) continue;
    (m.color === 'w' ? byWhite : byBlack).push(m.captured);
  }
  const rank = (a, b) => PIECE_VALUE[b] - PIECE_VALUE[a] || a.localeCompare(b);
  byWhite.sort(rank);
  byBlack.sort(rank);
  const sum = (arr) => arr.reduce((s, t) => s + PIECE_VALUE[t], 0);
  return { w: byWhite, b: byBlack, diff: sum(byWhite) - sum(byBlack) };
}

/** Material farqi -> oq ulushi (0..1). ±10 piyoda farqida bar to'ladi (tez to'yinadi, lekin 0/1 ga yetmaydi). */
export function materialShare(diff) {
  return 0.5 + 0.5 * Math.tanh(diff / 6);
}

/** SAN ro'yxati -> [{ n, w, b? }] (1. e4 e5). */
export function moveRows(sans) {
  const rows = [];
  for (let i = 0; i < sans.length; i += 2) rows.push({ n: i / 2 + 1, w: sans[i], b: sans[i + 1] });
  return rows;
}

/** Piyoda almashtirish ustuni: nechta katak balandlikda va qaysi tomonga ochiladi. */
export function promotionStack(toSq, flipped) {
  const { col, row } = screenPos(toSq, flipped);
  return { col, row, dir: row === 0 ? 1 : -1 };   // tepa qatordan pastga, pastki qatordan yuqoriga
}

/** Klaviatura: strelka bosilganda ekrandagi katak bo'yicha siljish. */
export function moveFocus(sq, key, flipped) {
  let { col, row } = screenPos(sq, flipped);
  if (key === 'ArrowLeft') col -= 1;
  else if (key === 'ArrowRight') col += 1;
  else if (key === 'ArrowUp') row -= 1;
  else if (key === 'ArrowDown') row += 1;
  else if (key === 'Home') col = 0;
  else if (key === 'End') col = 7;
  col = Math.max(0, Math.min(7, col));
  row = Math.max(0, Math.min(7, row));
  return squareAt(col, row, flipped);
}

/**
 * Maslahat strelkasi (taxta birliklarida 0..8, SVG viewBox "0 0 8 8"): chiziq `from` markazidan `to` markaziga,
 * uchi qo'shni qirrali uchburchak. Chiziq uchburchak asosida tugaydi (uchi ustma-ust tushmasin).
 */
export function hintArrow(from, to, flipped) {
  const a = screenPos(from, flipped);
  const b = screenPos(to, flipped);
  const x1 = a.col + 0.5; const y1 = a.row + 0.5;
  const x2 = b.col + 0.5; const y2 = b.row + 0.5;
  const dx = x2 - x1; const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len; const uy = dy / len;
  const headLen = 0.4;
  const half = 0.24;
  const bx = x2 - ux * headLen; const by = y2 - uy * headLen;
  const px = -uy; const py = ux;
  return {
    x1, y1, x2: bx, y2: by,
    head: [[x2, y2], [bx + px * half, by + py * half], [bx - px * half, by - py * half]],
  };
}
