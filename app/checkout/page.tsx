"use client"

import type React from "react"

import { useRef, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Building2, MessageCircle, Store } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { OrderSummary } from "@/components/cart/order-summary"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useCart } from "@/lib/cart-context"
import { useT } from "@/lib/preferences"
import { useRouter } from "next/navigation"

export default function CheckoutPage() {
  const { items, clearCart } = useCart()
  const t = useT()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("transfer")
  const [error, setError] = useState("")
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Identificador del carrito (para saber si se convirtió en pedido o quedó abandonado)
  const cartSession = () => {
    try {
      let id = localStorage.getItem("hsm-cart-session")
      if (!id) {
        id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
        localStorage.setItem("hsm-cart-session", id)
      }
      return id
    } catch {
      return ""
    }
  }

  // Guarda el carrito con el contacto del cliente apenas lo escribe (carrito abandonado)
  const saveCart = (form: HTMLFormElement) => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      const f = Object.fromEntries(new FormData(form).entries()) as Record<string, string>
      if (!f.email && !f.phone) return
      fetch("/api/carts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: cartSession(),
          name: `${f.firstName ?? ""} ${f.lastName ?? ""}`.trim(),
          email: f.email,
          phone: f.phone,
          lang: document.documentElement.lang,
          items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity, certificate: !!i.certificate, engraving: i.engraving || "", ringSize: i.ringSize || "" })),
        }),
      }).catch(() => {})
    }, 600)
  }

  // Guarda el pedido en Supabase (los precios los recalcula el servidor)
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const noSize = items.find((i) => i.product.category === "anillos" && !i.ringSize)
    if (noSize) return setError(t("ring.missingCheckout", { name: noSize.product.name }))
    setIsSubmitting(true)
    setError("")
    const f = Object.fromEntries(new FormData(e.currentTarget).entries())
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: f,
          paymentMethod,
          lang: document.documentElement.lang,
          cartSession: cartSession(),
          items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity, certificate: !!i.certificate, engraving: i.engraving || "", ringSize: i.ringSize || "" })),
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || t("co.error"))
      if (saveTimer.current) clearTimeout(saveTimer.current)
      try {
        localStorage.removeItem("hsm-cart-session")
      } catch {}
      clearCart()
      router.push(`/pedido-confirmado?n=${encodeURIComponent(json.orderNumber)}&m=${paymentMethod}`)
    } catch (err: any) {
      setError(err.message)
      setIsSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <main className="min-h-screen">
        <Header />
        <section className="pt-28 pb-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-3xl font-semibold mb-4">{t("co.empty")}</h1>
            <Button asChild className="font-[family-name:var(--font-montserrat)]">
              <Link href="/catalogo">{t("co.toCatalog")}</Link>
            </Button>
          </div>
        </section>
        <Footer />
      </main>
    )
  }

  return (
    <main className="min-h-screen">
      <Header />

      <section className="pt-28 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Back Link */}
          <Link
            href="/carrito"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 font-[family-name:var(--font-montserrat)]"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("co.back")}
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} onBlur={(e) => saveCart(e.currentTarget)} className="space-y-8">
                {/* Contact Information */}
                <div>
                  <h2 className="text-xl font-semibold mb-6">{t("co.contact")}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName" className="font-[family-name:var(--font-montserrat)]">
                        {t("co.firstName")}
                      </Label>
                      <Input id="firstName" name="firstName" required className="font-[family-name:var(--font-montserrat)]" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName" className="font-[family-name:var(--font-montserrat)]">
                        {t("co.lastName")}
                      </Label>
                      <Input id="lastName" name="lastName" required className="font-[family-name:var(--font-montserrat)]" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="font-[family-name:var(--font-montserrat)]">
                        {t("co.email")}
                      </Label>
                      <Input id="email" name="email" type="email" required className="font-[family-name:var(--font-montserrat)]" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="font-[family-name:var(--font-montserrat)]">
                        {t("co.phone")}
                      </Label>
                      <Input id="phone" name="phone" type="tel" required className="font-[family-name:var(--font-montserrat)]" />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="document" className="font-[family-name:var(--font-montserrat)]">
                        {t("co.document")}
                      </Label>
                      <Input id="document" name="document" maxLength={30} className="font-[family-name:var(--font-montserrat)]" />
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div>
                  <h2 className="text-xl font-semibold mb-6">{t("co.shipping")}</h2>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="address" className="font-[family-name:var(--font-montserrat)]">
                        {t("co.address")}
                      </Label>
                      <Input
                        id="address" name="address"
                        placeholder={t("co.addressPh")}
                        required
                        className="font-[family-name:var(--font-montserrat)]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city" className="font-[family-name:var(--font-montserrat)]">
                          {t("co.city")}
                        </Label>
                        <Input id="city" name="city" required className="font-[family-name:var(--font-montserrat)]" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="state" className="font-[family-name:var(--font-montserrat)]">
                          {t("co.state")}
                        </Label>
                        <Input id="state" name="state" required className="font-[family-name:var(--font-montserrat)]" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="zip" className="font-[family-name:var(--font-montserrat)]">
                          {t("co.zip")}
                        </Label>
                        <Input id="zip" name="zip" className="font-[family-name:var(--font-montserrat)]" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="notes" className="font-[family-name:var(--font-montserrat)]">
                        {t("co.notes")}
                      </Label>
                      <Textarea
                        id="notes"
                        name="notes"
                        placeholder={t("co.notesPh")}
                        className="font-[family-name:var(--font-montserrat)]"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <h2 className="text-xl font-semibold mb-6">{t("co.payment")}</h2>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
                    {[
                      { value: "transfer", label: t("pay.transfer"), icon: Building2 },
                      { value: "whatsapp", label: t("pay.whatsapp"), icon: MessageCircle },
                      { value: "cash", label: t("pay.cash"), icon: Store },
                    ].map((m) => (
                      <div key={m.value} className="flex items-center space-x-3 border border-border p-4 rounded-lg has-[:checked]:border-primary">
                        <RadioGroupItem value={m.value} id={m.value} />
                        <Label htmlFor={m.value} className="flex-1 cursor-pointer flex items-center gap-3 font-[family-name:var(--font-montserrat)]">
                          <m.icon className="h-5 w-5 text-muted-foreground" />
                          {m.label}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                  <div className="mt-6 p-4 bg-secondary/30 rounded-lg">
                    <p className="text-sm text-muted-foreground font-[family-name:var(--font-montserrat)]">
                      {t("co.noCharge")}
                    </p>
                  </div>
                </div>

                {error && <p className="text-sm text-destructive font-[family-name:var(--font-montserrat)]">{error}</p>}

                <Button
                  type="submit"
                  size="lg"
                  className="w-full font-[family-name:var(--font-montserrat)]"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? t("co.sending") : t("co.confirm")}
                </Button>
              </form>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="sticky top-28">
                <OrderSummary showCheckoutButton={false} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
