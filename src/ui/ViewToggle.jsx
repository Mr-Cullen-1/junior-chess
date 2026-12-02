import { t } from './i18n.js';

/** "3D | 2D" dona ko'rinishi tanlagichi (segmentli). Sessiya ichida; saqlanmaydi. */
export default function ViewToggle({ lang, value, onChange }) {
  return (
    <div className="ch-seg2" role="radiogroup" aria-label={t(lang, 'pieceStyle')}>
      {['3d', '2d'].map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          data-view={v}
          className={`ch-seg2-btn ${value === v ? 'is-on' : ''}`}
          onClick={() => onChange(v)}
        >
          {v.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
