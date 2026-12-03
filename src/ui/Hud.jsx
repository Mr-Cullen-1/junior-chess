import { useEffect, useState } from 'react';
import { usePieces } from './pieces.js';
import Brand from './Brand.jsx';
import { ProfileAvatar } from './Personalization.jsx';
import Icon from './Icon.jsx';
import Mascot from './Mascot.jsx';
import { colorName, t } from './i18n.js';
import { formatClock, remaining } from './clock.js';

/**
 * O'yinchi soati. O'zi 100 ms da qayta chiziladi (butun o'yin emas), vaqtni `clockRef.current` (o'zgarmas soat holati)
 * dan `performance.now()` bo'yicha hisoblaydi. Pauzada (`since == null`) qiymat qotadi.
 */
export function ClockText({ lang, clockRef, color }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((n) => (n + 1) % 1e9), 100);
    return () => clearInterval(id);
  }, []);
  const c = clockRef.current;
  if (!c) return null;
  const ms = remaining(c, color, performance.now());
  const running = c.active === color && c.since != null;
  const low = running && ms < 10000;
  return (
    <div
      className={`ch-clock ${running ? 'is-running' : ''} ${low ? 'is-low' : ''} ${ms <= 0 ? 'is-zero' : ''}`}
      role="timer"
      aria-label={t(lang, 'clockOf', { side: colorName(lang, color) })}
    >
      <span>{formatClock(ms)}</span>
    </div>
  );
}

/** Oq / qora o'yinchi kartasi: avatar, ism, holat, urilgan donalar, material farqi, (4-bosqichdan) soat. */
export function PlayerCard({ lang, color, name, active, inCheck, outcome, captured, advantage, clock, ai, thinking, identity }) {
  const PIECE_IMG = usePieces();
  const enemy = color === 'w' ? 'b' : 'w';
  let status = null;
  if (outcome === 'win') status = { cls: 'win', icon: 'crown', text: t(lang, 'winner') };
  else if (outcome === 'draw') status = { cls: 'draw', icon: 'info', text: t(lang, 'draw') };
  else if (active && inCheck) status = { cls: 'check', text: t(lang, 'check') };
  else if (active && thinking) status = { cls: 'think', text: t(lang, 'thinking'), dots: true };
  else if (active) status = { cls: 'turn', text: t(lang, 'toMove') };

  // `ai` = { level: 'easy'|'normal'|'hard', label } — kompyuter kartasi: robot avatar va daraja rangi
  return (
    <section
      className={`ch-card ${active ? 'is-active' : ''} ${inCheck && active ? 'is-check' : ''} ${ai ? `is-ai lv-${ai.level}` : ''} ${outcome === 'win' ? 'is-winner' : ''}`}
      aria-label={name}
    >
      <span className={`ch-avatar ${ai ? 'av-ai' : `av-${color}`}`} aria-hidden="true">
        {ai
          ? (<><span className="ch-av-txt">AI</span><Mascot pose={thinking ? 'think' : 'idle'} /></>)
          : identity ? <ProfileAvatar identity={identity}/> : <img src={PIECE_IMG[`${color}k`]} alt="" draggable={false} />}
      </span>
      <div className="ch-card-main">
        <div className="ch-card-name">
          <span className="ch-name">{name}</span>
          {status && (
            <span className={`ch-chip ${status.cls}`} role="status">
              {status.icon && <Icon name={status.icon} size={14} />}
              {status.text}
              {status.dots && <span className="ch-dots" aria-hidden="true"><i /><i /><i /></span>}
            </span>
          )}
        </div>
        <div className="ch-captured" aria-label={t(lang, 'captured')}>
          {captured.map((p, i) => (
            <img key={i} src={PIECE_IMG[enemy + p]} alt="" draggable={false} />
          ))}
          {advantage > 0 && <span className="ch-adv">+{advantage}</span>}
        </div>
      </div>
      {clock}
    </section>
  );
}

