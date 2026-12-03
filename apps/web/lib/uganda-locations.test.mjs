import assert from "node:assert/strict"
import test from "node:test"
import {
  formatDistance,
  googleDirectionsUrl,
  haversineDistanceKm,
  isValidCoordinates,
  sortDistancesByDistance,
  ugandaDistricts,
} from "./uganda-locations.ts"

const kampala = { latitude: 0.3476, longitude: 32.5825 }
const entebbe = { latitude: 0.0514, longitude: 32.4635 }

test("calculates symmetric finite straight-line distances", () => {
  const forward = haversineDistanceKm(kampala, entebbe)
  const reverse = haversineDistanceKm(entebbe, kampala)
  assert.ok(Number.isFinite(forward))
  assert.ok(forward > 30 && forward < 45)
  assert.ok(Math.abs(forward - reverse) < 0.000001)
})

test("returns zero for the same coordinates and NaN for invalid ones", () => {
  assert.equal(haversineDistanceKm(kampala, kampala), 0)
  assert.ok(Number.isNaN(haversineDistanceKm(kampala, { latitude: 120, longitude: 32 })))
  assert.equal(isValidCoordinates({ latitude: -90, longitude: 180 }), true)
  assert.equal(isValidCoordinates({ latitude: Number.NaN, longitude: 32 }), false)
})

test("sorts districts nearest first", () => {
  const sorted = sortDistancesByDistance(entebbe, ugandaDistricts)
  assert.equal(sorted[0].place.name, "Entebbe")
  assert.equal(sorted.at(-1).place.name, "Gulu")
  for (let index = 1; index < sorted.length; index += 1) {
    assert.ok(sorted[index - 1].distanceKm <= sorted[index].distanceKm)
  }
})

test("formats metres and kilometres without implying road distance", () => {
  assert.equal(formatDistance(0.4), "400 m")
  assert.equal(formatDistance(4.25), "4.3 km")
  assert.equal(formatDistance(42.6), "43 km")
  assert.equal(formatDistance(Number.NaN), "Distance unavailable")
})

test("builds safe Google directions links with numeric coordinates", () => {
  const url = new URL(googleDirectionsUrl(kampala))
  assert.equal(url.hostname, "www.google.com")
  assert.equal(url.searchParams.get("api"), "1")
  assert.equal(url.searchParams.get("destination"), "0.3476,32.5825")
  assert.equal(url.searchParams.get("travelmode"), "driving")
})
