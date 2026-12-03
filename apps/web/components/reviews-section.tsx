import { Star } from "lucide-react"
import Link from "next/link"
import { reviewSummary, verifiedReviews, type Review } from "@/lib/content"

export function StarRating({ rating, size = 15 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          aria-hidden="true"
          className={star <= Math.round(rating) ? "fill-[#c98bc9] text-[#c98bc9]" : "text-[#d4cad7]"}
        />
      ))}
    </span>
  )
}

function formatReviewDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date(value))
}

export function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="flex h-full flex-col rounded-xl border border-[#e2d9e5] bg-white p-5">
      <StarRating rating={review.rating} />
      <h3 className="mt-3 font-serif text-xl leading-snug">{review.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-[#716977]">{review.body}</p>
      <div className="mt-5 flex items-end justify-between gap-3 border-t border-[#eee8f0] pt-4">
        <div>
          <p className="text-sm font-bold">{review.name}</p>
          <p className="text-xs text-[#716977]">{review.location} · {review.vehicle}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-[#716977]">{formatReviewDate(review.date)}</p>
          {review.sample && <span className="mt-1 inline-block rounded-full bg-[#f4eaf4] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#824882]">Sample</span>}
        </div>
      </div>
    </article>
  )
}

export function ReviewsSection({ limit = 3, heading = "What buyers say." }: { limit?: number; heading?: string }) {
  if (!verifiedReviews.length) return null

  return (
    <section className="bg-white py-20" aria-labelledby="reviews-heading">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#9e579e]">Reviews</p>
            <h2 id="reviews-heading" className="font-serif text-4xl sm:text-5xl">{heading}</h2>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <StarRating rating={reviewSummary.average} size={18} />
              <p className="text-sm font-bold">{reviewSummary.average.toFixed(1)} out of 5</p>
              <p className="text-sm text-[#716977]">from {reviewSummary.count} reviews</p>
            </div>
          </div>
          <Link href="/reviews" className="inline-flex items-center gap-2 rounded-full border border-[#d4cad7] px-5 py-3 text-sm font-bold">Read all reviews</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {verifiedReviews.slice(0, limit).map((review) => <ReviewCard key={review.id} review={review} />)}
        </div>
      </div>
    </section>
  )
}
