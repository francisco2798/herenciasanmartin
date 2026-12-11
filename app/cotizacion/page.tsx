"use client"

import type React from "react"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Check } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { categoryLabels, materialLabels } from "@/lib/data"
import type { Product } from "@/lib/types"
import { useLocalized, useT } from "@/lib/preferences"

function CotizacionForm() {
  const t = useT()
  const loc = useLocalized()
  const searchParams = useSearchParams()
  const productId = searchParams.get("producto")

  const [selectedProduct, setSelectedProduct] = useState<string>("")
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    fetch("/api/products").then((r) => r.json()).then((j) => setProducts(j.products ?? [])).catch(() => {})
  }, [])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  useEffect(() => {
    if (productId) {
      setSelectedProduct(productId)
    }
  }, [productId])

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsSubmitting(true);

  const formData = new FormData(e.currentTarget as HTMLFormElement);
  const data = Object.fromEntries(formData.entries());

  try {
    const res = await fetch("/api/sendQuote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      setIsSubmitted(true);
    } else {
      const j = await res.json().catch(() => ({}));
      alert(j.message || t("quote.err"));
    }
  } catch (error) {
    console.error(error);
    alert(t("quote.conn"));
  } finally {
    setIsSubmitting(false);
  }
};

  if (isSubmitted) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-8">
          <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center">
            <Check className="h-8 w-8 text-primary-foreground" />
          </div>
        </div>
        <h2 className="text-2xl font-semibold mb-4">{t("quote.sent")}</h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto font-[family-name:var(--font-montserrat)]">
          {t("quote.sentText")}
        </p>
        <Button onClick={() => setIsSubmitted(false)} className="font-[family-name:var(--font-montserrat)]">
          {t("quote.another")}
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Personal Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="font-[family-name:var(--font-montserrat)]">
            {t("quote.name")}
          </Label>
          <Input id="name" name="name" required className="font-[family-name:var(--font-montserrat)]" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email" className="font-[family-name:var(--font-montserrat)]">
            {t("quote.email")}
          </Label>
          <Input id="email" name="email" type="email" required className="font-[family-name:var(--font-montserrat)]" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone" className="font-[family-name:var(--font-montserrat)]">
            {t("quote.phone")}
          </Label>
          <Input id="phone" name="phone" type="tel" required className="font-[family-name:var(--font-montserrat)]" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="company" className="font-[family-name:var(--font-montserrat)]">
            {t("quote.company")}
          </Label>
          <Input id="company" name="company" className="font-[family-name:var(--font-montserrat)]" />
        </div>
      </div>

      {/* Product Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">{t("quote.details")}</h3>

        <div className="space-y-2">
          <Label className="font-[family-name:var(--font-montserrat)]">{t("quote.product")}</Label>
          <Select name="productId" value={selectedProduct} onValueChange={setSelectedProduct}>
            <SelectTrigger className="font-[family-name:var(--font-montserrat)]">
              <SelectValue placeholder={t("quote.productPh")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="custom" className="font-[family-name:var(--font-montserrat)]">
                {t("quote.custom")}
              </SelectItem>
              {products.map((product) => (
                <SelectItem key={product.id} value={product.id} className="font-[family-name:var(--font-montserrat)]">
                  {loc.name(product)} - {product.sku}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="font-[family-name:var(--font-montserrat)]">{t("quote.type")}</Label>
            <Select name="category">
              <SelectTrigger className="font-[family-name:var(--font-montserrat)]">
                <SelectValue placeholder={t("quote.select")} />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(categoryLabels).map((value) => [value, loc.category(value)] as const).map(([value, label]) => (
                  <SelectItem key={value} value={value} className="font-[family-name:var(--font-montserrat)]">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="font-[family-name:var(--font-montserrat)]">{t("quote.material")}</Label>
            <Select name="material">
              <SelectTrigger className="font-[family-name:var(--font-montserrat)]">
                <SelectValue placeholder={t("quote.select")} />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(materialLabels).map((value) => [value, loc.material(value)] as const).map(([value, label]) => (
                  <SelectItem key={value} value={value} className="font-[family-name:var(--font-montserrat)]">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="budget" className="font-[family-name:var(--font-montserrat)]">
            {t("quote.budget")}
          </Label>
          <Select name="budget">
            <SelectTrigger className="font-[family-name:var(--font-montserrat)]">
              <SelectValue placeholder={t("quote.budgetPh")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0-5" className="font-[family-name:var(--font-montserrat)]">
                {t("quote.b1")}
              </SelectItem>
              <SelectItem value="5-10" className="font-[family-name:var(--font-montserrat)]">
                $5,000,000 - $10,000,000 COP
              </SelectItem>
              <SelectItem value="10-20" className="font-[family-name:var(--font-montserrat)]">
                $10,000,000 - $20,000,000 COP
              </SelectItem>
              <SelectItem value="20-50" className="font-[family-name:var(--font-montserrat)]">
                $20,000,000 - $50,000,000 COP
              </SelectItem>
              <SelectItem value="50+" className="font-[family-name:var(--font-montserrat)]">
                {t("quote.b5")}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Message */}
      <div className="space-y-2">
        <Label htmlFor="message" className="font-[family-name:var(--font-montserrat)]">
          {t("quote.describe")}
        </Label>
        <Textarea
          id="message"
          name="message"
          rows={5}
          placeholder={t("quote.describePh")}
          required
          className="font-[family-name:var(--font-montserrat)]"
        />
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full font-[family-name:var(--font-montserrat)]"
        disabled={isSubmitting}
      >
        {isSubmitting ? t("contact.sending") : t("hero.quote")}
      </Button>

      <p className="text-xs text-muted-foreground text-center font-[family-name:var(--font-montserrat)]">
        {t("quote.consent")}
      </p>
    </form>
  )
}

export default function CotizacionPage() {
  const t = useT()
  return (
    <main className="min-h-screen">
      <Header />

      <section className="pt-28 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Info */}
            <div>
              <span className="text-sm tracking-[0.2em] text-primary mb-2 block font-[family-name:var(--font-montserrat)]">
                {t("quote.eyebrow")}
              </span>
              <h1 className="text-3xl sm:text-4xl font-semibold text-foreground mb-6">{t("quote.title")}</h1>
              <p className="text-muted-foreground leading-relaxed mb-8 font-[family-name:var(--font-montserrat)]">
                {t("quote.subtitle")}
              </p>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-primary font-semibold font-[family-name:var(--font-montserrat)]">1</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{t("quote.s1")}</h3>
                    <p className="text-sm text-muted-foreground font-[family-name:var(--font-montserrat)]">
                      {t("quote.s1d")}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-primary font-semibold font-[family-name:var(--font-montserrat)]">2</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{t("quote.s2")}</h3>
                    <p className="text-sm text-muted-foreground font-[family-name:var(--font-montserrat)]">
                      {t("quote.s2d")}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-primary font-semibold font-[family-name:var(--font-montserrat)]">3</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{t("quote.s3")}</h3>
                    <p className="text-sm text-muted-foreground font-[family-name:var(--font-montserrat)]">
                      {t("quote.s3d")}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="bg-card p-6 sm:p-8 rounded-lg border border-border">
              <Suspense fallback={<div className="animate-pulse h-96 bg-secondary/30 rounded-lg" />}>
                <CotizacionForm />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </main>
  )
}
