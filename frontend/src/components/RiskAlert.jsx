import { Volume2, VolumeX, Map, AlertTriangle, CheckCircle2, ShieldAlert, CloudOff } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';

export default function RiskAlert({ assessment, isSpeaking, onListen, onStop, onReviewRoute }) {
  const { t } = useLanguage();
  if (!assessment) return null;

  const level = assessment.risk_level || 'UNAVAILABLE';
  const riskCopy = t.risk[level] || t.risk.UNAVAILABLE;

  const Icon =
    level === 'LOW'
      ? CheckCircle2
      : level === 'MODERATE'
      ? AlertTriangle
      : level === 'HIGH'
      ? ShieldAlert
      : CloudOff;

  return (
    <section className={`risk-alert level-${level}`} aria-live="polite">
      <div className="risk-alert-head">
        <div>
          <div className="risk-level-text" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon size={18} aria-hidden="true" />
            <span>{riskCopy.label}</span>
          </div>
          <h2 className="risk-alert-title">{riskCopy.title}</h2>
        </div>

        <div className="risk-score-box">
          <div className="risk-score-num">
            {assessment.risk_score != null ? assessment.risk_score : '—'}
          </div>
          <div className="risk-score-cap">/ 100 · {t.results.scoreLabel}</div>
        </div>
      </div>

      <p style={{ fontSize: '1.03rem', lineHeight: 1.6, maxWidth: '72ch' }}>{riskCopy.meaning}</p>

      <div className="risk-alert-actions">
        <button
          type="button"
          className={`btn ${isSpeaking ? 'btn-danger' : 'btn-primary'}`}
          onClick={isSpeaking ? onStop : onListen}
        >
          {isSpeaking ? <VolumeX size={18} /> : <Volume2 size={18} />}
          <span>{isSpeaking ? t.results.stopBtn : t.results.hearBtn}</span>
        </button>

        {onReviewRoute && (
          <button type="button" className="btn btn-secondary" onClick={onReviewRoute}>
            <Map size={18} />
            <span>{t.results.reviewBtn}</span>
          </button>
        )}
      </div>
    </section>
  );
}
