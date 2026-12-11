"use client"

import Link from "next/link"
import { CalendarDays, MessageCircle, Shield, Truck } from "lucide-react"
import { useT } from "@/lib/preferences"

const services = [
  { icon: Shield, key: "cert", href: "/verificar" },
  { icon: Truck, key: "ship", href: null },
  { icon: CalendarDays, key: "appt", href: "/agendar-cita" },
  { icon: MessageCircle, key: "care", href: "/contacto" },
]

export function ServicesSection() {
  const t = useT()
  return (
    <section className="py-24 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-sm tracking-[0.2em] text-primary mb-2 block font-[family-name:var(--font-montserrat)]">
            {t("services.eyebrow")}
          </span>
          <h2 className="text-3xl sm:text-4xl font-semibold text-foreground">{t("services.title")}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service) => {
            const inner = (
              <>
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 text-primary mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <service.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-3">{t(`services.${service.key}.t`)}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed font-[family-name:var(--font-montserrat)]">
                  {t(`services.${service.key}.d`)}
                </p>
              </>
            )
            const cls = "block text-center p-6 border border-border hover:border-primary/30 transition-colors group"
            return service.href ? (
              <Link key={service.key} href={service.href} className={cls}>{inner}</Link>
            ) : (
              <div key={service.key} className={cls}>{inner}</div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
