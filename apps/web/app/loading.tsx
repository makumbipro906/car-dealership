import { LoaderCircle } from "lucide-react"
import { SiteHeader } from "@/components/site-header"

export default function Loading() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section
        className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8"
        aria-busy="true"
      >
        <p
          className="flex items-center gap-2 text-sm font-semibold text-[#625b67]"
          role="status"
          aria-live="polite"
        >
          <LoaderCircle
            size={18}
            className="animate-spin text-[#824882]"
            aria-hidden="true"
          />
          Loading Orchid Motors…
        </p>
        <div
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-hidden="true"
        >
          <div className="h-52 animate-pulse rounded-2xl bg-[#e8e0ea]" />
          <div className="hidden h-52 animate-pulse rounded-2xl bg-[#e8e0ea] sm:block" />
          <div className="hidden h-52 animate-pulse rounded-2xl bg-[#e8e0ea] lg:block" />
        </div>
      </section>
    </main>
  )
}
