import "server-only"

import { existsSync, mkdirSync } from "node:fs"
import path from "node:path"

function findRepositoryRoot() {
  let directory = path.resolve(/*turbopackIgnore: true*/ process.cwd())
  while (true) {
    if (
      existsSync(
        path.join(
          /*turbopackIgnore: true*/ directory,
          "database",
          "migrations",
          "004-marketplace-workflows.sql"
        )
      )
    )
      return directory
    const parent = path.dirname(directory)
    if (parent === directory) break
    directory = parent
  }
  throw new Error("Could not locate the repository database directory.")
}

const repositoryRoot = findRepositoryRoot()
export const privateUploadsPath = path.resolve(
  /*turbopackIgnore: true*/ process.env.DEALERSHIP_UPLOADS_PATH ||
    path.join(repositoryRoot, "database", "private-uploads")
)
export const listingUploadsPath = path.resolve(
  /*turbopackIgnore: true*/ process.env.DEALERSHIP_LISTING_UPLOADS_PATH ||
    path.join(repositoryRoot, "database", "listing-uploads")
)

export function getPrivateUploadsPath() {
  mkdirSync(privateUploadsPath, { recursive: true })
  return privateUploadsPath
}

export function getListingUploadsPath() {
  mkdirSync(listingUploadsPath, { recursive: true })
  return listingUploadsPath
}
