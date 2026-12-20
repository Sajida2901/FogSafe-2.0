import WeatherCard from '../../components/WeatherCard.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';

export default function WeatherDetails({ checkpoints = [] }) {
  const { t } = useLanguage();
  if (!checkpoints.length) return null;

  return (
    <section>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: '1.35rem', color: 'var(--ink-900)', marginBottom: 6 }}>
          {t.planner.weatherHeading}
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--ink-500)' }}>{t.planner.samplingNote}</p>
      </div>
      <div className="grid-3">
        {checkpoints.map((cp) => (
          <WeatherCard key={`${cp.index}-${cp.label}`} checkpoint={cp} />
        ))}
      </div>
    </section>
  );
}
