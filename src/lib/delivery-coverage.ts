/** Inclusive straight-line boundary. Tiny tolerance absorbs floating-point error at the exact edge. */
export function isWithinDeliveryRadius(distanceKm: number, radiusKm: number): boolean {
  return Number.isFinite(distanceKm) && distanceKm >= 0 && distanceKm <= radiusKm + 1e-9;
}
