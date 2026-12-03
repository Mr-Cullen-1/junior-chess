import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePieces } from './pieces.js';
import { TEXTURES } from './assets/textures.js';
import { BOARD_THEMES, DEFAULT_BOARD_THEME } from './theme.js';
import { colorName, pieceName, t } from './i18n.js';
import { groupTargets, hintArrow, isCapture, moveFocus, screenPos, squaresInOrder } from './gameModel.js';
import PromotionPicker from './PromotionPicker.jsx';
import BoardArtwork from './BoardArtwork.jsx';

const ROWS = [0, 1, 2, 3, 4, 5, 6, 7];
const SLIDE_MS = 170;           // sirpanish (pastga qo'nish effekti +90 ms)           // dona yurish animatsiyasi (150–200 ms)

/** `to` katagidagi donani `from` katagidan siljib kelayotgandek ko'rsatadi (WAAPI; yo'q bo'lsa — hech narsa). */
function slide(grid, from, to, flipped, sq) {
  const el = grid.querySelector(`[data-sq="${to}"] .ch-piece`);
  if (!el || typeof el.animate !== 'function') return;
  const a = screenPos(from, flipped);
  const b = screenPos(to, flipped);
  el.style.zIndex = '5';
  const done = () => { el.style.zIndex = ''; };
  // Sirpanib keladi, joyiga tushganda ozgina "sakraydi" (squash): bitta WAAPI animatsiya
  const anim = el.animate(
    [
      { transform: `translate(${(a.col - b.col) * sq}px, ${(a.row - b.row) * sq}px) scale(1.08)`, offset: 0 },
      { transform: 'translate(0, 0) scale(1.08)', offset: 0.72, easing: 'ease-out' },
      { transform: 'translate(0, 0) scale(.94)', offset: 0.86, easing: 'ease-out' },
      { transform: 'translate(0, 0) scale(1)', offset: 1 },
    ],
    { duration: SLIDE_MS + 90, easing: 'cubic-bezier(.2, .8, .2, 1)' },
  );
  anim.onfinish = done;
  anim.oncancel = done;
  return anim;
}

const DRAG_THRESHOLD = 6; // px: bundan kam siljish — oddiy bosish (click)

/**
 * Taxta. Ikki usul: bosib-bosib yurish (click-to-move) va sudrash (drag & drop) — ikkalasi ham touch bilan ishlaydi.
 * Klaviatura: strelkalar — katakni almashtirish, Enter/Space — tanlash/yurish, Esc — bekor qilish.
 * Qoidalarni bilmaydi: legal yurishlarni `movesFrom(sq)` dan oladi, yurishni `onMove(from, to, promotion)` ga beradi.
 */
