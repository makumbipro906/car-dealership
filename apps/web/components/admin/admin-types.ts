import type { VehicleSubmissionDetails } from "@/lib/vehicle-submission-details"

export type AdminTab =
  | "overview"
  | "inventory"
  | "submissions"
  | "viewings"
  | "enquiries"
  | "team"
  | "settings"

export type StaffRole = "super_admin" | "admin" | "sales" | "workshop"

/**
 * Which admin modules each role can open. The sidebar renders only these, and
 * the workspace coerces the active tab back into this list, so sales and
 * workshop staff never see team management or dealership settings. Only the
 * admin (and super admin) see every module — the admin is the overseer.
 */
export function roleModules(role: StaffRole): AdminTab[] {
  if (role === "super_admin" || role === "admin") {
    return ["overview", "inventory", "submissions", "viewings", "enquiries", "team", "settings"]
  }
  if (role === "sales") {
    return ["overview", "inventory", "submissions", "viewings", "enquiries"]
  }
  return ["viewings"]
}

export type AdminAccess = {
  role: StaffRole
  source: "env" | "database"
  email: string
  fullName: string | null
}

export type AdminCatalog = {
  brands: string[]
  categories: Array<{ name: string; slug: string }>
  fuels: string[]
  transmissions: string[]
  drivetrains: string[]
  conditions: string[]
  locations: string[]
}

export type AdminInventoryItem = {
  id: number
  source_submission_id: string | null
  brand: string
  model: string
  trim: string | null
  year: number
  price_ugx: number
  mileage_km: number | null
  engine_capacity_cc: number | null
  seating_capacity: number | null
  exterior_color: string | null
  description: string | null
  is_published: number
  is_featured: number
  is_sample: number
  availability: "available" | "reserved" | "sold"
  category: string
  category_name: string
  location: string | null
  fuel: string | null
  transmission: string | null
  drivetrain: string | null
  condition: string | null
  image: string | null
  image_urls: string | null
  listed_at: string | null
  updated_at: string
  favorite_count: number
}

export type AdminSubmission = {
  id: string
  intent: "sell" | "trade"
  status:
    | "pending_review"
    | "contacted"
    | "offer_sent"
    | "seller_accepted"
    | "seller_declined"
    | "listing_in_progress"
    | "listed"
    | "declined"
  full_name: string
  make: string
  model: string
  year: number
  mileage_km: number | null
  asking_price_ugx: number | null
  condition_notes: string
  vehicle_details: VehicleSubmissionDetails
  desired_vehicle: string | null
  contact_email: string
  contact_phone: string
  whatsapp_phone: string
  photo_use_consent: boolean
  assigned_to: string | null
  offer_price_ugx: number | null
  internal_notes: string
  seller_message: string
  verification_checklist: Partial<SubmissionVerification>
  linked_listing_id: number | null
  created_at: string
  updated_at: string
  images: Array<{ id: number; content_type: string }>
  events: Array<{
    event_type: string
    actor_email: string
    from_status: string | null
    to_status: string | null
    notes: string | null
    created_at: string
  }>
}

export type AdminSubmissionStatus = AdminSubmission["status"]

export type SubmissionVerification = {
  logbook: boolean
  seller_authority: boolean
  identity: boolean
  physical_inspection: boolean
  service_history: boolean
  finance_clearance: boolean
}

export type AdminViewingRequest = {
  id: number
  vehicle_id: number
  request_type: string | null
  preferred_at: string | null
  message: string | null
  created_at: string
  status: "requested" | "confirmed" | "completed" | "cancelled"
  customer_name: string
  customer_email: string | null
  customer_phone: string | null
  brand: string
  model: string
  year: number
  price_ugx: number
}

export type AdminOverviewData = {
  inventoryStats: {
    total: number
    published: number
    drafts: number
    featured: number
    available: number
    reserved: number
    sold: number
    totalPublishedValueUgx: number
    totalAvailableValueUgx: number
  }
  categoryBreakdown: Array<{
    category_name: string
    slug: string
    total_count: number
    available_count: number
  }>
  viewingStats: {
    total: number
    requested: number
    confirmed: number
    completed: number
    cancelled: number
  }
  submissionStats: {
    total: number
    pending_review: number
    contacted: number
    offer_sent: number
    seller_accepted: number
    seller_declined: number
    listing_in_progress: number
    listed: number
    declined: number
  }
  topSavedVehicles: Array<{
    id: number
    brand: string
    model: string
    year: number
    price_ugx: number
    availability: string
    save_count: number
  }>
  recentSavedSearches: Array<{
    id: number
    name: string
    filters: Record<string, string>
    created_at: string
  }>
}

