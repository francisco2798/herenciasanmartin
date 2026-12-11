"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { Mail, MessageCircle, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SocialLinks } from "@/components/social-links"
import { useStoreSettings } from "@/lib/use-store-settings"
import { usePrefs } from "@/lib/preferences"

const font = "font-[family-name:var(--font-montserrat)]"

/** Página que ven los visitantes mientras la tienda está en mantenimiento */
export default function MantenimientoPage() {
  const s = useStoreSettings() as any
  const { lang, setLang } = usePrefs()
  const en = lang === "en"
  const [left, setLeft] = useState<number | null>(null)

  useEffect(() => {
    if (!s.maintenanceUntil) return
    const end = new Date(s.maintenanceUntil).getTime()
    const tick = () => setLeft(Math.max(0, end - Date.now()))
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [s.maintenanceUntil])

  const parts =
    left !== null && left > 0
      ? [
          [Math.floor(left / 86400000), en ? "days" : "días"],
          [Math.floor((left / 3600000) % 24), en ? "hours" : "horas"],
          [Math.floor((left / 60000) % 60), en ? "min" : "min"],
          [Math.floor((left / 1000) % 60), en ? "sec" : "seg"],
        ]
      : null
  const msg = (en ? s.maintenanceMessageEn : s.maintenanceMessage) || s.maintenanceMessage
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(en ? "Hello, I would like information about your jewelry" : "Hola, quisiera información sobre sus joyas")}` : null

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16 bg-gradient-to-b from-background to-secondary/50 text-center">
      <button onClick={() => setLang(en ? "es" : "en")} className={`absolute top-5 right-5 text-xs border border-border rounded-full px-3 py-1 ${font}`}>
        {en ? "Español" : "English"}
      </button>
      <Image src="/logo.png" alt={s.storeName} width={120} height={120} className="h-24 w-auto mb-8" priority />
      <p className={`text-sm tracking-[0.3em] text-primary mb-3 ${font}`}>{en ? "WE'LL BE BACK SOON" : "VOLVEMOS PRONTO"}</p>
      <h1 className="text-4xl sm:text-5xl font-semibold text-foreground max-w-2xl">{s.storeName}</h1>
      <p className={`text-muted-foreground mt-6 max-w-xl leading-relaxed ${font}`}>{msg}</p>

      {parts && (
        <div className="mt-10 flex gap-3 sm:gap-5">
          {parts.map(([n, l]) => (
            <div key={l as string} className="w-20 sm:w-24 rounded-lg border border-border bg-background py-4">
              <p className="text-3xl sm:text-4xl font-semibold tabular-nums">{String(n).padStart(2, "0")}</p>
              <p className={`text-xs text-muted-foreground mt-1 ${font}`}>{l}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 flex flex-wrap gap-3 justify-center">
        {wa && (
          <Button asChild className={`gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white ${font}`}>
            <a href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
          </Button>
        )}
        {s.email && (
          <Button asChild variant="outline" className={`gap-2 bg-transparent ${font}`}>
            <a href={`mailto:${s.email}`}><Mail className="h-4 w-4" /> {s.email}</a>
          </Button>
        )}
        {s.phone && (
          <Button asChild variant="outline" className={`gap-2 bg-transparent ${font}`}>
            <a href={`tel:${String(s.phone).replace(/\s/g, "")}`}><Phone className="h-4 w-4" /> {s.phone}</a>
          </Button>
        )}
      </div>
      <SocialLinks className="mt-8 justify-center" iconClassName="h-5 w-5" />
      <Link href="/verificar" className={`mt-10 text-xs text-muted-foreground hover:text-primary ${font}`}>
        {en ? "Verify a certificate of authenticity" : "Verificar un certificado de autenticidad"}
      </Link>
    </main>
  )
}
