import Icon from './Icon.jsx';
import { SaveChip } from './Dialogs.jsx';
import { TIME_CONTROLS } from './clock.js';
import { colorName, t } from './i18n.js';

/**
 * Sozlash ekrani (PvP): o'yinchi ismlari, vaqt, Auto-Flip, "O'yinni boshlash".
 * Pastda eski, hali tasdiqlanmagan natijalar alohida ro'yxatda (guide §7: yangi partiya ularni yashirmasin).
 * Ekran sig'masa faqat shu ichki ramka skroll qiladi.
 */
export default function SetupScreen({ lang, config, onConfig, onStart, onExit, pending, onRetry }) {
  return (
    <div className="ch-setup">
      <div className="ch-setup-card">
        <header className="ch-setup-head">
          <h1 className="ch-setup-title">{t(lang, 'appTitle')}</h1>
          <div className="ch-setup-mode">{t(lang, 'modePvp')}</div>
          <p className="ch-setup-sub">{t(lang, 'setupSubtitle')}</p>
        </header>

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

        <button type="button" className="ch-btn wide is-primary ch-start" onClick={onStart}>
          <Icon name="play" size={22} />
          <span>{t(lang, 'startGame')}</span>
        </button>
        <button type="button" className="ch-btn wide" onClick={onExit}>
          <Icon name="back" size={20} />
          <span>{t(lang, 'exit')}</span>
        </button>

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
