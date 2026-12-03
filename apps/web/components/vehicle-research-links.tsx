"use client"

import {
  ArrowUpRight,
  BookOpenCheck,
  CarFront,
  Globe2,
  ReceiptText,
} from "lucide-react"
import { useMemo, useState } from "react"

export type ResearchVehicle = {
  brand?: string
  title: string
}

function slug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function carwowVehicleUrl(brand: string, model = "") {
  const make = slug(brand)
  const modelSlug = slug(model)
  if (!make) return "https://www.carwow.co.uk/"
  if (!modelSlug) return `https://www.carwow.co.uk/${make}/used`
  return `https://www.carwow.co.uk/${make}/${modelSlug}/used`
}

export function VehicleResearchLinks({ brand, title }: ResearchVehicle) {
  const model =
    brand && title.toLowerCase().startsWith(brand.toLowerCase())
      ? title.slice(brand.length).trim()
      : title
  const links = [
    {
      label: `${brand || "Car"} on Carwow`,
      href: carwowVehicleUrl(brand ?? ""),
      description:
        "UK specifications, owner reviews and market context. UK prices are not Uganda landed costs.",
      icon: Globe2,
    },
    {
      label: "URA vehicle value guide",
      href: "https://ura.go.ug/en/motor-vehicle-value-guide/",
      description:
        "Official valuation context for customs and transfer checks.",
      icon: ReceiptText,
    },
    {
      label: "Uganda marketplace comparisons",
      href: "https://jiji.ug/cars",
      description:
        "Compare local asking prices for the same year, mileage and specification.",
      icon: CarFront,
    },
  ]

  return (
    <section
      className="rounded-2xl border border-[#e2d9e5] bg-white p-5 sm:p-7"
      aria-labelledby="vehicle-research-heading"
    >
      <p className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#824882] uppercase">
        <BookOpenCheck size={15} aria-hidden="true" /> Independent research
      </p>
      <h2 id="vehicle-research-heading" className="mt-2 font-serif text-3xl">
        Look beyond the listing.
      </h2>
      <p className="mt-2 text-sm leading-6 text-[#716977]">
        Compare the {model || title} specification, owner feedback and local
        asking prices. External sites have their own terms, sellers and
        verification standards.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {links.map((link) => {
          const Icon = link.icon
          return (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="group rounded-xl border border-[#e2d9e5] p-4 transition hover:border-[#c98bc9] hover:bg-[#fbf7fb]"
            >
              <Icon size={19} className="text-[#824882]" aria-hidden="true" />
              <span className="mt-3 flex items-center gap-1.5 text-sm font-bold">
                {link.label}
                <ArrowUpRight
                  size={13}
                  className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-1.5 block text-xs leading-5 text-[#716977]">
                {link.description}
              </span>
            </a>
          )
        })}
      </div>
    </section>
  )
}

export function ResearchLinkBuilder() {
  const [brand, setBrand] = useState("")
  const [model, setModel] = useState("")
  const carwowUrl = useMemo(
    () => carwowVehicleUrl(brand, model),
    [brand, model]
  )
  const hasMake = slug(brand).length > 0
  const hasModel = hasMake && slug(model).length > 0

  return (
    <section
      className="rounded-2xl border border-[#e2d9e5] bg-white p-5 sm:p-7"
      aria-labelledby="research-link-builder-heading"
    >
      <p className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#824882] uppercase">
        <Globe2 size={15} aria-hidden="true" /> Carwow research link
      </p>
      <h2
        id="research-link-builder-heading"
        className="mt-2 font-serif text-3xl"
      >
        Build a safe model-research link.
      </h2>
      <p className="mt-2 text-sm leading-6 text-[#716977]">
        Enter a make and model to create a Carwow UK link in your browser. No
        search is sent to our server. Carwow may not have a page for every model
        or market-specific name.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-bold text-[#625b67]">
          Make
          <input
            value={brand}
            onChange={(event) => setBrand(event.currentTarget.value)}
            type="text"
            autoComplete="off"
            maxLength={50}
            placeholder="e.g. Toyota"
            className="mt-2 min-h-11 w-full rounded-lg border border-[#ded5e1] px-3 text-sm text-[#171219] outline-[#c98bc9]"
          />
        </label>
        <label className="text-xs font-bold text-[#625b67]">
          Model (optional)
          <input
            value={model}
            onChange={(event) => setModel(event.currentTarget.value)}
            type="text"
            autoComplete="off"
            maxLength={60}
            placeholder="e.g. Land Cruiser"
            className="mt-2 min-h-11 w-full rounded-lg border border-[#ded5e1] px-3 text-sm text-[#171219] outline-[#c98bc9]"
          />
        </label>
      </div>
      {hasMake ? (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-[#f6f3f7] p-4">
          <a
            href={carwowUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white transition hover:bg-[#6f3a70]"
          >
            Open {hasModel ? `${brand.trim()} ${model.trim()}` : brand.trim()}{" "}
            on Carwow <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <span className="text-[11px] break-all text-[#716977]">
            {carwowUrl}
          </span>
        </div>
      ) : (
        <p className="mt-4 text-xs text-[#716977]">
          Enter a make to enable the research link.
        </p>
      )}
    </section>
  )
}
