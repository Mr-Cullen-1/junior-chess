// Psevdo-legal yurishlar generatsiyasi (0x88). Legal filtr — Position da (makeMove bilan sinab).
//
// Yurish — bitta butun son (int):
//   bit 0..6   from (0x88 katak)
//   bit 7..13  to
//   bit 14..16 promotion turi (0 = yo'q, 2 = ot, 3 = fil, 4 = rux, 5 = farzin)
//   bit 17..21 bayroqlar (F_*)
import {
  PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, WHITE, BLACK,
  CASTLE_WK, CASTLE_WQ, CASTLE_BK, CASTLE_BQ,
  KNIGHT_OFFSETS, KING_OFFSETS, BISHOP_DIRS, ROOK_DIRS, isAttacked,
} from './board.js';

export const F_CAPTURE = 1;
export const F_EP = 2;          // en passant (F_CAPTURE ham yoqiladi)
export const F_DOUBLE = 4;      // piyoda 2 katak
export const F_CASTLE_K = 8;
export const F_CASTLE_Q = 16;

export const encodeMove = (from, to, promo, flags) => from | (to << 7) | (promo << 14) | (flags << 17);
export const moveFrom = (m) => m & 127;
export const moveTo = (m) => (m >> 7) & 127;
export const movePromo = (m) => (m >> 14) & 7;
export const moveFlags = (m) => m >> 17;

const PROMO_ORDER = [QUEEN, ROOK, BISHOP, KNIGHT];

function pushPawnMove(moves, from, to, flags, promoting) {
  if (promoting) {
    for (let i = 0; i < 4; i++) moves.push(encodeMove(from, to, PROMO_ORDER[i], flags));
  } else {
    moves.push(encodeMove(from, to, 0, flags));
  }
}

/**
 * `pos` (board, side, castling, epSq) uchun psevdo-legal yurishlarni `moves` massiviga yozadi.
 * Qirol shoh ostida qolishi bu yerda tekshirilmaydi (rokirovkadan tashqari).
 */
export function generatePseudo(pos, moves) {
  const b = pos.board;
  const side = pos.side;
  const enemy = side ^ BLACK;
  const dir = side === WHITE ? 16 : -16;
  const startRank = side === WHITE ? 1 : 6;
  const promoRank = side === WHITE ? 7 : 0;

  for (let sq = 0; sq < 128; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = b[sq];
    if (!p || (p & BLACK) !== side) continue;
    const type = p & 7;

    if (type === PAWN) {
      let to = sq + dir;
      if (!b[to]) {
        const promoting = (to >> 4) === promoRank;
        pushPawnMove(moves, sq, to, 0, promoting);
        if (!promoting && (sq >> 4) === startRank && !b[to + dir]) {
          moves.push(encodeMove(sq, to + dir, 0, F_DOUBLE));
        }
      }
      for (let c = -1; c <= 1; c += 2) {
        to = sq + dir + c;
        if (to & 0x88) continue;
        const t = b[to];
        if (t) {
          if ((t & BLACK) === enemy) pushPawnMove(moves, sq, to, F_CAPTURE, (to >> 4) === promoRank);
        } else if (to === pos.epSq) {
          moves.push(encodeMove(sq, to, 0, F_CAPTURE | F_EP));
        }
      }
    } else if (type === KNIGHT || type === KING) {
      const offs = type === KNIGHT ? KNIGHT_OFFSETS : KING_OFFSETS;
      for (let i = 0; i < 8; i++) {
        const to = sq + offs[i];
        if (to & 0x88) continue;
        const t = b[to];
        if (!t) moves.push(encodeMove(sq, to, 0, 0));
        else if ((t & BLACK) === enemy) moves.push(encodeMove(sq, to, 0, F_CAPTURE));
      }
    } else {
      const dirs = type === BISHOP ? BISHOP_DIRS : type === ROOK ? ROOK_DIRS : null;
      const n = dirs ? 4 : 8;
      for (let i = 0; i < n; i++) {
        // Farzin: 8 yo'nalish (fil + rux yo'nalishlari)
        const d = dirs ? dirs[i] : (i < 4 ? BISHOP_DIRS[i] : ROOK_DIRS[i - 4]);
        for (let to = sq + d; !(to & 0x88); to += d) {
          const t = b[to];
          if (!t) { moves.push(encodeMove(sq, to, 0, 0)); continue; }
          if ((t & BLACK) === enemy) moves.push(encodeMove(sq, to, 0, F_CAPTURE));
          break;
        }
      }
    }
  }

  // Rokirovka: huquq bor, oradagi kataklar bo'sh, qirol va u o'tadigan/tushadigan kataklar hujum ostida emas
  const cr = pos.castling;
  if (side === WHITE) {
    if (cr & (CASTLE_WK | CASTLE_WQ) && b[0x04] === KING) {
      if ((cr & CASTLE_WK) && !b[0x05] && !b[0x06] && b[0x07] === ROOK
        && !isAttacked(b, 0x04, BLACK) && !isAttacked(b, 0x05, BLACK) && !isAttacked(b, 0x06, BLACK)) {
        moves.push(encodeMove(0x04, 0x06, 0, F_CASTLE_K));
      }
      if ((cr & CASTLE_WQ) && !b[0x03] && !b[0x02] && !b[0x01] && b[0x00] === ROOK
        && !isAttacked(b, 0x04, BLACK) && !isAttacked(b, 0x03, BLACK) && !isAttacked(b, 0x02, BLACK)) {
        moves.push(encodeMove(0x04, 0x02, 0, F_CASTLE_Q));
      }
    }
  } else if (cr & (CASTLE_BK | CASTLE_BQ) && b[0x74] === (BLACK | KING)) {
    if ((cr & CASTLE_BK) && !b[0x75] && !b[0x76] && b[0x77] === (BLACK | ROOK)
      && !isAttacked(b, 0x74, WHITE) && !isAttacked(b, 0x75, WHITE) && !isAttacked(b, 0x76, WHITE)) {
      moves.push(encodeMove(0x74, 0x76, 0, F_CASTLE_K));
    }
    if ((cr & CASTLE_BQ) && !b[0x73] && !b[0x72] && !b[0x71] && b[0x70] === (BLACK | ROOK)
      && !isAttacked(b, 0x74, WHITE) && !isAttacked(b, 0x73, WHITE) && !isAttacked(b, 0x72, WHITE)) {
      moves.push(encodeMove(0x74, 0x72, 0, F_CASTLE_Q));
    }
  }
  return moves;
}
