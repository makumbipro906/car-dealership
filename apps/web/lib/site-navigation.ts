import { ugandaBudgetBands } from "./uganda-budget-bands"

export type NavigationLink = {
  label: string
  href: string
  description?: string
}

export type NavigationGroup = {
  title: string
  links: NavigationLink[]
}

export const primaryNav: NavigationLink[] = [
  { label: "Find a car", href: "/find-a-car" },
  { label: "Browse cars", href: "/inventory" },
  { label: "Compare cars", href: "/compare" },
  { label: "Sell or trade", href: "/sell-your-car" },
  { label: "Buying tools", href: "/buying-tools" },
]

export const buyerToolGroups: NavigationGroup[] = [
  {
    title: "Find & shortlist",
    links: [
      {
        label: "Guided car finder",
        href: "/find-a-car",
        description: "Start with your use and budget in Uganda shillings.",
      },
      {
        label: "Request a vehicle",
        href: "/vehicle-sourcing",
        description: "Ask about unlisted cars, 4x4s or commercial vehicles.",
      },
    ],
  },
  {
    title: "Plan the cost",
    links: [
      {
        label: "Import tax calculator",
        href: "/import-tax-calculator",
        description: "Estimate Uganda import charges and landed cost.",
      },
      {
        label: "All-in cost planner",
        href: "/buying-tools#cost-planner",
        description: "Combine purchase, import, local and finance costs.",
      },
      {
        label: "Finance options",
        href: "/finance",
        description: "Understand deposits, terms and total repayment.",
      },
    ],
  },
  {
    title: "Research & prepare",
    links: [
      {
        label: "Vehicle research",
        href: "/vehicle-research",
        description: "Compare specifications, reviews and local asking prices.",
      },
      {
        label: "Buying guides",
        href: "/guides",
        description: "Inspection, documents, payment and ownership checklists.",
      },
    ],
  },
]

export const mobileNavGroups: NavigationGroup[] = [
  {
    title: "Shop & shortlist",
    links: [
      { label: "Find a car", href: "/find-a-car" },
      { label: "Buy a car", href: "/inventory" },
      { label: "Request a vehicle", href: "/vehicle-sourcing" },
      { label: "Compare cars", href: "/compare" },
      { label: "Find cars near you", href: "/showrooms" },
      { label: "Saved cars", href: "/saved-cars" },
    ],
  },
  {
    title: "Budget & research",
    links: [
      { label: "Finance", href: "/finance" },
      { label: "Import tax calculator", href: "/import-tax-calculator" },
      { label: "All-in cost planner", href: "/buying-tools#cost-planner" },
      { label: "Vehicle research", href: "/vehicle-research" },
      { label: "Buying guides", href: "/guides" },
    ],
  },
  {
    title: "Sell & own",
    links: [
      { label: "Sell or trade", href: "/sell-your-car" },
      { label: "Servicing", href: "/service" },
      { label: "Warranty & aftercare", href: "/warranty" },
      { label: "How it works", href: "/services" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Customer reviews", href: "/reviews" },
      { label: "About & contact", href: "/about" },
      { label: "Common questions", href: "/faq" },
    ],
  },
]

export const popularSearches: Array<[string, string]> = [
  ["Toyota", "/inventory?brand=Toyota"],
  ["SUVs", "/inventory?category=suv"],
  [
    ugandaBudgetBands[1].label,
    `/inventory?price=${ugandaBudgetBands[1].id}`,
  ],
  ["Automatic", "/inventory?transmission=automatic"],
]
