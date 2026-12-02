import { useEffect, useMemo, useRef } from 'react';
import { moveRows } from './gameModel.js';
import { t } from './i18n.js';

/**
 * SAN tarixi. `variant="list"` — yon panelda ikki ustunli (oq/qora) ro'yxat, `variant="strip"` — tik maketda bir qatorli lenta.
 * `current` — ko'rsatilayotgan yarim yurish soni (standart: oxirgisi); shu yurish ajralib turadi.
 * `onSelect(ply)` berilsa (taxtani ko'rish) yurishlar tugma bo'ladi: bosilsa shu yurishdan keyingi pozitsiyaga o'tiladi.
 * Yangi yurishda oxiriga skroll qilinadi; tanlangan yurish ko'rinish maydoniga keltiriladi (faqat shu ichki ramka skroll qiladi).
 */
export default function MoveList({ lang, sans, variant, current, onSelect }) {
  const rows = useMemo(() => moveRows(sans), [sans]);
  const boxRef = useRef(null);
  const shown = current === undefined ? sans.length : current;
  const curIdx = shown - 1;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    if (variant === 'strip') el.scrollLeft = el.scrollWidth;
    else el.scrollTop = el.scrollHeight;
  }, [sans.length, variant]);

  useEffect(() => {
    const el = boxRef.current && boxRef.current.querySelector('.is-current');
    if (onSelect && el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [shown, onSelect]);

  const cell = (idx, text) => {
    if (!text) return <span className="ch-move" />;
    const cur = idx === curIdx;
    const props = { className: `ch-move ${cur ? 'is-current' : ''}`, 'aria-current': cur ? 'true' : undefined };
    return onSelect
      ? <button type="button" {...props} data-ply={idx + 1} onClick={() => onSelect(idx + 1)}>{text}</button>
      : <span {...props}>{text}</span>;
  };

  return (
    <div className={`ch-moves ch-moves-${variant}`} ref={boxRef} role="log" aria-label={t(lang, 'moves')}>
      {variant === 'list' && <div className="ch-moves-title">{t(lang, 'movesHistory')}</div>}
      {rows.length === 0 && <span className="ch-moves-empty">{t(lang, 'noMoves')}</span>}
      {rows.map((r, i) => (
        <div className="ch-move-row" key={r.n}>
          <span className="ch-move-n">{r.n}.</span>
          {cell(i * 2, r.w)}
          {cell(i * 2 + 1, r.b)}
        </div>
      ))}
    </div>
  );
}
