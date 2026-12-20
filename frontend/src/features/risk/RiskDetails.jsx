import { useLanguage } from '../../hooks/useLanguage.js';
import { formatVisibility } from '../route/routeHelpers.js';

export default function RiskDetails({ assessment }) {
  const { t } = useLanguage();
  if (!assessment) return null;

  const thresholds = assessment.thresholds_used || {};
  const coverage = assessment.data_coverage || {};

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <div className="card">
        <h3 style={{ fontSize: '1.2rem', marginBottom: 14 }}>{t.results.whyTitle}</h3>
        <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 10, color: 'var(--ink-700)' }}>
          {(assessment.reasons || []).map((reason, idx) => (
            <li key={idx}>{reason}</li>
          ))}
        </ul>

        <div
          style={{
            marginTop: 20,
            paddingTop: 16,
            borderTop: '1px solid var(--border-subtle)',
            display: 'grid',
            gap: 8,
            fontSize: '0.88rem',
            color: 'var(--ink-500)',
          }}
        >
          <div>
            <strong>{t.results.methodLabel}:</strong> {assessment.method}
          </div>
          <div>
            <strong>{t.results.coverageLabel}:</strong>{' '}
            <span className="tabular-nums">
              {coverage.available_checkpoints ?? 0} / {coverage.total_checkpoints ?? 0}
            </span>{' '}
            checkpoints
          </div>
          <div>
            <strong>{t.results.sampledAtLabel}:</strong>{' '}
            <span className="tabular-nums">{assessment.sampled_at || t.common.unavailable}</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: '1.2rem', marginBottom: 14 }}>{t.results.adviceTitle}</h3>
        <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 10, color: 'var(--ink-700)' }}>
          {(assessment.recommendations || []).map((tip, idx) => (
            <li key={idx}>{tip}</li>
          ))}
        </ul>

        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
          <h4 style={{ fontSize: '0.96rem', marginBottom: 10 }}>{t.results.thresholdsTitle}</h4>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '6px 14px',
              fontSize: '0.84rem',
              color: 'var(--ink-500)',
            }}
          >
            <div>Very low vis: ≤ {formatVisibility(thresholds.visibility_very_low_m ?? 200)}</div>
            <div>Fog threshold: ≤ {formatVisibility(thresholds.visibility_moderate_m ?? 1000)}</div>
            <div>High humidity: ≥ {thresholds.humidity_high_pct ?? 92}%</div>
            <div>Dew spread: ≤ {thresholds.dew_spread_saturated_c ?? 1.5} °C</div>
            <div>Moderate score: ≥ {thresholds.score_moderate_min ?? 25}</div>
            <div>High score: ≥ {thresholds.score_high_min ?? 55}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
