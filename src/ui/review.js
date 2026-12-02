// "Taxtani ko'rish": o'yin tugagach yurishlar tarixi bo'yicha oldinga/orqaga. Berilgan yurishlar ro'yxatidan `ply`-yarim yurishdagi
// pozitsiyani qayta o'ynab, Board kutadigan `view` shaklida qaytaradi. Sof JS (faqat engine). Testlari: tests/review.test.js
import { Position } from '../engine/position.js';
import { squaresInOrder } from './gameModel.js';

const ALL = squaresInOrder(false);

/** `moves` — ochiq yurish obyektlari ({ from, to, promotion?, ... }); standart boshlang'ich pozitsiyadan. `ply` 0..moves.length. */
export function viewAt(moves, ply) {
  const n = Math.max(0, Math.min(moves.length, ply));
  const pos = Position.fromFen();
  for (let i = 0; i < n; i++) {
    const m = moves[i];
    pos.makeMove(m.promotion ? { from: m.from, to: m.to, promotion: m.promotion } : { from: m.from, to: m.to });
  }
  const inCheck = pos.inCheck();
  const board = {};
  let checkSq = null;
  for (const sq of ALL) {
    const p = pos.pieceAt(sq);
    if (p) {
      board[sq] = p;
      if (inCheck && p.type === 'k' && p.color === pos.turn) checkSq = sq;
    }
  }
  return {
    version: `review-${n}`,
    turn: pos.turn,
    board,
    moves: moves.slice(0, n),
    last: n ? moves[n - 1] : null,
    inCheck,
    checkSq,
    over: false,
    fen: pos.toFen(),
  };
}
