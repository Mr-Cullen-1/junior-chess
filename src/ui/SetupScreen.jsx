import Icon from './Icon.jsx';
import Mascot from './Mascot.jsx';
import logo from './assets/logo.png';
import { usePieces } from './pieces.js';
import ViewToggle from './ViewToggle.jsx';
import { SaveChip } from './Dialogs.jsx';
import { TIME_CONTROLS } from './clock.js';
import { LEVEL_IDS } from '../ai/levels.js';
import { colorName, t } from './i18n.js';

const LEVEL_KEYS = { easy: ['lvEasy', 'lvEasyDesc'], normal: ['lvNormal', 'lvNormalDesc'], hard: ['lvHard', 'lvHardDesc'] };
const COLORS = ['w', 'r', 'b'];   // oq, tasodifiy, qora

/**
 * Kirish ekrani (DESIGN.md §6, ref_02): tepada logo / nom / yordam-sozlamalar-chiqish; o'rtada ikkita katta rejim kartasi
 * (ikki o'yinchi, kompyuterga qarshi); pastda "O'yin sozlamalari" paneli (rejimga qarab: o'yinchilar yoki qiyinlik/rang, vaqt,
 * avtomatik burish) va "O'yinni boshlash". Keng ekranda hammasi skrollsiz sig'adi; tor ekranda bo'limlar ketma-ket,
 * "boshlash" tugmasi pastda yopishib turadi.
 * Eski, hali tasdiqlanmagan natijalar alohida ro'yxatda (guide §7: yangi partiya ularni yashirmasin).
 */
/** Yaltiroq 4 uchli yulduzcha (bezak). */
const Spark = ({ cls }) => (
  <svg className={`ch-spark ${cls}`} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" /></svg>
);

