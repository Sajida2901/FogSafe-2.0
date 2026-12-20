import { chooseCheckpointCount, sampleCheckpoints } from './routeHelpers.js';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving';

export async function geocodePlaceDirect(query) {
  const params = new URLSearchParams({
    name: query,
    count: '5',
    language: 'en',
    format: 'json',
  });
  const res = await fetch(`${GEO_URL}?${params.toString()}`);
  if (!res.ok) {
    throw new Error('Could not reach location lookup service. Check your internet connection.');
  }
  const data = await res.json();
  const results = data.results || [];
  if (results.length === 0) {
    throw new Error(`Location "${query}" was not found. Try adding a city or state name.`);
  }
  const best = results[0];
  const display_name = [best.name, best.admin1, best.country].filter(Boolean).join(', ');
  return {
    name: best.name || query,
    display_name: display_name || query,
    lat: Number(best.latitude),
    lon: Number(best.longitude),
    country: best.country || null,
    admin1: best.admin1 || null,
  };
}

export async function planRouteDirect(origin, destination) {
  const coordStr = `${origin.lon},${origin.lat};${destination.lon},${destination.lat}`;
  const res = await fetch(`${OSRM_URL}/${coordStr}?overview=full&geometries=geojson&steps=false`);
  if (!res.ok) {
    throw new Error('Could not reach the OSRM route planning service.');
  }
  const data = await res.json();
  if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
    throw new Error('No drivable route was found between those locations.');
  }
  const route = data.routes[0];
  const distance_km = Number((route.distance / 1000).toFixed(1));
  const duration_min = Number((route.duration / 60).toFixed(1));
  const latlng = (route.geometry?.coordinates || []).map((pt) => [
    Number(pt[1].toFixed(5)),
    Number(pt[0].toFixed(5)),
  ]);
  const checkpointCount = chooseCheckpointCount(distance_km);
  const checkpoints = sampleCheckpoints(latlng, distance_km, checkpointCount);

  return {
    origin,
    destination,
    distance_km,
    duration_min,
    geometry: latlng,
    checkpoints,
  };
}
