import "server-only"

import sql from "@/lib/postgres"
import { dealership } from "@/lib/dealership"
import type {
  DealershipSettings,
  DealershipHoursDay,
} from "@/components/admin/admin-types"

/** The single-row settings table uses id = 1 and a JSON text payload. */
export function defaultDealershipSettings(): DealershipSettings {
  return {
    name: dealership.name,
    legalName: dealership.legalName,
    tagline: dealership.tagline,
    establishedYear: dealership.establishedYear,
    phone: dealership.phone,
    whatsapp: dealership.whatsapp,
    email: dealership.email,
    salesEmail: dealership.salesEmail,
    serviceEmail: dealership.serviceEmail,
    financeEmail: dealership.financeEmail,
    adminEmail: dealership.adminEmail,
    address: { ...dealership.address },
    hoursSummary: dealership.hoursSummary,
    hours: dealership.hours.map((day) => ({
      day: day.day,
      open: day.open,
      close: day.close,
    })),
    socials: dealership.socials.map((social) => ({
      label: social.label,
      href: social.href,
    })),
  }
}

export async function isSettingsTableAvailable() {
  try {
    const [row] = await sql<{ exists: boolean }[]>`
      SELECT to_regclass('public.dealership_settings') IS NOT NULL AS exists
    `
    return Boolean(row?.exists)
  } catch {
    return false
  }
}

function mergeStoredSettings(raw: unknown): DealershipSettings {
  const defaults = defaultDealershipSettings()
  if (!raw || typeof raw !== "object") return defaults
  const stored = raw as Partial<DealershipSettings>
  return {
    ...defaults,
    ...stored,
    address: { ...defaults.address, ...(stored.address ?? {}) },
    hours:
      Array.isArray(stored.hours) && stored.hours.length === 7
        ? stored.hours
        : defaults.hours,
    socials:
      Array.isArray(stored.socials) && stored.socials.length > 0
        ? stored.socials
        : defaults.socials,
  }
}

export type DealershipSettingsResult = {
  tableAvailable: boolean
  source: "database" | "default"
  settings: DealershipSettings
}

export async function getDealershipSettings(): Promise<DealershipSettingsResult> {
  const tableAvailable = await isSettingsTableAvailable()
  if (!tableAvailable) {
    return {
      tableAvailable,
      source: "default",
      settings: defaultDealershipSettings(),
    }
  }

  const [row] = await sql<{ settings_json: string }[]>`
    SELECT settings_json FROM dealership_settings WHERE id = 1 LIMIT 1
  `
  if (!row) {
    return {
      tableAvailable,
      source: "default",
      settings: defaultDealershipSettings(),
    }
  }

  try {
    return {
      tableAvailable,
      source: "database",
      settings: mergeStoredSettings(JSON.parse(row.settings_json)),
    }
  } catch {
    return {
      tableAvailable,
      source: "default",
      settings: defaultDealershipSettings(),
    }
  }
}

function cleanString(value: unknown, fallback: string, max: number): string {
  return typeof value === "string" && value.trim()
    ? value.trim().slice(0, max)
    : fallback
}

function cleanYear(value: unknown, fallback: number): number {
  if (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 1800 &&
    value <= new Date().getFullYear()
  ) {
    return value
  }
  return fallback
}

function cleanHours(
  value: unknown,
  fallback: DealershipHoursDay[]
): DealershipHoursDay[] {
  if (!Array.isArray(value) || value.length !== 7) return fallback
  return value.map((day, index) => {
    const source = day as Partial<DealershipHoursDay> | undefined
    return {
      day: fallback[index]?.day ?? `Day ${index + 1}`,
      open: typeof source?.open === "string" ? source.open.slice(0, 12) : null,
      close:
        typeof source?.close === "string" ? source.close.slice(0, 12) : null,
    }
  })
}

function cleanSocials(value: unknown, fallback: DealershipSettings["socials"]) {
  if (!Array.isArray(value)) return fallback
  return value.slice(0, 8).flatMap((social) => {
    const source = social as { label?: unknown; href?: unknown } | undefined
    const label =
      typeof source?.label === "string" ? source.label.trim().slice(0, 40) : ""
    const href =
      typeof source?.href === "string" ? source.href.trim().slice(0, 300) : ""
    if (!label || !href) return []
    try {
      const url = new URL(href)
      if (url.protocol !== "https:" && url.protocol !== "http:") return []
      return [{ label, href: url.toString() }]
    } catch {
      return []
    }
  })
}

/** Merge an admin-edited patch over the current stored/default profile. */
export async function updateDealershipSettings(
  patch: unknown,
  updatedBy: string
) {
  if (!(await isSettingsTableAvailable())) {
    return {
      ok: false as const,
      error:
        "Database table dealership_settings is not deployed yet. Run npm run db:migrate:deploy.",
    }
  }

  const current = await getDealershipSettings()
  const base = current.settings
  const body = (patch ?? {}) as Partial<
    Record<keyof DealershipSettings, unknown>
  >
  const address = (body.address ?? {}) as Partial<DealershipSettings["address"]>

  const next: DealershipSettings = {
    name: cleanString(body.name, base.name, 80),
    legalName: cleanString(body.legalName, base.legalName, 120),
    tagline: cleanString(body.tagline, base.tagline, 120),
    establishedYear: cleanYear(body.establishedYear, base.establishedYear),
    phone: cleanString(body.phone, base.phone, 30),
    whatsapp: cleanString(body.whatsapp, base.whatsapp, 30),
    email: cleanString(body.email, base.email, 120),
    salesEmail: cleanString(body.salesEmail, base.salesEmail, 120),
    serviceEmail: cleanString(body.serviceEmail, base.serviceEmail, 120),
    financeEmail: cleanString(body.financeEmail, base.financeEmail, 120),
    adminEmail: cleanString(body.adminEmail, base.adminEmail, 120),
    address: {
      street: cleanString(address.street, base.address.street, 120),
      area: cleanString(address.area, base.address.area, 120),
      city: cleanString(address.city, base.address.city, 80),
      country: cleanString(address.country, base.address.country, 60),
      countryCode: cleanString(
        address.countryCode,
        base.address.countryCode,
        4
      ),
    },
    hoursSummary: cleanString(body.hoursSummary, base.hoursSummary, 120),
    hours: cleanHours(body.hours, base.hours),
    socials: cleanSocials(body.socials, base.socials),
  }

  await sql`
    INSERT INTO dealership_settings (id, settings_json, updated_by, updated_at)
    VALUES (1, ${JSON.stringify(next)}, ${updatedBy}, CURRENT_TIMESTAMP::text)
    ON CONFLICT (id) DO UPDATE
    SET settings_json = EXCLUDED.settings_json,
        updated_by = EXCLUDED.updated_by,
        updated_at = EXCLUDED.updated_at
  `

  return { ok: true as const, settings: next }
}
