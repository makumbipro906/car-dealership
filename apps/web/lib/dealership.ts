/**
 * Single source of truth for the dealership's public profile.
 *
 * Everything a buyer needs to contact or visit the showroom lives here, so the
 * header, footer, vehicle pages, contact page and structured data all stay in
 * sync. Replace these demo values with your verified business details before
 * launch. They are intentionally generic: the listings on this site are sample
 * records too.
 */

export const dealership = {
  name: "Orchid Motors",
  shortName: "Orchid",
  legalName: "Orchid Motors Uganda Limited",
  tagline: "Cars, chosen carefully.",
  description:
    "Orchid Motors is a Kampala car dealership offering inspected vehicles, private car appraisals, part exchange, finance guidance and servicing.",
  establishedYear: 2016,
  phone: "+256 772 000 000",
  phoneHref: "tel:+256772000000",
  whatsapp: "256772000000",
  /**
   * Customer-facing mailboxes. These appear on the public contact page, footer
   * and vehicle pages. Keep them separate from the management mailbox below.
   */
  email: "hello@orchidmotors.ug",
  salesEmail: "sales@orchidmotors.ug",
  serviceEmail: "service@orchidmotors.ug",
  financeEmail: "finance@orchidmotors.ug",
  /**
   * Dealership management (admin) contact. This is the overseer's mailbox and
   * must NOT be used as a public customer channel. It is referenced only from
   * the admin workspace and internal access guidance, never from the public
   * contact page, footer or vehicle listings.
   */
  adminEmail: "automotivelanguage@gmail.com",
  adminPhone: "+256 772 000 090",
  adminPhoneHref: "tel:+256772000090",
  address: {
    street: "Plot 24, Kira Road",
    area: "Kamwokya",
    city: "Kampala",
    country: "Uganda",
    countryCode: "UG",
  },
  /** Approximate Kampala coordinates used for structured data and the map link. */
  geo: { latitude: 0.3476, longitude: 32.5825 },
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Kira+Road+Kamwokya+Kampala+Uganda",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Kira%20Road%2C%20Kamwokya%2C%20Kampala%2C%20Uganda&output=embed",
  hoursSummary: "Mon–Fri 8:30am–6pm · Sat 9am–4pm · Sun closed",
  hours: [
    { day: "Monday", short: "Mon", open: "8:30am", close: "6:00pm" },
    { day: "Tuesday", short: "Tue", open: "8:30am", close: "6:00pm" },
    { day: "Wednesday", short: "Wed", open: "8:30am", close: "6:00pm" },
    { day: "Thursday", short: "Thu", open: "8:30am", close: "6:00pm" },
    { day: "Friday", short: "Fri", open: "8:30am", close: "6:00pm" },
    { day: "Saturday", short: "Sat", open: "9:00am", close: "4:00pm" },
    { day: "Sunday", short: "Sun", open: null, close: null },
  ],
  socials: [] as Array<{ label: string; href: string }>,
  departments: [
    {
      name: "Sales showroom",
      description: "Stock, viewings, test drives and part exchange.",
      phone: "+256 772 000 000",
      phoneHref: "tel:+256772000000",
      email: "sales@orchidmotors.ug",
    },
    {
      name: "Finance desk",
      description: "Deposit, term and repayment questions with a finance partner.",
      phone: "+256 772 000 001",
      phoneHref: "tel:+256772000001",
      email: "finance@orchidmotors.ug",
    },
    {
      name: "Service workshop",
      description: "Servicing, diagnostics, inspections and pre-delivery checks.",
      phone: "+256 772 000 002",
      phoneHref: "tel:+256772000002",
      email: "service@orchidmotors.ug",
    },
  ],
  /** Policy statements shown as trust points around the site. */
  assurances: [
    {
      title: "Multi-point inspection",
      description: "Every retail car is checked and the findings are shared before you commit.",
    },
    {
      title: "Warranty options",
      description: "Ask about the warranty included with a car and any extended cover available.",
    },
    {
      title: "Part exchange",
      description: "Bring your current car in for an appraisal and put it towards the next one.",
    },
    {
      title: "Finance support",
      description: "Talk through deposit, term and repayment options with our finance desk.",
    },
  ],
  /** Optional extras a dealership can arrange at handover. */
  handover: ["Logbook transfer support", "Number plates", "Delivery within Kampala", "First service reminder"],
} as const

export const fullAddress = `${dealership.address.street}, ${dealership.address.area}, ${dealership.address.city}, ${dealership.address.country}`

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.orchidmotors.ug").replace(/\/$/, "")

export function mailtoHref(subject?: string) {
  const query = subject ? `?subject=${encodeURIComponent(subject)}` : ""
  return `mailto:${dealership.email}${query}`
}

export function fullYear() {
  return new Date().getFullYear()
}

export type OpeningDay = (typeof dealership.hours)[number]
