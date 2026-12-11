"use client"

import Link from "next/link"
import { ArrowRight, Shield, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/lib/cart-context"
import { useMoney, usePrefs, useT } from "@/lib/preferences"
import { useStoreSettings } from "@/lib/use-store-settings"
import { calcShipping } from "@/lib/orders"

interface OrderSummaryProps {
  showCheckoutButton?: boolean
}

export function OrderSummary({ showCheckoutButton = true }: OrderSummaryProps) {
  const { totalPrice, totalItems } = useCart()
  const t = useT()
  const money = useMoney()
  const { currency } = usePrefs()

  const { shippingCost, freeShippingMin } = useStoreSettings()
  const shipping = calcShipping(totalPrice, Number(shippingCost), Number(freeShippingMin))
  const total = totalPrice + shipping

  return (
    <div className="bg-secondary/30 p-6 lg:p-8 rounded-lg">
      <h2 className="text-xl font-semibold mb-6">{t("summary.title")}</h2>

      <div className="space-y-4">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground font-[family-name:var(--font-montserrat)]">
            {t(totalItems === 1 ? "summary.subtotal1" : "summary.subtotalN", { n: totalItems })}
          </span>
          <span className="font-[family-name:var(--font-montserrat)]">{money(totalPrice)}</span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground font-[family-name:var(--font-montserrat)]">{t("summary.shipping")}</span>
          <span className="font-[family-name:var(--font-montserrat)]">
            {shipping === 0 ? t("summary.free") : money(shipping)}
          </span>
        </div>

        {freeShippingMin > 0 && totalPrice < freeShippingMin && (
          <p className="text-xs text-primary font-[family-name:var(--font-montserrat)]">
            {t("summary.freeFrom", { amount: money(freeShippingMin) })}
          </p>
        )}

        <Separator />

        <div className="flex justify-between text-lg font-semibold">
          <span>{t("summary.total")}</span>
          <span className="font-[family-name:var(--font-montserrat)]">{money(total)}</span>
        </div>
        {currency === "USD" && (
          <p className="text-xs text-muted-foreground font-[family-name:var(--font-montserrat)]">{t("summary.copNote")}</p>
        )}
      </div>

      {showCheckoutButton && (
        <>
          <Button asChild size="lg" className="w-full mt-6 font-[family-name:var(--font-montserrat)]">
            <Link href="/checkout">
              {t("summary.continue")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="h-4 w-4 text-primary" />
              <span className="font-[family-name:var(--font-montserrat)]">{t("summary.pay")}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Truck className="h-4 w-4 text-primary" />
              <span className="font-[family-name:var(--font-montserrat)]">{t("summary.insured")}</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
