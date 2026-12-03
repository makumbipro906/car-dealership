"use client"

import { useEffect } from "react"
import { AlertTriangle, RefreshCw } from "lucide-react"
import Link from "next/link"

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  useEffect(() => {
    console.error("Page render failed", error)
  }, [error])

  return (
    <main className="min-h-screen bg-[#f6f3f7] px-5 py-20 text-[#171219]">
      <section
        className="mx-auto max-w-xl rounded-2xl border border-[#e2d9e5] bg-white p-7 text-center shadow-sm sm:p-10"
        role="alert"
      >
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#f8eaea] text-[#8b3636]">
          <AlertTriangle size={22} aria-hidden="true" />
        </span>
        <p className="mt-5 text-xs font-bold tracking-[0.18em] text-[#824882] uppercase">
          Temporary issue
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl">
          We couldn’t load this page.
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#716977]">
          Please try again. If the problem continues, contact Orchid Motors or
          return to the homepage.
        </p>
        {error.digest && (
          <p className="mt-4 text-xs text-[#716977]">
            Reference: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={retry}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white transition hover:bg-[#6f3a70]"
          >
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full border border-[#d4cad7] px-5 text-sm font-bold"
          >
            Return home
          </Link>
        </div>
      </section>
    </main>
  )
}
