import type { Metadata } from "next"
import { ArrowRight, Mail, MessageCircle, Star } from "lucide-react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ReviewCard, StarRating } from "@/components/reviews-section"
import { dealership } from "@/lib/dealership"
import { reviewSummary, verifiedReviews } from "@/lib/content"

export const metadata: Metadata = {
  title: "Customer reviews & feedback",
  description:
    "Share feedback about buying, part-exchanging or servicing a car with Orchid Motors in Kampala.",
  alternates: { canonical: "/reviews" },
}

export default function ReviewsPage() {
  const distribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: verifiedReviews.filter((review) => review.rating === rating).length,
  }))

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow="Reviews"
        title="Customer reviews."
        description="We publish verified customer feedback, not sample testimonials. If you have bought, part-exchanged or serviced a car with us, we invite you to share your experience."
        breadcrumb={{ label: "Reviews", href: "/reviews" }}
      />

      <section className="mx-auto max-w-[1280px] px-5 py-12 lg:px-8">
        {reviewSummary.count ? (
          <>
            <div className="grid gap-6 rounded-2xl border border-[#e2d9e5] bg-white p-6 sm:p-8 lg:grid-cols-[.6fr_1fr]">
              <div className="sm:border-r sm:border-[#eee8f0] sm:pr-8">
                <p className="font-serif text-6xl leading-none">{reviewSummary.average.toFixed(1)}</p>
                <div className="mt-3"><StarRating rating={reviewSummary.average} size={20} /></div>
                <p className="mt-2 text-sm text-[#716977]">Based on {reviewSummary.count} verified reviews</p>
              </div>
              <div className="space-y-2">
                {distribution.map((row) => (
                  <div key={row.rating} className="flex items-center gap-3 text-sm">
                    <span className="flex w-12 items-center gap-1 text-[#625b67]">{row.rating} <Star size={12} className="fill-[#c98bc9] text-[#c98bc9]" aria-hidden="true" /></span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#eee8f0]">
                      <div className="h-full rounded-full bg-[#c98bc9]" style={{ width: `${(row.count / reviewSummary.count) * 100}%` }} />
                    </div>
                    <span className="w-6 text-right text-xs text-[#716977]">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {verifiedReviews.map((review) => <ReviewCard key={review.id} review={review} />)}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-[#e2d9e5] bg-white p-8">
            <h2 className="font-serif text-3xl">Verified feedback is being collected.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#716977]">
              We do not display sample testimonials as customer reviews. If you have
              bought, part-exchanged or serviced a car with Orchid Motors, share
              your feedback using the contact options below.
            </p>
          </div>
        )}
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto grid max-w-[1280px] gap-8 px-5 lg:grid-cols-2 lg:px-8">
          <div>
            <h2 className="font-serif text-4xl">Had a car from us?</h2>
            <p className="mt-3 text-sm leading-7 text-[#716977]">Tell us how the purchase, handover or service went. Reviews help the next buyer decide and help us fix what is not working.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`mailto:${dealership.email}?subject=${encodeURIComponent("My review of Orchid Motors")}`} className="inline-flex items-center gap-2 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white"><Mail size={16} /> Email your review</a>
              <a href={`https://wa.me/${dealership.whatsapp}?text=${encodeURIComponent("Hello, I'd like to share feedback about my experience with Orchid Motors.")}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[#d4cad7] px-5 py-3 text-sm font-bold"><MessageCircle size={16} /> Send on WhatsApp</a>
            </div>
          </div>
          <div className="rounded-2xl bg-[#eee8ef] p-6 text-sm leading-7 text-[#625b67]">
            <h2 className="font-serif text-2xl text-[#171219]">How we handle reviews</h2>
            <p className="mt-3">We welcome honest feedback about what went well and what needs attention. Critical feedback belongs here too, and it helps us improve the experience for future customers.</p>
            <p className="mt-3">If something has gone wrong, contact the showroom first — we would rather resolve it than have you carry it. You can also read the <Link href="/terms#complaints" className="font-bold text-[#171219] underline underline-offset-4">complaints process</Link>.</p>
            <Link href="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#171219]">Contact the team <ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
