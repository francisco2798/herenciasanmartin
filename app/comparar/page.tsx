"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Loader2, Scale, ShieldCheck, ShoppingBag, X } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { useShortlists } from "@/lib/shortlists"
import { useCart } from "@/lib/cart-context"
import { useLocalized, useMoney, useT } from "@/lib/preferences"
import type { Product } from "@/lib/types"

const font = "font-[family-name:var(--font-montserrat)]"

export default function CompararPage() {
  const t = useT()
  const money = useMoney()
  const loc = useLocalized()
  const { compare, removeCompare, clearCompare } = useShortlists()
  const { addItem } = useCart()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((j) => setProducts(j.products ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const list = compare.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[]

  const rows: [string, (p: Product) => React.ReactNode][] = [
    ["compare.price", (p) => (
      <span>
        <span className={`font-semibold ${p.onSale ? "text-red-700" : ""}`}>{money(p.price)}</span>
        {p.compareAtPrice ? <span className="block text-xs text-muted-foreground line-through">{money(p.compareAtPrice)}</span> : null}
      </span>
    )],
    ["product.category", (p) => loc.category(p.category)],
    ["product.material", (p) => loc.material(p.material)],
    ["product.mainGem", (p) => loc.gemstone(p.gemstone)],
    ["gem.carats", (p) => (p.gemCarats ? `${p.gemCarats} ct` : "—")],
    ["gem.color", (p) => p.gemColor || "—"],
    ["gem.clarity", (p) => p.gemClarity || "—"],
    ["gem.origin", (p) => p.gemOrigin || "—"],
    ["gem.cut", (p) => p.gemCut || "—"],
    ["gem.treatment", (p) => p.gemTreatment || "—"],
    ["gem.dimensions", (p) => p.gemDimensions || "—"],
    ["product.weight", (p) => p.weight || "—"],
    ["product.collection", (p) => p.collection || "—"],
    ["compare.stock", (p) => (p.inStock ? t("compare.available") : t("product.outOfStock"))],
  ]

  return (
    <main className="min-h-screen">
      <Header />
      <section className="pt-28 pb-16 min-h-[60vh]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className={`text-sm tracking-[0.2em] text-primary mb-2 block ${font}`}>{t("compare.eyebrow")}</span>
              <h1 className="text-3xl sm:text-4xl font-semibold text-foreground">{t("compare.title")}</h1>
            </div>
            {list.length > 0 && <Button variant="ghost" onClick={clearCompare} className={font}>{t("compare.clear")}</Button>}
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : list.length === 0 ? (
            <div className="text-center py-20">
              <Scale className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
              <p className={`text-muted-foreground mb-6 ${font}`}>{t("compare.empty")}</p>
              <Button asChild className={font}><Link href="/catalogo">{t("co.toCatalog")}</Link></Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className={`w-full min-w-[640px] text-sm ${font}`}>
                <thead>
                  <tr>
                    <th className="w-40" />
                    {list.map((p) => (
                      <th key={p.id} className="p-3 align-top text-left font-normal">
                        <div className="relative">
                          <button onClick={() => removeCompare(p.id)} className="absolute top-1 right-1 z-10 rounded-full bg-background/90 p-1 shadow" aria-label="Quitar">
                            <X className="h-3.5 w-3.5" />
                          </button>
                          <Link href={`/producto/${p.id}`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={p.images[0] || "/placeholder.svg"} alt={loc.name(p)} className="aspect-square w-full object-cover rounded-md bg-secondary/30" />
                            <p className="mt-2 font-serif text-base font-semibold text-foreground hover:text-primary">{loc.name(p)}</p>
                          </Link>
                          <p className="text-xs text-muted-foreground">SKU {p.sku}</p>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map(([k, render]) => (
                    <tr key={k} className="odd:bg-secondary/30">
                      <td className="p-3 text-muted-foreground">{t(k)}</td>
                      {list.map((p) => <td key={p.id} className="p-3 text-foreground">{render(p)}</td>)}
                    </tr>
                  ))}
                  <tr>
                    <td className="p-3 text-muted-foreground">{t("cert.title")}</td>
                    {list.map((p) => (
                      <td key={p.id} className="p-3">
                        <span className="inline-flex items-center gap-1 text-xs"><ShieldCheck className="h-4 w-4 text-primary" /> {t("certfee.short")}</span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td />
                    {list.map((p) => (
                      <td key={p.id} className="p-3">
                        {p.inStock && p.category !== "anillos" ? (
                          <Button size="sm" onClick={() => addItem(p, 1)} className="gap-1.5 w-full"><ShoppingBag className="h-4 w-4" /> {t("product.addToCart")}</Button>
                        ) : (
                          <Button size="sm" variant="outline" asChild className="w-full bg-transparent"><Link href={`/producto/${p.id}`}>{t("compare.view")}</Link></Button>
                        )}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </main>
  )
}
