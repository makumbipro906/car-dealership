export type Coordinates = {
  latitude: number
  longitude: number
}

export type UgandaDistrict = Coordinates & {
  name: string
  region: string
}

export const ugandaDistricts: UgandaDistrict[] = [
  { name: "Kampala", region: "Central", latitude: 0.3476, longitude: 32.5825 },
  { name: "Wakiso", region: "Central", latitude: 0.4044, longitude: 32.4694 },
  { name: "Mukono", region: "Central", latitude: 0.3533, longitude: 32.7553 },
  { name: "Entebbe", region: "Central", latitude: 0.0514, longitude: 32.4635 },
  { name: "Jinja", region: "Eastern", latitude: 0.4479, longitude: 33.2026 },
  { name: "Mbarara", region: "Western", latitude: -0.6072, longitude: 30.6545 },
  { name: "Gulu", region: "Northern", latitude: 2.7784, longitude: 32.3058 },
  { name: "Mbale", region: "Eastern", latitude: 1.0824, longitude: 34.175 },
]

export function isValidCoordinates(value: Coordinates): value is Coordinates {
  return Number.isFinite(value.latitude) && Number.isFinite(value.longitude) &&
    value.latitude >= -90 && value.latitude <= 90 &&
    value.longitude >= -180 && value.longitude <= 180
}

export function haversineDistanceKm(origin: Coordinates, destination: Coordinates) {
  if (!isValidCoordinates(origin) || !isValidCoordinates(destination)) return Number.NaN
  const earthRadiusKm = 6371
  const toRadians = (degrees: number) => degrees * Math.PI / 180
  const latitudeDelta = toRadians(destination.latitude - origin.latitude)
  const longitudeDelta = toRadians(destination.longitude - origin.longitude)
  const originLatitude = toRadians(origin.latitude)
  const destinationLatitude = toRadians(destination.latitude)
  const a = Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(originLatitude) * Math.cos(destinationLatitude) * Math.sin(longitudeDelta / 2) ** 2
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function formatDistance(distanceKm: number) {
  if (!Number.isFinite(distanceKm)) return "Distance unavailable"
  if (distanceKm < 1) return `${Math.round(distanceKm * 1000)} m`
  if (distanceKm < 10) return `${distanceKm.toFixed(1)} km`
  return `${Math.round(distanceKm)} km`
}

export function sortDistancesByDistance<T extends Coordinates>(origin: Coordinates, places: T[]) {
  if (!isValidCoordinates(origin)) return []
  return places
    .map((place) => ({ place, distanceKm: haversineDistanceKm(origin, place) }))
    .filter((item) => Number.isFinite(item.distanceKm))
    .sort((a, b) => a.distanceKm - b.distanceKm)
}

export function googleDirectionsUrl(destination: Coordinates) {
  if (!isValidCoordinates(destination)) return "https://www.google.com/maps"
  const query = new URLSearchParams({
    api: "1",
    destination: `${destination.latitude},${destination.longitude}`,
    travelmode: "driving",
  })
  return `https://www.google.com/maps/dir/?${query.toString()}`
}

export function googleMapsUrl(place: Coordinates) {
  if (!isValidCoordinates(place)) return "https://www.google.com/maps"
  const query = new URLSearchParams({ api: "1", query: `${place.latitude},${place.longitude}` })
  return `https://www.google.com/maps/search/?${query.toString()}`
}
