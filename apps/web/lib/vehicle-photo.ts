const maxSourcePhotoSize = 24 * 1024 * 1024
const targetPhotoSize = 2 * 1024 * 1024
const supportedPhotoTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
])

export async function prepareVehiclePhoto(source: File) {
  if (!supportedPhotoTypes.has(source.type)) {
    throw new Error("Choose a JPG, PNG, WebP or HEIC photo.")
  }
  if (source.size === 0 || source.size > maxSourcePhotoSize) {
    throw new Error("Each original photo must be smaller than 24 MB.")
  }

  const image = new Image()
  const sourceUrl = URL.createObjectURL(source)
  image.src = sourceUrl
  try {
    await image.decode()
  } catch {
    throw new Error(
      `Could not read ${source.name}. Try a JPEG, PNG or WebP version.`
    )
  } finally {
    URL.revokeObjectURL(sourceUrl)
  }

  if (!image.naturalWidth || !image.naturalHeight) {
    throw new Error(`Could not read ${source.name} as a vehicle photo.`)
  }

  let optimized: Blob | null = null
  for (const longestSide of [2000, 1600, 1280]) {
    const scale = Math.min(
      1,
      longestSide / Math.max(image.naturalWidth, image.naturalHeight)
    )
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))

    const context = canvas.getContext("2d", { alpha: false })
    if (!context) throw new Error("Photo preparation is not available in this browser.")
    context.fillStyle = "#ffffff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    for (const quality of [0.86, 0.78, 0.7, 0.62]) {
      optimized = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality)
      )
      if (!optimized) throw new Error(`Could not prepare ${source.name}.`)
      if (optimized.size <= targetPhotoSize) break
    }
    if (optimized && optimized.size <= targetPhotoSize) break
  }

  if (!optimized || optimized.size > targetPhotoSize) {
    throw new Error(`Could not prepare ${source.name} below 2 MB.`)
  }

  const name = source.name.replace(/\.[^.]+$/, "") || "vehicle-photo"
  return new File([optimized], `${name}.jpg`, {
    type: "image/jpeg",
    lastModified: source.lastModified,
  })
}
