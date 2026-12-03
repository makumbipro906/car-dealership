"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  CalendarClock,
  CarFront,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Plus,
  RefreshCw,
  Repeat,
  Search,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react"
import Link from "next/link"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"
import { AdminInventory, itemToFormState } from "./admin-inventory"
import { AdminOverview } from "./admin-overview"
import { AdminSubmissions } from "./admin-submissions"
import { AdminEnquiries } from "./admin-enquiries"
import { AdminSettings } from "./admin-settings"
import { AdminTeam } from "./admin-team"
import {
  emptyListingForm,
  formatRoleLabel,
  roleModules,
  type AdminAccess,
  type AdminCatalog,
  type AdminEnquiriesData,
  type AdminInventoryItem,
  type AdminOverviewData,
  type AdminSettingsData,
  type AdminSubmission,
  type AdminTab,
  type AdminTeamData,
  type AdminViewingRequest,
  type ListingFormState,
} from "./admin-types"
import { AdminViewings } from "./admin-viewings"
import { readAdminResponse } from "./admin-response"

const TAB_META: Record<AdminTab, { title: string; subtitle: string }> = {
  overview: {
    title: "Executive overview",
    subtitle: "Live dealership stock, buyer demand, and pending queues.",
  },
  inventory: {
    title: "Vehicle inventory",
    subtitle: "Add, edit, publish, feature, and manage vehicle availability.",
  },
  submissions: {
    title: "Sell & trade appraisals",
    subtitle:
      "Inspect private seller photos, update appraisal stages, and draft listings.",
  },
  viewings: {
    title: "Viewing & test drives",
    subtitle: "Confirm showroom appointments and follow up with buyers.",
  },
  enquiries: {
    title: "Buyer enquiries & leads",
    subtitle:
      "Follow buyer interest, saved searches, and the most-wanted vehicles.",
  },
  team: {
    title: "Admin & team access",
    subtitle:
      "Manage verified dealership administrators, sales desk, and workshop roles.",
  },
  settings: {
    title: "Dealership settings",
    subtitle:
      "Manage the dealership profile, contact details, opening hours, and social links.",
  },
}

