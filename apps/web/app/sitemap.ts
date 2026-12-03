import type { MetadataRoute } from "next"
import { siteUrl } from "@/lib/dealership"
import { getPublishedVehicles } from "@/lib/vehicle-repository"

export const dynamic = "force-dynamic"

const staticRoutes: Array<{
  path: string
  priority: number
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly"
}> = [
  { path: "", priority: 1, changeFrequency: "daily" },
  { path: "/inventory", priority: 0.9, changeFrequency: "daily" },
  { path: "/buying-tools", priority: 0.8, changeFrequency: "monthly" },
  { path: "/compare", priority: 0.5, changeFrequency: "monthly" },
  { path: "/sell-your-car", priority: 0.8, changeFrequency: "weekly" },
  { path: "/finance", priority: 0.8, changeFrequency: "monthly" },
  { path: "/import-tax-calculator", priority: 0.8, changeFrequency: "monthly" },
  { path: "/showrooms", priority: 0.7, changeFrequency: "weekly" },
  { path: "/vehicle-research", priority: 0.6, changeFrequency: "monthly" },
  { path: "/service", priority: 0.8, changeFrequency: "monthly" },
  { path: "/warranty", priority: 0.6, changeFrequency: "monthly" },
  { path: "/reviews", priority: 0.6, changeFrequency: "weekly" },
  { path: "/guides", priority: 0.6, changeFrequency: "monthly" },
  { path: "/services", priority: 0.5, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.5, changeFrequency: "monthly" },
  { path: "/about", priority: 0.5, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/cookies", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date()

  const pages: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  try {
    const vehicles = (await getPublishedVehicles()).map((vehicle) => ({
      url: `${siteUrl}/vehicle/${vehicle.id}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }))
    return [...pages, ...vehicles]
  } catch {
    return pages
  }
}
