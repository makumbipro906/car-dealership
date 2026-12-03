"use client"

import { CarFront, ChevronLeft, ChevronRight, Expand, X } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { VehiclePhoto } from "./vehicle-photo"

export function VehicleGallery({ title, images }: { title: string; images: string[] }) {
  const photos = images.filter(Boolean)
  const [active, setActive] = useState(0)
  const [lightbox, setLightbox] = useState(false)

  const count = photos.length
  const activePhoto = photos[active] ?? ""
  const go = useCallback((direction: 1 | -1) => {
    setActive((current) => (current + direction + count) % count)
  }, [count])

  useEffect(() => {
    if (!lightbox) return
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setLightbox(false)
      if (event.key === "ArrowRight") go(1)
      if (event.key === "ArrowLeft") go(-1)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [lightbox, go])

  if (count === 0) {
    return (
      <div
        className="flex aspect-[16/10] flex-col items-center justify-center gap-2 rounded-2xl bg-[#e8e1ea] text-[#716977]"
        role="img"
        aria-label={`${title} — photo coming soon`}
      >
        <CarFront size={34} aria-hidden="true" />
        <span className="text-sm font-semibold">Photos coming soon</span>
      </div>
    )
  }

  return (
    <div>
      <div className="group relative overflow-hidden rounded-2xl bg-[#e8e1ea]">
        <VehiclePhoto
          src={activePhoto}
          alt={`${title}, photo ${active + 1} of ${count}`}
          className="aspect-[16/10] w-full"
        />
        <button
          type="button"
          onClick={() => setLightbox(true)}
          className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-[#171219]/70 text-white backdrop-blur transition hover:bg-[#171219] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          aria-label="Open full-screen photos"
        >
          <Expand size={17} aria-hidden="true" />
        </button>
        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-[#171219]/60 text-white backdrop-blur transition hover:bg-[#171219]">
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-[#171219]/60 text-white backdrop-blur transition hover:bg-[#171219]">
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-[#171219]/70 px-3 py-1 text-xs font-semibold text-white">{active + 1} / {count}</span>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6" role="tablist" aria-label="Vehicle photos">
          {photos.map((photo, index) => (
            <button
              key={`${photo}-${index}`}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`Show photo ${index + 1}`}
              onClick={() => setActive(index)}
              className={`overflow-hidden rounded-lg border-2 transition ${index === active ? "border-[#9e579e]" : "border-transparent opacity-80 hover:opacity-100"}`}
            >
              <VehiclePhoto
                src={photo}
                alt=""
                className="aspect-[4/3] w-full"
              />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div role="dialog" aria-modal="true" aria-label={`${title} photos`} className="fixed inset-0 z-[90] flex flex-col bg-[#0d0a0e]/96 p-4 text-white sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold">{title} · {active + 1} of {count}</p>
            <button type="button" onClick={() => setLightbox(false)} className="grid size-11 place-items-center rounded-full border border-white/25" aria-label="Close photos">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center overflow-hidden py-4">
            <VehiclePhoto
              src={activePhoto}
              alt={`${title}, photo ${active + 1} of ${count}`}
              className="max-h-full max-w-full"
            />
            {count > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-0 grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"><ChevronLeft size={24} aria-hidden="true" /></button>
                <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-0 grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"><ChevronRight size={24} aria-hidden="true" /></button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
