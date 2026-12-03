"use client"

import Link from "next/link"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"

type FavoritesContextValue = {
  favoriteIds: Set<number>
  compareIds: number[]
  accountKnown: boolean
  toggleFavorite: (id: number) => Promise<void>
  toggleCompare: (id: number) => void
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

function readCompareIds() {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem("compare-vehicle-ids") ?? "[]"
    )
    return Array.isArray(stored)
      ? stored
          .filter((id): id is number => Number.isSafeInteger(id))
          .slice(0, 3)
      : []
  } catch {
    return []
  }
}

function readGuestFavorites() {
  const favorites: Array<{ key: string; id: number }> = []
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index)
    if (!key?.startsWith("favorite-") || localStorage.getItem(key) !== "true")
      continue
    const id = Number(key.slice("favorite-".length))
    if (Number.isSafeInteger(id) && id > 0) favorites.push({ key, id })
  }
  return favorites
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set())
  const [compareIds, setCompareIds] = useState<number[]>([])
  const [accountKnown, setAccountKnown] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  const [notice, setNotice] = useState("")

  useEffect(() => {
    setCompareIds(readCompareIds())
    fetch("/api/favorites")
      .then(async (response) => {
        const result = (await response.json()) as {
          authenticated?: boolean
          vehicleIds?: number[]
          error?: string
        }
        if (result.authenticated === false) {
          setSignedIn(false)
          setFavoriteIds(new Set(readGuestFavorites().map(({ id }) => id)))
          return
        }
        if (!response.ok)
          throw new Error(result.error || "Saved cars could not be loaded.")
        setSignedIn(true)
        const savedIds = new Set(result.vehicleIds ?? [])
        const failedIds = new Set<number>()
        let hasSyncFailure = false
        for (const { key, id } of readGuestFavorites()) {
          if (savedIds.has(id)) {
            localStorage.removeItem(key)
            continue
          }
          try {
            const syncResponse = await fetch("/api/favorites", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ vehicleId: id }),
            })
            if (syncResponse.ok) {
              savedIds.add(id)
              localStorage.removeItem(key)
            } else if (syncResponse.status === 404) {
              localStorage.removeItem(key)
            } else {
              failedIds.add(id)
              hasSyncFailure = true
            }
          } catch {
            failedIds.add(id)
            hasSyncFailure = true
          }
        }
        setFavoriteIds(new Set([...savedIds, ...failedIds]))
        if (hasSyncFailure) {
          setNotice("Some guest saved cars could not be synced. Please try again.")
        }
      })
      .catch(() =>
        setNotice(
          "Saved cars could not be synced. Please refresh to try again."
        )
      )
      .finally(() => setAccountKnown(true))
  }, [])

  const toggleFavorite = useCallback(
    async (id: number) => {
      if (!accountKnown) return
      const currentlySaved = favoriteIds.has(id)
      if (!signedIn) {
        try {
          localStorage.setItem(`favorite-${id}`, String(!currentlySaved))
          setFavoriteIds((previous) => {
            const next = new Set(previous)
            if (currentlySaved) next.delete(id)
            else next.add(id)
            return next
          })
        } catch {
          setNotice("Your browser could not save this car locally.")
        }
        return
      }

      try {
        const response = await fetch("/api/favorites", {
          method: currentlySaved ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vehicleId: id }),
        })
        const result = (await response.json()) as { error?: string }
        if (!response.ok)
          throw new Error(result.error || "Saved cars could not be updated.")
        localStorage.removeItem(`favorite-${id}`)
        setFavoriteIds((previous) => {
          const next = new Set(previous)
          if (currentlySaved) next.delete(id)
          else next.add(id)
          return next
        })
      } catch (error) {
        setNotice(
          error instanceof Error
            ? error.message
            : "Saved cars could not be updated."
        )
      }
    },
    [accountKnown, favoriteIds, signedIn]
  )

  const toggleCompare = useCallback(
    (id: number) => {
      if (compareIds.includes(id)) {
        const next = compareIds.filter((item) => item !== id)
        localStorage.setItem("compare-vehicle-ids", JSON.stringify(next))
        setCompareIds(next)
        return
      }
      if (compareIds.length >= 3) {
        setNotice("Compare up to three vehicles at a time.")
        return
      }
      const next = [...compareIds, id]
      localStorage.setItem("compare-vehicle-ids", JSON.stringify(next))
      setCompareIds(next)
    },
    [compareIds]
  )

  const value = useMemo(
    () => ({
      favoriteIds,
      compareIds,
      accountKnown,
      toggleFavorite,
      toggleCompare,
    }),
    [favoriteIds, compareIds, accountKnown, toggleFavorite, toggleCompare]
  )

  return (
    <FavoritesContext.Provider value={value}>
      {children}
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[70] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-4 rounded-full bg-[#171219] px-5 py-3 text-xs font-semibold text-white shadow-xl"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss message"
            className="text-[#dbaedb]"
          >
            Dismiss
          </button>
        </div>
      )}
      {compareIds.length > 0 && (
        <div className="fixed right-4 bottom-4 z-[60] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-[#d4cad7] bg-white p-3 shadow-xl">
          <span className="text-xs font-bold">
            {compareIds.length} selected
          </span>
          <Link
            href={`/compare?ids=${compareIds.join(",")}`}
            className="rounded-full bg-[#171219] px-4 py-2 text-xs font-bold text-white"
          >
            Compare
          </Link>
          <button
            type="button"
            onClick={() => {
              setCompareIds([])
              localStorage.removeItem("compare-vehicle-ids")
            }}
            className="text-xs font-semibold text-[#716977]"
          >
            Clear
          </button>
        </div>
      )}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (!context)
    throw new Error("useFavorites must be used within FavoritesProvider.")
  return context
}
