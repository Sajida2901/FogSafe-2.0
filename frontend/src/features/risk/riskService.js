export const FOG_THRESHOLDS = {
  visibility_very_low_m: 200,
  visibility_low_m: 500,
  visibility_moderate_m: 1000,
  visibility_mist_m: 3000,
  humidity_high_pct: 92,
  humidity_elevated_pct: 85,
  dew_spread_saturated_c: 1.5,
  dew_spread_close_c: 3.0,
  wind_calm_kmh: 8,
  wind_light_kmh: 14,
  wmo_fog_codes: [45, 48],
  wmo_mist_codes: [51, 53, 55, 56, 57, 61, 63, 65, 80, 81, 82],
  score_high_min: 55,
  score_moderate_min: 25,
};

function evaluateVisibility(vis) {
  if (vis === null || vis === undefined) {
    return { status: 'unavailable', score: 0, reason: null };
  }
  const v = Number(vis);
  if (v <= FOG_THRESHOLDS.visibility_very_low_m) {
    return {
      status: 'very_low',
      score: 60,
      reason: `Reported visibility is ${Math.round(v)} m, indicating potentially dense fog.`,
    };
  }
  if (v <= FOG_THRESHOLDS.visibility_low_m) {
    return {
      status: 'low',
      score: 45,
      reason: `Reported visibility is ${Math.round(v)} m, showing significant reduction.`,
    };
  }
  if (v <= FOG_THRESHOLDS.visibility_moderate_m) {
    return {
      status: 'reduced',
      score: 30,
      reason: `Reported visibility is ${Math.round(v)} m (at or below the 1,000 m fog threshold).`,
    };
  }
  if (v <= FOG_THRESHOLDS.visibility_mist_m) {
    return {
      status: 'mist',
      score: 15,
      reason: `Reported visibility is ${(v / 1000).toFixed(1)} km, suggesting mist or light haze.`,
    };
  }
  return { status: 'clear', score: 0, reason: null };
}

function analyzeCheckpoint(cp) {
  if (!cp.data_available) {
    return {
      indicator_score: null,
      indicator_level: 'UNAVAILABLE',
      dew_point_spread_c: null,
      reasons: ['Weather data was unavailable for this checkpoint.'],
      missing_fields: ['all'],
    };
  }
  let score = 0;
  const reasons = [];
  const missing = [];

  const visEval = evaluateVisibility(cp.visibility_m);
  if (visEval.status === 'unavailable') missing.push('visibility');
  else {
    score += visEval.score;
    if (visEval.reason) reasons.push(visEval.reason);
  }

  if (cp.weather_code == null) {
    missing.push('weather_code');
  } else if (FOG_THRESHOLDS.wmo_fog_codes.includes(cp.weather_code)) {
    score += 45;
    reasons.push(`Weather code indicates ${(cp.weather_description || 'fog').toLowerCase()}.`);
  } else if (FOG_THRESHOLDS.wmo_mist_codes.includes(cp.weather_code)) {
    score += 12;
    reasons.push(
      `Precipitation or drizzle reported (${(cp.weather_description || 'rain').toLowerCase()}), which can reduce visibility.`
    );
  }

  if (cp.relative_humidity_pct == null) {
    missing.push('relative_humidity');
  } else if (cp.relative_humidity_pct >= FOG_THRESHOLDS.humidity_high_pct) {
    score += 20;
    reasons.push(`Very high relative humidity (${Math.round(cp.relative_humidity_pct)}%).`);
  } else if (cp.relative_humidity_pct >= FOG_THRESHOLDS.humidity_elevated_pct) {
    score += 10;
    reasons.push(`Elevated relative humidity (${Math.round(cp.relative_humidity_pct)}%).`);
  }

  let dewSpread = null;
  if (cp.temperature_c != null && cp.dew_point_c != null) {
    dewSpread = Number((cp.temperature_c - cp.dew_point_c).toFixed(1));
    if (dewSpread <= FOG_THRESHOLDS.dew_spread_saturated_c) {
      score += 20;
      reasons.push(
        `Temperature and dew point are very close (${dewSpread.toFixed(1)} °C spread), favoring condensation or fog.`
      );
    } else if (dewSpread <= FOG_THRESHOLDS.dew_spread_close_c) {
      score += 10;
      reasons.push(`Temperature is close to the dew point (${dewSpread.toFixed(1)} °C spread).`);
    }
  } else {
    missing.push('dew_point_spread');
  }

  if (cp.wind_speed_kmh == null) {
    missing.push('wind_speed');
  } else if (
    cp.relative_humidity_pct != null &&
    cp.relative_humidity_pct >= FOG_THRESHOLDS.humidity_elevated_pct
  ) {
    if (cp.wind_speed_kmh <= FOG_THRESHOLDS.wind_calm_kmh) {
      score += 10;
      reasons.push(
        `Calm winds (${cp.wind_speed_kmh.toFixed(1)} km/h) alongside high humidity can allow fog to settle.`
      );
    } else if (cp.wind_speed_kmh <= FOG_THRESHOLDS.wind_light_kmh) {
      score += 5;
      reasons.push(
        `Light winds (${cp.wind_speed_kmh.toFixed(1)} km/h) with high moisture may sustain mist patches.`
      );
    }
  }

  score = Math.min(100, Math.round(score));
  const level =
    score >= FOG_THRESHOLDS.score_high_min
      ? 'HIGH'
      : score >= FOG_THRESHOLDS.score_moderate_min
      ? 'MODERATE'
      : 'LOW';

  if (reasons.length === 0) {
    reasons.push('No strong fog indicators were present in the sampled checkpoint data.');
  }

  return {
    indicator_score: score,
    indicator_level: level,
    dew_point_spread_c: dewSpread,
    reasons,
    missing_fields: missing,
  };
}

