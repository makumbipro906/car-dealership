import { ArrowRight, BadgeCheck, Camera, MessageCircle, Wallet } from "lucide-react"
import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { WhatsAppEnquiryForm } from "@/components/whatsapp-enquiry-form"

export default function SellYourCarPage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section className="bg-[#171219] px-5 py-16 text-white sm:py-20 lg:px-8">
        <div className="mx-auto max-w-[1280px]">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#dbaedb]">Sell or trade in Uganda</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-7xl">Your next move starts here.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/70">Share the basics about your car and start a conversation about a valuation or trade-in. No instant price is calculated or promised.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1100px] gap-8 px-5 py-12 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
        <aside>
          <h2 className="font-serif text-3xl">What happens next?</h2>
          <div className="mt-6 space-y-5">
            {[
              [MessageCircle, "Tell us about the car", "Add the make, model, year and anything notable about its condition."],
              [Camera, "Share details directly", "Your information opens as a draft message. You can add photos in WhatsApp before sending."],
              [BadgeCheck, "Arrange an assessment", "Confirm any viewing, inspection and valuation steps directly with the recipient."],
              [Wallet, "Discuss the right deal", "Ask about selling or using your car as part-exchange toward another vehicle."],
            ].map(([Icon, title, copy], index) => {
              const StepIcon = Icon as typeof MessageCircle
              return <article key={title as string} className="flex gap-4"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#eee5ef] text-[#824882]"><StepIcon size={18} /></span><div><p className="text-xs font-bold uppercase tracking-[0.12em] text-[#824882]">Step {index + 1}</p><h3 className="mt-1 font-bold">{title as string}</h3><p className="mt-1 text-sm leading-6 text-[#716977]">{copy as string}</p></div></article>
            })}
          </div>
          <div className="mt-8 rounded-xl border border-[#e2d9e5] bg-white p-5 text-sm leading-6 text-[#625b67]">
            <p className="font-bold text-[#171219]">Keep your details safe</p>
            <p className="mt-2">Do not send original documents or pay a fee to request a valuation. Verify the recipient before sharing sensitive information.</p>
          </div>
          <Link href="/inventory" className="mt-6 inline-flex items-center gap-2 text-sm font-bold">Browse cars to trade up to <ArrowRight size={16} /></Link>
        </aside>
        <WhatsAppEnquiryForm kind="valuation" />
      </section>
      <SiteFooter />
    </main>
  )
}