/** Material farqi paneli (qidiruvsiz): oq ulushi cho'zilgan chiziq. `vertical` — keng maketda taxta yonida. */
export function MaterialBar({ lang, share, diff, vertical, flipped }) {
  const badge = diff === 0 ? null : `+${Math.abs(diff)}`;
  const label = diff === 0 ? t(lang, 'materialEqual') : `${t(lang, diff > 0 ? 'white' : 'black')} +${Math.abs(diff)}`;
  return (
    <div
      className={`ch-mat ${vertical ? 'is-vertical' : ''} ${flipped ? 'is-flipped' : ''}`}
      role="img"
      aria-label={`${t(lang, 'material')}: ${label}`}
      style={{ '--share': `${(share * 100).toFixed(1)}%` }}
    >
      <span className="ch-mat-fill" />
      <span className="ch-mat-mid" />
      {vertical && badge && <span className="ch-mat-badge" aria-hidden="true">{badge}</span>}
    </div>
  );
}

/** Amallar qatori: ikon + qisqa yorliq, tugma kamida 44 px (qalin 3D tugmalar). */
export function ActionBar({ lang, actions }) {
  return (
    <div className="ch-actions" role="toolbar">
      {actions.map((a) => (
        <button
          key={a.id}
          data-act={a.id}
          type="button"
          className={`ch-btn ${a.primary ? 'is-primary is-cta' : a.violet ? 'is-primary' : ''} ${a.busy ? 'is-busy' : ''}`}
          disabled={a.disabled}
          aria-pressed={a.pressed}
          onClick={a.onClick}
        >
          {a.busy ? <span className="ch-spin ch-spin-lg" aria-hidden="true" /> : <Icon name={a.icon} size={22} />}
          <span>{a.text || t(lang, a.label)}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * Murabbiy kartasi (keng maket): robot + nutq pufagi. Holatga qarab poza va matn almashadi (kompyuter o'ylayapti,
 * sening navbating, shoh xavfda, ...). Matn almashganda pufak "sakraydi" (key bo'yicha qayta chiziladi).
 */
export function Coach({ pose, text, tone }) {
  return (
    <section className={`ch-coach tone-${tone}`}>
      <div className="ch-coach-art" aria-hidden="true">
        <span className="ch-blob" />
        <Mascot pose={pose} className="ch-coach-mascot" />
      </div>
      <div className="ch-bubble" key={text}>{text}</div>
    </section>
  );
}

/** O'yin yuqori paneli (keng maket): logotip | robot + nom + rejim nishoni | ovoz, mavzu, Menyu. */
export function GameBar({ lang, modeLabel, sound, onSound, dark, onTheme, onMenu, onProfile, identity }) {
  return (
    <header className="ch-gbar">
      <Brand />
      <div className="ch-gtitle">
        <div className="ch-gtext">
          <strong>{t(lang, 'appTitle')}</strong>
          <span className="ch-modechip">{modeLabel}</span>
        </div>
      </div>
      <div className="ch-gbar-right">
        <button type="button" className="ch-round ch-profile-link" data-top="profile" aria-label={t(lang, 'profileTitle')} onClick={onProfile}><ProfileAvatar identity={identity}/></button>
        <button type="button" className="ch-round" data-top="sound" aria-pressed={sound} aria-label={t(lang, 'soundLabel')} onClick={() => onSound(!sound)}>
          <Icon name={sound ? 'sound-on' : 'sound-off'} size={22} />
        </button>
        <button type="button" className="ch-round" data-top="theme" aria-pressed={dark} aria-label={t(lang, 'uiTheme')} onClick={() => onTheme(dark ? 'light' : 'dark')}>
          <Icon name={dark ? 'sun' : 'moon'} size={22} />
        </button>
        <button type="button" className="ch-btn ch-exit" data-act="menu" onClick={onMenu}>
          <Icon name="menu" size={18} />
          <span>{t(lang, 'actMenu')}</span>
        </button>
      </div>
    </header>
  );
}
