"use client"

import Link from "next/link"
import { ArrowRight, CalendarDays, FileText, MessageCircle, ShieldCheck, Sparkles, BadgeCheck, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useT } from "@/lib/preferences"

const font = "font-[family-name:var(--font-montserrat)]"

// Servicios con acceso directo (página principal)
const services = [
  { icon: FileText, key: "quote", href: "/cotizacion" },
  { icon: Sparkles, key: "design", href: "/disena-tu-joya" },
  { icon: CalendarDays, key: "appt", href: "/agendar-cita" },
  { icon: ShieldCheck, key: "cert", href: "/verificar" },
  { icon: BadgeCheck, key: "warranty", href: "/garantia" },
]

export function ServicesSection() {
  const t = useT()
  return (
    <section className="py-24 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className={`text-sm tracking-[0.2em] text-primary mb-2 block ${font}`}>{t("services.eyebrow")}</span>
          <h2 className="text-3xl sm:text-4xl font-semibold text-foreground">{t("services.title")}</h2>
        </div>

        <div className="flex flex-wrap justify-center gap-6">
          {services.map((s) => (
            <div
              key={s.key}
              className="group flex w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] flex-col items-center text-center p-8 border border-border hover:border-primary/40 hover:shadow-lg transition-all bg-card"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 text-primary mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <s.icon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">{t(`services.${s.key}.t`)}</h3>
              <p className={`text-sm text-muted-foreground leading-relaxed flex-1 ${font}`}>{t(`services.${s.key}.d`)}</p>
              <Button asChild className={`mt-6 gap-2 ${font}`}>
                <Link href={s.href}>
                  {t(`services.${s.key}.btn`)} <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          ))}
        </div>

        {/* Lo que siempre incluye la compra */}
        <div className={`mt-12 flex flex-wrap justify-center gap-x-10 gap-y-3 text-sm text-muted-foreground ${font}`}>
          <span className="inline-flex items-center gap-2"><Truck className="h-4 w-4 text-primary" /> {t("services.ship.t")}: {t("services.ship.d")}</span>
          <Link href="/contacto" className="inline-flex items-center gap-2 hover:text-primary">
            <MessageCircle className="h-4 w-4 text-primary" /> {t("services.care.t")}
          </Link>
        </div>
      </div>
    </section>
  )
}
