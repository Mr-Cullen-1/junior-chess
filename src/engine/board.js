// 0x88 taxta: konstantalar, kataklar, FEN belgilari, hujum tekshiruvi.
// Sof JS (React/DOM yo'q). Ichki ko'rinish (0x88 sonlari) tashqariga chiqmaydi — Position faqat 'e2' kabi kataklarni beradi.
//
// Katak: sq = rank * 16 + file  (a1 = 0x00, h1 = 0x07, a8 = 0x70, h8 = 0x77). Taxtadan tashqari: (sq & 0x88) !== 0.
// Dona kodi: tur (1..6) | rang (0 = oq, 8 = qora). Bo'sh katak = 0.

export const EMPTY = 0;
export const PAWN = 1;
export const KNIGHT = 2;
export const BISHOP = 3;
export const ROOK = 4;
export const QUEEN = 5;
export const KING = 6;

export const WHITE = 0;
export const BLACK = 8;

// Rokirovka huquqlari (bitlar)
export const CASTLE_WK = 1;
export const CASTLE_WQ = 2;
export const CASTLE_BK = 4;
export const CASTLE_BQ = 8;

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const FILES = 'abcdefgh';
const TYPE_CHARS = ' pnbrqk';

// Yurish yo'nalishlari (0x88 ofsetlari)
export const KNIGHT_OFFSETS = [-33, -31, -18, -14, 14, 18, 31, 33];
export const KING_OFFSETS = [-17, -16, -15, -1, 1, 15, 16, 17];
export const BISHOP_DIRS = [-17, -15, 15, 17];
export const ROOK_DIRS = [-16, -1, 1, 16];

// Katakdan yurilganda/katakka kelinganda yo'qoladigan rokirovka huquqlari
export const CASTLE_MASK = new Int8Array(128);
CASTLE_MASK[0x00] = CASTLE_WQ;
CASTLE_MASK[0x04] = CASTLE_WK | CASTLE_WQ;
CASTLE_MASK[0x07] = CASTLE_WK;
CASTLE_MASK[0x70] = CASTLE_BQ;
CASTLE_MASK[0x74] = CASTLE_BK | CASTLE_BQ;
CASTLE_MASK[0x77] = CASTLE_BK;

export function sqToAlg(sq) {
  return FILES[sq & 7] + ((sq >> 4) + 1);
}

/** 'e2' → 0x14. Noto'g'ri bo'lsa -1. */
export function algToSq(s) {
  if (typeof s !== 'string' || s.length !== 2) return -1;
  const file = FILES.indexOf(s[0]);
  const rank = s.charCodeAt(1) - 49; // '1' = 49
  if (file < 0 || rank < 0 || rank > 7) return -1;
  return rank * 16 + file;
}

/** FEN harfi → dona kodi ('P' → 1, 'p' → 9). Noto'g'ri bo'lsa 0. */
export function pieceFromChar(ch) {
  const lower = ch.toLowerCase();
  const type = TYPE_CHARS.indexOf(lower);
  if (type < 1 || ch.length !== 1) return 0;
  return type | (ch === lower ? BLACK : WHITE);
}

/** Dona kodi → FEN harfi (1 → 'P', 9 → 'p'). */
export function pieceToChar(piece) {
  const c = TYPE_CHARS[piece & 7];
  return piece & BLACK ? c : c.toUpperCase();
}

/** Dona turi → kichik harf ('p','n','b','r','q','k'). */
export function typeToChar(piece) {
  return TYPE_CHARS[piece & 7];
}

/**
 * `sq` katagi `by` rangidagi (0 = oq, 8 = qora) biror dona tomonidan hujum ostidami.
 */
export function isAttacked(b, sq, by) {
  let s;
  // Piyodalar: oq piyoda yuqoriga (+15/+17) uradi, ya'ni hujumchi sq dan 15/17 pastda turadi
  if (by === WHITE) {
    s = sq - 15; if (!(s & 0x88) && b[s] === PAWN) return true;
    s = sq - 17; if (!(s & 0x88) && b[s] === PAWN) return true;
  } else {
    s = sq + 15; if (!(s & 0x88) && b[s] === (BLACK | PAWN)) return true;
    s = sq + 17; if (!(s & 0x88) && b[s] === (BLACK | PAWN)) return true;
  }
  const knight = by | KNIGHT;
  for (let i = 0; i < 8; i++) {
    s = sq + KNIGHT_OFFSETS[i];
    if (!(s & 0x88) && b[s] === knight) return true;
  }
  const king = by | KING;
  for (let i = 0; i < 8; i++) {
    s = sq + KING_OFFSETS[i];
    if (!(s & 0x88) && b[s] === king) return true;
  }
  const bishop = by | BISHOP;
  const rook = by | ROOK;
  const queen = by | QUEEN;
  for (let i = 0; i < 4; i++) {
    const d = BISHOP_DIRS[i];
    for (s = sq + d; !(s & 0x88); s += d) {
      const p = b[s];
      if (p) { if (p === bishop || p === queen) return true; break; }
    }
  }
  for (let i = 0; i < 4; i++) {
    const d = ROOK_DIRS[i];
    for (s = sq + d; !(s & 0x88); s += d) {
      const p = b[s];
      if (p) { if (p === rook || p === queen) return true; break; }
    }
  }
  return false;
}
