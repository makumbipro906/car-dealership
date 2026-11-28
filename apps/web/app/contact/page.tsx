import { ArrowRight, MessageCircle, ShieldCheck } from "lucide-react"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { whatsappHref } from "@/lib/contact"

export default function ContactPage() {
  const message = whatsappHref("Hello, I have a question about a car, trade-in or finance options in Uganda.")

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section className="bg-[#171219] px-5 py-16 text-white sm:py-20 lg:px-8">
        <div className="mx-auto max-w-[1280px]">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#dbaedb]">Contact</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-7xl">Let’s talk cars.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/70">Start a message about a vehicle, trade-in or finance question. You choose the recipient before anything is sent.</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-[1000px] gap-8 px-5 py-14 md:grid-cols-[1fr_.8fr] lg:px-8">
        <div className="rounded-2xl border border-[#e2d9e5] bg-white p-6 sm:p-8">
          <MessageCircle size={26} className="text-[#824882]" />
          <h2 className="mt-5 font-serif text-3xl">Start on WhatsApp</h2>
          <p className="mt-3 text-sm leading-7 text-[#716977]">The button opens an editable message draft without a pre-filled phone number. Pick the right contact in WhatsApp, review your message and send it yourself.</p>
          <a href={message} target="_blank" rel="noreferrer" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white">Prepare a message <ArrowRight size={16} /></a>
        </div>
        <aside className="rounded-2xl bg-[#eee8ef] p-6 sm:p-8">
          <ShieldCheck size={24} className="text-[#824882]" />
          <h2 className="mt-5 font-serif text-2xl">A note on contact details</h2>
          <p className="mt-3 text-sm leading-7 text-[#625b67]">A verified dealership phone number, email address and showroom address have not been configured. We’ve left those details out rather than show placeholder contact information.</p>
          <p className="mt-4 text-sm leading-7 text-[#625b67]">Never send a payment, PIN or one-time code based only on an online listing. Verify the seller and payment details independently.</p>
        </aside>
      </section>
      <SiteFooter />
    </main>
  )
}
