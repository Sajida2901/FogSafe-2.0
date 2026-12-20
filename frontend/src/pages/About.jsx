import { Download } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';
import EmergencyNotice from '../components/EmergencyNotice.jsx';

const TECH_STACK = [
  { layer: 'Frontend', details: 'React.js, Vite, JavaScript, HTML5, CSS3, React Router' },
  { layer: 'Mapping', details: 'Leaflet with OpenStreetMap tiles' },
  { layer: 'Backend', details: 'Python, Flask, Flask-CORS, REST APIs' },
  { layer: 'Database', details: 'SQLite (preferences, settings, recent route history)' },
  { layer: 'Weather & Geocoding', details: 'Open-Meteo free public APIs (no API key required)' },
  { layer: 'Route Planning', details: 'OSRM public driving directions API' },
  { layer: 'Voice Interface', details: 'Web Speech API SpeechRecognition & SpeechSynthesis' },
  { layer: 'Localization', details: 'JSON translation packs for English, Telugu, and Hindi' },
];

export default function About() {
  const { t } = useLanguage();

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1 className="page-banner-title">{t.about.title}</h1>
          <p className="page-banner-lead">{t.about.lead}</p>
        </div>
      </section>

      <section className="section section-light" style={{ paddingTop: 40 }}>
        <div className="container" style={{ display: 'grid', gap: 28 }}>
          <div className="grid-2">
            <article className="card">
              <h2 style={{ fontSize: '1.3rem', marginBottom: 10 }}>{t.about.problemTitle}</h2>
              <p style={{ color: 'var(--ink-700)', lineHeight: 1.65 }}>{t.about.problemBody}</p>
            </article>
            <article className="card">
              <h2 style={{ fontSize: '1.3rem', marginBottom: 10 }}>{t.about.solutionTitle}</h2>
              <p style={{ color: 'var(--ink-700)', lineHeight: 1.65 }}>{t.about.solutionBody}</p>
            </article>
          </div>

          <article className="card">
            <h2 style={{ fontSize: '1.3rem', marginBottom: 10 }}>{t.about.howTitle}</h2>
            <p style={{ color: 'var(--ink-700)', lineHeight: 1.65, maxWidth: '78ch' }}>
              {t.about.howBody}
            </p>
          </article>

          <article className="card">
            <h2 style={{ fontSize: '1.3rem', marginBottom: 16 }}>{t.about.techTitle}</h2>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Layer</th>
                    <th>Technology</th>
                  </tr>
                </thead>
                <tbody>
                  {TECH_STACK.map((row) => (
                    <tr key={row.layer}>
                      <td><strong>{row.layer}</strong></td>
                      <td>{row.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <div className="grid-2">
            <article className="card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>{t.about.limitsTitle}</h2>
              <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 8, color: 'var(--ink-700)' }}>
                {(t.about.limitsList || []).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </article>

            <article className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20 }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>{t.about.futureTitle}</h2>
                <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 8, color: 'var(--ink-700)' }}>
                  {(t.about.futureList || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 16 }}>
                <a href="/FogSafe_2.0.zip" download className="btn btn-primary">
                  <Download size={16} />
                  <span>{t.common.downloadProject}</span>
                </a>
              </div>
            </article>
          </div>

          <EmergencyNotice />
        </div>
      </section>
    </div>
  );
}
