"use client"

import Image from "next/image"
import Link from "next/link"
import { Minus, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/lib/cart-context"
import { useLocalized, useMoney, useT } from "@/lib/preferences"
import type { CartItem as CartItemType } from "@/lib/types"
import { RING_SIZES, needsRingSize } from "@/lib/ring-sizes"

interface CartItemProps {
  item: CartItemType
}

export function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeItem, setCertificate, setItemOptions, certificatePrice, engravingPrice, canEngrave, engravingMaxChars, lineTotal } = useCart()
  const { product, quantity } = item
  const isRing = needsRingSize(product.category)
  const money = useMoney()
  const loc = useLocalized()
  const t = useT()

  return (
    <div className="flex gap-4 py-6 border-b border-border">
      {/* Image */}
      <Link href={`/producto/${product.id}`} className="shrink-0">
        <div className="relative w-24 h-24 sm:w-32 sm:h-32 bg-secondary/30 overflow-hidden">
          <Image
            src={product.images[0] || "/placeholder.svg"}
            alt={product.name}
            fill
            className="object-cover hover:scale-105 transition-transform"
          />
        </div>
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between gap-4">
          <div>
            <Link href={`/producto/${product.id}`}>
              <h3 className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-1">
                {loc.name(product)}
              </h3>
            </Link>
            <p className="text-sm text-muted-foreground mt-1 font-[family-name:var(--font-montserrat)]">
              SKU: {product.sku}
            </p>
            {certificatePrice > 0 && (
              <label className="mt-2 flex items-center gap-2 text-sm cursor-pointer font-[family-name:var(--font-montserrat)]">
                <input
                  type="checkbox"
                  checked={!!item.certificate}
                  onChange={(e) => setCertificate(product.id, e.target.checked)}
                  className="h-4 w-4 accent-[var(--primary)]"
                />
                <span>{t("certfee.cartLabel", { amount: money(certificatePrice) })}</span>
              </label>
            )}
            {isRing && (
              <div className="mt-2 flex items-center gap-2 text-sm font-[family-name:var(--font-montserrat)]">
                <span className={item.ringSize ? "" : "text-destructive font-semibold"}>{t("ring.label")}:</span>
                <select
                  value={item.ringSize ?? ""}
                  onChange={(e) => setItemOptions(product.id, { ringSize: e.target.value })}
                  className={`h-8 rounded border bg-background px-2 ${item.ringSize ? "border-border" : "border-destructive"}`}
                >
                  <option value="">{t("ring.choose")}</option>
                  {RING_SIZES.map((r) => <option key={r.us} value={r.us}>{r.us}</option>)}
                </select>
              </div>
            )}
            {canEngrave(product.category) && (
              <div className="mt-2 text-sm font-[family-name:var(--font-montserrat)]">
                <input
                  value={item.engraving ?? ""}
                  onChange={(e) => setItemOptions(product.id, { engraving: e.target.value.slice(0, engravingMaxChars) })}
                  placeholder={t("engrave.cartPh", { amount: money(engravingPrice) })}
                  className="h-8 w-full max-w-xs rounded border border-border bg-background px-2 italic"
                />
              </div>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 text-muted-foreground hover:text-destructive"
            onClick={() => removeItem(product.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-end justify-between mt-4">
          {/* Quantity */}
          <div className="flex items-center border border-border rounded-md">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-none"
              onClick={() => updateQuantity(product.id, quantity - 1)}
              disabled={quantity <= 1}
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="w-8 text-center text-sm font-[family-name:var(--font-montserrat)]">{quantity}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-none"
              onClick={() => updateQuantity(product.id, quantity + 1)}
              disabled={quantity >= Math.max(1, product.stockQuantity)}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>

          {/* Price */}
          <div className="text-right">
            <p className="font-semibold text-foreground font-[family-name:var(--font-montserrat)]">
              {money(lineTotal(item))}
            </p>
            {quantity > 1 && (
              <p className="text-xs text-muted-foreground font-[family-name:var(--font-montserrat)]">
                {money(lineTotal(item) / quantity)} {t("cart.each")}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
