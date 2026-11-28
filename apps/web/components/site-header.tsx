"use client"

import { Menu, MessageCircle, Search, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { whatsappHref } from "@/lib/contact"

export function SiteHeader() {
  const [open, setOpen] = useState(false)

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#171219]/90 text-white backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Orchid Motors home">
          <span className="grid size-9 place-items-center rounded-full border border-[#c98bc9]/70 text-sm font-bold text-[#dbaedb]">O</span>
          <span className="leading-none">
            <strong className="block font-serif text-xl tracking-[0.12em]">ORCHID</strong>
            <small className="mt-1 block text-[9px] tracking-[0.38em] text-white/55">MOTORS · UGANDA</small>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          <Link className="text-sm text-white/75 transition hover:text-white" href="/inventory">Buy a car</Link>
          <Link className="text-sm text-white/75 transition hover:text-white" href="/sell-your-car">Sell or trade</Link>
          <Link className="text-sm text-white/75 transition hover:text-white" href="/finance">Finance</Link>
          <Link className="text-sm text-white/75 transition hover:text-white" href="/guides">Guides</Link>
          <Link className="text-sm text-white/75 transition hover:text-white" href="/services">How it works</Link>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/inventory" className="grid size-10 place-items-center rounded-full border border-white/15 text-white/80" aria-label="Search inventory">
            <Search size={16} />
          </Link>
          <a href={whatsappHref("Hello, I would like to enquire about a vehicle in Uganda.")} target="_blank" rel="noreferrer" className="ml-2 inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-semibold text-[#171219] transition hover:bg-[#ddaedb]">
            <MessageCircle size={16} /> WhatsApp
          </a>
        </div>

        <button type="button" className="grid size-11 place-items-center rounded-full border border-white/15 lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-[#171219] px-5 pb-6 lg:hidden">
          <nav className="mx-auto flex max-w-[1400px] flex-col py-3" aria-label="Mobile navigation">
            {[
              { label: "Buy a car", href: "/inventory" },
              { label: "Sell or trade", href: "/sell-your-car" },
              { label: "Finance", href: "/finance" },
              { label: "Uganda car guides", href: "/guides" },
              { label: "How it works", href: "/services" },
              { label: "About & contact", href: "/about" },
            ].map((item) => (
              <Link key={item.label} href={item.href} onClick={() => setOpen(false)} className="border-b border-white/8 py-4 text-base text-white/85">
                {item.label}
              </Link>
            ))}
            <a href={whatsappHref("Hello, I would like to enquire about a vehicle in Uganda.")} target="_blank" rel="noreferrer" className="mt-5 rounded-full bg-[#c98bc9] px-5 py-3 text-center text-sm font-semibold text-[#171219]">
              Start a WhatsApp enquiry
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}
