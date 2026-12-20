import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { formatVisibility } from './routeHelpers.js';

const LEVEL_COLORS = {
  LOW: '#16a34a',
  MODERATE: '#d97706',
  HIGH: '#dc2626',
  UNAVAILABLE: '#64748b',
};

function makeMarkerIcon(label, level) {
  const color = LEVEL_COLORS[level] || '#0891b2';
  return L.divIcon({
    className: 'fogsafe-map-marker',
    html: `<div style="
      width: 28px; height: 28px; border-radius: 50%;
      background: ${color}; border: 3px solid #ffffff;
      color: #ffffff; font-family: IBM Plex Mono, monospace;
      font-size: 12px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 3px 10px rgba(8,20,38,0.35);
    ">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

export default function RouteMap({ route, checkpoints = [], emptyTitle, emptyDesc }) {
  const mapNodeRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!mapNodeRef.current || mapRef.current) return undefined;
    const map = L.map(mapNodeRef.current, {
      center: [20.5937, 78.9629],
      zoom: 5,
      scrollWheelZoom: true,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);
    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (!route || !route.geometry || route.geometry.length === 0) {
      map.setView([20.5937, 78.9629], 5);
      return;
    }

    const line = L.polyline(route.geometry, {
      color: '#0891b2',
      weight: 5,
      opacity: 0.9,
    }).addTo(group);

    const cpList = checkpoints.length > 0 ? checkpoints : route.checkpoints || [];
    cpList.forEach((cp, idx) => {
      const level = cp.analysis?.indicator_level || 'UNAVAILABLE';
      const markerText = idx === 0 ? 'S' : idx === cpList.length - 1 ? 'D' : String(idx);
      const marker = L.marker([cp.lat, cp.lon], {
        icon: makeMarkerIcon(markerText, level),
      }).addTo(group);

      const visText = formatVisibility(cp.visibility_m, 'Unavailable');
      const condText = cp.weather_description || 'Unavailable';
      const tempText = cp.temperature_c != null ? `${cp.temperature_c.toFixed(1)} °C` : '—';
      const humText = cp.relative_humidity_pct != null ? `${Math.round(cp.relative_humidity_pct)}%` : '—';

      marker.bindPopup(
        `<div style="font-family: DM Sans, sans-serif; min-width: 170px; color: #0c1b33;">
          <div style="font-weight: 700; margin-bottom: 4px;">${cp.label} (${cp.distance_km ?? 0} km)</div>
          <div style="font-size: 12px; margin-bottom: 6px; font-weight: 600; color: ${LEVEL_COLORS[level]};">Indicator: ${level}</div>
          <div style="font-size: 12px; line-height: 1.5;">
            Condition: ${condText}<br/>
            Visibility: ${visText}<br/>
            Temp: ${tempText} · Humidity: ${humText}
          </div>
        </div>`
      );
    });

    map.fitBounds(line.getBounds(), { padding: [36, 36] });
    setTimeout(() => map.invalidateSize(), 120);
  }, [route, checkpoints]);

  return (
    <div style={{ position: 'relative' }}>
      <div ref={mapNodeRef} className="leaflet-map-box" aria-label="Interactive route map" />
      {!route && (
        <div
          style={{
            position: 'absolute',
            left: 16,
            bottom: 16,
            right: 16,
            zIndex: 400,
            background: 'rgba(8, 20, 38, 0.9)',
            color: '#f1f5f9',
            borderRadius: 10,
            padding: '12px 16px',
            pointerEvents: 'none',
            maxWidth: 420,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{emptyTitle}</div>
          <div style={{ fontSize: '0.84rem', color: '#cbd5e1', marginTop: 2 }}>{emptyDesc}</div>
        </div>
      )}
    </div>
  );
}
