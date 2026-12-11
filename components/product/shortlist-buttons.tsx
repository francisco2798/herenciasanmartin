"use client"

import { useState } from "react"
import { Heart, Scale } from "lucide-react"
import { useShortlists, MAX_COMPARE } from "@/lib/shortlists"
import { useT } from "@/lib/preferences"

/** Botones de favorito y comparar para las tarjetas de producto */
export function CardShortlistButtons({ productId }: { productId: string }) {
  const { isFavorite, toggleFavorite, inCompare, toggleCompare } = useShortlists()
  const t = useT()
  const [full, setFull] = useState(false)
  const fav = isFavorite(productId)
  const cmp = inCompare(productId)
  const stop = (e: React.MouseEvent) => (e.preventDefault(), e.stopPropagation())

  return (
    <div className="absolute bottom-3 right-3 flex flex-col gap-2">
      <button
        onClick={(e) => (stop(e), toggleFavorite(productId))}
        aria-pressed={fav}
        title={fav ? t("fav.remove") : t("fav.add")}
        className="h-9 w-9 rounded-full bg-background/90 shadow flex items-center justify-center hover:scale-110 transition-transform"
      >
        <Heart className={`h-4 w-4 ${fav ? "fill-red-500 text-red-500" : "text-foreground"}`} />
      </button>
      <button
        onClick={(e) => {
          stop(e)
          const ok = toggleCompare(productId)
          if (!ok) {
            setFull(true)
            setTimeout(() => setFull(false), 2000)
          }
        }}
        aria-pressed={cmp}
        title={full ? t("compare.full", { n: MAX_COMPARE }) : cmp ? t("compare.remove") : t("compare.add")}
        className={`h-9 w-9 rounded-full shadow flex items-center justify-center hover:scale-110 transition-transform ${
          cmp ? "bg-primary text-primary-foreground" : full ? "bg-destructive text-white" : "bg-background/90 text-foreground"
        }`}
      >
        <Scale className="h-4 w-4" />
      </button>
    </div>
  )
}

/** Botón "Comparar" para la página del producto */
export function CompareToggle({ productId, className = "" }: { productId: string; className?: string }) {
  const { inCompare, toggleCompare } = useShortlists()
  const t = useT()
  const [full, setFull] = useState(false)
  const cmp = inCompare(productId)
  return (
    <button
      type="button"
      onClick={() => {
        if (!toggleCompare(productId)) {
          setFull(true)
          setTimeout(() => setFull(false), 2500)
        }
      }}
      title={cmp ? t("compare.remove") : t("compare.add")}
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm hover:bg-secondary transition-colors font-[family-name:var(--font-montserrat)] ${cmp ? "text-primary font-semibold" : ""} ${className}`}
    >
      <Scale className="h-5 w-5" />
      <span className="hidden sm:inline">{full ? t("compare.full", { n: MAX_COMPARE }) : cmp ? t("compare.added") : t("compare.add")}</span>
    </button>
  )
}
