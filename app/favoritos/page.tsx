"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Check, Heart, Link2, Loader2, MessageCircle } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { useShortlists } from "@/lib/shortlists"
import { useLocalized, useT } from "@/lib/preferences"
import type { Product } from "@/lib/types"

const font = "font-[family-name:var(--font-montserrat)]"

function FavoritesContent() {
  const t = useT()
  const loc = useLocalized()
  const params = useSearchParams()
  const { favorites, addFavorites } = useShortlists()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)

  // ?ids=a,b,c -> lista compartida por otra persona
  const shared = (params.get("ids") ?? "").split(",").map((s) => s.trim()).filter(Boolean)
  const isShared = shared.length > 0
  const ids = isShared ? shared : favorites

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((j) => setProducts(j.products ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const list = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[]
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/favoritos?ids=${favorites.join(",")}` : ""

  const copy = async () => {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  const whatsapp = () => {
    const names = list.map((p) => `• ${loc.name(p)}`).join("\n")
    window.open(`https://wa.me/?text=${encodeURIComponent(`${t("fav.shareMsg")}\n${names}\n${shareUrl}`)}`, "_blank")
  }

  return (
    <section className="pt-28 pb-16 min-h-[60vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className={`text-sm tracking-[0.2em] text-primary mb-2 block ${font}`}>{t(isShared ? "fav.sharedEyebrow" : "fav.eyebrow")}</span>
            <h1 className="text-3xl sm:text-4xl font-semibold text-foreground">{t(isShared ? "fav.sharedTitle" : "fav.title")}</h1>
            <p className={`text-muted-foreground mt-2 ${font}`}>{t(isShared ? "fav.sharedText" : "fav.text")}</p>
          </div>
          {!isShared && list.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={copy} className={`gap-2 bg-transparent ${font}`}>
                {copied ? <Check className="h-4 w-4 text-primary" /> : <Link2 className="h-4 w-4" />}
                {copied ? t("fav.copied") : t("fav.copyLink")}
              </Button>
              <Button onClick={whatsapp} className={`gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white ${font}`}>
                <MessageCircle className="h-4 w-4" /> {t("fav.shareWa")}
              </Button>
            </div>
          )}
          {isShared && list.length > 0 && (
            <Button onClick={() => (addFavorites(shared), setSaved(true))} disabled={saved} className={`gap-2 ${font}`}>
              {saved ? <Check className="h-4 w-4" /> : <Heart className="h-4 w-4" />}
              {saved ? t("fav.savedMine") : t("fav.saveMine")}
            </Button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : list.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
            <p className={`text-muted-foreground mb-6 ${font}`}>{t("fav.empty")}</p>
            <Button asChild className={font}><Link href="/catalogo">{t("co.toCatalog")}</Link></Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {list.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </section>
  )
}

export default function FavoritosPage() {
  return (
    <main className="min-h-screen">
      <Header />
      <Suspense fallback={null}>
        <FavoritesContent />
      </Suspense>
      <Footer />
    </main>
  )
}
