import { useLanguage } from '../hooks/useLanguage.js';

export default function WelcomePopup({ visible, onHelp, onSkip }) {
  const { t } = useLanguage();
  if (!visible) return null;

  return (
    <aside className="welcome-popup" aria-label="Fogi welcome message">
      <div className="welcome-popup-head">
        <div className="fogi-avatar-ring">
          <img
            src="/images/fogi_companion_avatar.jpg"
            alt="Fogi assistant"
            referrerPolicy="no-referrer"
          />
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>
            {t.fogi.name}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--cyan-300)' }}>{t.fogi.role}</div>
        </div>
      </div>

      <p className="welcome-popup-text">{t.fogi.welcomeMessage}</p>

      <div className="welcome-popup-actions">
        <button type="button" className="btn btn-accent-light btn-sm" onClick={onHelp}>
          {t.fogi.helpMeBtn}
        </button>
        <button type="button" className="btn btn-outline-dark btn-sm" onClick={onSkip}>
          {t.fogi.skipBtn}
        </button>
      </div>
    </aside>
  );
}
