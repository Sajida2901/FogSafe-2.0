const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

const WMO_LABELS = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
};

function toNum(v) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return null;
  return Number(v);
}

export async function fetchCheckpointWeatherDirect(checkpoints) {
  const requests = checkpoints.map(async (cp) => {
    const params = new URLSearchParams({
      latitude: String(cp.lat),
      longitude: String(cp.lon),
      current:
        'temperature_2m,relative_humidity_2m,dew_point_2m,weather_code,wind_speed_10m,visibility',
      hourly: 'visibility',
      forecast_hours: '1',
      timezone: 'auto',
    });
    try {
      const res = await fetch(`${WEATHER_URL}?${params.toString()}`);
      if (!res.ok) throw new Error('Weather API failed');
      const data = await res.json();
      const current = data.current || {};
      const hourly = data.hourly || {};

      let visibility = toNum(current.visibility);
      let visibility_source = visibility !== null ? 'current' : 'unavailable';
      if (visibility === null && Array.isArray(hourly.visibility) && hourly.visibility.length > 0) {
        const hv = toNum(hourly.visibility[0]);
        if (hv !== null) {
          visibility = hv;
          visibility_source = 'hourly_forecast';
        }
      }

      const code = current.weather_code != null ? Number(current.weather_code) : null;
      const temp = toNum(current.temperature_2m);
      const hum = toNum(current.relative_humidity_2m);
      const dew = toNum(current.dew_point_2m);
      const wind = toNum(current.wind_speed_10m);

      return {
        ...cp,
        data_available: [visibility, code, temp, hum, dew].some((v) => v !== null),
        timestamp: current.time || new Date().toISOString(),
        timezone: data.timezone || 'UTC',
        temperature_c: temp,
        relative_humidity_pct: hum,
        dew_point_c: dew,
        wind_speed_kmh: wind,
        visibility_m: visibility,
        visibility_source,
        weather_code: code,
        weather_description: code !== null ? WMO_LABELS[code] || `Weather code ${code}` : 'Unavailable',
        error: null,
      };
    } catch {
      return {
        ...cp,
        data_available: false,
        timestamp: null,
        timezone: null,
        temperature_c: null,
        relative_humidity_pct: null,
        dew_point_c: null,
        wind_speed_kmh: null,
        visibility_m: null,
        visibility_source: 'unavailable',
        weather_code: null,
        weather_description: 'Unavailable',
        error: 'Weather data could not be retrieved for this checkpoint.',
      };
    }
  });
  return Promise.all(requests);
}
