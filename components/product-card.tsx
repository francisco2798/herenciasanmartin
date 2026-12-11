"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ShieldCheck, ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/lib/cart-context"
import { useLocalized, useMoney, useT } from "@/lib/preferences"
import type { Product } from "@/lib/types"
import { CardShortlistButtons } from "@/components/product/shortlist-buttons"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart()
  const router = useRouter()
  const t = useT()
  const money = useMoney()
  const loc = useLocalized()
  const name = loc.name(product)
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0

  return (
    <div className="group relative">
      <Link href={`/producto/${product.id}`}>
        <div className="relative aspect-square overflow-hidden bg-secondary/30">
          <Image
            src={product.images[0] || "/placeholder.svg"}
            alt={name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {!product.inStock && (
            <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
              <Badge variant="secondary" className="text-sm">
                {t("product.soldOut")}
              </Badge>
            </div>
          )}
          {/* Etiquetas */}
          {product.inStock && (discount > 0 || product.showNew) && (
            <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
              {discount > 0 && (
                <Badge className="bg-red-600 hover:bg-red-600 text-white font-[family-name:var(--font-montserrat)]">
                  {t("product.sale")} -{discount}%
                </Badge>
              )}
              {product.showNew && (
                <Badge className="bg-primary text-primary-foreground font-[family-name:var(--font-montserrat)]">
                  {t("product.new")}
                </Badge>
              )}
            </div>
          )}
          {product.certificateCode && (
            <span
              title={t("product.certified")}
              className="absolute top-3 right-3 inline-flex items-center justify-center h-8 w-8 rounded-full bg-background/85 text-primary"
            >
              <ShieldCheck className="h-4 w-4" />
            </span>
          )}
          <CardShortlistButtons productId={product.id} />
        </div>
      </Link>

      <div className="mt-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link href={`/producto/${product.id}`}>
              <h3 className="text-lg font-medium text-foreground hover:text-primary transition-colors line-clamp-1">
                {name}
              </h3>
            </Link>
            <p className="text-sm text-muted-foreground font-[family-name:var(--font-montserrat)]">
              {loc.material(product.material)}
              {product.gemCarats ? ` · ${product.gemCarats} ct` : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-lg font-semibold font-[family-name:var(--font-montserrat)] ${discount ? "text-red-700" : "text-foreground"}`}>
              {money(product.price)}
            </span>
            {discount > 0 && (
              <span className="text-sm text-muted-foreground line-through font-[family-name:var(--font-montserrat)]">
                {money(product.compareAtPrice!)}
              </span>
            )}
            <span className="basis-full text-[11px] text-muted-foreground font-[family-name:var(--font-montserrat)]">
              {t("certfee.short")}
            </span>
          </div>

          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 bg-transparent shrink-0"
            disabled={!product.inStock}
            // Los anillos necesitan talla: se elige en la página del producto
            onClick={() => (product.category === "anillos" ? router.push(`/producto/${product.id}`) : addItem(product))}
            aria-label={t("product.addToCart")}
            title={t("product.addToCart")}
          >
            <ShoppingBag className="h-4 w-4" />
          </Button>
        </div>

        <p className="text-xs text-muted-foreground font-[family-name:var(--font-montserrat)]">SKU: {product.sku}</p>
      </div>
    </div>
  )
}
