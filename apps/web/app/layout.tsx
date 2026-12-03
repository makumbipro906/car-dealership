import type { Metadata, Viewport } from "next"
import { Geist_Mono, Inter } from "next/font/google"

import "@workspace/ui/globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { FavoritesProvider } from "@/components/favorites-provider"
import { cn } from "@workspace/ui/lib/utils"
import { dealership, fullAddress, siteUrl } from "@/lib/dealership"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const defaultTitle = `${dealership.name} | Cars for sale in Kampala, Uganda`

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: `%s | ${dealership.name}`,
  },
  description:
    "Browse Orchid Motors cars in Kampala, Uganda. Ask about a vehicle, sell or trade in your car with our team, explore finance and book servicing.",
  applicationName: dealership.name,
  keywords: [
    "cars for sale Uganda",
    "car dealership Kampala",
    "used cars Kampala",
    "Toyota Uganda",
    "car finance Uganda",
    "sell my car Uganda",
    "car servicing Kampala",
  ],
  authors: [{ name: dealership.name, url: siteUrl }],
  creator: dealership.name,
  publisher: dealership.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_UG",
    url: siteUrl,
    siteName: dealership.name,
    title: defaultTitle,
    description: "Shop Orchid Motors stock or ask our Kampala team about selling or trading in your car.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=1200&h=630&q=80",
        width: 1200,
        height: 630,
        alt: "A car on an open road",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: "Shop Orchid Motors stock or ask our Kampala team about selling or trading in your car.",
    images: ["https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=1200&h=630&q=80"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: true, address: true, email: true },
}

export const viewport: Viewport = {
  themeColor: "#171219",
  colorScheme: "light",
}

const autoDealerJsonLd = {
  "@context": "https://schema.org",
  "@type": "AutoDealer",
  "@id": `${siteUrl}/#dealership`,
  name: dealership.name,
  legalName: dealership.legalName,
  description: dealership.description,
  url: siteUrl,
  telephone: dealership.phone,
  email: dealership.email,
  priceRange: "UGX 20,000,000 – UGX 200,000,000",
  currenciesAccepted: "UGX",
  paymentAccepted: "Bank transfer, Mobile money",
  address: {
    "@type": "PostalAddress",
    streetAddress: dealership.address.street,
    addressLocality: dealership.address.area,
    addressRegion: dealership.address.city,
    addressCountry: dealership.address.countryCode,
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: dealership.geo.latitude,
    longitude: dealership.geo.longitude,
  },
  openingHoursSpecification: dealership.hours
    .filter((day) => day.open && day.close)
    .map((day) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: day.day,
      opens: day.open,
      closes: day.close,
    })),
  areaServed: { "@type": "Country", name: "Uganda" },
  sameAs: dealership.socials.map((social) => social.href),
  makesOffer: ["New cars", "Used cars", "Part exchange", "Vehicle finance", "Servicing and repairs"].map((name) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name },
  })),
}

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  url: siteUrl,
  name: dealership.name,
  description: dealership.description,
  publisher: { "@id": `${siteUrl}/#dealership` },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${siteUrl}/inventory?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
}

function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c")
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en-UG"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", inter.variable)}
    >
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-[#171219] focus:shadow-lg"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd([autoDealerJsonLd, websiteJsonLd]) }}
        />
        <ThemeProvider>
          <FavoritesProvider>
            <div id="main-content" tabIndex={-1} className="outline-none">
              {children}
            </div>
          </FavoritesProvider>
        </ThemeProvider>
        <p className="sr-only">{dealership.name}, {fullAddress}.</p>
      </body>
    </html>
  )
}
