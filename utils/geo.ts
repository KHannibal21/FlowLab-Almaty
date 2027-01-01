/** Haversine formula. Точность ~0.3% для расстояний <100км. */
export function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371000;
  const toRad = (v: number) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function sanitizeCoordinate(value: number): number {
  return Math.max(-90, Math.min(90, Number.isFinite(value) ? value : 0));
}

export function sanitizeLongitude(value: number): number {
  return Math.max(-180, Math.min(180, Number.isFinite(value) ? value : 0));
}