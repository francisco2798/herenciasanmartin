"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Loader2, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { useLocalized, useMoney, useT } from "@/lib/preferences"
import { matchesSearch } from "@/lib/search"
import type { Product } from "@/lib/types"

const font = "font-[family-name:var(--font-montserrat)]"
let cache: Product[] | null = null

export function SearchButton() {
  const [open, setOpen] = useState(false)
  const t = useT()

  // Atajo: tecla "/" o Ctrl+K abre el buscador
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /input|textarea|select/i.test((e.target as HTMLElement)?.tagName ?? "")
      if ((e.key === "/" && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <>
      <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label={t("header.search")} title={t("header.search")}>
        <Search className="h-5 w-5" />
      </Button>
      <SearchDialog open={open} onOpenChange={setOpen} />
    </>
  )
}

function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [q, setQ] = useState("")
  const [products, setProducts] = useState<Product[]>(cache ?? [])
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const t = useT()
  const money = useMoney()
  const loc = useLocalized()

  useEffect(() => {
    if (!open) return
    setTimeout(() => inputRef.current?.focus(), 50)
    if (cache) return
    setLoading(true)
    fetch("/api/products")
      .then((r) => r.json())
      .then((j) => {
        cache = j.products ?? []
        setProducts(cache!)
      })
      .finally(() => setLoading(false))
  }, [open])

  const results = useMemo(() => (q.trim().length >= 2 ? products.filter((p) => matchesSearch(p, q)) : []), [products, q])
  const suggestions = useMemo(() => [...new Set(products.map((p) => p.collection).filter(Boolean))].slice(0, 5), [products])

  const goAll = () => {
    if (!q.trim()) return
    onOpenChange(false)
    router.push(`/catalogo?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[12%] translate-y-0 max-w-xl p-0 gap-0 overflow-hidden">
        <DialogTitle className="sr-only">{t("header.search")}</DialogTitle>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            goAll()
          }}
          className="flex items-center gap-3 border-b border-border px-4"
        >
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("search.placeholder")}
            className={`h-14 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground ${font}`}
          />
          {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
        </form>

        <div className="max-h-[60vh] overflow-y-auto">
          {q.trim().length < 2 ? (
            <div className={`p-5 text-sm text-muted-foreground ${font}`}>
              {suggestions.length > 0 ? (
                <>
                  <p className="mb-3 text-xs tracking-widest">{t("search.popular").toUpperCase()}</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((s) => (
                      <button key={s} onClick={() => setQ(s)} className="rounded-full border border-border px-3 py-1 hover:border-primary hover:text-primary">
                        {s}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                t("search.hint")
              )}
            </div>
          ) : results.length === 0 ? (
            <p className={`p-5 text-sm text-muted-foreground ${font}`}>{loading ? t("search.loading") : t("search.none", { q })}</p>
          ) : (
            <ul className="divide-y divide-border">
              {results.slice(0, 7).map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/producto/${p.id}`}
                    onClick={() => onOpenChange(false)}
                    className="flex items-center gap-4 px-4 py-3 hover:bg-secondary/50"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded bg-secondary">
                      {p.images[0] && <Image src={p.images[0]} alt="" fill className="object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{loc.name(p)}</p>
                      <p className={`truncate text-xs text-muted-foreground ${font}`}>
                        {loc.category(p.category)} · {loc.material(p.material)}
                        {p.collection ? ` · ${p.collection}` : ""}
                      </p>
                    </div>
                    <span className={`text-sm font-semibold ${font}`}>{money(p.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {results.length > 0 && (
          <button
            onClick={goAll}
            className={`flex w-full items-center justify-center gap-2 border-t border-border py-3 text-sm text-primary hover:bg-secondary/50 ${font}`}
          >
            {t("search.all", { n: results.length })}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </DialogContent>
    </Dialog>
  )
}
