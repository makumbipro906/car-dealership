import type { Metadata } from "next"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { dealership, fullAddress } from "@/lib/dealership"

export const metadata: Metadata = {
  title: "Terms of use",
  description:
    "The terms that apply when you browse listings, send an enquiry, reserve a car, part-exchange or buy from Orchid Motors in Kampala.",
  alternates: { canonical: "/terms" },
}

const sections = [
  {
    id: "about",
    title: "1. Who we are",
    body: [
      `${dealership.legalName} ("${dealership.name}", "we", "us") operates this website and the showroom at ${fullAddress}. You can reach us on ${dealership.phone} or at ${dealership.email}.`,
      "By using this website you agree to these terms. If you do not agree, please do not use the site.",
    ],
  },
  {
    id: "listings",
    title: "2. Listings, prices and availability",
    body: [
      "We describe every car as accurately as we can, using the information available to us. Photographs, colours and specification details are indicative. A listing is an invitation to enquire, not a binding offer to sell.",
      "Prices are shown in Ugandan shillings (UGX) and exclude any statutory fees, transfer costs or optional extras unless the listing says otherwise. Prices and availability can change without notice.",
      "Some listings on this site are marked as sample records. They are demonstration content and must not be relied on as real stock.",
    ],
  },
  {
    id: "enquiries",
    title: "3. Enquiries, viewings and test drives",
    body: [
      "An enquiry or viewing request does not reserve a car and does not create a contract. We confirm availability and timing before you travel.",
      "Test drives are subject to a valid driving licence, an agreed route and our assessment that it is safe to proceed. You are responsible for following traffic law during a test drive.",
    ],
  },
  {
    id: "reservations",
    title: "4. Reservations and deposits",
    body: [
      "A car may be reserved only on terms we confirm in writing, including the reservation period, the amount paid and whether it is refundable.",
      "We do not take card payments through this website, and we will never ask for a PIN, one-time code or password. Verify account details with the showroom before transferring money.",
    ],
  },
  {
    id: "finance",
    title: "5. Finance",
    body: [
      "Any calculator or estimate on this site is illustrative. It is not a loan offer, a credit approval or a quote from a lender, and it excludes fees and insurance unless stated.",
      "Finance is provided by third-party lenders subject to their own assessment and terms. We may introduce you to a provider but we do not make the lending decision.",
    ],
  },
  {
    id: "part-exchange",
    title: "6. Part exchange and valuations",
    body: [
      "An appraisal or indicative valuation is based on the information you give us and our inspection. It is not a binding offer until we have seen the car and verified the ownership documents.",
      "You confirm that any car you offer for sale or part exchange is yours to sell, is not subject to undisclosed finance, and that the documents you provide are accurate.",
    ],
  },
  {
    id: "warranty",
    title: "7. Warranty and aftercare",
    body: [
      "Warranty cover is set out in the written schedule provided with your car. It applies in addition to your statutory rights and is subject to the exclusions, limits and servicing conditions in that schedule.",
      "Repairs carried out by unauthorised workshops, missed servicing or accident damage may affect cover.",
    ],
  },
  {
    id: "liability",
    title: "8. Liability",
    body: [
      "We do not exclude liability that cannot be excluded by law, including liability for death or personal injury caused by negligence, or for fraud.",
      "Subject to that, we are not liable for indirect or consequential loss, or for loss arising from reliance on sample content, a third-party website or a finance estimate on this site.",
    ],
  },
  {
    id: "complaints",
    title: "9. Complaints",
    body: [
      "If something has gone wrong, contact the showroom first on " + dealership.phone + " or at " + dealership.email + ", with your name, the registration or stock number and what happened. We aim to acknowledge a complaint within two working days and to give you a written response within ten working days.",
      "If you are not satisfied with our response, you can raise the matter with the relevant consumer protection authority in Uganda.",
    ],
  },
  {
    id: "law",
    title: "10. Governing law",
    body: [
      "These terms are governed by the laws of Uganda, and the courts of Uganda have jurisdiction over any dispute arising from them.",
      "If any part of these terms is found to be unenforceable, the rest continues to apply.",
    ],
  },
]

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow="Legal"
        title="Terms of use."
        description="The rules that apply when you browse, enquire about, reserve or buy a car from us, and when you use the tools on this site."
        breadcrumb={{ label: "Terms", href: "/terms" }}
      />
      <section className="mx-auto max-w-[820px] px-5 py-14 lg:px-8">
        <p className="text-sm text-[#716977]">Last updated: 29 November 2026</p>

        <nav aria-label="On this page" className="mt-6 rounded-xl border border-[#e2d9e5] bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#716977]">On this page</p>
          <ol className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
            {sections.map((section) => (
              <li key={section.id}><a href={`#${section.id}`} className="text-[#6f3a70] underline-offset-2 hover:underline">{section.title}</a></li>
            ))}
          </ol>
        </nav>

        <div className="mt-8 space-y-8 text-sm leading-7 text-[#625b67]">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-28">
              <h2 className="font-serif text-2xl text-[#171219]">{section.title}</h2>
              {section.body.map((paragraph) => <p key={paragraph} className="mt-3">{paragraph}</p>)}
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-xl bg-[#eee8ef] p-5 text-sm leading-6 text-[#625b67]">
          <p className="font-bold text-[#171219]">Before you publish</p>
          <p className="mt-2">This is sample trading copy for a demonstration dealership website. Have your final terms, policies and complaint wording reviewed by a qualified Ugandan lawyer, and fill in your registered company details.</p>
        </div>

        <div className="mt-8 flex flex-wrap gap-4 text-sm font-bold">
          <Link href="/privacy" className="underline decoration-[#c98bc9] underline-offset-4">Privacy notice</Link>
          <Link href="/cookies" className="underline decoration-[#c98bc9] underline-offset-4">Cookie notice</Link>
          <Link href="/contact" className="underline decoration-[#c98bc9] underline-offset-4">Contact us</Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
