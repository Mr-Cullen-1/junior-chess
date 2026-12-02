import { useEffect, useMemo, useRef } from 'react';
import { moveRows } from './gameModel.js';
import { t } from './i18n.js';

/**
 * SAN tarixi. `variant="list"` — yon panelda ikki ustunli (oq/qora) ro'yxat, `variant="strip"` — tik maketda bir qatorli lenta.
 * Oxirgi yurish ajralib turadi; yangi yurishda oxiriga skroll qilinadi (faqat shu ichki ramka skroll qiladi).
 */
export default function MoveList({ lang, sans, variant }) {
  const rows = useMemo(() => moveRows(sans), [sans]);
  const boxRef = useRef(null);
  const lastIdx = sans.length - 1;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    if (variant === 'strip') el.scrollLeft = el.scrollWidth;
    else el.scrollTop = el.scrollHeight;
  }, [sans.length, variant]);

  return (
    <div className={`ch-moves ch-moves-${variant}`} ref={boxRef} role="log" aria-label={t(lang, 'moves')}>
      {rows.length === 0 && <span className="ch-moves-empty">{t(lang, 'noMoves')}</span>}
      {rows.map((r, i) => (
        <div className="ch-move-row" key={r.n}>
          <span className="ch-move-n">{r.n}.</span>
          <span className={`ch-move ${i * 2 === lastIdx ? 'is-current' : ''}`} aria-current={i * 2 === lastIdx ? 'true' : undefined}>{r.w}</span>
          <span className={`ch-move ${i * 2 + 1 === lastIdx ? 'is-current' : ''}`} aria-current={i * 2 + 1 === lastIdx ? 'true' : undefined}>{r.b || ''}</span>
        </div>
      ))}
    </div>
  );
}
