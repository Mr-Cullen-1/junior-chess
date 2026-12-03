import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { BOARD_THEMES } from './theme.js';
import Mascot from './Mascot.jsx';
import { ART } from './assets/art.js';
import ViewToggle from './ViewToggle.jsx';
import { colorName, t } from './i18n.js';

function useModal(onClose) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;   // har chizishda yangi funksiya kelsa ham fokus qayta o'rnatilmasin
  useEffect(() => {
    const prev = document.activeElement;
    const first = ref.current?.querySelector('button');
    first?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && closeRef.current) { e.stopPropagation(); closeRef.current(); }
      if (e.key === 'Tab' && ref.current) {             // fokus dialog ichida qoladi
        const els = [...ref.current.querySelectorAll('button:not([disabled])')];
        if (!els.length) return;
        const a = els[0];
        const z = els[els.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => { window.removeEventListener('keydown', onKey, true); if (prev && prev.focus) prev.focus(); };
  }, []);
  return ref;
}

const fmtDuration = (sec) => {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const reduceMotion = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 0 dan `target` gacha sanaydi (rAF; unmount da to'xtaydi; "harakatni kamaytirish" yoqilgan bo'lsa — darhol). */
function useCountUp(target, ms = 800) {
  const [v, setV] = useState(() => (reduceMotion() ? target : 0));
  useEffect(() => {
    if (reduceMotion()) { setV(target); return undefined; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      setV(Math.round(target * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

const CONFETTI_COLORS = ['#FA4F28', '#6C47FF', '#2FA84F', '#FF8B71', '#FFCF27', '#FFFFFF'];
/** G'alaba konfettisi: faqat CSS animatsiya, qiymatlar deterministik (tasodifsiz). */
function Confetti() {
  const bits = [];
  for (let i = 0; i < 30; i++) {
    const side = i % 2 ? 1 : -1;
    bits.push(
      <i
        key={i}
        style={{
          '--x': `${side * (30 + ((i * 53) % 150))}px`,
          '--y': `${-(40 + ((i * 37) % 110))}px`,
          '--g': `${150 + ((i * 29) % 120)}px`,
          '--r': `${((i * 71) % 540) - 270}deg`,
          '--d': `${(i % 6) * 0.05}s`,
          '--c': CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        }}
      />,
    );
  }
  return <div className="ch-confetti" aria-hidden="true">{bits}</div>;
}

function DialogIcon({ name, tone = 'violet' }) {
  return <span className={`ch-dialog-icon tone-${tone}`} aria-hidden="true"><Icon name={name} size={26} /></span>;
}

/**
 * Saqlash holati belgisi. `save` — describeSave() natijasi. "Saqlandi" faqat kind === 'saved' da;
 * queued / saving / error hech qachon shunday ko'rinmaydi. Xatoda — "Qayta yuborish" (shu urinish, shu natija).
 */
export function SaveChip({ lang, save, onRetry }) {
  if (!save || save.kind === 'idle') return null;
  const text = {
    saving: t(lang, 'saveSaving'),
    queued: t(lang, 'saveQueued'),
    saved: t(lang, 'saveSaved'),
    error: save.startError && !save.endError ? t(lang, 'saveStartError') : t(lang, 'saveError'),
  }[save.kind];
  return (
    <span className={`ch-save is-${save.kind}`} role="status" data-save={save.kind}>
      {save.kind === 'saving' && <span className="ch-spin" aria-hidden="true" />}
      {save.kind === 'saved' && <Icon name="check" size={14} />}
      {save.kind === 'error' && <Icon name="info" size={14} />}
      <span>{text}</span>
      {save.kind === 'error' && onRetry && (
        <button type="button" className="ch-retry" onClick={onRetry}>{t(lang, 'saveRetry')}</button>
      )}
    </span>
  );
}

/** Menyu: taxta mavzusi (sessiya ichida; saqlanmaydi), yangi o'yin (bosh menyuga), chiqish. */
export function MenuDialog({ lang, themeId, onTheme, uiTheme, onUiTheme, pieceStyle, onPieceStyle, sound, onSound, inGame = true, onMainMenu, onExit, onClose, onProfile }) {
  const ref = useModal(onClose);
  const names = { cream: 'themeCream', royal: 'themeRoyal', wood: 'themeWood', marble: 'themeMarble', cyber: 'themeCyber' };
  return (
    <div className="ch-overlay" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ch-dialog" role="dialog" aria-modal="true" aria-label={t(lang, inGame ? 'menuTitle' : 'settingsTitle')} ref={ref}>
        <DialogIcon name="gear" />
        <h2 className="ch-dialog-title">{t(lang, inGame ? 'menuTitle' : 'settingsTitle')}</h2>
        <button type="button" role="switch" aria-checked={sound} className={`ch-switch ${sound ? 'is-on' : ''}`} data-setting="sound" onClick={() => onSound(!sound)}>
          <span className="ch-switch-text"><strong><Icon name={sound ? 'sound-on' : 'sound-off'} size={18} /> {t(lang, 'soundLabel')}</strong></span>
          <span className="ch-knob" aria-hidden="true" />
        </button>
        <div className="ch-label">{t(lang, 'uiTheme')}</div>
        <div className="ch-ui-themes" role="radiogroup" aria-label={t(lang, 'uiTheme')}>
          {['light', 'dark'].map((id) => (
            <button key={id} type="button" role="radio" aria-checked={uiTheme === id} data-uitheme={id} className={`ch-time ${uiTheme === id ? 'is-on' : ''}`} onClick={() => onUiTheme(id)}>
              <strong>{t(lang, id === 'light' ? 'uiLight' : 'uiDark')}</strong>
            </button>
          ))}
        </div>
        <div className="ch-label">{t(lang, 'pieceStyle')}</div>
        <ViewToggle lang={lang} value={pieceStyle} onChange={onPieceStyle} />
        <div className="ch-label">{t(lang, 'boardTheme')}</div>
        <div className="ch-themes">
          {Object.values(BOARD_THEMES).filter(th => !th.artwork).map((th) => (
            <button
              key={th.id}
              type="button"
              className={`ch-theme ${th.id === themeId ? 'is-on' : ''}`}
              aria-pressed={th.id === themeId}
              onClick={() => onTheme(th.id)}
            >
              <span className="ch-swatch" style={{ '--a': th.light, '--b': th.dark }} />
              <span>{t(lang, names[th.id])}</span>
            </button>
          ))}
        </div>
        {onProfile && <button type="button" className="ch-btn wide" data-setting="profile" onClick={onProfile}><Icon name="profile" size={20}/><span>{t(lang,'profileTitle')}</span></button>}
        {inGame && (
          <button type="button" className="ch-btn wide" onClick={onMainMenu}>
            <Icon name="restart" size={20} />
            <span>{t(lang, 'newGame')}</span>
          </button>
        )}
        {inGame && (
          <button type="button" className="ch-btn wide" onClick={onExit}>
            <Icon name="back" size={20} />
            <span>{t(lang, 'exit')}</span>
          </button>
        )}
        <button type="button" className="ch-btn wide" onClick={onClose}>
          <Icon name="close" size={20} />
          <span>{t(lang, 'close')}</span>
        </button>
      </div>
    </div>
  );
}

/** Qisqa yo'riqnoma (uz/ru/en). Matn uzun bo'lsa faqat shu dialog ichida skroll qiladi. */
export function HelpDialog({ lang, onClose }) {
  const ref = useModal(onClose);
  const items = ['helpMove', 'helpSpecial', 'helpEnd', 'helpClock', 'helpAi', 'helpSave'];
  return (
    <div className="ch-overlay" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ch-dialog ch-help" role="dialog" aria-modal="true" aria-label={t(lang, 'helpTitle')} ref={ref}>
        <div className="ch-help-head">
          <Mascot pose="explain" className="ch-help-mascot" />
          <h2 className="ch-dialog-title">{t(lang, 'helpTitle')}</h2>
        </div>
        <ul className="ch-help-list">
          {items.map((k) => <li key={k}>{t(lang, k)}</li>)}
        </ul>
        <button type="button" className="ch-btn wide is-primary" onClick={onClose}>
          <Icon name="check" size={20} />
          <span>{t(lang, 'close')}</span>
        </button>
      </div>
    </div>
  );
}

/** Tasdiqlash: xavfsiz amal (Bekor qilish) birinchi — fokus shunga tushadi. */
export function ConfirmDialog({ lang, title, body, confirmLabel, onConfirm, onCancel }) {
  const ref = useModal(onCancel);
  return (
    <div className="ch-overlay">
      <div className="ch-dialog" role="alertdialog" aria-modal="true" aria-label={title} ref={ref}>
        <DialogIcon name="attention" tone="orange" />
        <h2 className="ch-dialog-title">{title}</h2>
        {body && <p className="ch-dialog-body">{body}</p>}
        <button type="button" className="ch-btn wide" onClick={onCancel}>
          <span>{t(lang, 'cancel')}</span>
        </button>
        <button type="button" className="ch-btn wide is-primary is-cta" onClick={onConfirm}>
          <span>{confirmLabel}</span>
        </button>
      </div>
    </div>
  );
}

/** Taslim: ikkala tomondan kim taslim bo'lishini tanlash (bitta qurilmada ikki kishi). */
export function ResignDialog({ lang, names, onPick, onCancel }) {
  const ref = useModal(onCancel);
  return (
    <div className="ch-overlay">
      <div className="ch-dialog" role="dialog" aria-modal="true" aria-label={t(lang, 'resignTitle')} ref={ref}>
        <DialogIcon name="resign" tone="orange" />
        <h2 className="ch-dialog-title">{t(lang, 'resignTitle')}</h2>
        {['w', 'b'].map((c) => (
          <button key={c} type="button" className="ch-btn wide" onClick={() => onPick(c)}>
            <span className={`ch-dot-color av-${c}`} aria-hidden="true" />
            <span>{t(lang, 'resignWho', { side: names[c] || colorName(lang, c) })}</span>
          </button>
        ))}
        <button type="button" className="ch-btn wide" onClick={onCancel}>
          <span>{t(lang, 'cancel')}</span>
        </button>
      </div>
    </div>
  );
}

/** Vkladka yashirilganda soat to'xtaydi; qaytgach shu qoplama "Davom etish" bosilguncha turadi (hech kim vaqt yo'qotmaydi). */
export function PauseOverlay({ lang, onResume }) {
  const ref = useModal(null);
  return (
    <div className="ch-overlay">
      <div className="ch-dialog ch-over" role="dialog" aria-modal="true" aria-label={t(lang, 'pausedTitle')} ref={ref}>
        <Mascot pose="wave" className="ch-over-mascot ch-pause-mascot" />
        <h2 className="ch-dialog-title">{t(lang, 'pausedTitle')}</h2>
        <p className="ch-dialog-body">{t(lang, 'pausedBody')}</p>
        <button type="button" className="ch-btn wide is-primary is-cta" onClick={onResume}>
          <Icon name="play" size={20} />
          <span>{t(lang, 'resume')}</span>
        </button>
      </div>
    </div>
  );
}

const REASON_KEY = {
  checkmate: 'reasonCheckmate', stalemate: 'reasonStalemate', insufficient: 'reasonInsufficient', fifty: 'reasonFifty',
  repetition: 'reasonRepetition', timeout: 'reasonTimeout', resign: 'reasonResign', agreed_draw: 'reasonAgreed',
};

/** O'yin tugadi oynasi: natija, sabab, ko'rsatkichlar, saqlash holati va 3 amal (qayta o'ynash / taxtani ko'rish / bosh menyu). */
export function GameOverDialog({ lang, result, reason, title: titleProp, trophy, pose, moves, seconds, save, onRetry, others = [], onRetryOther, onPlayAgain, onViewBoard, onMainMenu }) {
  const ref = useModal(onViewBoard);
  const title = titleProp || (result === '1-0' ? t(lang, 'whiteWins') : result === '0-1' ? t(lang, 'blackWins') : t(lang, 'draw'));
  const draw = result === '1/2-1/2';
  const tone = draw ? 'draw' : trophy === false ? 'lose' : 'win';       // PvP da (trophy aniqlanmagan) g'olib bor — bayram
  const stars = tone === 'win' ? 3 : tone === 'draw' ? 2 : 1;
  const movesShown = useCountUp(moves);
  const secondsShown = useCountUp(Math.round(seconds));
  return (
    <div className="ch-overlay">
      <div className={`ch-dialog ch-over tone-${tone}`} role="dialog" aria-modal="true" aria-label={t(lang, 'gameOver')} ref={ref}>
        {tone === 'win' && <Confetti />}
        <div className="ch-over-hero">
          <span className="ch-blob big" aria-hidden="true" />
          <Mascot pose={pose || (draw ? 'explain' : (trophy === false ? 'retry' : 'success'))} className="ch-over-mascot" />
          {tone === 'win' && <img className="ch-over-trophy" src={ART.trophy} alt="" draggable={false} />}
          {tone === 'win' && <img className="ch-over-coin" src={ART.coin} alt="" draggable={false} />}
        </div>
        <div className="ch-stars" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i} className={`ch-star ${i < stars ? 'is-on' : ''}`} style={{ '--i': i }}><Icon name="star" size={34} /></span>
          ))}
        </div>
        <h2 className="ch-dialog-title">{title}</h2>
        <div className="ch-chips">
          {REASON_KEY[reason] && <span className="ch-chip reason">{t(lang, REASON_KEY[reason])}</span>}
          {draw && reason === 'timeout' && <span className="ch-chip reason">{t(lang, 'noMatingMaterial')}</span>}
        </div>
        <div className="ch-stats">
          <div className="ch-stat"><span className="ch-stat-k">{t(lang, 'movesCount')}</span><strong className="ch-stat-v">{movesShown}</strong></div>
          <div className="ch-stat"><span className="ch-stat-k">{t(lang, 'duration')}</span><strong className="ch-stat-v">{fmtDuration(secondsShown)}</strong></div>
        </div>
        <SaveChip lang={lang} save={save} onRetry={onRetry} />
        {others.length > 0 && (
          <div className="ch-others" aria-label={t(lang, 'pendingTitle')}>
            {others.map((p) => (
              <div className="ch-pending-row" key={p.attemptId} data-attempt={p.attemptId}>
                <span className="ch-pending-text">{p.text}</span>
                <SaveChip lang={lang} save={p.save} onRetry={() => onRetryOther(p.attemptId)} />
              </div>
            ))}
          </div>
        )}
        <button type="button" className="ch-btn wide is-primary is-cta" onClick={onPlayAgain}>
          <Icon name="restart" size={22} />
          <span>{t(lang, 'playAgain')}</span>
        </button>
        <div className="ch-over-row">
          <button type="button" className="ch-btn wide" onClick={onViewBoard}>
            <span>{t(lang, 'viewBoard')}</span>
          </button>
          <button type="button" className="ch-btn wide" onClick={onMainMenu}>
            <span>{t(lang, 'mainMenu')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
