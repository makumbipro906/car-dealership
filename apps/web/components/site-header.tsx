"use client"

import {
  ChevronDown,
  Heart,
  Menu,
  MessageCircle,
  Phone,
  Search,
  UserRound,
  X,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { dealership } from "@/lib/dealership"
import {
  buyerToolGroups,
  mobileNavGroups,
  popularSearches,
  primaryNav,
} from "@/lib/site-navigation"
import { whatsappHref } from "@/lib/contact"
import { useFavorites } from "./favorites-provider"

const iconButtonClass =
  "relative grid size-9 place-items-center rounded-full border border-white/15 text-white/80 transition hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dbaedb] sm:size-10"

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const toolsRef = useRef<HTMLDivElement>(null)
  const { favoriteIds } = useFavorites()
  const savedCount = favoriteIds.size

  useEffect(() => {
    setOpen(false)
    setSearchOpen(false)
    setToolsOpen(false)
  }, [pathname])

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      setSearchOpen(false)
      setToolsOpen(false)
      setOpen(false)
    }

    function closeToolsOnOutsideClick(event: MouseEvent) {
      if (toolsOpen && !toolsRef.current?.contains(event.target as Node))
        setToolsOpen(false)
    }

    window.addEventListener("keydown", closeOnEscape)
    document.addEventListener("mousedown", closeToolsOnOutsideClick)
    return () => {
      window.removeEventListener("keydown", closeOnEscape)
      document.removeEventListener("mousedown", closeToolsOnOutsideClick)
    }
  }, [toolsOpen])

  function isActive(href: string) {
    const path = href.split("#")[0]
    return pathname === path || pathname.startsWith(`${path}/`)
  }

  return (
    <>
      <button
        type="button"
        className={`fixed inset-0 z-40 cursor-default bg-[#171219]/40 backdrop-blur-[2px] transition-[opacity,visibility] duration-300 ease-out motion-reduce:backdrop-blur-none motion-reduce:transition-none ${searchOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0"}`}
        onClick={() => setSearchOpen(false)}
        aria-hidden="true"
        inert={!searchOpen}
        tabIndex={-1}
      />
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#171219]/95 text-white backdrop-blur-md">
        <div className="hidden h-9 items-center border-b border-white/10 bg-[#101015] sm:flex">
          <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between px-5 lg:px-8">
            <div className="flex items-center gap-5 text-[11px] font-semibold text-white/65">
              <a href={dealership.phoneHref} className="flex items-center gap-1.5 hover:text-white">
                <Phone size={12} aria-hidden="true" /> {dealership.phone}
              </a>
              <a href={`mailto:${dealership.email}`} className="flex items-center gap-1.5 hover:text-white">
                <MessageCircle size={12} aria-hidden="true" /> {dealership.email}
              </a>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-bold">
              <Link href="/sell-your-car" className="text-[#e2bce2] hover:text-white">Sell your car</Link>
              <Link href="/profile" className="text-white/65 hover:text-white">My account</Link>
            </div>
          </div>
        </div>
        <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-5 lg:px-8">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 sm:gap-3"
            aria-label={`${dealership.name} home`}
          >
            <span className="hidden size-9 place-items-center rounded-full border border-[#c98bc9]/70 text-sm font-bold text-[#dbaedb] sm:grid">
              O
            </span>
            <span className="leading-none">
              <strong className="block font-serif text-lg tracking-[0.1em] sm:text-xl sm:tracking-[0.12em]">
                ORCHID
              </strong>
              <small className="mt-1 hidden text-[9px] tracking-[0.3em] text-white/55 sm:block">
                MOTORS · UGANDA
              </small>
            </span>
          </Link>

          <nav
            className="hidden items-center gap-5 xl:flex"
            aria-label="Primary navigation"
          >
            {primaryNav.map((item) => {
              const hasToolsMenu = item.href === "/buying-tools"
              if (hasToolsMenu) {
                return (
                  <div key={item.href} ref={toolsRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setToolsOpen((current) => !current)}
                      aria-expanded={toolsOpen}
                      aria-controls="buying-tools-menu"
                      className={`flex items-center gap-1 py-2 text-[13px] whitespace-nowrap transition hover:text-white ${isActive(item.href) || buyerToolGroups.some((group) => group.links.some((link) => isActive(link.href))) ? "font-semibold text-white" : "text-white/75"}`}
                    >
                      {item.label}
                      <ChevronDown
                        size={13}
                        className={`transition-transform ${toolsOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                    <div
                      id="buying-tools-menu"
                      inert={!toolsOpen}
                      className={`absolute top-[calc(100%+24px)] left-1/2 w-[680px] -translate-x-1/2 rounded-2xl border border-white/15 bg-[#211b23] p-6 shadow-2xl transition-[opacity,transform,visibility] duration-200 ${toolsOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}
                    >
                      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                        <div>
                          <p className="text-xs font-bold tracking-[0.16em] text-[#dbaedb] uppercase">
                            Buying tools
                          </p>
                          <p className="mt-1 text-sm text-white/60">
                            Everything you need to shortlist, cost and check a
                            car.
                          </p>
                        </div>
                        <Link
                          href="/buying-tools"
                          className="text-xs font-bold whitespace-nowrap text-white underline underline-offset-4"
                        >
                          View all tools
                        </Link>
                      </div>
                      <div className="mt-5 grid gap-6 sm:grid-cols-2">
                        {buyerToolGroups.map((group) => (
                          <div key={group.title}>
                            <h2 className="text-xs font-bold tracking-[0.12em] text-white/45 uppercase">
                              {group.title}
                            </h2>
                            <div className="mt-3 grid gap-2">
                              {group.links.map((link) => (
                                <Link
                                  key={link.href}
                                  href={link.href}
                                  onClick={() => setToolsOpen(false)}
                                  className="rounded-lg p-2 transition hover:bg-white/5"
                                >
                                  <span className="text-sm font-bold text-white">
                                    {link.label}
                                  </span>
                                  {link.description && (
                                    <span className="mt-1 block text-xs leading-5 text-white/55">
                                      {link.description}
                                    </span>
                                  )}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`relative py-2 text-[13px] whitespace-nowrap transition hover:text-white ${isActive(item.href) ? "font-semibold text-white" : "text-white/75"}`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <a
              href={dealership.phoneHref}
              className="hidden items-center gap-2 text-xs font-semibold whitespace-nowrap text-white/80 transition hover:text-white 2xl:flex"
            >
              <Phone size={15} aria-hidden="true" /> {dealership.phone}
            </a>
            <Link
              href="/saved-cars"
              aria-label={`Saved cars${savedCount ? ` (${savedCount})` : ""}`}
              title="Saved cars"
              className={iconButtonClass}
            >
              <Heart size={17} aria-hidden="true" />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 grid min-w-4 place-items-center rounded-full bg-[#c98bc9] px-1 text-[10px] font-bold text-[#171219]">
                  {savedCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                setToolsOpen(false)
                setSearchOpen((isOpen) => !isOpen)
              }}
              className={iconButtonClass}
              aria-label={searchOpen ? "Close search" : "Open search"}
              aria-expanded={searchOpen}
              aria-controls="site-search-panel"
            >
              <Search
                size={17}
                aria-hidden="true"
                className={`absolute transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${searchOpen ? "scale-75 rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100"}`}
              />
              <X
                size={19}
                aria-hidden="true"
                className={`absolute transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${searchOpen ? "scale-100 rotate-0 opacity-100" : "scale-75 -rotate-90 opacity-0"}`}
              />
            </button>
            <Link
              href="/profile"
              aria-label="Account and requests"
              title="Account"
              className={iconButtonClass}
            >
              <UserRound size={18} aria-hidden="true" />
            </Link>
            <a
              href={whatsappHref(
                `Hello ${dealership.name}, I would like to enquire about a vehicle.`
              )}
              target="_blank"
              rel="noreferrer"
              className="ml-1 hidden items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-semibold text-[#171219] transition hover:bg-[#ddaedb] 2xl:flex"
            >
              <MessageCircle size={16} aria-hidden="true" /> WhatsApp
            </a>
            <button
              type="button"
              className={`${iconButtonClass} xl:hidden`}
              onClick={() => {
                setSearchOpen(false)
                setToolsOpen(false)
                setOpen(!open)
              }}
              aria-label="Toggle navigation"
              aria-expanded={open}
              aria-controls="mobile-navigation"
            >
              {open ? (
                <X size={20} aria-hidden="true" />
              ) : (
                <Menu size={20} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div
          id="site-search-panel"
          aria-hidden={!searchOpen}
          inert={!searchOpen}
          className={`absolute inset-x-0 top-full origin-top border-t border-white/10 bg-[#171219] shadow-2xl transition-[opacity,transform,visibility] duration-300 ease-out motion-reduce:transition-none ${searchOpen ? "visible translate-y-0 scale-y-100 opacity-100" : "pointer-events-none invisible -translate-y-2 scale-y-[0.98] opacity-0"}`}
        >
          <form
            action="/inventory"
            method="get"
            role="search"
            className="mx-auto max-w-[900px] px-5 py-6 lg:px-8"
          >
            <div className="flex items-center gap-4">
              <Search
                size={20}
                aria-hidden="true"
                className="shrink-0 text-[#dbaedb]"
              />
              <label htmlFor="header-inventory-search" className="sr-only">
                Search vehicles
              </label>
              <input
                id="header-inventory-search"
                type="search"
                name="q"
                placeholder="Search by make, model or trim — e.g. Prado, Harrier, X5"
                autoComplete="off"
                className="min-w-0 flex-1 border-0 border-b border-white/25 bg-transparent py-3 text-base text-white outline-none placeholder:text-white/45 focus:border-[#dbaedb] sm:text-lg"
              />
              <button
                type="submit"
                className="hidden rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219] sm:block"
              >
                Search
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 pl-0 text-xs text-white/50 sm:pl-8">
              <span>Popular:</span>
              {popularSearches.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  className="rounded-full border border-white/15 px-3 py-1.5 text-white/70 transition hover:border-[#c98bc9] hover:text-white"
                >
                  {label}
                </Link>
              ))}
            </div>
          </form>
        </div>

        {open && (
          <div
            id="mobile-navigation"
            className="max-h-[calc(100vh-76px)] overflow-y-auto border-t border-white/10 bg-[#171219] px-5 pb-8 xl:hidden"
          >
            <nav
              className="mx-auto grid max-w-[1400px] gap-7 py-6 sm:grid-cols-2"
              aria-label="Grouped navigation"
            >
              {mobileNavGroups.map((group) => (
                <div key={group.title}>
                  <h2 className="text-xs font-bold tracking-[0.16em] text-[#dbaedb] uppercase">
                    {group.title}
                  </h2>
                  <div className="mt-2">
                    {group.links.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActive(item.href) ? "page" : undefined}
                        className={`flex min-h-11 items-center justify-between gap-3 border-b border-white/10 py-3 text-sm ${isActive(item.href) ? "font-semibold text-white" : "text-white/80"}`}
                      >
                        {item.label}
                        {isActive(item.href) && (
                          <span
                            className="size-1.5 rounded-full bg-[#c98bc9]"
                            aria-hidden="true"
                          />
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
            <div className="mx-auto mt-2 max-w-[1400px] rounded-2xl border border-white/15 p-5">
              <p className="text-xs font-bold tracking-[0.16em] text-[#dbaedb] uppercase">
                Visit or call
              </p>
              <p className="mt-3 text-sm leading-6 text-white/75">
                {dealership.address.street}, {dealership.address.area}
                <br />
                {dealership.address.city}, {dealership.address.country}
              </p>
              <p className="mt-2 text-xs text-white/55">
                {dealership.hoursSummary}
              </p>
              <div className="mt-4 grid gap-2">
                <a
                  href={dealership.phoneHref}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-white"
                >
                  <Phone size={16} aria-hidden="true" /> {dealership.phone}
                </a>
                <a
                  href={`mailto:${dealership.email}`}
                  className="text-sm font-semibold text-white/85"
                >
                  {dealership.email}
                </a>
              </div>
              <a
                href={whatsappHref(
                  `Hello ${dealership.name}, I would like to enquire about a vehicle.`
                )}
                target="_blank"
                rel="noreferrer"
                className="mt-5 block rounded-full bg-[#c98bc9] px-5 py-3 text-center text-sm font-semibold text-[#171219]"
              >
                Start a WhatsApp enquiry
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  )
}
