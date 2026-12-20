import { Link, useNavigate } from 'react-router-dom';
import { Monitor, RotateCcw } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';
import { formatDuration, formatVisibility } from '../features/route/routeHelpers.js';
import RiskAlert from '../components/RiskAlert.jsx';
import RiskDetails from '../features/risk/RiskDetails.jsx';
import EmergencyNotice from '../components/EmergencyNotice.jsx';

export default function Results({ journey, isSpeaking, onHearAssessment, onStopSpeaking }) {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const route = journey?.route;
  const assessment = journey?.assessment;

  if (!assessment || !route) {
    return (
      <div>
        <section className="page-banner">
          <div className="container">
            <h1 className="page-banner-title">{t.results.title}</h1>
            <p className="page-banner-lead">{t.results.lead}</p>
          </div>
        </section>
        <section className="section section-light">
          <div className="container">
            <div className="card" style={{ textAlign: 'center', padding: '48px 24px', maxWidth: 640, margin: '0 auto' }}>
              <h2 style={{ fontSize: '1.45rem', marginBottom: 10 }}>{t.results.noRouteTitle}</h2>
              <p style={{ color: 'var(--ink-500)', marginBottom: 24 }}>{t.results.noRouteDesc}</p>
              <Link to="/planner" className="btn btn-primary btn-lg">
                {t.results.planNowBtn}
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1 className="page-banner-title">{t.results.title}</h1>
          <p className="page-banner-lead">
            {route.origin?.display_name || route.origin?.name} →{' '}
            {route.destination?.display_name || route.destination?.name} ·{' '}
            <span className="tabular-nums">{route.distance_km} {t.common.km}</span> ·{' '}
            <span className="tabular-nums">
              {formatDuration(route.duration_min, { hrs: t.common.hrs, min: t.common.min })}
            </span>
          </p>
        </div>
      </section>

      <section className="section section-light" style={{ paddingTop: 36 }}>
        <div className="container" style={{ display: 'grid', gap: 28 }}>
          <RiskAlert
            assessment={assessment}
            isSpeaking={isSpeaking}
            onListen={onHearAssessment}
            onStop={onStopSpeaking}
            onReviewRoute={() => navigate('/planner')}
          />

          <RiskDetails assessment={assessment} />

          {/* Checkpoint breakdown table */}
          <div className="card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: 16 }}>{t.results.checkpointsTitle}</h3>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Checkpoint</th>
                    <th>{t.results.condition}</th>
                    <th className="num">{t.results.visibility}</th>
                    <th className="num">{t.results.temperature}</th>
                    <th className="num">{t.results.humidity}</th>
                    <th className="num">{t.results.wind}</th>
                    <th>Level</th>
                  </tr>
                </thead>
                <tbody>
                  {(assessment.checkpoints || []).map((cp) => {
                    const lvl = cp.analysis?.indicator_level || 'UNAVAILABLE';
                    return (
                      <tr key={`${cp.index}-${cp.label}`}>
                        <td>
                          <strong>{cp.label}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ink-500)' }} className="tabular-nums">
                            {cp.distance_km ?? 0} {t.common.km}
                          </div>
                        </td>
                        <td>{cp.weather_description || t.common.unavailable}</td>
                        <td className="num">
                          {formatVisibility(cp.visibility_m, t.common.unavailable)}
                        </td>
                        <td className="num">
                          {cp.temperature_c != null ? `${cp.temperature_c.toFixed(1)} °C` : '—'}
                        </td>
                        <td className="num">
                          {cp.relative_humidity_pct != null
                            ? `${Math.round(cp.relative_humidity_pct)}%`
                            : '—'}
                        </td>
                        <td className="num">
                          {cp.wind_speed_kmh != null ? `${cp.wind_speed_kmh.toFixed(1)} km/h` : '—'}
                        </td>
                        <td>
                          <span className={`risk-text-${lvl}`}>{lvl}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link to="/vehicle" className="btn btn-primary">
              <Monitor size={18} />
              <span>{t.results.vehicleBtn}</span>
            </Link>
            <Link to="/planner" className="btn btn-secondary">
              <RotateCcw size={18} />
              <span>{t.results.newRouteBtn}</span>
            </Link>
          </div>

          <EmergencyNotice />
        </div>
      </section>
    </div>
  );
}
