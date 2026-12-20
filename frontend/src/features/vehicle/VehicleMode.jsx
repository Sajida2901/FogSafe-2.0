import { AlertTriangle, CheckCircle2, CloudOff, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage.js';
import { formatVisibility } from '../route/routeHelpers.js';

export default function VehicleMode({ vehicleType, journey }) {
  const { t } = useLanguage();
  const assessment = journey?.assessment;
  const route = journey?.route;
  const level = assessment?.risk_level || 'UNAVAILABLE';
  const riskCopy = t.risk[level] || t.risk.UNAVAILABLE;

  const checkpoints = assessment?.checkpoints || [];
  const visValues = checkpoints.map((c) => c.visibility_m).filter((v) => v != null);
  const lowestVis = visValues.length > 0 ? Math.min(...visValues) : null;
  const humValues = checkpoints.map((c) => c.relative_humidity_pct).filter((v) => v != null);
  const peakHum = humValues.length > 0 ? Math.max(...humValues) : null;

  const StatusIcon =
    level === 'LOW'
      ? CheckCircle2
      : level === 'MODERATE'
      ? AlertTriangle
      : level === 'HIGH'
      ? ShieldAlert
      : CloudOff;

  const tipText =
    vehicleType === 'bus'
      ? t.vehicle.tipBus
      : vehicleType === 'truck'
      ? t.vehicle.tipTruck
      : t.vehicle.tipCar;

  return (
    <div className={`vehicle-status-panel ${assessment ? `level-${level}` : ''}`}>
      <div>
        <div className="vehicle-big-label" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <StatusIcon size={22} />
          <span>{assessment ? riskCopy.label : t.vehicle.routeStatus}</span>
        </div>

        {assessment ? (
          <>
            <div className="vehicle-big-status">{riskCopy.title}</div>
            <p className="vehicle-big-summary">{riskCopy.meaning}</p>
            <p style={{ marginTop: 14, color: '#cbd5e1', fontSize: '0.98rem' }}>
              {route?.origin?.name} → {route?.destination?.name}
            </p>
          </>
        ) : (
          <>
            <div className="vehicle-big-status">{t.vehicle.noRoute}</div>
            <p className="vehicle-big-summary">{t.vehicle.noRouteHint}</p>
          </>
        )}
      </div>

      <div>
        <div className="vehicle-metric-row">
          <div>
            <div className="vehicle-metric-label">{t.vehicle.visibilityLabel}</div>
            <div className="vehicle-metric-val">
              {lowestVis != null ? formatVisibility(lowestVis) : '—'}
            </div>
          </div>
          <div>
            <div className="vehicle-metric-label">{t.vehicle.humidityLabel}</div>
            <div className="vehicle-metric-val">
              {peakHum != null ? `${Math.round(peakHum)}%` : '—'}
            </div>
          </div>
          <div>
            <div className="vehicle-metric-label">{t.vehicle.distanceLabel}</div>
            <div className="vehicle-metric-val">
              {route?.distance_km != null ? `${route.distance_km} ${t.common.km}` : '—'}
            </div>
          </div>
        </div>
        <div className="vehicle-tip-bar">{tipText}</div>
      </div>
    </div>
  );
}
