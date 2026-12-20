import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage.js';
import { savePreferences } from '../services/api.js';
import VehicleSelector from '../components/VehicleSelector.jsx';
import VehicleMode from '../features/vehicle/VehicleMode.jsx';
import VehicleControls from '../features/vehicle/VehicleControls.jsx';

export default function VehicleDashboard({
  journey,
  isSpeaking,
  onListenAlert,
  onStopSpeaking,
  onOpenFogi,
}) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type');
  const [vehicleType, setVehicleType] = useState(
    ['car', 'bus', 'truck'].includes(initialType) ? initialType : 'car'
  );

  useEffect(() => {
    if (['car', 'bus', 'truck'].includes(initialType)) {
      setVehicleType(initialType);
    }
  }, [initialType]);

  const handleSelectVehicle = (type) => {
    setVehicleType(type);
    savePreferences({ default_vehicle: type });
  };

  return (
    <div className="vehicle-screen">
      <div className="container">
        <div className="vehicle-header-bar">
          <div>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.3rem)', marginBottom: 6 }}>
              {t.vehicle.title}
            </h1>
            <p style={{ color: 'var(--ink-on-dark-muted)', maxWidth: '64ch', fontSize: '0.96rem' }}>
              {t.vehicle.lead}
            </p>
          </div>
        </div>

        <VehicleSelector selected={vehicleType} onSelect={handleSelectVehicle} />

        <div className="vehicle-dashboard-grid">
          <VehicleMode vehicleType={vehicleType} journey={journey} />
          <VehicleControls
            hasRoute={Boolean(journey?.assessment)}
            isSpeaking={isSpeaking}
            onListen={onListenAlert}
            onStopAudio={onStopSpeaking}
            onAskFogi={onOpenFogi}
            onPlanRoute={() => navigate('/planner')}
            onOpenResults={() => navigate('/results')}
          />
        </div>
      </div>
    </div>
  );
}
