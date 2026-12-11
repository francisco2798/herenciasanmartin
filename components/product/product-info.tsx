"use client"

import { useState } from "react"
import Link from "next/link"
import { CalendarDays, Gem, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from "lucide-react"
import { LikeButton } from "@/components/product/like-button"
import { ShareButton } from "@/components/product/share-menu"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { useCart } from "@/lib/cart-context"
import { useLocalized, useMoney, usePrefs, useT } from "@/lib/preferences"
import type { Product } from "@/lib/types"

const font = "font-[family-name:var(--font-montserrat)]"

interface ProductInfoProps {
  product: Product
}

export function ProductInfo({ product }: ProductInfoProps) {
  const [quantity, setQuantity] = useState(1)
  const { addItem } = useCart()
  const t = useT()
  const money = useMoney()
  const loc = useLocalized()
  const { lang } = usePrefs()
  const name = loc.name(product)
  const description = loc.description(product)
  const maxQty = Math.max(1, product.stockQuantity || 1)

  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0

  const gemRows = [
    ["gem.carats", product.gemCarats ? `${product.gemCarats} ct` : ""],
    ["gem.color", product.gemColor],
    ["gem.clarity", product.gemClarity],
    ["gem.origin", product.gemOrigin],
    ["gem.cut", product.gemCut],
    ["gem.treatment", product.gemTreatment],
    ["gem.dimensions", product.gemDimensions],
  ].filter(([, v]) => v) as [string, string][]

  const specs = [
    ["product.material", loc.material(product.material)],
    ["product.mainGem", loc.gemstone(product.gemstone)],
    ["product.weight", product.weight],
    ["product.collection", product.collection],
  ].filter(([, v]) => v) as [string, string][]

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className={`text-sm text-muted-foreground ${font}`}>
        <Link href="/" className="hover:text-foreground transition-colors">
          {t("bc.home")}
        </Link>
        <span className="mx-2">/</span>
        <Link href="/catalogo" className="hover:text-foreground transition-colors">
          {t("bc.catalog")}
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/catalogo?category=${product.category}`} className="hover:text-foreground transition-colors">
          {loc.category(product.category)}
        </Link>
      </nav>

      {/* Title & SKU */}
      <div>
        <div className="flex flex-wrap gap-2 mb-3">
          {discount > 0 && (
            <Badge className={`bg-red-600 hover:bg-red-600 text-white ${font}`}>
              {t("product.sale")} -{discount}%
            </Badge>
          )}
          {product.showNew && <Badge className={`bg-primary text-primary-foreground ${font}`}>{t("product.new")}</Badge>}
        </div>
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl sm:text-4xl font-semibold text-foreground">{name}</h1>
          <div className="flex items-center gap-1 shrink-0">
            <LikeButton productId={product.id} />
            <ShareButton title={name} text={description?.slice(0, 120)} image={product.images?.[0]} />
          </div>
        </div>
        <p className={`text-sm text-muted-foreground mt-1 ${font}`}>SKU: {product.sku}</p>
      </div>

      {/* Price */}
      <div>
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className={`text-3xl font-semibold ${font} ${discount ? "text-red-700" : "text-foreground"}`}>
            {money(product.price)}
          </span>
          {discount > 0 && (
            <span className={`text-xl text-muted-foreground line-through ${font}`}>{money(product.compareAtPrice!)}</span>
          )}
        </div>
        {discount > 0 && (
          <p className={`text-sm text-red-700 mt-1 ${font}`}>
            {t("product.save", { amount: money(product.compareAtPrice! - product.price) })}
            {product.onSale && product.saleEnd
              ? ` · ${t("product.saleUntil", {
                  date: new Date(product.saleEnd).toLocaleDateString(lang === "en" ? "en-US" : "es-CO", {
                    day: "numeric",
                    month: "long",
                  }),
                })}`
              : ""}
          </p>
        )}
      </div>

      {/* Description */}
      {description && <p className="text-foreground/80 leading-relaxed whitespace-pre-line">{description}</p>}

      <Separator />

      {/* Specifications */}
      <div className="grid grid-cols-2 gap-4">
        {specs.map(([k, v]) => (
          <div key={k}>
            <span className={`text-sm text-muted-foreground ${font}`}>{t(k)}</span>
            <p className="font-medium mt-1">{v}</p>
          </div>
        ))}
      </div>

      {/* Ficha técnica de la gema */}
      {gemRows.length > 0 && (
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="flex items-center gap-2 bg-secondary/50 px-4 py-3">
            <Gem className="h-4 w-4 text-primary" />
            <p className="font-semibold">{t("gem.title")}</p>
          </div>
          <dl className={`divide-y divide-border text-sm ${font}`}>
            {gemRows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-2 px-4 py-2.5">
                <dt className="text-muted-foreground">{t(k)}</dt>
                <dd className="font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Certificado */}
      {product.certificateCode && (
        <div className="flex items-start gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
          <ShieldCheck className="h-5 w-5 text-primary mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">{t("cert.title")}</p>
            <p className={`text-sm text-muted-foreground ${font}`}>{t("cert.text")}</p>
            <p className={`text-sm mt-2 ${font}`}>
              {t("cert.code")}: <span className="font-semibold tracking-wide">{product.certificateCode}</span> ·{" "}
              <Link href={`/verificar/${encodeURIComponent(product.certificateCode)}`} className="text-primary hover:underline">
                {t("cert.verify")}
              </Link>
            </p>
          </div>
        </div>
      )}

      <Separator />

      {/* Stock Status */}
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${product.inStock ? "bg-green-500" : "bg-red-500"}`} />
        <span className={`text-sm ${font}`}>
          {product.inStock
            ? product.stockQuantity === 1
              ? t("product.inStockLast")
              : t("product.inStock", { n: product.stockQuantity })
            : t("product.outOfStock")}
        </span>
      </div>

      {/* Quantity & Add to Cart */}
      {product.inStock && (
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex items-center border border-border rounded-md">
            <Button
              variant="ghost"
              size="icon"
              className="h-12 w-12 rounded-none"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className={`w-12 text-center ${font}`}>{quantity}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-12 w-12 rounded-none"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              disabled={quantity >= maxQty}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <Button size="lg" className={`flex-1 gap-2 ${font}`} onClick={() => addItem(product, quantity)}>
            <ShoppingBag className="h-5 w-5" />
            {t("product.addToCart")}
          </Button>
        </div>
      )}

      {/* WhatsApp */}
      <WhatsAppButton productName={name} productSku={product.sku} productPrice={product.price} fixed={false} />

      {/* Cita */}
      <Button asChild variant="outline" size="lg" className={`w-full gap-2 bg-transparent ${font}`}>
        <Link href={`/agendar-cita?producto=${product.id}`}>
          <CalendarDays className="h-5 w-5" />
          {t("product.bookVisit")}
        </Link>
      </Button>

      {/* Shipping Info */}
      <div className="bg-secondary/50 p-4 rounded-lg">
        <div className="flex items-start gap-3">
          <Truck className="h-5 w-5 text-primary mt-0.5" />
          <div>
            <p className="font-medium">{t("product.shipTitle")}</p>
            <p className={`text-sm text-muted-foreground ${font}`}>{t("product.shipText")}</p>
          </div>
        </div>
      </div>

      {/* Quote Button */}
      <Button asChild variant="link" className={`w-full ${font}`}>
        <Link href={`/cotizacion?producto=${product.id}`}>{t("product.customQuote")}</Link>
      </Button>
    </div>
  )
}
