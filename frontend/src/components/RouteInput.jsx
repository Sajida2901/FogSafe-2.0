import { ArrowUpDown, Search } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';

const DEMO_ROUTES = [
  { origin: 'Hyderabad', destination: 'Warangal' },
  { origin: 'Delhi', destination: 'Agra' },
  { origin: 'Bengaluru', destination: 'Mysuru' },
];

export default function RouteInput({
  origin,
  destination,
  onOriginChange,
  onDestinationChange,
  onSwap,
  onSubmit,
  onSelectPreset,
  loading,
  error,
}) {
  const { t } = useLanguage();

  return (
    <form className="card" onSubmit={onSubmit} style={{ display: 'grid', gap: 16 }}>
      <div className="form-group">
        <label htmlFor="origin-input" className="form-label">
          {t.planner.originLabel}
        </label>
        <input
          id="origin-input"
          className="form-input"
          type="text"
          value={origin}
          onChange={(e) => onOriginChange(e.target.value)}
          placeholder={t.planner.originPlaceholder}
          autoComplete="off"
          required
        />
      </div>

      <div className="swap-row">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onSwap}>
          <ArrowUpDown size={14} />
          <span>{t.planner.swapBtn}</span>
        </button>
      </div>

      <div className="form-group">
        <label htmlFor="destination-input" className="form-label">
          {t.planner.destLabel}
        </label>
        <input
          id="destination-input"
          className="form-input"
          type="text"
          value={destination}
          onChange={(e) => onDestinationChange(e.target.value)}
          placeholder={t.planner.destPlaceholder}
          autoComplete="off"
          required
        />
      </div>

      {error && (
        <div className="notice-error" role="alert">
          {error}
        </div>
      )}

      <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
        <Search size={18} />
        <span>{loading ? t.planner.findingBtn : t.planner.findBtn}</span>
      </button>

      <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
        <div style={{ fontSize: '0.82rem', color: 'var(--ink-500)', fontWeight: 500 }}>
          {t.planner.quickDemoLabel}
        </div>
        <div className="preset-list">
          {DEMO_ROUTES.map((pair) => (
            <button
              key={`${pair.origin}-${pair.destination}`}
              type="button"
              className="preset-btn"
              onClick={() => onSelectPreset(pair.origin, pair.destination)}
            >
              {pair.origin} → {pair.destination}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
