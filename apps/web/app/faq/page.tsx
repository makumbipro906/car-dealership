import type { Metadata } from "next"
import { MessageCircle, Phone } from "lucide-react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { FaqJsonLd, FaqList } from "@/components/faq-list"
import { dealership } from "@/lib/dealership"
import { faqs } from "@/lib/content"
import { whatsappHref } from "@/lib/contact"

export const metadata: Metadata = {
  title: "Car buying, finance, trade-in & servicing FAQs",
  description:
    "Answers to common questions about buying a car in Kampala: availability, inspections, payment, finance, part exchange, warranty, documents and servicing.",
  alternates: { canonical: "/faq" },
}

const topicOrder = ["Buying", "Condition", "Money", "Trade-in", "Ownership", "Selling", "Servicing"]

export default function FaqPage() {
  const topics = topicOrder.filter((topic) => faqs.some((faq) => faq.topic === topic))

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <FaqJsonLd items={faqs} />
      <PageHeader
        eyebrow="Help centre"
        title="Common questions."
        description="The practical answers about stock, inspections, money, trade-ins, paperwork and servicing. If yours is not here, the showroom will answer it directly."
        breadcrumb={{ label: "FAQs", href: "/faq" }}
      >
        <div className="flex flex-wrap gap-3">
          <a href={dealership.phoneHref} className="inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219]"><Phone size={16} /> Call the showroom</a>
          <a href={whatsappHref("Hello, I have a question that is not covered in your FAQs.")} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-bold text-white"><MessageCircle size={16} /> Ask on WhatsApp</a>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-[1000px] px-5 py-14 lg:px-8">
        <nav aria-label="FAQ topics" className="mb-8 flex flex-wrap gap-2">
          {topics.map((topic) => (
            <a key={topic} href={`#${topic.toLowerCase()}`} className="rounded-full border border-[#d4cad7] bg-white px-4 py-2 text-xs font-bold text-[#625b67] hover:border-[#9e579e] hover:text-[#171219]">{topic}</a>
          ))}
        </nav>
        <div className="space-y-10">
          {topics.map((topic) => (
            <section key={topic} id={topic.toLowerCase()} className="scroll-mt-28">
              <h2 className="mb-4 font-serif text-3xl">{topic}</h2>
              <FaqList items={faqs.filter((faq) => faq.topic === topic)} />
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-2xl bg-[#171219] p-6 text-white sm:p-8">
          <h2 className="font-serif text-3xl">Still not sure?</h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-white/70">Ask before you travel. The sales desk can confirm availability, send more photos and explain the paperwork.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={dealership.phoneHref} className="rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219]">{dealership.phone}</a>
            <Link href="/contact" className="rounded-full border border-white/30 px-5 py-3 text-sm font-bold">Contact &amp; directions</Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
