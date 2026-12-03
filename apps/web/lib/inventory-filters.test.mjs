import assert from "node:assert/strict"
import test from "node:test"
import { buildInventoryFilterChips } from "./inventory-filters.ts"

test("builds readable chips and removes only the selected filter", () => {
  const chips = buildInventoryFilterChips(
    {
      q: "prado",
      brand: "toyota",
      category: "suv",
      minPrice: "50000000",
      sort: "newest",
    },
    { brand: { toyota: "Toyota" } }
  )
  assert.equal(chips.length, 4)
  assert.deepEqual(
    chips.map((chip) => chip.label),
    [
      "Search: “prado”",
      "Make: Toyota",
      "Body type: suv",
      "Minimum price: UGX 50,000,000",
    ]
  )
  const url = new URL(chips[1].href, "https://example.com")
  assert.equal(url.pathname, "/inventory")
  assert.equal(url.searchParams.get("brand"), null)
  assert.equal(url.searchParams.get("category"), "suv")
  assert.equal(url.searchParams.get("q"), "prado")
  assert.equal(url.searchParams.get("sort"), "newest")
})

test("handles missing-data filters and ignores sort or empty values", () => {
  const chips = buildInventoryFilterChips({
    seats: "__not_specified__",
    mileageUnspecified: "1",
    engineUnspecified: "0",
    sort: "price-low-high",
    q: "",
  })
  assert.deepEqual(
    chips.map((chip) => chip.label),
    ["Seats: Not specified", "Mileage: Include not specified"]
  )
})

test("supports dynamic specification filters and repeated parameters safely", () => {
  const chips = buildInventoryFilterChips({
    spec_sunroof: "yes",
    spec_engine_capacity_min: "2000",
    brand: ["Toyota", "BMW"],
    unknown: "ignored",
  })
  assert.deepEqual(
    chips.map((chip) => chip.label),
    ["Sunroof: yes", "Engine Capacity: Minimum 2000", "Make: Toyota"]
  )
  const url = new URL(chips[0].href, "https://example.com")
  assert.deepEqual(url.searchParams.getAll("brand"), ["Toyota", "BMW"])
  assert.equal(url.searchParams.get("spec_sunroof"), null)
  const removeBrandUrl = new URL(chips[2].href, "https://example.com")
  assert.equal(removeBrandUrl.searchParams.get("brand"), null)
  assert.equal(removeBrandUrl.searchParams.get("spec_sunroof"), "yes")
})
