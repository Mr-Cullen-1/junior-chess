import { useCallback, useMemo, useRef, useState } from 'react';
import { Position } from '../engine/position.js';
import { squaresInOrder } from './gameModel.js';

const ALL_SQUARES = squaresInOrder(false);
const fresh = () => ({ pos: Position.fromFen(), moves: [], forced: null });

/**
 * Bitta partiya holati. `Position` o'zgaruvchan obyekt, shuning uchun u ref da turadi;
 * har o'zgarishda `version` oshiriladi va `view` qayta hisoblanadi.
 * Qoidalar faqat engine da. Pozitsiyadan tashqari tugashlar (vaqt, taslim, kelishilgan durang) `forced` da.
 */
export function useGame() {
  const ref = useRef(null);
  if (!ref.current) ref.current = fresh();
  const [version, setVersion] = useState(0);

  const view = useMemo(() => {
    const { pos, moves, forced } = ref.current;
    const status = pos.status();
    const inCheck = pos.inCheck();
    const board = {};
    let checkSq = null;
    for (const sq of ALL_SQUARES) {
      const p = pos.pieceAt(sq);
      if (p) {
        board[sq] = p;
        if (inCheck && p.type === 'k' && p.color === pos.turn) checkSq = sq;
      }
    }
    const final = forced || (status.over ? status : null);
    return {
      version,
      turn: pos.turn,
      board,
      moves,
      last: moves.length ? moves[moves.length - 1] : null,
      inCheck: inCheck && !forced,
      checkSq: forced ? null : checkSq,
      over: !!final,
      result: final ? final.result : null,
      reason: final ? final.reason : null,
      fen: pos.toFen(),
    };
  }, [version]);

  /** Tanlangan katakdan legal yurishlar. */
  const movesFrom = useCallback((sq) => ref.current.pos.legalMovesFrom(sq), []);

  const isOver = () => ref.current.forced || ref.current.pos.status().over;

  /** Yurishni bajaradi. Muvaffaqiyatda yurish obyektini, aks holda null qaytaradi. */
  const play = useCallback((from, to, promotion) => {
    const g = ref.current;
    if (isOver()) return null;
    let move;
    try {
      move = g.pos.makeMove(promotion ? { from, to, promotion } : { from, to });
    } catch {
      return null;
    }
    g.moves = [...g.moves, move];
    setVersion((v) => v + 1);
    return move;
  }, []);

  /** Oxirgi yarim yurishni qaytaradi (partiya tugagan bo'lsa — yo'q). */
  const undo = useCallback(() => {
    const g = ref.current;
    if (!g.moves.length || isOver()) return false;
    g.pos.unmakeMove();
    g.moves = g.moves.slice(0, -1);
    setVersion((v) => v + 1);
    return true;
  }, []);

  /** Pozitsiyadan tashqari tugash: vaqt tugadi, taslim, kelishilgan durang. Bir marta (ikkinchi chaqiruv e'tiborsiz). */
  const end = useCallback((result, reason) => {
    const g = ref.current;
    if (isOver()) return false;
    g.forced = { over: true, result, reason };
    setVersion((v) => v + 1);
    return true;
  }, []);

  const reset = useCallback(() => {
    ref.current = fresh();
    setVersion((v) => v + 1);
  }, []);

  /** Vaqt tugash qoidasi uchun (engine `hasMatingMaterial`). */
  const matingMaterial = useCallback((color) => ref.current.pos.hasMatingMaterial(color), []);
  const position = useCallback(() => ref.current.pos, []);

  return { view, movesFrom, play, undo, end, reset, matingMaterial, position };
}