export function AdminWorkspace({
  catalog,
  access,
  initialTab = "overview",
}: {
  catalog: AdminCatalog
  access: AdminAccess
  initialTab?: AdminTab
}) {
  const allowedTabs = useMemo(() => roleModules(access.role), [access.role])
  const defaultTab =
    initialTab && allowedTabs.includes(initialTab)
      ? initialTab
      : (allowedTabs[0] ?? "overview")
  const [activeTab, setActiveTab] = useState<AdminTab>(defaultTab)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [globalQuery, setGlobalQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState("")
  const [loadError, setLoadError] = useState("")

  const [overview, setOverview] = useState<AdminOverviewData | null>(null)
  const [inventory, setInventory] = useState<AdminInventoryItem[]>([])
  const [submissions, setSubmissions] = useState<AdminSubmission[]>([])
  const [viewings, setViewings] = useState<AdminViewingRequest[]>([])
  const [team, setTeam] = useState<AdminTeamData | null>(null)
  const [enquiries, setEnquiries] = useState<AdminEnquiriesData | null>(null)
  const [settings, setSettings] = useState<AdminSettingsData | null>(null)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<ListingFormState>(emptyListingForm)

  const notify = useCallback((text: string) => {
    setMessage(text)
  }, [])

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(""), 5000)
    return () => window.clearTimeout(timer)
  }, [message])

  const refresh = useCallback(async () => {
    setLoading(true)
    setMessage("")
    setLoadError("")
    try {
      const canOpen = (tab: AdminTab) => allowedTabs.includes(tab)
      const failures: string[] = []
      const load = async <T,>(
        section: string,
        path: string,
        enabled: boolean,
        onLoaded: (data: T) => void
      ): Promise<void> => {
        if (!enabled) return
        try {
          const response = await fetch(path, { cache: "no-store" })
          onLoaded(await readAdminResponse<T>(response))
        } catch (error) {
          failures.push(
            error instanceof Error
              ? `${section}: ${error.message}`
              : `${section}: request failed`
          )
        }
      }

      await Promise.all([
        load<AdminOverviewData>(
          "Overview",
          "/api/admin/overview",
          canOpen("overview"),
          setOverview
        ),
        load<{ inventory: AdminInventoryItem[] }>(
          "Inventory",
          "/api/admin/inventory",
          canOpen("inventory"),
          (data) => setInventory(data.inventory)
        ),
        load<{ submissions: AdminSubmission[] }>(
          "Submissions",
          "/api/admin/submissions",
          canOpen("submissions"),
          (data) => setSubmissions(data.submissions)
        ),
        load<{ requests: AdminViewingRequest[] }>(
          "Viewings",
          "/api/admin/viewing-requests",
          canOpen("viewings"),
          (data) => setViewings(data.requests)
        ),
        load<AdminTeamData>(
          "Team access",
          "/api/admin/accounts",
          canOpen("team"),
          setTeam
        ),
        load<AdminEnquiriesData>(
          "Enquiries",
          "/api/admin/enquiries",
          canOpen("enquiries"),
          setEnquiries
        ),
        load<AdminSettingsData>(
          "Settings",
          "/api/admin/settings",
          canOpen("settings"),
          setSettings
        ),
      ])

      if (failures.length) {
        const errorMessage = `Some admin data could not be loaded. ${failures.join(" ")}`
        setLoadError(errorMessage)
        setMessage(errorMessage)
      }
    } finally {
      setLoading(false)
    }
  }, [allowedTabs])

  useEffect(() => {
    void refresh()
  }, [refresh])

  function openNewVehicleDrawer() {
    setEditingId(null)
    setForm(emptyListingForm)
    setActiveTab("inventory")
    setDrawerOpen(true)
  }

  function openEditVehicleDrawer(item: AdminInventoryItem) {
    setEditingId(item.id)
    setForm(itemToFormState(item))
    setActiveTab("inventory")
    setDrawerOpen(true)
  }

  function convertSubmissionToDraft(submission: AdminSubmission) {
    const details = submission.vehicle_details
    const detailText = (value: unknown) =>
      typeof value === "string" ? value.trim() : ""
    const bodyType = detailText(details?.bodyType)
    const matchedBrand =
      catalog.brands.find(
        (b) => b.toLowerCase() === submission.make.trim().toLowerCase()
      ) ?? ""
    const bodyTypeCategory: Record<string, string> = {
      SUV: "suv",
      Sedan: "sedan",
      Hatchback: "hatchback",
      "Station wagon": "wagon",
      Pickup: "pickup",
      "Van / MPV": "mpv",
      Bus: "bus",
      Truck: "truck",
    }
    const matchedCategory =
      catalog.categories.find(
        (category) =>
          category.slug === bodyTypeCategory[bodyType] ||
          (bodyType && category.name.toLowerCase() === bodyType.toLowerCase())
      )?.slug ?? ""
    const matchCatalogValue = (values: string[], value: unknown) => {
      const normalized = detailText(value).toLowerCase()
      return values.find((item) => item.toLowerCase() === normalized) ?? ""
    }
    setEditingId(null)
    setForm({
      ...emptyListingForm,
      brand: matchedBrand,
      model: submission.model,
      category: matchedCategory,
      year: String(submission.year),
      priceUgx: submission.asking_price_ugx
        ? String(submission.asking_price_ugx)
        : "",
      mileageKm:
        submission.mileage_km !== null ? String(submission.mileage_km) : "",
      fuel: matchCatalogValue(catalog.fuels, details.fuel),
      transmission: matchCatalogValue(
        catalog.transmissions,
        details.transmission
      ),
      drivetrain: matchCatalogValue(catalog.drivetrains, details.drivetrain),
      condition: matchCatalogValue(catalog.conditions, details.condition),
      location: matchCatalogValue(catalog.locations, details.location),
      exteriorColor: detailText(details?.exteriorColor),
      description: [
        `Draft from a private ${submission.intent} appraisal. Verify seller-reported details before publishing.`,
        submission.condition_notes,
      ]
        .filter(Boolean)
        .join("\n\n"),
      availability: "available",
      isPublished: false,
      isFeatured: false,
      sourceSubmissionId: submission.id,
      sourceSubmissionImageIds: [],
    })
    setActiveTab("inventory")
    setDrawerOpen(true)
    notify(
      "Prefilled a draft. Verify seller details and add listing photos before publishing."
    )
  }

  async function signOut() {
    const supabase = createSupabaseBrowserClient()
    await supabase.auth.signOut()
    window.location.assign("/admin/login")
  }

  const pendingSubmissionsCount = submissions.filter(
    (s) => s.status === "pending_review"
  ).length
  const openViewingsCount = viewings.filter(
    (v) => v.status === "requested"
  ).length
  const newEnquiriesCount =
    enquiries?.enquiries.filter((item) => item.status === "new").length ?? 0

  const navItems: Array<{
    id: AdminTab
    label: string
    icon: typeof LayoutDashboard
    badge?: number
  }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "inventory",
      label: "Inventory",
      icon: CarFront,
      badge: inventory.length || undefined,
    },
    {
      id: "submissions",
      label: "Sell & Trade",
      icon: Repeat,
      badge: pendingSubmissionsCount || undefined,
    },
    {
      id: "viewings",
      label: "Viewings",
      icon: CalendarClock,
      badge: openViewingsCount || undefined,
    },
    {
      id: "enquiries",
      label: "Enquiries",
      icon: MessageSquareText,
      badge: newEnquiriesCount || undefined,
    },
    { id: "team", label: "Team & Access", icon: ShieldCheck },
    { id: "settings", label: "Settings", icon: Settings },
  ]
  const visibleNavItems = navItems.filter((item) =>
    allowedTabs.includes(item.id)
  )

  const meta = TAB_META[activeTab]

  return (
    <div className="flex min-h-screen bg-[#f6f3f7] text-[#171219]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#171219]/60 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-[#171219] text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <Link
            href="/admin"
            aria-label="Admin home"
            onClick={() => {
              setActiveTab("overview")
              setSidebarOpen(false)
            }}
            className="flex items-center gap-3"
          >
            <span className="grid size-10 place-items-center rounded-full border border-[#c98bc9]/70 bg-[#271d2c] font-serif text-base font-bold text-[#dbaedb]">
              O
            </span>
            <span className="leading-none">
              <strong className="block font-serif text-lg tracking-[0.1em]">
                ORCHID
              </strong>
              <small className="mt-1 block text-[9px] tracking-[0.26em] text-[#dbaedb]">
                ADMIN WORKSPACE
              </small>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="grid size-9 place-items-center rounded-full border border-white/15 text-white/75 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <nav
          className="flex-1 space-y-1.5 overflow-y-auto px-4 py-6"
          aria-label="Admin modules"
        >
          <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase">
            Management modules
          </p>
          {visibleNavItems.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id)
                  setSidebarOpen(false)
                }}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3.5 text-sm font-semibold transition ${
                  active
                    ? "border border-[#c98bc9]/35 bg-[#271d2c] text-white shadow-sm"
                    : "border border-transparent text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    size={17}
                    aria-hidden="true"
                    className={active ? "text-[#dbaedb]" : "text-white/55"}
                  />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active
                        ? "bg-[#c98bc9] text-[#171219]"
                        : "bg-white/10 text-white/85"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="space-y-3 border-t border-white/10 p-4">
          <div className="rounded-2xl border border-white/10 bg-[#221926] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-bold text-white">
                {access.fullName || access.email}
              </p>
              <span className="shrink-0 rounded-full bg-[#c98bc9]/20 px-2 py-0.5 text-[10px] font-bold text-[#dbaedb]">
                {formatRoleLabel(access.role)}
              </span>
            </div>
            <p className="mt-1 truncate text-[11px] text-white/55">
              {access.email}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              className="flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-white/15 px-3 text-xs font-semibold text-white/85 transition hover:border-[#c98bc9] hover:text-white"
            >
              <ExternalLink size={12} />
              Storefront
            </Link>
            <Link
              href="/admin"
              onClick={() => {
                setActiveTab("overview")
                setSidebarOpen(false)
              }}
              className="flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-white/15 px-3 text-xs font-semibold text-white/85 transition hover:border-[#c98bc9] hover:text-white"
            >
              <LayoutDashboard size={12} />
              Admin home
            </Link>
          </div>

          <button
            type="button"
            onClick={() => void signOut()}
            className="flex min-h-9 w-full items-center justify-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-bold text-white/85 transition hover:bg-white/15 hover:text-white"
          >
            <LogOut size={13} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#e5dce8] bg-white/90 px-4 py-4 backdrop-blur-md sm:px-8">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="grid size-10 place-items-center rounded-xl border border-[#e5dce8] text-[#171219] lg:hidden"
                aria-label="Open admin menu"
              >
                <Menu size={18} />
              </button>
              <div>
                <h1 className="font-serif text-2xl text-[#171219] sm:text-3xl">
                  {meta.title}
                </h1>
                <p className="text-xs text-[#716977] sm:text-sm">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative hidden sm:block">
                <Search
                  size={15}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#824882]"
                />
                <input
                  type="search"
                  value={globalQuery}
                  onChange={(event) =>
                    setGlobalQuery(event.currentTarget.value)
                  }
                  placeholder="Quick search…"
                  className="min-h-10 w-56 rounded-full border border-[#ded5e1] bg-[#fbf9fc] pr-4 pl-9 text-xs font-medium text-[#171219] outline-none focus:border-[#9e579e] focus:bg-white"
                />
              </div>

              <button
                type="button"
                onClick={() => void refresh()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#ded5e1] bg-white px-4 text-xs font-bold text-[#171219] transition hover:border-[#824882]"
              >
                <RefreshCw
                  size={13}
                  className={loading ? "animate-spin text-[#824882]" : ""}
                />
                Refresh
              </button>

              {allowedTabs.includes("inventory") && (
                <button
                  type="button"
                  onClick={openNewVehicleDrawer}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#824882] px-4 text-xs font-bold text-white transition hover:bg-[#6f3a70]"
                >
                  <Plus size={14} />
                  Add vehicle
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {loadError && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-950"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onClick={() => void refresh()}
                className="min-h-9 rounded-full border border-rose-300 px-4 text-xs font-bold hover:bg-white"
              >
                Retry loading
              </button>
            </div>
          )}
          {activeTab === "overview" && (
            <AdminOverview
              overview={overview}
              submissions={submissions}
              viewings={viewings}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === "inventory" && (
            <AdminInventory
              catalog={catalog}
              inventory={inventory}
              submissions={submissions}
              canApproveSellerListings={access.role === "super_admin" || access.role === "admin"}
              loading={loading}
              globalQuery={globalQuery}
              drawerOpen={drawerOpen}
              editingId={editingId}
              form={form}
              onFormChange={setForm}
              onOpenNew={openNewVehicleDrawer}
              onOpenEdit={openEditVehicleDrawer}
              onCloseDrawer={() => setDrawerOpen(false)}
              onRefresh={refresh}
              onNotify={notify}
            />
          )}
          {activeTab === "submissions" && (
            <AdminSubmissions
              submissions={submissions}
              loading={loading}
              globalQuery={globalQuery}
              currentUserEmail={access.email}
              onConvertToListing={convertSubmissionToDraft}
              onRefresh={refresh}
              onNotify={notify}
            />
          )}
          {activeTab === "viewings" && (
            <AdminViewings
              viewings={viewings}
              loading={loading}
              globalQuery={globalQuery}
              onRefresh={refresh}
              onNotify={notify}
            />
          )}
          {activeTab === "team" && (
            <AdminTeam
              team={team}
              loading={loading}
              onRefresh={refresh}
              onNotify={notify}
            />
          )}
          {activeTab === "enquiries" && (
            <AdminEnquiries
              data={enquiries}
              loading={loading}
              globalQuery={globalQuery}
            />
          )}
          {activeTab === "settings" && (
            <AdminSettings
              data={settings}
              loading={loading}
              onRefresh={refresh}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {message && (
        <p
          role="status"
          className="fixed bottom-5 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-[#c98bc9]/40 bg-[#171219] px-5 py-3 text-sm text-white shadow-xl"
        >
          <ShieldCheck size={15} className="shrink-0 text-[#dbaedb]" />
          <span>{message}</span>
        </p>
      )}
    </div>
  )
}
