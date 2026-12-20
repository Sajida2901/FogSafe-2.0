import { useLanguage } from '../hooks/useLanguage.js';

export default function LoadingScreen({ message }) {
  const { t } = useLanguage();
  return (
    <div className="loading-panel" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <div style={{ fontWeight: 600, color: 'var(--ink-900)' }}>{message || t.common.loading}</div>
    </div>
  );
}