const LOCAL_RECOMMENDATIONS = {
  HIGH: [
    'Consider postponing non-essential travel until visibility improves.',
    'Check official weather and highway traffic advisories before departing.',
    'If travel is unavoidable, reduce speed smoothly and use low-beam headlights or fog lamps.',
    'Increase following distance and avoid overtaking or sudden braking.',
  ],
  MODERATE: [
    'Check live local weather and road advisories before setting out.',
    'Watch for sudden fog patches near rivers, valleys, bridges, and open fields.',
    'Use low-beam headlights rather than high beams if mist appears.',
    'Leave extra stopping distance and keep windows defogged.',
  ],
  LOW: [
    'Continue monitoring road conditions as weather can shift quickly.',
    'Local fog patches may exist between sampled checkpoints.',
    'Check official weather updates before long or early-morning journeys.',
  ],
  UNAVAILABLE: [
    'Verify your internet connection and retry the route check.',
    'Consult official weather forecasts and local road authorities before travelling.',
  ],
};

export function assessRouteRiskLocal(checkpoints = [], language = 'en') {
  const enriched = checkpoints.map((cp) => ({
    ...cp,
    analysis: analyzeCheckpoint(cp),
  }));

  const scores = [];
  let unavailableCount = 0;
  let visMissingCount = 0;
  const reasons = [];

  for (const cp of enriched) {
    if (cp.analysis.indicator_score === null) {
      unavailableCount += 1;
    } else {
      scores.push(cp.analysis.indicator_score);
      if (cp.analysis.missing_fields.includes('visibility')) visMissingCount += 1;
      for (const r of cp.analysis.reasons) {
        if (!reasons.includes(r) && !r.includes('No strong fog indicators')) {
          reasons.push(r);
        }
      }
    }
  }

  let risk_level = 'UNAVAILABLE';
  let risk_score = null;
  let summary =
    'Weather data could not be retrieved for this route. Missing data is never treated as low risk.';

  if (scores.length > 0) {
    const peak = Math.max(...scores);
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    risk_score = Math.min(100, Math.round(peak * 0.75 + avg * 0.25));
    risk_level =
      risk_score >= FOG_THRESHOLDS.score_high_min
        ? 'HIGH'
        : risk_score >= FOG_THRESHOLDS.score_moderate_min
        ? 'MODERATE'
        : 'LOW';

    if (risk_level === 'LOW') {
      summary =
        'No strong fog indicators were found in the available sampled data. Continue monitoring conditions and remain alert.';
    } else if (risk_level === 'MODERATE') {
      summary =
        'Some indicators suggest reduced visibility may be possible. Travel cautiously and check current road and weather updates.';
    } else {
      summary =
        'Conditions in the available data indicate a potentially significant visibility concern. Consider delaying travel and checking official advisories before proceeding.';
    }

    if (unavailableCount > 0) {
      reasons.push(`${unavailableCount} of ${checkpoints.length} checkpoints had unavailable weather data.`);
    }
    if (visMissingCount > 0) {
      reasons.push(
        `Direct visibility distance was not supplied for ${visMissingCount} checkpoint(s); humidity, dew point, and weather codes were used where available.`
      );
    }
  }

  if (reasons.length === 0 && risk_level === 'LOW') {
    reasons.push(
      'Sampled checkpoints showed clear weather codes and visibility values without strong fog indicators.'
    );
  }

  const firstTs = checkpoints.find((c) => c.timestamp)?.timestamp || new Date().toISOString();
  return {
    risk_level,
    risk_score,
    score_scale: '0-100 experimental indicator scale',
    method: 'Transparent rule-based heuristic (no ML model)',
    summary,
    reasons,
    thresholds_used: {
      visibility_very_low_m: FOG_THRESHOLDS.visibility_very_low_m,
      visibility_low_m: FOG_THRESHOLDS.visibility_low_m,
      visibility_moderate_m: FOG_THRESHOLDS.visibility_moderate_m,
      humidity_high_pct: FOG_THRESHOLDS.humidity_high_pct,
      dew_spread_saturated_c: FOG_THRESHOLDS.dew_spread_saturated_c,
      score_moderate_min: FOG_THRESHOLDS.score_moderate_min,
      score_high_min: FOG_THRESHOLDS.score_high_min,
    },
    data_coverage: {
      total_checkpoints: checkpoints.length,
      available_checkpoints: scores.length,
      unavailable_checkpoints: unavailableCount,
      visibility_missing_checkpoints: visMissingCount,
    },
    sampled_at: firstTs,
    language,
    recommendations: LOCAL_RECOMMENDATIONS[risk_level],
    checkpoints: enriched,
  };
}
