import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { whatsappHref } from "@/lib/contact"

export function SiteFooter() {
  return (
    <footer className="bg-[#171219] text-white">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-8">
        <div>
          <Link href="/" className="font-serif text-2xl tracking-[0.12em]">ORCHID MOTORS</Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/65">A more informed way to buy, sell or trade a car in Uganda.</p>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#dbaedb]">Shop</h2>
          <div className="mt-4 grid gap-3 text-sm text-white/75">
            <Link href="/inventory">Browse cars</Link>
            <Link href="/sell-your-car">Sell or trade</Link>
            <Link href="/finance">Finance options</Link>
          </div>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#dbaedb]">Helpful links</h2>
          <div className="mt-4 grid gap-3 text-sm text-white/75">
            <Link href="/guides">Uganda car guides</Link>
            <Link href="/services">How it works</Link>
            <Link href="/about">About Orchid Motors</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#dbaedb]">Talk it through</h2>
          <p className="mt-4 text-sm leading-6 text-white/65">Start a WhatsApp message and choose who to send it to. No number is assumed here.</p>
          <a
            href={whatsappHref("Hello, I have a question about buying or selling a car in Uganda.")}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-white"
          >
            Start an enquiry <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-5 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} Orchid Motors. Vehicle listings and contact details should be confirmed before purchase.</p>
          <div className="flex gap-5"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div>
        </div>
      </div>
    </footer>
  )
}
