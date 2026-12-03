import type { Metadata } from "next"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { dealership } from "@/lib/dealership"

export const metadata: Metadata = {
  title: "Cookie notice",
  description:
    "What this site stores in your browser, why, and how to control it. Essential sign-in cookies, saved-car preferences and the embedded map.",
  alternates: { canonical: "/cookies" },
}

const storage = [
  {
    name: "Sign-in session",
    type: "Cookie (essential)",
    purpose: "Keeps you signed in to your account so saved cars, saved searches and requests stay connected to you.",
    provider: "Supabase Auth",
  },
  {
    name: "Saved cars",
    type: "Local storage (essential for the feature)",
    purpose: "Remembers which cars you have saved when you are not signed in. Removed when you clear your browser data.",
    provider: "This site",
  },
  {
    name: "Comparison list",
    type: "Local storage (essential for the feature)",
    purpose: "Remembers up to three vehicles you have chosen to compare.",
    provider: "This site",
  },
  {
    name: "Theme preference",
    type: "Local storage (optional)",
    purpose: "Remembers whether you prefer a light or dark interface.",
    provider: "This site",
  },
  {
    name: "Showroom map",
    type: "Third-party cookies (optional)",
    purpose: "The Google Maps frames on the contact and locations pages may set Google cookies when they load.",
    provider: "Google",
  },
]

export default function CookiesPage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow="Legal"
        title="Cookie notice."
        description="This site keeps browser storage to a minimum. Nothing here is used for advertising, and no analytics or tracking cookies are configured."
        breadcrumb={{ label: "Cookies", href: "/cookies" }}
      />
      <section className="mx-auto max-w-[900px] px-5 py-14 lg:px-8">
        <p className="text-sm text-[#716977]">Last updated: 29 November 2026</p>

        <div className="mt-8 overflow-x-auto rounded-2xl border border-[#e2d9e5] bg-white">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e8e1ea] bg-[#fbf9fc]">
                <th scope="col" className="p-4 text-xs font-bold uppercase tracking-wide text-[#716977]">What</th>
                <th scope="col" className="p-4 text-xs font-bold uppercase tracking-wide text-[#716977]">Type</th>
                <th scope="col" className="p-4 text-xs font-bold uppercase tracking-wide text-[#716977]">Why</th>
                <th scope="col" className="p-4 text-xs font-bold uppercase tracking-wide text-[#716977]">Set by</th>
              </tr>
            </thead>
            <tbody>
              {storage.map((item) => (
                <tr key={item.name} className="border-b border-[#eee8f0] last:border-0">
                  <th scope="row" className="p-4 align-top font-bold">{item.name}</th>
                  <td className="p-4 align-top text-[#625b67]">{item.type}</td>
                  <td className="p-4 align-top text-[#625b67]">{item.purpose}</td>
                  <td className="p-4 align-top text-[#625b67]">{item.provider}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-7 text-[#625b67]">
          <section>
            <h2 className="font-serif text-2xl text-[#171219]">Essential vs optional</h2>
            <p className="mt-2">Sign-in and saved-car storage are needed for those features to work. Theme preference and the embedded map are optional; the site still works without them.</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-[#171219]">How to control it</h2>
            <p className="mt-2">You can clear or block cookies and local storage in your browser settings. Blocking sign-in cookies will sign you out, and clearing local storage will remove locally saved cars and your comparison list.</p>
            <p className="mt-2">To avoid Google cookies from the map, do not open the contact or locations page map, or block third-party content for this site.</p>
            <p className="mt-2">The nearby-inventory tool asks for browser location permission only when you request it. It does not use a cookie to remember your position and does not send coordinates to this site.</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-[#171219]">Questions</h2>
            <p className="mt-2">Contact us on {dealership.phone} or at {dealership.email}. See also our <Link href="/privacy" className="font-bold underline underline-offset-2">privacy notice</Link> and <Link href="/terms" className="font-bold underline underline-offset-2">terms of use</Link>.</p>
          </section>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
