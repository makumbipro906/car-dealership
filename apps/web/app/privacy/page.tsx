import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { dealership, fullAddress } from "@/lib/dealership"

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section className="mx-auto max-w-[800px] px-5 py-16 sm:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9e579e]">Your information</p>
        <h1 className="mt-3 font-serif text-5xl">Privacy</h1>
        <p className="mt-6 leading-8 text-[#716977]">This notice explains what {dealership.name} collects when you use this site, why, and what you can ask us to do with it. The data controller is {dealership.legalName}, {fullAddress}. Contact us on {dealership.phone} or at {dealership.email}.</p>

        <div className="mt-10 space-y-8 text-sm leading-7 text-[#625b67]">
          <section>
            <h2 className="font-bold text-[#171219]">Account information</h2>
            <p className="mt-2">Account sign-in is handled by Supabase Auth. The site does not store your password. We receive your email address and any profile details you provide, and we use them to operate your account, saved cars, saved searches and requests.</p>
          </section>
          <section>
            <h2 className="font-bold text-[#171219]">Sell or trade requests</h2>
            <p className="mt-2">When you submit a request, the site stores your account email, name, phone and WhatsApp number, vehicle details, any trade-in preference, and the photos you select. Requests are stored in Supabase PostgreSQL and photos in a private server-side directory. The owner and authorized Orchid Motors staff can access them. The seller form recompresses selected photos and removes embedded metadata before upload. Requests are not automatically published as vehicle listings.</p>
          </section>
          <section>
            <h2 className="font-bold text-[#171219]">Saved vehicles and requests</h2>
            <p className="mt-2">If you are signed in, saved vehicles, saved searches and viewing requests are associated with your account and stored in the dealership database.</p>
          </section>
          <section>
            <h2 className="font-bold text-[#171219]">Photos and sensitive information</h2>
            <p className="mt-2">Upload vehicle photos only. Do not upload identity documents, payment details, or other sensitive personal information. A submission is used to review and follow up on your sale or trade-in request.</p>
          </section>
          <section>
            <h2 className="font-bold text-[#171219]">Enquiries</h2>
            <p className="mt-2">Enquiry forms prepare a WhatsApp message addressed to the dealership. You review the message and choose whether to send it. WhatsApp then handles the message under its own privacy terms; the draft is not submitted to this site.</p>
          </section>
          <section>
            <h2 className="font-bold text-[#171219]">Location and nearby inventory</h2>
            <p className="mt-2">The locations page asks your browser for one position only when you select “Use my location”. Distance calculations happen in your browser. We do not send or store your coordinates, run background tracking, or create location history. You can deny permission and choose a district instead. The embedded Google map is optional and may set Google cookies.</p>
          </section>
          <section>
            <h2 className="font-bold text-[#171219]">Cookies and local storage</h2>
            <p className="mt-2">We use a sign-in cookie, local storage for saved cars and comparisons, and a theme preference. The contact and locations pages load a Google map, which may set Google cookies. See the <a href="/cookies" className="font-bold underline underline-offset-2">cookie notice</a> for the detail.</p>
          </section>
          <section>
            <h2 className="font-bold text-[#171219]">How long we keep it</h2>
            <p className="mt-2">Account and request records are kept while your account is active and for as long as needed to handle the sale, warranty or a legal obligation. Seller photos are kept with the request until the request is closed and the retention period ends. Ask us to delete data that we do not need to keep.</p>
          </section>
          <section>
            <h2 className="font-bold text-[#171219]">Your choices</h2>
            <p className="mt-2">You can ask to see, correct or delete the personal information we hold about you, and you can ask us to stop contacting you. Send the request from the email address on your account to <a href={`mailto:${dealership.email}`} className="font-bold underline underline-offset-2">{dealership.email}</a> so we can verify it.</p>
          </section>
          <section>
            <h2 className="font-bold text-[#171219]">Security</h2>
            <p className="mt-2">Access to seller requests is limited to authorised staff. No online system is completely secure: never send a payment, PIN, password or one-time code through a listing or an unsolicited message.</p>
          </section>
        </div>

        <p className="mt-10 text-xs leading-5 text-[#716977]">This notice is sample copy for a demonstration site. Have it reviewed against Uganda's Data Protection and Privacy Act and your actual data practices before launch.</p>
      </section>
      <SiteFooter />
    </main>
  )
}
