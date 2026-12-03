import Link from "next/link"
import { ChevronRight } from "lucide-react"

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumb,
  children,
}: {
  eyebrow: string
  title: React.ReactNode
  description?: string
  breadcrumb?: { label: string; href: string }
  children?: React.ReactNode
}) {
  return (
    <section className="bg-[#171219] px-5 py-14 text-white sm:py-20 lg:px-8">
      <div className="mx-auto max-w-[1280px]">
        {breadcrumb && (
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-white/55">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <Link href={breadcrumb.href} className="hover:text-white">{breadcrumb.label}</Link>
          </nav>
        )}
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#dbaedb]">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">{title}</h1>
        {description && <p className="mt-5 max-w-2xl text-base leading-7 text-white/70">{description}</p>}
        {children && <div className="mt-7">{children}</div>}
      </div>
    </section>
  )
}
