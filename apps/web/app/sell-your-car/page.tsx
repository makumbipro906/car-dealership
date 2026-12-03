import type { Metadata } from "next"
import { ArrowRight, BadgeCheck, Camera, CheckCircle2, MessageCircle, Wallet } from "lucide-react"
import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { WhatsAppEnquiryForm } from "@/components/whatsapp-enquiry-form"
import { VehicleSubmissionForm } from "@/components/vehicle-submission-form"
import { getAuthenticatedUser } from "@/lib/authz"
import { getSupabaseEnvironment } from "@/lib/supabase/environment"

export const metadata: Metadata = {
  title: "Sell your car with Orchid Motors",
  description:
    "Send Orchid Motors your car details for a private sale or trade-in appraisal in Kampala. Share photos securely or contact our team on WhatsApp.",
  alternates: { canonical: "/sell-your-car" },
}

export default async function SellYourCarPage() {
  const environment = getSupabaseEnvironment()
  const user = await getAuthenticatedUser()

  const fullName = user && typeof user.user_metadata.full_name === "string" ? user.user_metadata.full_name : ""
  const phone = user && typeof user.user_metadata.phone === "string" ? user.user_metadata.phone : ""

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section className="bg-[#171219] px-5 py-16 text-white sm:py-20 lg:px-8">
        <div className="mx-auto max-w-[1280px]">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#dbaedb]">Sell or trade with Orchid Motors</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-7xl">Let Orchid Motors help with your next move.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/70">Share your car details for a private appraisal. Our team will review your request and contact you to discuss an outright sale or trade-in. Nothing is listed publicly without review.</p>
          <Link href="#whatsapp-appraisal" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219] transition hover:bg-[#ddaedb]">
            <MessageCircle size={16} aria-hidden="true" />
            Get started on WhatsApp — no account needed
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1100px] gap-8 px-5 py-12 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
        <aside>
          <h2 className="font-serif text-3xl">How it works</h2>
          <div className="mt-6 space-y-5">
            {[
              [MessageCircle, "Choose how to start", "Use the account form to upload photos, or send an enquiry on WhatsApp without creating an account."],
              [Camera, "Share the details that shape an appraisal", "Tell us the car's condition, mileage, service history, location and what you hope to get."],
              [BadgeCheck, "Our team reviews your request", "We’ll contact you using the phone, WhatsApp and email you provide."],
              [Wallet, "Discuss the next steps", "A valuation, sale or trade-in is agreed directly; submitting a request does not publish an automatic listing."],
            ].map(([Icon, title, copy], index) => {
              const StepIcon = Icon as typeof MessageCircle
              return <article key={title as string} className="flex gap-4"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#eee5ef] text-[#824882]"><StepIcon size={18} /></span><div><p className="text-xs font-bold uppercase tracking-[0.12em] text-[#824882]">Step {index + 1}</p><h3 className="mt-1 font-bold">{title as string}</h3><p className="mt-1 text-sm leading-6 text-[#716977]">{copy as string}</p></div></article>
            })}
          </div>
          <div className="mt-8 rounded-xl border border-[#e2d9e5] bg-white p-5 text-sm leading-6 text-[#625b67]">
            <p className="font-bold text-[#171219]">Keep your details safe</p>
            <p className="mt-2">Your request and photos remain private while reviewed. Do not send original documents or pay a fee to request a valuation.</p>
          </div>
          <Link href="/inventory" className="mt-6 inline-flex items-center gap-2 text-sm font-bold">Browse cars to trade up to <ArrowRight size={16} /></Link>
        </aside>

        {!environment ? (
          <section className="self-start rounded-2xl border border-[#e2d9e5] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-serif text-3xl">Account setup is needed</h2>
            <p className="mt-3 text-sm leading-6 text-[#716977]">To upload photos privately, configure Supabase Auth and the server’s durable private-photo storage. You can still send an enquiry on WhatsApp without an account.</p>
            <p className="mt-4 text-xs leading-5 text-[#716977]">Set the Supabase URL and publishable key in <code>apps/web/.env.local</code>, then apply the vehicle-submission migration described in the project README.</p>
            <Link href="/profile" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white">Go to your account <ArrowRight size={16} /></Link>
          </section>
        ) : !user ? (
          <section className="self-start rounded-2xl border border-[#e2d9e5] bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#824882]">Account required</p>
            <h2 className="mt-3 font-serif text-3xl">Sign in to start your request.</h2>
            <p className="mt-3 text-sm leading-6 text-[#716977]">Create an account to submit photos and keep your phone, WhatsApp and email connected to your vehicle request. We’ll bring you back here after sign-in.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={{ pathname: "/profile", query: { next: "/sell-your-car" } }} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white">Sign in <ArrowRight size={16} /></Link>
              <Link href={{ pathname: "/profile", query: { mode: "sign-up", next: "/sell-your-car" } }} className="inline-flex min-h-11 items-center rounded-full border border-[#d4cad7] px-5 text-sm font-bold">Create account</Link>
            </div>
          </section>
        ) : user.email ? (
          <VehicleSubmissionForm userEmail={user.email} initialName={fullName} initialPhone={phone} />
        ) : (
          <section className="self-start rounded-2xl border border-[#e2d9e5] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-serif text-3xl">Add an email to your account.</h2>
            <p className="mt-3 text-sm leading-6 text-[#716977]">A contact email is required with every vehicle request. Sign out and use an email-based account before continuing.</p>
          </section>
        )}
      </section>

      <section id="whatsapp-appraisal" className="bg-white py-14" aria-labelledby="what-to-prepare">
        <div className="mx-auto grid max-w-[1100px] gap-10 px-5 lg:grid-cols-[.9fr_1.1fr] lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9e579e]">Before you send it</p>
            <h2 id="what-to-prepare" className="mt-2 font-serif text-4xl">What makes an appraisal faster.</h2>
            <p className="mt-3 text-sm leading-7 text-[#716977]">These details help our team understand the car and prepare a useful follow-up. Share what you know; you do not need to send original documents.</p>
            <ul className="mt-5 space-y-3">
              {[
                "Registration status and confirmation that you own the car or are authorized to arrange the sale",
                "Service history and any recent repair invoices",
                "Photos: front and rear angles, both sides, cabin, dashboard/odometer, engine and any damage",
                "Mileage, condition, fuel, transmission, drivetrain and viewing location",
                "Known faults, warning lights, repairs or accident history",
                "Any outstanding finance on the car",
                "What you are hoping to get, and whether you want a straight sale or a trade-in",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-[#625b67]"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /> {item}</li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl bg-[#f6f3f7] p-4 text-xs leading-5 text-[#716977]">No fee is charged to request a valuation. Do not send original documents or pay anyone to appraise your car.</p>
          </div>
          <div>
            <h2 className="font-serif text-3xl">No account? Send it on WhatsApp.</h2>
            <p className="mt-2 text-sm leading-6 text-[#716977]">If you would rather not create an account, prepare the same details as a WhatsApp message. The team will reply with the next step.</p>
            <div className="mt-5"><WhatsAppEnquiryForm kind="valuation" /></div>
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
