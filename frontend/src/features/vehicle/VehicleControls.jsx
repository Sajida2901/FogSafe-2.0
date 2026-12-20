import { Volume2, VolumeX, Mic, Navigation, FileText } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage.js';

export default function VehicleControls({
  hasRoute,
  isSpeaking,
  onListen,
  onStopAudio,
  onAskFogi,
  onPlanRoute,
  onOpenResults,
}) {
  const { t } = useLanguage();

  return (
    <div className="vehicle-controls-panel">
      <button
        type="button"
        className={`vehicle-control-btn ${isSpeaking ? 'stop' : 'primary'}`}
        onClick={isSpeaking ? onStopAudio : onListen}
      >
        {isSpeaking ? <VolumeX size={24} /> : <Volume2 size={24} />}
        <span>{isSpeaking ? t.vehicle.stopAudio : t.vehicle.listenAlert}</span>
      </button>

      <button type="button" className="vehicle-control-btn" onClick={onAskFogi}>
        <Mic size={24} />
        <span>{t.vehicle.askFogi}</span>
      </button>

      <button type="button" className="vehicle-control-btn" onClick={onPlanRoute}>
        <Navigation size={24} />
        <span>{t.vehicle.planRoute}</span>
      </button>

      {hasRoute && (
        <button type="button" className="vehicle-control-btn" onClick={onOpenResults}>
          <FileText size={24} />
          <span>{t.vehicle.openResults}</span>
        </button>
      )}
    </div>
  );
}
