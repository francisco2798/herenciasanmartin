"use client"

import { useEffect, useState } from "react"
import { Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useShortlists } from "@/lib/shortlists"

function getVisitorId() {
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

export function LikeButton({ productId }: { productId: string }) {
  const [liked, setLiked] = useState(false)
  const [count, setCount] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [pop, setPop] = useState(false)
  const { setFavorite, isFavorite } = useShortlists()

  useEffect(() => {
    const visitorId = getVisitorId()
    fetch(`/api/likes?productId=${encodeURIComponent(productId)}&visitorId=${visitorId ?? ""}`)
      .then((r) => r.json())
      .then((j) => {
        if (typeof j.count === "number") setCount(j.count)
        setLiked(!!j.liked || isFavorite(productId))
        if (j.liked) setFavorite(productId, true, false)
      })
      .catch(() => {})
  }, [productId])

  const toggle = async () => {
    const visitorId = getVisitorId()
    if (!visitorId || busy) return
    const next = !liked
    setFavorite(productId, next, false)
    // Respuesta inmediata en pantalla; luego se confirma con el servidor
    setLiked(next)
    setCount((c) => Math.max(0, (c ?? 0) + (next ? 1 : -1)))
    if (next) {
      setPop(true)
      setTimeout(() => setPop(false), 300)
    }
    setBusy(true)
    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, visitorId, like: next }),
      })
      const j = await res.json()
      if (res.ok) {
        setLiked(j.liked)
        setCount(j.count)
      } else {
        setLiked(!next)
        setCount((c) => Math.max(0, (c ?? 0) + (next ? -1 : 1)))
      }
    } catch {
      setLiked(!next)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? "Quitar me gusta" : "Me gusta"}
      title={liked ? "Quitar me gusta" : "Me gusta"}
      className="gap-1.5 px-2"
    >
      <Heart
        className={`h-5 w-5 transition-transform duration-300 ${pop ? "scale-125" : ""} ${
          liked ? "fill-red-500 text-red-500" : ""
        }`}
      />
      {count !== null && count > 0 && (
        <span className="text-sm tabular-nums font-[family-name:var(--font-montserrat)]">{count}</span>
      )}
    </Button>
  )
}
