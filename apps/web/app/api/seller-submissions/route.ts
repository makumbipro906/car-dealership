import { randomUUID } from "node:crypto"
import { mkdir, rm, unlink, writeFile } from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/authz"
import { getPrivateUploadsPath } from "@/lib/database"
import sql from "@/lib/postgres"
import { isVehicleSubmissionDetails } from "@/lib/vehicle-submission-details"

export const runtime = "nodejs"

const maxPhotos = 10
const maxPhotoSize = 8 * 1024 * 1024
const maxTotalPhotoSize = 20 * 1024 * 1024
const supportedTypes = new Set(["image/jpeg", "image/png", "image/webp"])

function isValidImage(type: string, bytes: Buffer) {
  if (type === "image/jpeg") return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (type === "image/png") return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  if (type === "image/webp") return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP"
  return false
}

function field(form: FormData, name: string) {
  const value = form.get(name)
  return typeof value === "string" ? value.trim() : ""
}

export async function GET() {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in is required." }, { status: 401 })
  const submissions = await sql`
    SELECT id, intent, status, make, model, year, asking_price_ugx,
      offer_price_ugx, seller_message, vehicle_details, created_at, updated_at
    FROM vehicle_submissions WHERE owner_id = ${user.id} ORDER BY created_at DESC
  `
  return NextResponse.json({ submissions })
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in is required." }, { status: 401 })
  if (!user.email) return NextResponse.json({ error: "Your account must have an email address." }, { status: 400 })

  const form = await request.formData()
  const intent = field(form, "intent")
  const fullName = field(form, "fullName")
  const make = field(form, "make")
  const model = field(form, "model")
  const year = Number(field(form, "year"))
  const mileageText = field(form, "mileageKm")
  const priceText = field(form, "askingPrice")
  const mileage = mileageText ? Number(mileageText) : null
  const askingPrice = priceText ? Number(priceText) : null
  const conditionNotes = field(form, "conditionNotes")
  const desiredVehicle = field(form, "desiredVehicle")
  const contactPhone = field(form, "contactPhone")
  const whatsappPhone = field(form, "whatsappPhone") || contactPhone
  const photoUseConsent = form.get("photoUseConsent") === "yes"
  let vehicleDetails: unknown
  try {
    vehicleDetails = JSON.parse(field(form, "vehicleDetails"))
  } catch {
    return NextResponse.json(
      { error: "Vehicle appraisal details are missing or invalid." },
      { status: 400 }
    )
  }
  const phoneDigits = (value: string) => value.replace(/\D/g, "").length
  const photos = form.getAll("photos").filter((value): value is File => value instanceof File && value.size > 0)

  if (!["sell", "trade"].includes(intent) || !fullName || fullName.length > 120 || !make || make.length > 100 ||
      !model || model.length > 100 || !Number.isInteger(year) || year < 1886 || year > new Date().getFullYear() + 1 ||
      (mileage !== null && (!Number.isSafeInteger(mileage) || mileage < 0)) ||
      (askingPrice !== null && (!Number.isSafeInteger(askingPrice) || askingPrice < 0)) ||
      !conditionNotes || conditionNotes.length > 3000 ||
      (intent === "trade" && (!desiredVehicle || desiredVehicle.length > 150)) ||
      phoneDigits(contactPhone) < 7 || phoneDigits(contactPhone) > 15 ||
      phoneDigits(whatsappPhone) < 7 || phoneDigits(whatsappPhone) > 15) {
    return NextResponse.json({ error: "Check the vehicle and contact details, then try again." }, { status: 400 })
  }
  if (!isVehicleSubmissionDetails(vehicleDetails)) {
    return NextResponse.json(
      { error: "Complete the vehicle details and confirm you can arrange the sale." },
      { status: 400 }
    )
  }
  vehicleDetails.exteriorColor = vehicleDetails.exteriorColor.trim()
  vehicleDetails.location = vehicleDetails.location.trim()
  if (!photos.length || photos.length > maxPhotos) {
    return NextResponse.json({ error: `Add between 1 and ${maxPhotos} photos.` }, { status: 400 })
  }
  if (photos.some((photo) => photo.size > maxPhotoSize || !supportedTypes.has(photo.type))) {
    return NextResponse.json({ error: "Photos must be JPG, PNG or WebP files up to 8 MB each." }, { status: 400 })
  }
  if (photos.reduce((total, photo) => total + photo.size, 0) > maxTotalPhotoSize) {
    return NextResponse.json({ error: "The prepared photos must total 20 MB or less." }, { status: 413 })
  }

  const id = randomUUID()
  const email = user.email
  const directory = path.join(/*turbopackIgnore: true*/ getPrivateUploadsPath(), id)
  await mkdir(directory, { recursive: true })
  const stored: Array<{ key: string; type: string }> = []
  try {
    const preparedPhotos = await Promise.all(photos.map(async (photo) => {
      const bytes = Buffer.from(await photo.arrayBuffer())
      return { photo, bytes }
    }))
    if (preparedPhotos.some(({ photo, bytes }) => !isValidImage(photo.type, bytes))) {
      await rm(directory, { recursive: true, force: true })
      return NextResponse.json({ error: "One of the selected files is not a valid image." }, { status: 400 })
    }

    for (const { photo, bytes } of preparedPhotos) {
      const extension = photo.type === "image/jpeg" ? "jpg" : photo.type === "image/png" ? "png" : "webp"
      const filename = `${randomUUID()}.${extension}`
      await writeFile(path.join(/*turbopackIgnore: true*/ directory, filename), bytes, { flag: "wx", mode: 0o600 })
      stored.push({ key: `${id}/${filename}`, type: photo.type })
    }

    await sql.begin(async transaction => {
      await transaction`
        INSERT INTO vehicle_submissions (
          id, owner_id, intent, full_name, make, model, year, mileage_km, asking_price_ugx,
          condition_notes, vehicle_details, desired_vehicle, contact_email, contact_phone, whatsapp_phone,
          photo_use_consent
        ) VALUES (
          ${id}, ${user.id}, ${intent}, ${fullName}, ${make}, ${model}, ${year}, ${mileage}, ${askingPrice},
          ${conditionNotes}, ${JSON.stringify(vehicleDetails)}::jsonb,
          ${intent === "trade" ? desiredVehicle : null}, ${email}, ${contactPhone}, ${whatsappPhone},
          ${photoUseConsent}
        )
      `
      await transaction`
        INSERT INTO vehicle_submission_events (
          submission_id, actor_email, event_type, to_status, notes
        ) VALUES (${id}, ${email}, 'submission_created', 'pending_review', 'Vehicle request received.')
      `
      for (const image of stored) {
        await transaction`
          INSERT INTO vehicle_submission_images (submission_id, storage_key, content_type)
          VALUES (${id}, ${image.key}, ${image.type})
        `
      }
    })
  } catch (error) {
    await Promise.all(stored.map(({ key }) => unlink(path.join(getPrivateUploadsPath(), key)).catch(() => undefined)))
    await rm(directory, { recursive: true, force: true })
    throw error
  }

  return NextResponse.json({ id }, { status: 201 })
}
