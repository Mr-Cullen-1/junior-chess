import Icon from './Icon.jsx';
import Mascot from './Mascot.jsx';
import logo from './assets/logo.png';
import { SaveChip } from './Dialogs.jsx';
import { TIME_CONTROLS } from './clock.js';
import { LEVEL_IDS } from '../ai/levels.js';
import { colorName, t } from './i18n.js';

const LEVEL_KEYS = { easy: ['lvEasy', 'lvEasyDesc'], normal: ['lvNormal', 'lvNormalDesc'], hard: ['lvHard', 'lvHardDesc'] };
const COLORS = ['w', 'r', 'b'];   // oq, tasodifiy, qora

/**
 * Sozlash ekrani. Rejim: ikki o'yinchi (PvP) yoki kompyuterga qarshi (PvPC: daraja + rang).
 * Pastda eski, hali tasdiqlanmagan natijalar alohida ro'yxatda (guide §7: yangi partiya ularni yashirmasin).
 * Ekran sig'masa faqat shu ichki ramka skroll qiladi.
 */
export default function SetupScreen({ lang, config, onConfig, onStart, onExit, pending, onRetry, onHelp, onSettings }) {
  const pvp = config.mode === 'pvp';
  return (
    <div className="ch-setup">
      <div className="ch-setup-card">
        <div className="ch-topbar">
          <span className="ch-logo-badge"><img src={logo} alt="Junior" draggable={false} /></span>
          <span className="ch-topbar-gap" />
          <button type="button" className="ch-icon-btn" data-setup="help" aria-label={t(lang, 'help')} onClick={onHelp}><Icon name="info" size={22} /></button>
          <button type="button" className="ch-icon-btn" data-setup="settings" aria-label={t(lang, 'settingsTitle')} onClick={onSettings}><Icon name="gear" size={22} /></button>
        </div>
        <header className="ch-setup-head">
          <Mascot pose="wave" className="ch-setup-mascot" />
          <div>
            <h1 className="ch-setup-title">{t(lang, 'appTitle')}</h1>
            <p className="ch-setup-sub">{t(lang, pvp ? 'setupSubtitle' : 'setupSubtitlePvc')}</p>
          </div>
        </header>

        <div className="ch-seg" role="radiogroup" aria-label={t(lang, 'appTitle')}>
          {['pvp', 'pvc'].map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={config.mode === m}
              className={`ch-seg-btn ${config.mode === m ? 'is-on' : ''}`}
              onClick={() => onConfig({ mode: m })}
            >
              {t(lang, m === 'pvp' ? 'modePvp' : 'modePvc')}
            </button>
          ))}
        </div>

        {pvp ? (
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
        ) : (
          <>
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
            <section className="ch-group" aria-label={t(lang, 'yourColor')}>
              <div className="ch-label">{t(lang, 'yourColor')}</div>
              <div className="ch-colors" role="radiogroup" aria-label={t(lang, 'yourColor')}>
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={config.color === c}
                    className={`ch-time ${config.color === c ? 'is-on' : ''}`}
                    data-color={c}
                    onClick={() => onConfig({ color: c })}
                  >
                    <strong className={`ch-color-dot ${c === 'r' ? 'dual' : `av-${c}`}`} aria-hidden="true" />
                    <span>{c === 'r' ? t(lang, 'colorRandom') : colorName(lang, c)}</span>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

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

        {pvp && (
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
        )}

        <div className="ch-setup-actions">
          <button type="button" className="ch-btn wide is-primary ch-start" onClick={onStart}>
            <Icon name="play" size={22} />
            <span>{t(lang, 'startGame')}</span>
          </button>
          <button type="button" className="ch-btn wide" onClick={onExit}>
            <Icon name="back" size={20} />
            <span>{t(lang, 'exit')}</span>
          </button>
        </div>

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
