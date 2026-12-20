import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';
import { planRouteWithAssessment } from '../services/api.js';
import { formatDuration } from '../features/route/routeHelpers.js';
import RouteInput from '../components/RouteInput.jsx';
import RouteMap from '../features/route/RouteMap.jsx';
import WeatherDetails from '../features/weather/WeatherDetails.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';
import EmergencyNotice from '../components/EmergencyNotice.jsx';

export default function RoutePlanner({ journey, onJourneyComplete, onTip }) {
  const { language, t } = useLanguage();
  const [origin, setOrigin] = useState(journey?.route?.origin?.name || '');
  const [destination, setDestination] = useState(journey?.route?.destination?.name || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runSearch = async (origText, destText) => {
    const cleanOrig = origText.trim();
    const cleanDest = destText.trim();
    if (cleanOrig.length < 2 || cleanDest.length < 2) {
      setError(t.planner.requiredError);
      return;
    }
    if (cleanOrig.toLowerCase() === cleanDest.toLowerCase()) {
      setError(t.planner.sameLocationError);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const result = await planRouteWithAssessment({
        origin: cleanOrig,
        destination: cleanDest,
        language,
      });
      onJourneyComplete(result);
      onTip?.(t.fogi.tipRead);
    } catch (err) {
      setError(err.message || 'Could not plan the route. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(origin, destination);
  };

  const handleSwap = () => {
    setOrigin(destination);
    setDestination(origin);
    setError('');
  };

  const handlePreset = (orig, dest) => {
    setOrigin(orig);
    setDestination(dest);
    runSearch(orig, dest);
  };

  const route = journey?.route;
  const assessment = journey?.assessment;
  const level = assessment?.risk_level;
  const riskLabel = level ? t.risk[level]?.label || level : '—';

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1 className="page-banner-title">{t.planner.title}</h1>
          <p className="page-banner-lead">{t.planner.lead}</p>
        </div>
      </section>

      <section className="section section-light" style={{ paddingTop: 36 }}>
        <div className="container" style={{ display: 'grid', gap: 28 }}>
          <div className="planner-layout">
            <div style={{ display: 'grid', gap: 16 }}>
              <RouteInput
                origin={origin}
                destination={destination}
                onOriginChange={setOrigin}
                onDestinationChange={setDestination}
                onSwap={handleSwap}
                onSubmit={handleSubmit}
                onSelectPreset={handlePreset}
                loading={loading}
                error={error}
              />

              {assessment && (
                <div className="card" style={{ display: 'grid', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.88rem', color: 'var(--ink-500)' }}>
                      {t.planner.riskStatus}
                    </span>
                    <span className={`risk-text-${level}`}>{riskLabel}</span>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--ink-700)' }}>
                    {t.risk[level]?.meaning}
                  </p>
                  <Link to="/results" className="btn btn-primary">
                    <span>{t.planner.viewAssessment}</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              )}
            </div>

            <div className="map-container-shell">
              <RouteMap
                route={route}
                checkpoints={assessment?.checkpoints || route?.checkpoints || []}
                emptyTitle={t.planner.emptyMapTitle}
                emptyDesc={t.planner.emptyMapDesc}
              />
              {route && (
                <div className="route-summary-strip">
                  <div className="route-metric-cell">
                    <div className="metric-label">{t.planner.distance}</div>
                    <div className="metric-value">
                      {route.distance_km} {t.common.km}
                    </div>
                  </div>
                  <div className="route-metric-cell">
                    <div className="metric-label">{t.planner.duration}</div>
                    <div className="metric-value">
                      {formatDuration(route.duration_min, { hrs: t.common.hrs, min: t.common.min })}
                    </div>
                  </div>
                  <div className="route-metric-cell">
                    <div className="metric-label">{t.planner.checkpoints}</div>
                    <div className="metric-value">{route.checkpoints?.length ?? 0}</div>
                  </div>
                  <div className="route-metric-cell">
                    <div className="metric-label">{t.planner.riskStatus}</div>
                    <div className={`metric-value risk-text-${level || 'UNAVAILABLE'}`}>
                      {level || '—'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {loading && <LoadingScreen />}

          {!loading && assessment?.checkpoints && (
            <WeatherDetails checkpoints={assessment.checkpoints} />
          )}

          <EmergencyNotice />
        </div>
      </section>
    </div>
  );
}
