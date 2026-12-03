"use client"

import { useEffect, useState } from "react"
import { CarFront } from "lucide-react"

export function VehiclePhoto({
  src,
  alt,
  className,
  loading = "lazy",
}: {
  src: string
  alt: string
  className: string
  loading?: "eager" | "lazy"
}) {
  const [unavailable, setUnavailable] = useState(!src)

  useEffect(() => {
    setUnavailable(!src)
  }, [src])

  if (!src || unavailable) {
    return (
      <div
        role="img"
        aria-label={`${alt || "Vehicle"} photo unavailable`}
        className={`${className} flex flex-col items-center justify-center gap-2 bg-[#ece7ed] text-[#716977]`}
      >
        <CarFront size={28} aria-hidden="true" />
        <span className="text-[10px] font-semibold">Photo unavailable</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => setUnavailable(true)}
      className={`${className} object-contain`}
    />
  )
}
