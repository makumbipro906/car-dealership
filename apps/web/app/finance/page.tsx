import type { Metadata } from "next"
import { ArrowRight, Banknote, CheckCircle2, CreditCard, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { WhatsAppEnquiryForm } from "@/components/whatsapp-enquiry-form"
import { FinanceEstimator } from "@/components/finance-estimator"

export const metadata: Metadata = {
  title: "Car finance & monthly payment estimates",
  description:
    "Understand car finance in Uganda: deposit, term, interest and total repayment. Use the illustrative calculator and ask the finance desk about options.",
  alternates: { canonical: "/finance" },
}

export default function FinancePage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section className="bg-[#171219] px-5 py-16 text-white sm:py-20 lg:px-8">
        <div className="mx-auto max-w-[1280px]">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#dbaedb]">Finance & payment conversations</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-7xl">Understand the full cost before you sign.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/70">Ask about financing and payment arrangements for your next car. The estimate below uses only assumptions you enter; this page does not connect to a lender or approve credit.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1100px] gap-8 px-5 py-12 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
        <aside>
          <h2 className="font-serif text-3xl">Questions worth asking</h2>
          <div className="mt-6 space-y-4">
            {[
              [Banknote, "Who provides the finance?", "Confirm the lender or finance provider and verify them independently."],
              [CreditCard, "What is the total repayment?", "Ask for the deposit, interest or fees, payment schedule and full amount payable in writing."],
              [ShieldCheck, "How should I pay?", "Bank transfer, MTN MoMo or Airtel Money arrangements depend on the seller. Verify account and recipient details before sending funds."],
              [CheckCircle2, "What happens before handover?", "Agree the inspection, ownership documents, payment confirmation and handover steps in writing."],
            ].map(([Icon, title, copy]) => {
              const QuestionIcon = Icon as typeof Banknote
              return <article key={title as string} className="flex gap-4 rounded-xl border border-[#e2d9e5] bg-white p-5"><QuestionIcon size={20} className="mt-1 shrink-0 text-[#824882]" /><div><h3 className="font-bold">{title as string}</h3><p className="mt-2 text-sm leading-6 text-[#716977]">{copy as string}</p></div></article>
            })}
          </div>
          <div className="mt-5 rounded-xl bg-[#eee5ef] p-5 text-sm leading-6 text-[#625b67]">
            <p className="font-bold text-[#171219]">No payment is taken here</p>
            <p className="mt-2">Do not send a deposit or share a PIN/OTP based on this website. Confirm the seller, payee and written terms through trusted channels.</p>
          </div>
          <Link href="/guides#payment" className="mt-6 inline-flex items-center gap-2 text-sm font-bold">Read the payment checklist <ArrowRight size={16} /></Link>
        </aside>
        <div>
          <FinanceEstimator />
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#824882]">Start a conversation</p>
            <h2 className="mt-2 font-serif text-3xl">Ask about finance options.</h2>
            <p className="mt-2 text-sm leading-6 text-[#716977]">Share only what you’re comfortable discussing. Your details are placed in an editable WhatsApp draft and are not saved here.</p>
          </div>
          <WhatsAppEnquiryForm kind="finance" />
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
