import { useLanguage } from '../hooks/useLanguage.js';

export default function VehicleSelector({ selected, onSelect }) {
  const { t } = useLanguage();

  const vehicles = [
    {
      id: 'car',
      name: t.vehicle.car,
      sub: t.vehicle.carSub,
      image: '/images/vehicle_car_fog.jpg',
    },
    {
      id: 'bus',
      name: t.vehicle.bus,
      sub: t.vehicle.busSub,
      image: '/images/vehicle_bus_fog.jpg',
    },
    {
      id: 'truck',
      name: t.vehicle.truck,
      sub: t.vehicle.truckSub,
      image: '/images/vehicle_truck_fog.jpg',
    },
  ];

  return (
    <div>
      <h2 style={{ fontSize: '1.15rem', color: '#e2e8f0', marginBottom: 14 }}>
        {t.vehicle.selectHeading}
      </h2>
      <div className="vehicle-selector-grid">
        {vehicles.map((v) => (
          <button
            key={v.id}
            type="button"
            className={`vehicle-select-card ${selected === v.id ? 'selected' : ''}`}
            onClick={() => onSelect(v.id)}
            aria-pressed={selected === v.id}
          >
            <img
              src={v.image}
              alt={v.name}
              className="vehicle-select-thumb"
              referrerPolicy="no-referrer"
            />
            <div className="vehicle-select-meta">
              <div className="vehicle-select-name">{v.name}</div>
              <div className="vehicle-select-sub">{v.sub}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
