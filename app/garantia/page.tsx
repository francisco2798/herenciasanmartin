"use client"

import Link from "next/link"
import { BadgeCheck, ShieldCheck } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { Button } from "@/components/ui/button"
import { usePrefs, useT } from "@/lib/preferences"
import { useStoreSettings } from "@/lib/use-store-settings"
import { DEFAULT_SETTINGS } from "@/lib/settings"

const font = "font-[family-name:var(--font-montserrat)]"

/** Convierte el texto de Configuración → Garantía en secciones (títulos en MAYÚSCULAS, puntos con "•") */
function PolicyText({ text }: { text: string }) {
  const blocks: { title?: string; items: string[]; paras: string[] }[] = []
  let cur: (typeof blocks)[number] = { items: [], paras: [] }
  for (const raw of text.split("\n")) {
    const line = raw.trim()
    if (!line) continue
    const isTitle = line.length < 60 && line === line.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(line) && !line.startsWith("•")
    if (isTitle) {
      if (cur.title || cur.items.length || cur.paras.length) blocks.push(cur)
      cur = { title: line, items: [], paras: [] }
    } else if (/^[•\-*]/.test(line)) cur.items.push(line.replace(/^[•\-*]\s*/, ""))
    else cur.paras.push(line)
  }
  blocks.push(cur)
  return (
    <div className="space-y-10">
      {blocks.map((b, i) => (
        <div key={i}>
          {b.title && (
            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4">{b.title.charAt(0) + b.title.slice(1).toLowerCase()}</h2>
          )}
          {b.paras.map((p, j) => (
            <p key={j} className={`text-foreground/80 leading-relaxed mb-3 ${font}`}>{p}</p>
          ))}
          {b.items.length > 0 && (
            <ul className="space-y-3">
              {b.items.map((it, j) => (
                <li key={j} className={`flex gap-3 text-foreground/80 leading-relaxed ${font}`}>
                  <BadgeCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span>{it}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  )
}

export default function GarantiaPage() {
  const t = useT()
  const { lang } = usePrefs()
  const s = useStoreSettings() as any
  const text = (lang === "en" ? s.warrantyTextEn || DEFAULT_SETTINGS.warrantyTextEn : s.warrantyText || DEFAULT_SETTINGS.warrantyText) as string

  return (
    <main className="min-h-screen">
      <Header />
      <section className="pt-28 pb-12 bg-secondary/30">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <ShieldCheck className="h-10 w-10 text-primary mx-auto mb-4" />
          <span className={`text-sm tracking-[0.2em] text-primary mb-2 block ${font}`}>{t("warranty.eyebrow")}</span>
          <h1 className="text-3xl sm:text-4xl font-semibold text-foreground">{t("warranty.pageTitle")}</h1>
          <p className={`text-muted-foreground mt-4 ${font}`}>{t("warranty.pageText")}</p>
        </div>
      </section>
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <PolicyText text={text} />
          <div className="mt-14 rounded-lg border border-border p-6 text-center">
            <p className="font-semibold text-lg">{t("warranty.questions")}</p>
            <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild className={font}><Link href="/contacto">{t("nav.contact")}</Link></Button>
              <Button asChild variant="outline" className={`bg-transparent ${font}`}><Link href="/verificar">{t("nav.verify")}</Link></Button>
            </div>
          </div>
        </div>
      </section>
      <Footer />
      <WhatsAppButton />
    </main>
  )
}
