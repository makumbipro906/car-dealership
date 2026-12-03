export type Review = {
  id: number
  name: string
  location: string
  vehicle: string
  rating: number
  title: string
  body: string
  date: string
  sample: boolean
}

export const reviews: Review[] = []

export const verifiedReviews = reviews.filter((review) => !review.sample)

export const reviewSummary = {
  average: verifiedReviews.length
    ? verifiedReviews.reduce((total, review) => total + review.rating, 0) /
      verifiedReviews.length
    : 0,
  count: verifiedReviews.length,
}

export type Faq = { question: string; answer: string; topic: string }

export const faqs: Faq[] = [
  {
    topic: "Buying",
    question: "Are the cars on this site physically in stock?",
    answer:
      "The listings shown here are sample records used to demonstrate the catalogue. In production, every car marked available is on the forecourt or in transit, and the sales desk confirms the current status before you travel. Always confirm availability before making a journey.",
  },
  {
    topic: "Buying",
    question: "Can I view and test drive a car before buying?",
    answer:
      "Yes. Request a viewing or test drive from the vehicle page, call the showroom or send a WhatsApp message. Bring your driving licence for a test drive. Viewings are by appointment during showroom hours so the car is ready when you arrive.",
  },
  {
    topic: "Condition",
    question: "What checks are carried out on a used car?",
    answer:
      "Retail cars go through a multi-point inspection covering engine, transmission, brakes, suspension, tyres, electrical systems, bodywork and interior. You can ask to see the inspection findings and arrange your own independent mechanic to inspect the car before you commit.",
  },
  {
    topic: "Condition",
    question: "Can I see the service history and import documents?",
    answer:
      "Ask the sales desk for the service records, import documents and registration details for the specific car. Where a document is unavailable, we will tell you rather than claim a full history. You are welcome to verify the details independently.",
  },
  {
    topic: "Money",
    question: "How do I pay for a car?",
    answer:
      "Payment is arranged directly with the dealership after the price and terms are agreed in writing. Never send money to an account you have not verified with the showroom in person or through the published phone number.",
  },
  {
    topic: "Money",
    question: "Do you offer finance?",
    answer:
      "The finance desk can introduce you to finance partners and explain deposit, term, interest and total repayment. Any estimate on this site is illustrative only and is not a loan offer or approval. Approval depends on the lender's assessment.",
  },
  {
    topic: "Trade-in",
    question: "Can I part-exchange my current car?",
    answer:
      "Yes. Submit your car's details and photos through the sell or trade page, or bring it to the showroom for an appraisal. An indicative valuation is not a binding offer until the car has been inspected and the paperwork checked.",
  },
  {
    topic: "Ownership",
    question: "What warranty comes with a car?",
    answer:
      "Warranty cover depends on the individual car, its age and mileage. The sales desk will give you the warranty terms in writing before purchase, including what is covered, the claim limit and how to make a claim. Extended cover may be available on selected cars.",
  },
  {
    topic: "Ownership",
    question: "Do you handle the logbook transfer and number plates?",
    answer:
      "Yes, handover support can include logbook transfer paperwork, number plates and delivery within Kampala. Ask for the exact handover checklist and any statutory fees before you agree the final price.",
  },
  {
    topic: "Ownership",
    question: "Can you service my car after I buy it?",
    answer:
      "Yes. The workshop handles routine servicing, diagnostics, brakes, tyres and pre-trip checks. Book online or by phone and you will get a written quote before work starts.",
  },
  {
    topic: "Selling",
    question: "How long does a sale or trade-in take?",
    answer:
      "Submit your details and photos and the team will review them, usually within one working day. If the car is a fit for stock, the next step is an inspection and a written offer. You are free to accept or decline.",
  },
  {
    topic: "Servicing",
    question: "Do I need an appointment for servicing?",
    answer:
      "Yes, booking keeps waiting time down. Send a service request with your preferred date and the vehicle details, and the workshop will confirm the slot and an estimate.",
  },
]

export type ServicePackage = {
  name: string
  summary: string
  includes: string[]
  bestFor: string
}

export const servicePackages: ServicePackage[] = [
  {
    name: "Interim service",
    summary: "Oil and filter change plus a safety check for cars on a shorter service cycle.",
    includes: ["Engine oil and filter", "Fluid top-ups", "Brake and tyre check", "Battery test", "Written health report"],
    bestFor: "Cars covering low mileage or between major services",
  },
  {
    name: "Full service",
    summary: "A deeper service that follows the manufacturer schedule for your model.",
    includes: ["Oil and filters", "Air and cabin filters", "Brake inspection", "Suspension check", "Diagnostic scan", "Road test"],
    bestFor: "Annual servicing and pre-trip preparation",
  },
  {
    name: "Pre-purchase inspection",
    summary: "An independent check for a car you are about to buy, from us or elsewhere.",
    includes: ["Body and paint check", "Engine and transmission", "Underbody inspection", "Diagnostic scan", "Photo report"],
    bestFor: "Buyers who want a second opinion before paying",
  },
  {
    name: "Diagnostics",
    summary: "Fault-finding for warning lights, starting problems and drivability issues.",
    includes: ["OBD scan", "Live data review", "Visual inspection", "Fault report", "Repair quote"],
    bestFor: "Unexplained warning lights or performance changes",
  },
]

export const ownershipSteps = [
  { title: "Book", description: "Tell us the car, the service you need and a date that works." },
  { title: "Approve", description: "You get a written estimate before any work begins." },
  { title: "Work", description: "Technicians carry out the job and record what was found." },
  { title: "Collect", description: "Collect the car with an itemised invoice and next-service reminder." },
]
