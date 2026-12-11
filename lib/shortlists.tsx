"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"

// Favoritos y comparador del visitante (se guardan en su navegador).
// Marcar un favorito también cuenta como "me gusta" para las estadísticas del admin.

export const MAX_COMPARE = 4

interface Shortlists {
  favorites: string[]
  compare: string[]
  isFavorite: (id: string) => boolean
  toggleFavorite: (id: string) => void
  setFavorite: (id: string, on: boolean, syncLike?: boolean) => void
  addFavorites: (ids: string[]) => void
  inCompare: (id: string) => boolean
  toggleCompare: (id: string) => boolean
  removeCompare: (id: string) => void
  clearCompare: () => void
}

const Ctx = createContext<Shortlists | null>(null)

function read(key: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "[]")
    return Array.isArray(v) ? v.map(String) : []
  } catch {
    return []
  }
}

export function visitorId() {
  try {
    let id = localStorage.getItem("hsm-visitor")
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem("hsm-visitor", id)
    }
    return id
  } catch {
    return null
  }
}

export function ShortlistsProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([])
  const [compare, setCompare] = useState<string[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setFavorites(read("hsm-favorites"))
    setCompare(read("hsm-compare"))
    setReady(true)
  }, [])
  useEffect(() => {
    if (ready) localStorage.setItem("hsm-favorites", JSON.stringify(favorites))
  }, [favorites, ready])
  useEffect(() => {
    if (ready) localStorage.setItem("hsm-compare", JSON.stringify(compare))
  }, [compare, ready])

  const setFavorite = useCallback((id: string, on: boolean, syncLike = true) => {
    setFavorites((prev) => (on ? (prev.includes(id) ? prev : [id, ...prev]) : prev.filter((x) => x !== id)))
    if (syncLike) {
      const v = visitorId()
      if (v)
        fetch("/api/likes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: id, visitorId: v, like: on }),
        }).catch(() => {})
    }
  }, [])

  const value = useMemo<Shortlists>(
    () => ({
      favorites,
      compare,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite: (id) => setFavorite(id, !favorites.includes(id)),
      setFavorite,
      addFavorites: (ids) => ids.forEach((id) => !favorites.includes(id) && setFavorite(id, true)),
      inCompare: (id) => compare.includes(id),
      toggleCompare: (id) => {
        if (compare.includes(id)) {
          setCompare((p) => p.filter((x) => x !== id))
          return true
        }
        if (compare.length >= MAX_COMPARE) return false
        setCompare((p) => [...p, id])
        return true
      },
      removeCompare: (id) => setCompare((p) => p.filter((x) => x !== id)),
      clearCompare: () => setCompare([]),
    }),
    [favorites, compare, setFavorite],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useShortlists() {
  const c = useContext(Ctx)
  if (!c) throw new Error("useShortlists debe usarse dentro de ShortlistsProvider")
  return c
}
