import { useEffect, useRef } from 'react';
import { usePieces } from './pieces.js';
import { PROMO_ORDER, promotionStack } from './gameModel.js';
import { pieceName, t } from './i18n.js';

export const BOARD_FRAME = 7; // px, CSS dagi --frame bilan bir xil

/** Piyoda almashtirish: shu katak ustunida 4 dona (Farzin, Rux, Fil, Ot). Hech biri oldindan tanlanmagan. */
export default function PromotionPicker({ lang, to, color, flipped, sq, onPick, onCancel }) {
  const PIECE_IMG = usePieces();
  const { col, dir } = promotionStack(to, flipped);
  const btn = Math.max(sq, 44);                       // tugma kamida 44 px (A.6)
  const boardPx = 8 * sq + 2 * BOARD_FRAME;
  const left = Math.max(0, Math.min(boardPx - btn, BOARD_FRAME + col * sq + (sq - btn) / 2));
  const top = dir === 1 ? BOARD_FRAME : BOARD_FRAME + 8 * sq - 4 * btn;
  const firstRef = useRef(null);

  useEffect(() => {
    firstRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div className="ch-promo-layer" onPointerDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div
        className={`ch-promo ${dir === 1 ? 'down' : 'up'}`}
        role="group"
        aria-label={t(lang, 'promoteTitle')}
        style={{ left, top, width: btn, '--btn': `${btn}px` }}
      >
        {PROMO_ORDER.map((p, i) => (
          <button
            key={p}
            type="button"
            ref={i === 0 ? firstRef : null}
            className="ch-promo-btn"
            aria-label={pieceName(lang, p)}
            onClick={() => onPick(p)}
          >
            <img src={PIECE_IMG[color + p]} alt="" draggable={false} />
          </button>
        ))}
      </div>
    </div>
  );
}
