export type InventoryFilterParams = Record<
  string,
  string | string[] | undefined
>

export type InventoryFilterChip = {
  key: string
  label: string
  href: string
}

type FilterDefinition = {
  label: string
  format?: (value: string) => string
}

const definitions: Record<string, FilterDefinition> = {
  q: { label: "Search", format: (value) => `“${value}”` },
  brand: { label: "Make" },
  make: { label: "Make" },
  category: { label: "Body type" },
  location: { label: "Location" },
  condition: { label: "Condition" },
  year: { label: "Year" },
  minPrice: { label: "Minimum price", format: formatMoney },
  maxPrice: { label: "Maximum price", format: formatMoney },
  price: { label: "Budget", format: (value) => value.replaceAll("-", " ") },
  fuel: { label: "Fuel" },
  transmission: { label: "Transmission" },
  drivetrain: { label: "Drivetrain" },
  minMileage: { label: "Minimum mileage", format: (value) => `${value} km` },
  maxMileage: { label: "Maximum mileage", format: (value) => `${value} km` },
  mileageUnspecified: {
    label: "Mileage",
    format: () => "Include not specified",
  },
  minEngineCc: { label: "Minimum engine", format: (value) => `${value} cc` },
  maxEngineCc: { label: "Maximum engine", format: (value) => `${value} cc` },
  engineUnspecified: {
    label: "Engine size",
    format: () => "Include not specified",
  },
  seats: {
    label: "Seats",
    format: (value) =>
      value === "__not_specified__" ? "Not specified" : `${value} seats`,
  },
  color: { label: "Colour" },
}

function formatMoney(value: string) {
  const parsed = Number(value)
  return Number.isFinite(parsed)
    ? `UGX ${new Intl.NumberFormat("en-UG").format(parsed)}`
    : value
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

function specDefinition(key: string): FilterDefinition | undefined {
  if (!key.startsWith("spec_")) return undefined
  const suffix = key.endsWith("_includeUnspecified")
    ? "includeUnspecified"
    : key.split("_").at(-1)
  const slug = key
    .replace(/_(min|max|includeUnspecified)$/, "")
    .slice("spec_".length)
    .replaceAll("_", " ")
  const name = slug.replace(/\b\w/g, (character) => character.toUpperCase())
  if (suffix === "includeUnspecified")
    return { label: name, format: () => "Include not specified" }
  if (suffix === "min")
    return { label: name, format: (value) => `Minimum ${value}` }
  if (suffix === "max")
    return { label: name, format: (value) => `Maximum ${value}` }
  return { label: name }
}

export function buildInventoryFilterChips(
  params: InventoryFilterParams,
  labels: Record<string, Record<string, string>> = {}
): InventoryFilterChip[] {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      for (const item of value) if (item) search.append(key, item)
    } else if (value) {
      search.set(key, value)
    }
  }

  return Object.entries(params).flatMap(([key, rawValue]) => {
    const value = firstValue(rawValue).trim()
    if (!value || key === "sort") return []
    const definition = definitions[key] ?? specDefinition(key)
    if (!definition) return []
    if (
      (key === "mileageUnspecified" ||
        key === "engineUnspecified" ||
        key.endsWith("_includeUnspecified")) &&
      value !== "1"
    )
      return []

    const normalized = value.toLowerCase()
    const displayValue =
      normalized === "__not_specified__"
        ? "Not specified"
        : (labels[key]?.[normalized] ?? definition.format?.(value) ?? value)
    const nextSearch = new URLSearchParams(search)
    nextSearch.delete(key)
    const query = nextSearch.toString()
    return [
      {
        key,
        label: `${definition.label}: ${displayValue.slice(0, 70)}`,
        href: query ? `/inventory?${query}` : "/inventory",
      },
    ]
  })
}
