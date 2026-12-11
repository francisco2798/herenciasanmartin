"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Scale, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useShortlists, MAX_COMPARE } from "@/lib/shortlists"
import { useLocalized, useT } from "@/lib/preferences"
import type { Product } from "@/lib/types"

const font = "font-[family-name:var(--font-montserrat)]"

/** Barra flotante con las piezas elegidas para comparar */
export function CompareBar() {
  const { compare, removeCompare, clearCompare } = useShortlists()
  const pathname = usePathname()
  const t = useT()
  const loc = useLocalized()
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    if (!compare.length) return
    fetch("/api/products")
      .then((r) => r.json())
      .then((j) => setProducts(j.products ?? []))
      .catch(() => {})
  }, [compare.length])

  if (!compare.length || pathname?.startsWith("/admin") || pathname === "/comparar") return null
  const chosen = compare.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[]

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl rounded-xl border border-border bg-background/95 backdrop-blur shadow-xl p-3">
      <div className="flex items-center gap-3">
        <Scale className="h-5 w-5 text-primary shrink-0 hidden sm:block" />
        <div className="flex gap-2 flex-1 overflow-x-auto">
          {chosen.map((p) => (
            <div key={p.id} className="relative shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.images[0] || "/placeholder.svg"} alt={loc.name(p)} title={loc.name(p)} className="h-12 w-12 rounded object-cover border border-border" />
              <button onClick={() => removeCompare(p.id)} className="absolute -top-1.5 -right-1.5 rounded-full bg-foreground text-background p-0.5" aria-label="Quitar">
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          {Array.from({ length: MAX_COMPARE - compare.length }).map((_, i) => (
            <div key={i} className="h-12 w-12 shrink-0 rounded border border-dashed border-border" />
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-1.5 shrink-0">
          <Button asChild size="sm" disabled={compare.length < 2} className={font}>
            <Link href="/comparar" aria-disabled={compare.length < 2}>
              {t("compare.go", { n: compare.length })}
            </Link>
          </Button>
          <Button size="sm" variant="ghost" onClick={clearCompare} className={`text-xs ${font}`}>
            {t("compare.clear")}
          </Button>
        </div>
      </div>
      {compare.length < 2 && <p className={`text-xs text-muted-foreground mt-2 ${font}`}>{t("compare.needTwo")}</p>}
    </div>
  )
}
