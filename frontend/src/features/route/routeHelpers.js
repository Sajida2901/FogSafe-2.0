export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dp = toRad(lat2 - lat1);
  const dl = toRad(lon2 - lon1);
  const a =
    Math.sin(dp / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dl / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function chooseCheckpointCount(distanceKm) {
  if (distanceKm <= 30) return 3;
  if (distanceKm <= 120) return 4;
  if (distanceKm <= 300) return 5;
  if (distanceKm <= 600) return 6;
  return 7;
}

export function sampleCheckpoints(coordinates, totalDistanceKm, numCheckpoints = 5) {
  if (!coordinates || coordinates.length === 0) return [];
  const n = coordinates.length;
  const count = Math.max(2, Math.min(numCheckpoints, n));
  if (n === 1) {
    return [
      {
        index: 1,
        label: 'Start / End',
        lat: Number(coordinates[0][0].toFixed(5)),
        lon: Number(coordinates[0][1].toFixed(5)),
        distance_km: 0,
      },
    ];
  }

  const cumDist = [0];
  for (let i = 1; i < n; i += 1) {
    cumDist.push(
      cumDist[i - 1] +
        haversineKm(
          coordinates[i - 1][0],
          coordinates[i - 1][1],
          coordinates[i][0],
          coordinates[i][1]
        )
    );
  }
  const totalPoly = cumDist[n - 1] || Math.max(totalDistanceKm, 0.1);
  const result = [];

  for (let k = 0; k < count; k += 1) {
    const fraction = k / (count - 1);
    const target = fraction * totalPoly;
    let bestIdx = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < n; i += 1) {
      const diff = Math.abs(cumDist[i] - target);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    }
    const label =
      k === 0 ? 'Start' : k === count - 1 ? 'Destination' : `Checkpoint ${k}`;
    result.push({
      index: k + 1,
      label,
      lat: Number(coordinates[bestIdx][0].toFixed(5)),
      lon: Number(coordinates[bestIdx][1].toFixed(5)),
      distance_km: Number((fraction * totalDistanceKm).toFixed(1)),
    });
  }
  return result;
}

export function formatDuration(minutes, labels = { hrs: 'hr', min: 'min' }) {
  if (minutes == null || Number.isNaN(Number(minutes))) return '—';
  const total = Math.round(Number(minutes));
  if (total < 60) return `${total} ${labels.min}`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m === 0 ? `${h} ${labels.hrs}` : `${h} ${labels.hrs} ${m} ${labels.min}`;
}

export function formatVisibility(meters, unavailableLabel = 'Unavailable') {
  if (meters == null || Number.isNaN(Number(meters))) return unavailableLabel;
  const val = Number(meters);
  if (val < 1000) return `${Math.round(val)} m`;
  return `${(val / 1000).toFixed(1)} km`;
}