export default function SetupScreen({ lang, config, onConfig, onStart, onExit, pending, onRetry, onHelp, onSettings, wide, short, sound, onSound, dark, onTheme, pieceStyle, onPieceStyle }) {
  const PIECE_IMG = usePieces();
  const pvp = config.mode === 'pvp';
  const view = <ViewToggle lang={lang} value={pieceStyle} onChange={onPieceStyle} />;

  const players = (
    <section className="ch-group" aria-label={t(lang, 'players')}>
      <div className="ch-label">{t(lang, 'players')}</div>
      {['w', 'b'].map((c) => (
        <label className="ch-field" key={c}>
          <span className={`ch-avatar av-${c}`} aria-hidden="true">{(config.names[c].trim() || colorName(lang, c)).slice(0, 1).toUpperCase()}</span>
          <input
            className="ch-input"
            type="text"
            maxLength={16}
            autoComplete="off"
            value={config.names[c]}
            placeholder={colorName(lang, c)}
            aria-label={t(lang, 'nameLabel', { color: colorName(lang, c) })}
            onChange={(e) => onConfig({ names: { ...config.names, [c]: e.target.value } })}
          />
        </label>
      ))}
    </section>
  );

  const levels = (
    <section className="ch-group" aria-label={t(lang, 'difficulty')}>
      <div className="ch-label">{t(lang, 'difficulty')}</div>
      <div className="ch-levels" role="radiogroup" aria-label={t(lang, 'difficulty')}>
        {LEVEL_IDS.map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={config.level === id}
            className={`ch-level-btn lv-${id} ${config.level === id ? 'is-on' : ''}`}
            data-level={id}
            onClick={() => onConfig({ level: id })}
          >
            <strong>{t(lang, LEVEL_KEYS[id][0])}</strong>
            <span>{t(lang, LEVEL_KEYS[id][1])}</span>
          </button>
        ))}
      </div>
    </section>
  );

  const time = (
    <section className="ch-group" aria-label={t(lang, 'timeControl')}>
      <div className="ch-label">{t(lang, 'timeControl')}</div>
      <div className="ch-times" role="radiogroup" aria-label={t(lang, 'timeControl')}>
        {TIME_CONTROLS.map((tc) => (
          <button
            key={tc.id}
            type="button"
            role="radio"
            aria-checked={config.time === tc.id}
            className={`ch-time ${config.time === tc.id ? 'is-on' : ''}`}
            onClick={() => onConfig({ time: tc.id })}
          >
            <strong>{tc.label}</strong>
            <span>{t(lang, tc.nameKey)}</span>
          </button>
        ))}
      </div>
    </section>
  );

  const colors = (
    <section className="ch-group" aria-label={t(lang, 'yourColor')}>
      <div className="ch-label">{t(lang, 'colorAndView')}</div>
      <div className="ch-colors" role="radiogroup" aria-label={t(lang, 'yourColor')}>
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={config.color === c}
            className={`ch-color-btn ${config.color === c ? 'is-on' : ''}`}
            data-color={c}
            onClick={() => onConfig({ color: c })}
          >
            <span className="ch-color-tile" aria-hidden="true">
              {c === 'r' ? <span className="ch-color-q">?</span> : <img src={PIECE_IMG[`${c}p`]} alt="" draggable={false} />}
            </span>
            <span className="ch-color-name">{c === 'r' ? t(lang, 'colorRandom') : colorName(lang, c)}</span>
          </button>
        ))}
        {view}
      </div>
    </section>
  );

  const flip = (
    <div className="ch-group ch-flipgroup">
    <button
      type="button"
      role="switch"
      aria-checked={config.autoFlip}
      className={`ch-switch ${config.autoFlip ? 'is-on' : ''}`}
      onClick={() => onConfig({ autoFlip: !config.autoFlip })}
    >
      <span className="ch-switch-text">
        <strong>{t(lang, 'autoFlip')}</strong>
        <span>{t(lang, 'autoFlipHint')}</span>
      </span>
      <span className="ch-knob" aria-hidden="true" />
    </button>
    {view}
    </div>
  );

  const actions = (
    <div className="ch-setup-actions">
      <button type="button" className="ch-btn wide is-primary is-cta ch-start" onClick={onStart}>
        <Icon name="play" size={22} />
        <span>{t(lang, 'startGame')}</span>
      </button>
    </div>
  );

  const modeCard = (m) => (
    <button
      key={m}
      type="button"
      role="radio"
      aria-checked={config.mode === m}
      className={`ch-seg-btn ${config.mode === m ? 'is-on' : ''}`}
      data-mode={m}
      onClick={() => onConfig({ mode: m })}
    >
      <span className="ch-mode-check" aria-hidden="true"><Icon name="check" size={16} /></span>
      <Spark cls="s1" /><Spark cls="s2" /><Spark cls="s3" />
      <span className="ch-mode-art" aria-hidden="true">
        {m === 'pvp' ? (
          <>
            <img className="k1" src={PIECE_IMG.wk} alt="" draggable={false} />
            <img className="k2" src={PIECE_IMG.bk} alt="" draggable={false} />
          </>
        ) : (
          <>
            <img src={PIECE_IMG.wn} alt="" draggable={false} />
            <span className="ch-vs">VS</span>
            <Mascot pose="idle" />
          </>
        )}
      </span>
      <span className="ch-mode-title">{t(lang, m === 'pvp' ? 'modePvp' : 'modePvc')}</span>
      <span className="ch-mode-chips">
        {m === 'pvp'
          ? (<><span className="ch-mode-chip">{t(lang, 'chipLocal')}</span><span className="ch-mode-chip">{t(lang, 'chipTimer')}</span></>)
          : LEVEL_IDS.map((id) => <span key={id} className={`ch-mode-chip lv-${id}`}>{t(lang, LEVEL_KEYS[id][0])}</span>)}
      </span>
    </button>
  );

  return (
    <div className={`ch-setup ${wide ? 'is-wide' : ''} ${short ? 'is-short' : ''}`}>
      <div className="ch-setup-card">
        <div className="ch-topbar">
          <div className="ch-topbar-left">
            <span className="ch-logo-badge"><img src={logo} alt="Junior" draggable={false} /></span>
          </div>
          <header className="ch-titleblock">
            <Mascot pose="wave" className="ch-setup-mascot" />
            <div>
              <h1 className="ch-setup-title">{t(lang, 'appTitle')}</h1>
              <p className="ch-setup-sub">{t(lang, pvp ? 'setupSubtitle' : 'setupSubtitlePvc')}</p>
            </div>
          </header>
          <div className="ch-topbar-right">
            {wide && (
              <>
                <button type="button" className="ch-icon-btn" data-setup="sound" aria-pressed={sound} aria-label={t(lang, 'soundLabel')} onClick={() => onSound(!sound)}><Icon name={sound ? 'sound-on' : 'sound-off'} size={22} /></button>
                <button type="button" className="ch-icon-btn" data-setup="theme" aria-pressed={dark} aria-label={t(lang, 'uiTheme')} onClick={() => onTheme(dark ? 'light' : 'dark')}><Icon name={dark ? 'sun' : 'moon'} size={22} /></button>
              </>
            )}
            <button type="button" className="ch-icon-btn" data-setup="help" aria-label={t(lang, 'help')} onClick={onHelp}><Icon name="info" size={22} /></button>
            <button type="button" className="ch-icon-btn" data-setup="settings" aria-label={t(lang, 'settingsTitle')} onClick={onSettings}><Icon name="gear" size={22} /></button>
            <button type="button" className="ch-btn ch-exit" data-setup="exit" onClick={onExit}>
              <Icon name="back" size={18} />
              <span>{t(lang, 'exit')}</span>
            </button>
          </div>
        </div>

        <div className="ch-seg ch-modes" role="radiogroup" aria-label={t(lang, 'appTitle')}>
          {['pvp', 'pvc'].map(modeCard)}
        </div>

        <div className={`ch-panel ${pvp ? 'is-pvp' : 'is-pvc'}`}>
          {pvp ? players : levels}
          {pvp ? time : colors}
          {pvp ? flip : time}
          {wide && actions}
        </div>
        {!wide && actions}

        {pending.length > 0 && (
          <section className="ch-group ch-pending" aria-label={t(lang, 'pendingTitle')}>
            <div className="ch-label">{t(lang, 'pendingTitle')}</div>
            {pending.map((p) => (
              <div className="ch-pending-row" key={p.attemptId} data-attempt={p.attemptId}>
                <span className="ch-pending-text">{p.text}</span>
                <SaveChip lang={lang} save={p.save} onRetry={() => onRetry(p.attemptId)} />
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