function Board({ lang, view, flipped, sq, themeId, pieceStyle, interactive, movesFrom, onMove, hint, motion = true, frame = 7, checkmateReveal = false }) {
  const PIECE_IMG = usePieces();
  const [selected, setSelected] = useState(null);
  const [focusSq, setFocusSq] = useState('e2');
  const [dragging, setDragging] = useState(false);
  const [promo, setPromo] = useState(null); // { from, to, moves }
  const gridRef = useRef(null);
  const ghostRef = useRef(null);
  const dragRef = useRef(null);
  const prevLen = useRef(view.moves.length);
  const skipAnim = useRef(-1);         // sudrab tashlangan yurish allaqachon joyida: shu yurish (yarim yurishlar soni) animatsiyasiz

  const theme = BOARD_THEMES[themeId] || BOARD_THEMES[DEFAULT_BOARD_THEME];
  const squares = useMemo(() => squaresInOrder(flipped), [flipped]);

  // Pozitsiya o'zgarsa (yurish, undo, yangi o'yin) — tanlov va promotion yopiladi
  useEffect(() => { setSelected(null); setPromo(null); setDragging(false); dragRef.current = null; }, [view.version]);
  useEffect(() => { if (!interactive) { setSelected(null); setPromo(null); } }, [interactive]);

  const targets = useMemo(() => (selected ? groupTargets(movesFrom(selected)) : new Map()), [selected, view.version, movesFrom]);

  const isOwn = useCallback((s) => view.board[s] && view.board[s].color === view.turn, [view]);

  const tryMove = useCallback((from, to) => {
    const list = targets.get(to);
    if (!list) return false;
    if (list[0].promotion) { setPromo({ from, to }); setSelected(null); return true; }
    setSelected(null);
    onMove(from, to);
    return true;
  }, [targets, onMove]);

  // Bosish (sichqoncha/touch/klaviatura uchun umumiy mantiq)
  const activate = useCallback((s) => {
    if (!interactive || promo) return;
    if (selected && targets.has(s)) { tryMove(selected, s); return; }
    if (isOwn(s)) setSelected(selected === s ? null : s);
    else setSelected(null);
  }, [interactive, promo, selected, targets, tryMove, isOwn]);

  // ----- Pointer (click + drag) -----
  // Hit-test the rendered cells, including CSS perspective. A bounding rectangle
  // divided into eight is incorrect on a projected board (especially its far edge).
  const squareAtPoint = (x, y) => {
    const cell = document.elementsFromPoint(x, y).find((el) => el.hasAttribute('data-sq') && gridRef.current?.contains(el));
    return cell?.getAttribute('data-sq') || null;
  };
  const pointToSquare = (e) => squareAtPoint(e.clientX, e.clientY);

  const onPointerDown = (e) => {
    skipAnim.current = -1;                       // yangi bosish: eski "sudrab tashlash" belgisi bekor (masalan, promotion bekor qilingan)
    if (!interactive || promo) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const s = pointToSquare(e);
    if (!s) return;
    setFocusSq(s);
    if (selected && targets.has(s)) { tryMove(selected, s); e.preventDefault(); return; }
    if (isOwn(s)) {
      dragRef.current = {
        id: e.pointerId, from: s, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY,
        active: false, wasSelected: selected === s, touch: e.pointerType !== 'mouse',
      };
      setSelected(s);
      try { gridRef.current.setPointerCapture(e.pointerId); } catch { /* ba'zi brauzerlar */ }
    } else {
      setSelected(null);
    }
  };

  const placeGhost = () => {
    const d = dragRef.current;
    const el = ghostRef.current;
    if (!d || !el) return;
    const lift = d.touch ? sq * 0.55 : 0;       // barmoq donani yopmasligi uchun
    const target = squareAtPoint(d.x, d.y - lift);
    if (!target) { el.style.opacity = '0'; return; }
    el.style.opacity = '1';
    const cell = gridRef.current.querySelector(`[data-sq="${target}"]`);
    const rect = cell.getBoundingClientRect();
    const p = screenPos(target, flipped);
    const x = (p.col + (d.x - rect.left) / rect.width) * sq;
    const y = (p.row + (d.y - lift - rect.top) / rect.height) * sq;
    el.style.transform = `translate(${x - el.offsetWidth / 2}px, ${y - el.offsetHeight / 2}px)`;
  };

  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    d.x = e.clientX; d.y = e.clientY;
    if (!d.active && Math.hypot(d.x - d.x0, d.y - d.y0) > DRAG_THRESHOLD) { d.active = true; setDragging(true); }
    if (d.active) placeGhost();
  };

  const finishPointer = (e, cancelled) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    try { gridRef.current.releasePointerCapture(e.pointerId); } catch { /* yo'q */ }
    if (d.active) {
      setDragging(false);
      if (!cancelled) {
        const lift = d.touch ? sq * 0.55 : 0;
        const to = squareAtPoint(e.clientX, e.clientY - lift);
        if (to && to !== d.from && targets.has(to)) { skipAnim.current = view.moves.length + 1; tryMove(d.from, to); }
      }
    } else if (!cancelled && d.wasSelected) {
      setSelected(null);   // tanlangan donaga qayta bosish — bekor
    }
  };

  useLayoutEffect(() => { if (dragging) placeGhost(); });

  // ----- Yurish animatsiyasi: faqat bitta yangi yarim yurish (undo, sakrash, sudrash — yo'q), reduced-motion da — yo'q -----
  useLayoutEffect(() => {
    const len = view.moves.length;
    const prev = prevLen.current;
    prevLen.current = len;
    const m = view.last;
    if (len !== prev + 1 || !m || !gridRef.current) return;
    const skipped = skipAnim.current === len;
    skipAnim.current = -1;
    if (skipped) return;
    if (!motion || (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const animations = [slide(gridRef.current, m.from, m.to, flipped, sq)];
    if (m.flags === 'k' || m.flags === 'q') {                       // rokirovka: rux ham siljiydi
      const r = m.from[1];
      if (m.flags === 'k') animations.push(slide(gridRef.current, `h${r}`, `f${r}`, flipped, sq));
      else animations.push(slide(gridRef.current, `a${r}`, `d${r}`, flipped, sq));
    }
    return () => animations.forEach(animation => animation?.cancel());
  }, [view.version]); // eslint-disable-line react-hooks/exhaustive-deps

  // ----- Klaviatura -----
  const onKeyDown = (e) => {
    if (promo) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const next = moveFocus(focusSq, e.key, flipped);
      setFocusSq(next);
      requestAnimationFrame(() => gridRef.current?.querySelector(`[data-sq="${next}"]`)?.focus());
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activate(focusSq);
    } else if (e.key === 'Escape') {
      setSelected(null);
    }
  };

  const confirmPromotion = (piece) => {
    const p = promo;
    setPromo(null);
    onMove(p.from, p.to, piece);
  };

  const hintShape = useMemo(() => (hint ? hintArrow(hint.from, hint.to, flipped) : null), [hint, flipped]);
  const dragFrom = dragging && dragRef.current ? dragRef.current.from : null;
  const dragPiece = dragFrom ? view.board[dragFrom] : null;
  const last = view.last;

  const frameStyle = { '--sq': `${sq}px`, '--frame': `${frame}px` };
  if (theme.texture) {
    frameStyle['--tex-light'] = `url(${TEXTURES[`${theme.id}-light`]})`;
    frameStyle['--tex-dark'] = `url(${TEXTURES[`${theme.id}-dark`]})`;
  }

  return (
    <div className={`ch-board theme-${theme.id} ${theme.artwork ? 'has-art' : ''} is-${pieceStyle || '2d'} ${promo ? 'is-promoting' : ''}`} style={frameStyle}>
      <BoardArtwork themeId={theme.id} flipped={flipped} />
      <div
        className={`ch-grid ${dragging ? 'is-dragging' : ''}`}
        ref={gridRef}
        role="grid"
        aria-label={t(lang, 'board')}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => finishPointer(e, false)}
        onPointerCancel={(e) => finishPointer(e, true)}
        onKeyDown={onKeyDown}
      >
        {ROWS.map((row) => (
          <div role="row" className="ch-row" key={row}>
        {squares.slice(row * 8, row * 8 + 8).map((s, col) => {
          const piece = view.board[s];
          const light = (s.charCodeAt(0) - 97 + Number(s[1])) % 2 === 0;
          const targetList = targets.get(s);
          const cls = ['ch-sq', light ? 'is-light' : 'is-dark'];
          if (last && (s === last.from || s === last.to)) cls.push('is-last');
          if (last && last.captured && s === last.to) cls.push('is-cap');
          if (selected === s) cls.push('is-selected');
          if (targetList) cls.push(isCapture(targetList[0]) ? 'is-capture' : 'is-target');
          if (view.checkSq === s) cls.push('is-check');
          if (checkmateReveal && view.checkSq === s) cls.push('is-checkmated');
          if (checkmateReveal && last?.to === s) cls.push('is-mating-piece');
          if (dragFrom === s) cls.push('is-drag-src');
          if (hint && (s === hint.from || s === hint.to)) cls.push('is-hint');
          if (interactive && !promo && isOwn(s)) cls.push('is-own');

          let label = piece
            ? t(lang, 'square', { square: s, piece: t(lang, 'pieceOf', { color: colorName(lang, piece.color), piece: pieceName(lang, piece.type) }) })
            : t(lang, 'squareEmpty', { square: s });
          if (selected === s) label += `, ${t(lang, 'selected')}`;
          if (targetList) label += `, ${t(lang, isCapture(targetList[0]) ? 'captureMove' : 'legalMove')}`;

          return (
            <div
              key={s}
              role="gridcell"
              data-sq={s}
              className={cls.join(' ')}
              aria-label={label}
              aria-selected={selected === s}
              tabIndex={s === focusSq ? 0 : -1}
              onFocus={() => setFocusSq(s)}
            >
              {view.checkSq === s && <span className="ch-glow" />}
              {piece && <img className={`ch-piece piece-${piece.type}`} src={PIECE_IMG[piece.color + piece.type]} alt="" draggable={false} />}
              {targetList && <span className={isCapture(targetList[0]) ? 'ch-ring' : 'ch-dot'} />}
              {col === 0 && <span className="ch-coord ch-rank">{s[1]}</span>}
              {row === 7 && <span className="ch-coord ch-file">{s[0]}</span>}
            </div>
          );
        })}
          </div>
        ))}
        {hintShape && (
          <svg className="ch-hint" viewBox="0 0 8 8" role="img" aria-label={t(lang, 'hintLabel', { from: hint.from, to: hint.to })} data-from={hint.from} data-to={hint.to}>
            <line x1={hintShape.x1} y1={hintShape.y1} x2={hintShape.x2} y2={hintShape.y2} />
            <polygon points={hintShape.head.map((p) => p.join(',')).join(' ')} />
          </svg>
        )}
        {dragPiece && (
          <img ref={ghostRef} className={`ch-ghost piece-${dragPiece.type}`} src={PIECE_IMG[dragPiece.color + dragPiece.type]} alt="" draggable={false} />
        )}
      </div>
      {checkmateReveal && view.checkSq && (
        <div className="ch-mate-banner" aria-hidden="true" style={{top:screenPos(view.checkSq, flipped).row >= 4 ? '28%' : '72%'}}>
          <span className="ch-mate-eyebrow">{t(lang, 'gameOver')}</span>
          <strong>{t(lang, 'reasonCheckmate')}</strong>
          <span className="ch-mate-winner">{t(lang, view.result === '1-0' ? 'whiteWins' : 'blackWins')}</span>
          <span className="ch-mate-explanation">{t(lang, 'mateExplanation')}</span>
        </div>
      )}
      {promo && (
        <PromotionPicker
          frame={frame}
          lang={lang}
          to={promo.to}
          color={view.turn}
          flipped={flipped}
          sq={sq}
          onPick={confirmPromotion}
          onCancel={() => setPromo(null)}
        />
      )}
    </div>
  );
}

export default memo(Board);
