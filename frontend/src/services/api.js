
import { assessRouteRiskLocal } from '../features/risk/riskService.js';
import {
  geocodePlaceDirect,
  planRouteDirect,
} from '../features/route/routeService.js';
import {
  fetchCheckpointWeatherDirect,
} from '../features/weather/weatherService.js';

const API_BASE = (
  import.meta.env?.VITE_API_BASE_URL || '/api'
).replace(/\/$/, '');

const CLIENT_ID_KEY = 'fogsafe_client_id';
const PREFS_KEY = 'fogsafe_preferences';

export function getClientId() {
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY);

    if (!id) {
      id = `fs-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(CLIENT_ID_KEY, id);
    }

    return id;
  } catch {
    return 'default';
  }
}

async function fetchJson(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const data = isJson ? await res.json() : null;

    if (!res.ok) {
      const err = new Error(
        data?.error || `Request failed (${res.status})`
      );
      err.status = res.status;
      err.isApiError = isJson;
      throw err;
    }

    if (!isJson) {
      throw new Error('Non-JSON response from backend');
    }

    return data;
  } finally {
    clearTimeout(timer);
  }
}

// Save reports using the backend S3-compatible storage API
export async function saveFogSafeReport(report) {
  try {
    return await fetchJson(
      `${API_BASE}/reports/save`,
      {
        method: 'POST',
        body: JSON.stringify(report),
      },
      5000
    );
  } catch (error) {
    console.error('FogSafe report storage failed:', error);
    return null;
  }
}

// Backend health
export async function checkBackendHealth() {
  try {
    return await fetchJson(
      `${API_BASE}/health`,
      { method: 'GET' },
      3500
    );
  } catch {
    return null;
  }
}

// Plan route, assess risk, and save report
export async function planRouteWithAssessment({
  origin,
  destination,
  language = 'en',
}) {
  const clientId = getClientId();

  try {
    const backendData = await fetchJson(
      `${API_BASE}/route/plan`,
      {
        method: 'POST',
        body: JSON.stringify({
          origin,
          destination,
          language,
          include_assessment: true,
          client_id: clientId,
        }),
      },
      18000
    );

    const savedReport = await saveFogSafeReport({
      project: 'FogSafe 2.0',
      origin,
      destination,
      language,
      client_id: clientId,
      route: backendData.route,
      weather: backendData.weather,
      assessment: backendData.assessment,
    });

    return {
      ...backendData,
      source: 'flask-backend',
      storage_saved: Boolean(savedReport),
    };

  } catch (err) {
    if (err.isApiError && err.status && err.status < 500) {
      throw err;
    }

    const originGeo = await geocodePlaceDirect(origin);
    const destGeo = await geocodePlaceDirect(destination);

    const route = await planRouteDirect(originGeo, destGeo);

    const weather = await fetchCheckpointWeatherDirect(
      route.checkpoints
    );

    const assessment = assessRouteRiskLocal(weather, language);

    const savedReport = await saveFogSafeReport({
      project: 'FogSafe 2.0',
      origin,
      destination,
      language,
      client_id: clientId,
      route,
      weather,
      assessment,
    });

    return {
      route,
      weather,
      assessment,
      source: 'direct-live-api',
      storage_saved: Boolean(savedReport),
    };
  }
}

// Weather API
export async function checkWeatherApi(checkpoints) {
  try {
    return await fetchJson(`${API_BASE}/weather/check`, {
      method: 'POST',
      body: JSON.stringify({ checkpoints }),
    });
  } catch {
    const results = await fetchCheckpointWeatherDirect(checkpoints);

    return {
      checkpoints: results,
      available_count: results.filter(
        (c) => c.data_available
      ).length,
      total_count: results.length,
    };
  }
}

// Risk assessment API
export async function assessRiskApi(checkpoints, language = 'en') {
  try {
    return await fetchJson(`${API_BASE}/risk/assess`, {
      method: 'POST',
      body: JSON.stringify({ checkpoints, language }),
    });
  } catch {
    return assessRouteRiskLocal(checkpoints, language);
  }
}

// Fogi assistant API
export async function askAssistantApi({
  message,
  language = 'en',
  context = {},
}) {
  try {
    return await fetchJson(
      `${API_BASE}/assistant/respond`,
      {
        method: 'POST',
        body: JSON.stringify({
          message,
          language,
          context,
        }),
      },
      5000
    );
  } catch {
    return null;
  }
}

// Load user preferences
export async function loadPreferences() {
  try {
    return await fetchJson(
      `${API_BASE}/user/preferences?client_id=${encodeURIComponent(getClientId())}`,
      { method: 'GET' },
      3000
    );
  } catch {
    try {
      const saved = JSON.parse(
        localStorage.getItem(PREFS_KEY) || '{}'
      );

      return {
        preferred_language: saved.preferred_language || 'en',
        default_vehicle: saved.default_vehicle || 'car',
        voice_enabled: saved.voice_enabled !== false,
        welcome_completed: Boolean(saved.welcome_completed),
      };
    } catch {
      return {
        preferred_language: 'en',
        default_vehicle: 'car',
        voice_enabled: true,
        welcome_completed: false,
      };
    }
  }
}

// Save user preferences
export async function savePreferences(partial) {
  try {
    const current = JSON.parse(
      localStorage.getItem(PREFS_KEY) || '{}'
    );

    localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({ ...current, ...partial })
    );
  } catch {
    // Ignore local storage errors
  }

  try {
    await fetchJson(
      `${API_BASE}/user/preferences`,
      {
        method: 'PUT',
        body: JSON.stringify({
          client_id: getClientId(),
          ...partial,
        }),
      },
      3000
    );
  } catch {
    // Local preferences remain saved
  }
}
