"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useFavorites } from "@/components/favorites-provider"

export function CompareSelectionSync({
  hasUrlSelection,
}: {
  hasUrlSelection: boolean
}) {
  const { compareIds } = useFavorites()
  const router = useRouter()

  useEffect(() => {
    if (hasUrlSelection || !compareIds.length) return
    router.replace(`/compare?ids=${compareIds.join(",")}`)
  }, [compareIds, hasUrlSelection, router])

  return null
}
