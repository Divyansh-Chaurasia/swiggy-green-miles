/**
 * Free public OSRM routing helper (zero API keys) with in-memory caching,
 * timeout protection, and graceful straight-line fallback.
 */
const routeCache = new Map();

function buildCacheKey(profile, start, end) {
  return `${profile}:${start[0].toFixed(4)},${start[1].toFixed(4)}->${end[0].toFixed(4)},${end[1].toFixed(4)}`;
}

export async function fetchOsrmRoute(profile, startCoords, endCoords, timeoutMs = 4500) {
  const key = buildCacheKey(profile, startCoords, endCoords);
  if (routeCache.has(key)) {
    return routeCache.get(key);
  }

  const [lat1, lng1] = startCoords;
  const [lat2, lng2] = endCoords;
  const url = `https://router.project-osrm.org/route/v1/${profile}/${lng1},${lat1};${lng2},${lat2}?overview=full&geometries=geojson`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`OSRM HTTP ${res.status}`);
    }
    const data = await res.json();
    const geometry = data?.routes?.[0]?.geometry?.coordinates;
    if (!Array.isArray(geometry) || geometry.length < 2) {
      throw new Error('OSRM empty route');
    }

    // Swap GeoJSON [lng, lat] -> Leaflet [lat, lng]
    const coords = geometry.map(([lng, lat]) => [lat, lng]);
    const result = {
      coords,
      distanceM: Math.round(data.routes[0].distance || 0),
      isFallback: false,
    };
    routeCache.set(key, result);
    return result;
  } catch {
    // Safe fallback to straight line if OSRM is slow, unreachable, or times out
    return {
      coords: [startCoords, endCoords],
      distanceM: null,
      isFallback: true,
    };
  } finally {
    clearTimeout(timer);
  }
}
