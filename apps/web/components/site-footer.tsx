import Link from "next/link"
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react"
import { dealership, fullAddress } from "@/lib/dealership"
import { whatsappHref } from "@/lib/contact"

const shopLinks = [
  { label: "Guided car finder", href: "/find-a-car" },
  { label: "All vehicles", href: "/inventory" },
  { label: "Request a vehicle", href: "/vehicle-sourcing" },
  { label: "Compare cars", href: "/compare" },
  { label: "Saved cars", href: "/saved-cars" },
  { label: "All buying tools", href: "/buying-tools" },
]

const planLinks = [
  { label: "Import tax calculator", href: "/import-tax-calculator" },
  { label: "All-in cost planner", href: "/buying-tools#cost-planner" },
  { label: "Finance options", href: "/finance" },
  { label: "Find cars near you", href: "/showrooms" },
  { label: "Vehicle research", href: "/vehicle-research" },
  { label: "Buying guides", href: "/guides" },
]

const sellLinks = [
  { label: "Sell or trade your car", href: "/sell-your-car" },
  { label: "Finance options", href: "/finance" },
  { label: "Servicing & repairs", href: "/service" },
  { label: "Warranty & aftercare", href: "/warranty" },
  { label: "How it works", href: "/services" },
]

const companyLinks = [
  { label: "About Orchid Motors", href: "/about" },
  { label: "Customer reviews", href: "/reviews" },
  { label: "Buying guides", href: "/guides" },
  { label: "Common questions", href: "/faq" },
  { label: "Contact & directions", href: "/contact" },
]

export function SiteFooter() {
  return (
    <footer className="bg-[#171219] text-white">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(5,1fr)] lg:px-8">
        <div>
          <Link href="/" className="font-serif text-2xl tracking-[0.12em]">
            ORCHID MOTORS
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/65">
            {dealership.description}
          </p>
          <div className="mt-5 space-y-3 text-sm text-white/75">
            <a
              href={dealership.phoneHref}
              className="flex items-start gap-2.5 hover:text-white"
            >
              <Phone
                size={15}
                className="mt-0.5 shrink-0 text-[#dbaedb]"
                aria-hidden="true"
              />{" "}
              {dealership.phone}
            </a>
            <a
              href={`mailto:${dealership.email}`}
              className="flex items-start gap-2.5 break-all hover:text-white"
            >
              <Mail
                size={15}
                className="mt-0.5 shrink-0 text-[#dbaedb]"
                aria-hidden="true"
              />{" "}
              {dealership.email}
            </a>
            <p className="flex items-start gap-2.5 text-white/65">
              <MapPin
                size={15}
                className="mt-0.5 shrink-0 text-[#dbaedb]"
                aria-hidden="true"
              />{" "}
              {fullAddress}
            </p>
            <p className="flex items-start gap-2.5 text-white/65">
              <Clock
                size={15}
                className="mt-0.5 shrink-0 text-[#dbaedb]"
                aria-hidden="true"
              />{" "}
              {dealership.hoursSummary}
            </p>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold tracking-[0.16em] text-[#dbaedb] uppercase">
            Shop
          </h2>
          <div className="mt-4 grid gap-3 text-sm text-white/75">
            {shopLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold tracking-[0.16em] text-[#dbaedb] uppercase">
            Plan &amp; research
          </h2>
          <div className="mt-4 grid gap-3 text-sm text-white/75">
            {planLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold tracking-[0.16em] text-[#dbaedb] uppercase">
            Sell &amp; own
          </h2>
          <div className="mt-4 grid gap-3 text-sm text-white/75">
            {sellLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold tracking-[0.16em] text-[#dbaedb] uppercase">
            Company
          </h2>
          <div className="mt-4 grid gap-3 text-sm text-white/75">
            {companyLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold tracking-[0.16em] text-[#dbaedb] uppercase">
            Talk to us
          </h2>
          <p className="mt-4 text-sm leading-6 text-white/65">
            Message the sales desk about a car, a trade-in or finance. We reply
            during showroom hours.
          </p>
          <a
            href={whatsappHref(
              `Hello ${dealership.name}, I have a question about buying, selling or servicing a car.`
            )}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-4 py-2.5 text-sm font-bold text-[#171219] transition hover:bg-[#ddaedb]"
          >
            <MessageCircle size={15} /> WhatsApp
          </a>
          <div className="mt-5 flex flex-wrap gap-3 text-xs text-white/60">
            {dealership.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                {social.label} <ArrowUpRight size={12} />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-5 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>
            © {new Date().getFullYear()} {dealership.name}. Some vehicles are
            illustrative samples, not live stock. Confirm availability and
            contact details with Orchid Motors.
          </p>
          <div className="flex flex-wrap gap-5">
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/cookies" className="hover:text-white">
              Cookies
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/sitemap.xml" className="hover:text-white">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
