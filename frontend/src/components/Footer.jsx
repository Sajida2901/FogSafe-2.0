import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage.js';
import PWAInstallButton from './PWAInstallButton.jsx';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-wordmark" style={{ marginBottom: 12 }}>
              <img src="/favicon.svg" alt="" className="brand-logo-mark" width="28" height="28" />
              <span>FogSafe 2.0</span>
            </Link>
            <p style={{ maxWidth: '42ch', fontSize: '0.92rem', marginTop: 10 }}>
              {t.home.footerTagline}
            </p>
            <div style={{ marginTop: 16 }}>
              <PWAInstallButton />
            </div>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.95rem' }}>{t.nav.home}</h4>
            <ul className="footer-links" style={{ fontSize: '0.9rem' }}>
              <li><Link to="/planner">{t.nav.planner}</Link></li>
              <li><Link to="/results">{t.nav.results}</Link></li>
              <li><Link to="/vehicle">{t.nav.vehicle}</Link></li>
              <li><Link to="/about">{t.nav.about}</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.95rem' }}>{t.common.safetyNoteTitle}</h4>
            <p style={{ fontSize: '0.86rem', marginTop: 12, lineHeight: 1.6 }}>
              {t.common.safetyNoteBody}
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; 2026 FogSafe 2.0</span>
          <span>Open-Meteo · OSRM · OpenStreetMap · Leaflet</span>
        </div>
      </div>
    </footer>
  );
}
