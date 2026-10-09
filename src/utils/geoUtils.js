/**
 * Geo Utilities — Haversine Distance & Location Calculations
 *
 * Provides:
 *  - calculateDistanceKm(lat1, lon1, lat2, lon2):
 *    Uses the Haversine formula to compute great-circle (straight-line)
 *    distance between two coordinates on Earth in kilometers.
 *  - formatDistance(km):
 *    Returns a clean, user-friendly distance string (e.g., "1.2 km", "< 1 km").
 *  - isWithinRadius(customerCoords, farmerCoords, radiusKm):
 *    Checks if a farmer/crop falls within a specified radius limit.
 *
 * NOTE: Distances computed here are straight-line ("as the crow flies").
 * Actual road distances and delivery routes will vary.
 */

const EARTH_RADIUS_KM = 6371;

/**
 * Convert degrees to radians.
 */
function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/**
 * Calculates the straight-line distance in kilometers between two points
 * using the Haversine formula.
 *
 * @param {number} lat1 Latitude of point 1
 * @param {number} lon1 Longitude of point 1
 * @param {number} lat2 Latitude of point 2
 * @param {number} lon2 Longitude of point 2
 * @returns {number|null} Distance in km rounded to 1 decimal place, or null if invalid coordinates
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const nLat1 = Number(lat1);
  const nLon1 = Number(lon1);
  const nLat2 = Number(lat2);
  const nLon2 = Number(lon2);

  if (
    isNaN(nLat1) ||
    isNaN(nLon1) ||
    isNaN(nLat2) ||
    isNaN(nLon2) ||
    lat1 === null ||
    lon1 === null ||
    lat2 === null ||
    lon2 === null
  ) {
    return null;
  }

  const dLat = toRadians(nLat2 - nLat1);
  const dLon = toRadians(nLon2 - nLon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(nLat1)) *
      Math.cos(toRadians(nLat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = EARTH_RADIUS_KM * c;

  return Math.round(distance * 10) / 10;
}

/**
 * Formats a distance in kilometers into a user-friendly label.
 *
 * @param {number|null} distanceKm Distance in kilometers
 * @returns {string} Formatted label (e.g., "2.4 km away", "< 1 km away")
 */
export function formatDistance(distanceKm) {
  if (distanceKm === null || distanceKm === undefined || isNaN(distanceKm)) {
    return 'Distance unavailable';
  }

  if (distanceKm < 1) {
    return '< 1 km away';
  }

  return `${distanceKm.toFixed(1)} km away`;
}

/**
 * Checks whether a target coordinate is within a given radius.
 *
 * @param {Object} fromCoords { lat, lng }
 * @param {Object} toCoords { lat, lng }
 * @param {number} maxRadiusKm Maximum distance threshold
 * @returns {boolean}
 */
export function isWithinRadius(fromCoords, toCoords, maxRadiusKm) {
  if (!fromCoords || !toCoords || !maxRadiusKm) return false;
  const dist = calculateDistanceKm(
    fromCoords.lat,
    fromCoords.lng,
    toCoords.lat,
    toCoords.lng
  );
  if (dist === null) return false;
  return dist <= maxRadiusKm;
}
