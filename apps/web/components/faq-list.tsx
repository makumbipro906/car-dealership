import { ChevronDown } from "lucide-react"
import type { Faq } from "@/lib/content"

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="divide-y divide-[#e2d9e5] rounded-2xl border border-[#e2d9e5] bg-white">
      {items.map((item) => (
        <details key={item.question} className="group px-5 py-1 sm:px-6">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 text-left font-bold [&::-webkit-details-marker]:hidden">
            <span>
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#9e579e]">{item.topic}</span>
              {item.question}
            </span>
            <ChevronDown size={18} aria-hidden="true" className="mt-1 shrink-0 text-[#824882] transition group-open:rotate-180" />
          </summary>
          <p className="pb-5 pr-6 text-sm leading-7 text-[#625b67]">{item.answer}</p>
        </details>
      ))}
    </div>
  )
}

export function FaqJsonLd({ items }: { items: Faq[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
}
