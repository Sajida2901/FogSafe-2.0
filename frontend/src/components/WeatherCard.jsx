import { useLanguage } from '../hooks/useLanguage.js';
import { formatVisibility } from '../features/route/routeHelpers.js';

export default function WeatherCard({ checkpoint }) {
  const { t } = useLanguage();
  const level = checkpoint.analysis?.indicator_level || 'UNAVAILABLE';
  const score = checkpoint.analysis?.indicator_score;
  const spread =
    checkpoint.analysis?.dew_point_spread_c != null
      ? `${checkpoint.analysis.dew_point_spread_c.toFixed(1)} °C`
      : checkpoint.temperature_c != null && checkpoint.dew_point_c != null
      ? `${(checkpoint.temperature_c - checkpoint.dew_point_c).toFixed(1)} °C`
      : '—';

  return (
    <article className="weather-card">
      <div className="weather-card-top">
        <div>
          <h3 style={{ fontSize: '1.02rem', color: 'var(--ink-900)' }}>{checkpoint.label}</h3>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-500)', marginTop: 2 }}>
            <span className="tabular-nums">{checkpoint.distance_km ?? 0} {t.common.km}</span>
            {' · '}
            <span>{checkpoint.weather_description || t.common.unavailable}</span>
          </div>
        </div>
        <span className={`risk-text-${level}`} style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
          {level}
          {score != null ? ` · ${score}` : ''}
        </span>
      </div>

      {checkpoint.data_available ? (
        <div className="weather-meta-grid">
          <div>
            <div className="weather-datum-label">{t.results.visibility}</div>
            <div className="weather-datum-value">
              {formatVisibility(checkpoint.visibility_m, t.common.unavailable)}
            </div>
          </div>
          <div>
            <div className="weather-datum-label">{t.results.temperature}</div>
            <div className="weather-datum-value">
              {checkpoint.temperature_c != null ? `${checkpoint.temperature_c.toFixed(1)} °C` : '—'}
            </div>
          </div>
          <div>
            <div className="weather-datum-label">{t.results.humidity}</div>
            <div className="weather-datum-value">
              {checkpoint.relative_humidity_pct != null
                ? `${Math.round(checkpoint.relative_humidity_pct)}%`
                : '—'}
            </div>
          </div>
          <div>
            <div className="weather-datum-label">{t.results.dewSpread}</div>
            <div className="weather-datum-value">{spread}</div>
          </div>
          <div>
            <div className="weather-datum-label">{t.results.wind}</div>
            <div className="weather-datum-value">
              {checkpoint.wind_speed_kmh != null ? `${checkpoint.wind_speed_kmh.toFixed(1)} km/h` : '—'}
            </div>
          </div>
          <div>
            <div className="weather-datum-label">{t.results.dewPoint}</div>
            <div className="weather-datum-value">
              {checkpoint.dew_point_c != null ? `${checkpoint.dew_point_c.toFixed(1)} °C` : '—'}
            </div>
          </div>
        </div>
      ) : (
        <p style={{ fontSize: '0.88rem', color: 'var(--ink-500)' }}>
          {checkpoint.error || t.common.unavailable}
        </p>
      )}
    </article>
  );
}
