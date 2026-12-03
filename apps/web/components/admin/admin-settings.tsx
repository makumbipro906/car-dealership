"use client"

import { useEffect, useState, type FormEvent } from "react"
import { AlertTriangle, LoaderCircle, Plus, Save, Trash2 } from "lucide-react"
import { readAdminResponse } from "./admin-response"
import type {
  AdminSettingsData,
  DealershipHoursDay,
  DealershipSettings,
} from "./admin-types"

const fieldClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-none focus:border-[#9e579e] focus:ring-2 focus:ring-[#c98bc9]/30"

export function AdminSettings({
  data,
  loading,
  onRefresh,
  onNotify,
}: {
  data: AdminSettingsData | null
  loading: boolean
  onRefresh: () => Promise<void>
  onNotify: (message: string) => void
}) {
  const [settings, setSettings] = useState<DealershipSettings | null>(
    data?.settings ?? null
  )
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data) setSettings(data.settings)
  }, [data])

  function updateField<K extends keyof DealershipSettings>(
    key: K,
    value: DealershipSettings[K]
  ) {
    setSettings((current) => (current ? { ...current, [key]: value } : current))
  }

  function updateAddress(
    key: keyof DealershipSettings["address"],
    value: string
  ) {
    setSettings((current) =>
      current
        ? { ...current, address: { ...current.address, [key]: value } }
        : current
    )
  }

  function updateHour(index: number, key: "open" | "close", value: string) {
    setSettings((current) => {
      if (!current) return current
      const hours = current.hours.map((day, dayIndex) =>
        dayIndex === index ? { ...day, [key]: value || null } : day
      )
      return { ...current, hours }
    })
  }

  function updateSocial(index: number, key: "label" | "href", value: string) {
    setSettings((current) => {
      if (!current) return current
      const socials = current.socials.map((social, socialIndex) =>
        socialIndex === index ? { ...social, [key]: value } : social
      )
      return { ...current, socials }
    })
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!settings) return
    setSaving(true)
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })
      const payload = await readAdminResponse<{
        settings?: DealershipSettings
      }>(response)
      if (payload.settings) setSettings(payload.settings)
      onNotify("Dealership profile settings saved.")
      await onRefresh()
    } catch (error) {
      onNotify(
        error instanceof Error
          ? error.message
          : "Dealership settings could not be saved."
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading && !settings) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-[#e5dce8] bg-white p-6 text-sm text-[#716977]">
        <LoaderCircle size={16} className="animate-spin text-[#824882]" />
        Loading dealership settings…
      </div>
    )
  }

  if (!settings) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-950"
      >
        Dealership settings could not be loaded. Use Refresh to try again.
      </div>
    )
  }

  return (
    <form onSubmit={save} className="space-y-6">
      {data && !data.tableAvailable && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">Settings table needs migration</p>
            <p className="mt-1 leading-6">
              Editing becomes available after deploying the database migrations
              with{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs">
                npm run db:migrate:deploy
              </code>
              .
            </p>
          </div>
        </div>
      )}

      <section className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-2xl text-[#171219]">Business profile</h2>
        <p className="mt-1 text-sm text-[#716977]">
          The dealership identity and customer contact channels.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-bold text-[#625b67]">
            Public name
            <input
              required
              maxLength={80}
              value={settings.name}
              onChange={(event) =>
                updateField("name", event.currentTarget.value)
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-bold text-[#625b67]">
            Legal name
            <input
              required
              maxLength={120}
              value={settings.legalName}
              onChange={(event) =>
                updateField("legalName", event.currentTarget.value)
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-bold text-[#625b67]">
            Tagline
            <input
              maxLength={120}
              value={settings.tagline}
              onChange={(event) =>
                updateField("tagline", event.currentTarget.value)
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-bold text-[#625b67]">
            Established year
            <input
              type="number"
              min={1800}
              max={new Date().getFullYear()}
              value={settings.establishedYear}
              onChange={(event) =>
                updateField(
                  "establishedYear",
                  Number(event.currentTarget.value)
                )
              }
              className={fieldClass}
            />
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-2xl text-[#171219]">Contact details</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {(
            [
              ["phone", "Main phone"],
              ["whatsapp", "WhatsApp number"],
              ["email", "General email"],
              ["salesEmail", "Sales email"],
              ["serviceEmail", "Service email"],
              ["financeEmail", "Finance email"],
              ["adminEmail", "Admin email"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="text-xs font-bold text-[#625b67]">
              {label}
              <input
                type={key.toLowerCase().includes("email") ? "email" : "text"}
                maxLength={key.toLowerCase().includes("email") ? 120 : 30}
                value={settings[key]}
                onChange={(event) =>
                  updateField(key, event.currentTarget.value)
                }
                className={fieldClass}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-2xl text-[#171219]">
          Showroom location
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {(
            [
              ["street", "Street / plot"],
              ["area", "Area"],
              ["city", "City"],
              ["country", "Country"],
              ["countryCode", "Country code"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="text-xs font-bold text-[#625b67]">
              {label}
              <input
                maxLength={120}
                value={settings.address[key]}
                onChange={(event) =>
                  updateAddress(key, event.currentTarget.value)
                }
                className={fieldClass}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-2xl text-[#171219]">Opening hours</h2>
        <label className="mt-4 block text-xs font-bold text-[#625b67]">
          Hours summary
          <input
            maxLength={120}
            value={settings.hoursSummary}
            onChange={(event) =>
              updateField("hoursSummary", event.currentTarget.value)
            }
            className={fieldClass}
          />
        </label>
        <div className="mt-4 space-y-2">
          {settings.hours.map((day: DealershipHoursDay, index) => (
            <div
              key={day.day}
              className="grid grid-cols-[1fr_1fr_1fr] items-center gap-3 rounded-xl bg-[#fbf9fc] p-3"
            >
              <span className="text-sm font-semibold text-[#403746]">
                {day.day}
              </span>
              <label className="text-[11px] font-bold text-[#716977]">
                Opens
                <input
                  aria-label={`${day.day} opening time`}
                  value={day.open ?? ""}
                  onChange={(event) =>
                    updateHour(index, "open", event.currentTarget.value)
                  }
                  placeholder="Closed"
                  className={fieldClass}
                />
              </label>
              <label className="text-[11px] font-bold text-[#716977]">
                Closes
                <input
                  aria-label={`${day.day} closing time`}
                  value={day.close ?? ""}
                  onChange={(event) =>
                    updateHour(index, "close", event.currentTarget.value)
                  }
                  placeholder="Closed"
                  className={fieldClass}
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl text-[#171219]">Social links</h2>
            <p className="mt-1 text-sm text-[#716977]">
              Only HTTP and HTTPS links can be saved.
            </p>
          </div>
          <button
            type="button"
            disabled={settings.socials.length >= 8}
            onClick={() =>
              updateField("socials", [
                ...settings.socials,
                { label: "", href: "" },
              ])
            }
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#ded5e1] px-3 text-xs font-bold text-[#6f3a70] disabled:opacity-50"
          >
            <Plus size={14} /> Add link
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {settings.socials.length === 0 && (
            <p className="rounded-xl bg-[#fbf9fc] p-4 text-sm text-[#716977]">
              No social links added yet. Choose “Add link” to include the
              dealership’s social profiles.
            </p>
          )}
          {settings.socials.map((social, index) => (
            <div
              key={`${social.label}-${index}`}
              className="grid gap-3 sm:grid-cols-[0.7fr_1.3fr_auto]"
            >
              <input
                aria-label="Social network name"
                maxLength={40}
                value={social.label}
                onChange={(event) =>
                  updateSocial(index, "label", event.currentTarget.value)
                }
                placeholder="Network"
                className={fieldClass}
              />
              <input
                aria-label="Social network URL"
                type="url"
                maxLength={300}
                value={social.href}
                onChange={(event) =>
                  updateSocial(index, "href", event.currentTarget.value)
                }
                placeholder="https://…"
                className={fieldClass}
              />
              <button
                type="button"
                aria-label={`Remove ${social.label || "social"} link`}
                onClick={() =>
                  updateField(
                    "socials",
                    settings.socials.filter(
                      (_, itemIndex) => itemIndex !== index
                    )
                  )
                }
                className="mt-1.5 grid min-h-11 place-items-center rounded-xl border border-[#ded5e1] px-3 text-[#716977] hover:border-rose-300 hover:text-rose-700"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#716977]">
          {data?.source === "database"
            ? "Loaded from saved dealership settings."
            : "Showing current default dealership details."}
        </p>
        <button
          type="submit"
          disabled={saving || !data?.tableAvailable}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#824882] px-6 text-sm font-bold text-white transition hover:bg-[#6f3a70] disabled:opacity-50"
        >
          {saving ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <Save size={16} />
          )}
          Save settings
        </button>
      </div>
    </form>
  )
}
