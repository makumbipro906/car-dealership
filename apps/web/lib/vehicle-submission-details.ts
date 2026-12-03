export const vehicleSubmissionChoices = {
  bodyType: [
    "SUV",
    "Sedan",
    "Hatchback",
    "Station wagon",
    "Pickup",
    "Van / MPV",
    "Bus",
    "Truck",
    "Other",
  ],
  condition: ["Brand new", "Foreign used", "Locally used"],
  fuel: ["Petrol", "Diesel", "Hybrid", "Electric", "Other", "Not sure"],
  transmission: ["Automatic", "Manual", "CVT", "Other", "Not sure"],
  drivetrain: ["2WD", "FWD", "RWD", "4WD", "AWD", "Not sure"],
  registrationStatus: ["Registered", "Unregistered", "Not sure"],
  serviceHistory: [
    "Full service history",
    "Partial service history",
    "No service records",
    "Not sure",
  ],
  accidentHistory: [
    "No known accident or damage",
    "Repaired damage",
    "Unrepaired damage",
    "Not sure",
  ],
  financeStatus: [
    "No outstanding finance",
    "Finance outstanding",
    "Not sure",
  ],
} as const

type ChoiceKey = keyof typeof vehicleSubmissionChoices

export type VehicleSubmissionDetails = {
  [Key in ChoiceKey]: (typeof vehicleSubmissionChoices)[Key][number] | ""
} & {
  exteriorColor: string
  location: string
  sellerAuthorized: boolean
}

export const emptyVehicleSubmissionDetails: VehicleSubmissionDetails = {
  bodyType: "",
  condition: "",
  fuel: "",
  transmission: "",
  drivetrain: "",
  registrationStatus: "",
  serviceHistory: "",
  accidentHistory: "",
  financeStatus: "",
  exteriorColor: "",
  location: "",
  sellerAuthorized: false,
}

export function isVehicleSubmissionDetails(
  value: unknown
): value is VehicleSubmissionDetails {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const details = value as Record<string, unknown>

  const validChoices = (
    Object.keys(vehicleSubmissionChoices) as ChoiceKey[]
  ).every((key) => {
    const selected = details[key]
    return (
      typeof selected === "string" &&
      selected.length > 0 &&
      vehicleSubmissionChoices[key].some((choice) => choice === selected)
    )
  })

  return (
    validChoices &&
    typeof details.exteriorColor === "string" &&
    details.exteriorColor.length <= 60 &&
    typeof details.location === "string" &&
    details.location.trim().length > 0 &&
    details.location.length <= 120 &&
    details.sellerAuthorized === true
  )
}