export type AdminTeamData = {
  currentAccess: AdminAccess
  canManageTeam: boolean
  tableAvailable: boolean
  envAccounts: Array<{ email: string; role: StaffRole; source: string }>
  accounts: Array<{
    id: number
    email: string
    user_id: string | null
    full_name: string | null
    role: StaffRole
    is_active: number
    created_by: string | null
    created_at: string
    updated_at: string
  }>
}

export type AdminEnquiry = {
  id: number
  customer_name: string
  customer_email: string | null
  customer_phone: string | null
  inquiry_type: string | null
  message: string | null
  status: string
  brand: string | null
  model: string | null
  year: number | null
  created_at: string
}

export type AdminEnquiriesData = {
  enquiries: AdminEnquiry[]
  savedSearches: Array<{
    id: number
    name: string
    filters: Record<string, string>
    created_at: string
  }>
  topSaved: Array<{
    id: number
    brand: string
    model: string
    year: number
    price_ugx: number
    save_count: number
  }>
}

export type DealershipHoursDay = { day: string; open: string | null; close: string | null }

export type DealershipSettings = {
  name: string
  legalName: string
  tagline: string
  establishedYear: number
  phone: string
  whatsapp: string
  email: string
  salesEmail: string
  serviceEmail: string
  financeEmail: string
  adminEmail: string
  address: { street: string; area: string; city: string; country: string; countryCode: string }
  hoursSummary: string
  hours: DealershipHoursDay[]
  socials: Array<{ label: string; href: string }>
}

export type AdminSettingsData = {
  tableAvailable: boolean
  source: "database" | "default"
  settings: DealershipSettings
}

export type ListingFormState = {
  brand: string
  model: string
  trim: string
  category: string
  year: string
  priceUgx: string
  mileageKm: string
  engineCapacityCc: string
  seatingCapacity: string
  exteriorColor: string
  fuel: string
  transmission: string
  drivetrain: string
  condition: string
  location: string
  imageUrls: string
  description: string
  availability: "available" | "reserved" | "sold"
  isPublished: boolean
  isFeatured: boolean
  sourceSubmissionId: string
  sourceSubmissionImageIds: number[]
}

export const emptyListingForm: ListingFormState = {
  brand: "",
  model: "",
  trim: "",
  category: "",
  year: "",
  priceUgx: "",
  mileageKm: "",
  engineCapacityCc: "",
  seatingCapacity: "",
  exteriorColor: "",
  fuel: "",
  transmission: "",
  drivetrain: "",
  condition: "",
  location: "",
  imageUrls: "",
  description: "",
  availability: "available",
  isPublished: false,
  isFeatured: false,
  sourceSubmissionId: "",
  sourceSubmissionImageIds: [],
}

export function formatRoleLabel(role: StaffRole) {
  if (role === "super_admin") return "Super Admin"
  if (role === "admin") return "Admin"
  if (role === "sales") return "Sales Desk"
  return "Workshop"
}

export function availabilityBadgeClass(status: string) {
  if (status === "available") return "border-emerald-200 bg-emerald-50 text-emerald-800"
  if (status === "reserved") return "border-amber-200 bg-amber-50 text-amber-800"
  return "border-[#dfd6e2] bg-[#f6f3f7] text-[#625b67]"
}

export function workflowBadgeClass(status: string) {
  if (status === "requested" || status === "pending_review") {
    return "border-[#d8b4db] bg-[#f6eaf7] text-[#6f3a70]"
  }
  if (status === "confirmed" || status === "contacted") {
    return "border-sky-200 bg-sky-50 text-sky-800"
  }
  if (
    status === "completed" ||
    status === "accepted" ||
    status === "seller_accepted" ||
    status === "listing_in_progress" ||
    status === "listed"
  ) {
    return "border-emerald-200 bg-emerald-50 text-emerald-800"
  }
  if (status === "offer_sent" || status === "seller_declined") {
    return "border-amber-200 bg-amber-50 text-amber-800"
  }
  return "border-rose-200 bg-rose-50 text-rose-800"
}

export function normalizeWhatsappDigits(raw: string | null | undefined) {
  if (!raw) return ""
  const digits = raw.replace(/\D/g, "")
  if (digits.startsWith("0") && digits.length === 10) return `256${digits.slice(1)}`
  return digits
}
