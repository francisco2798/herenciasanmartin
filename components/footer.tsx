"use client"

import Link from "next/link"
import { Mail, Phone, MapPin, Lock } from "lucide-react"
import { SocialLinks } from "@/components/social-links"
import { useStoreSettings } from "@/lib/use-store-settings"
import { useT } from "@/lib/preferences"

export function Footer() {
  const settings = useStoreSettings()
  const t = useT()
  return (
    <footer className="bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex flex-col">
              <span className="text-2xl font-semibold tracking-wider">ESMERALDA</span>
              <span className="text-xs tracking-[0.3em] text-background/60 font-[family-name:var(--font-montserrat)]">
                Herencia san Martin esmeraldas
              </span>
            </div>
            <p className="text-sm text-background/70 leading-relaxed font-[family-name:var(--font-montserrat)]">
              {t("footer.tagline")}
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold tracking-wide">{t("footer.nav")}</h3>
            <ul className="space-y-2 font-[family-name:var(--font-montserrat)]">
              {[
                ["nav.catalog", "/catalogo"],
                ["nav.collections", "/colecciones"],
                ["nav.guide", "/guia-esmeralda"],
                ["nav.blog", "/blog"],
                ["nav.ringSizes", "/guia-tallas"],
                ["nav.about", "/nosotros"],
                ["nav.contact", "/contacto"],
              ].map(([key, href]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-background/70 hover:text-background transition-colors">
                    {t(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold tracking-wide">{t("footer.services")}</h3>
            <ul className="space-y-2 font-[family-name:var(--font-montserrat)]">
              <li>
                <Link href="/cotizacion" className="text-sm text-background/70 hover:text-background transition-colors">
                  {t("footer.quote")}
                </Link>
              </li>
              <li>
                <Link href="/disena-tu-joya" className="text-sm text-background/70 hover:text-background transition-colors">
                  {t("nav.design")}
                </Link>
              </li>
              <li>
                <Link href="/agendar-cita" className="text-sm text-background/70 hover:text-background transition-colors">
                  {t("nav.appointment")}
                </Link>
              </li>
              <li>
                <Link href="/verificar" className="text-sm text-background/70 hover:text-background transition-colors">
                  {t("nav.verify")}
                </Link>
              </li>
              <li>
                <Link href="/garantia" className="text-sm text-background/70 hover:text-background transition-colors">
                  {t("nav.warranty")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold tracking-wide">{t("footer.contact")}</h3>
            <ul className="space-y-3 font-[family-name:var(--font-montserrat)]">
              <li className="flex items-center gap-3 text-sm text-background/70 min-w-[250px]">
                <Phone className="h-4 w-4" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-background/70">
                <Mail className="h-4 w-4 shrink-0" />
                <span>{settings.email}</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-background/70">
                <MapPin className="h-4 w-4 mt-0.5" />
                <span>{settings.address}</span>
              </li>
            </ul>
            <SocialLinks variant="footer" className="gap-1 pt-2 -ml-2 flex-wrap" iconClassName="h-5 w-5" />
          </div>
        </div>

        <div className="border-t border-background/20 mt-12 pt-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm text-background/60 font-[family-name:var(--font-montserrat)]">
              © {new Date().getFullYear()} Herencia san Martin esmeraldas. {t("footer.rights")}
            </p>
            <div className="flex items-center gap-6 text-sm text-background/60 font-[family-name:var(--font-montserrat)]">
              <Link href="/privacidad" className="hover:text-background transition-colors">
                {t("footer.privacy")}
              </Link>
              <Link href="/terminos" className="hover:text-background transition-colors">
                {t("footer.terms")}
              </Link>
              <Link
                href="/login"
                aria-label="Administración"
                title="Administración"
                className="inline-flex items-center justify-center h-8 w-8 rounded-full border border-background/30 hover:text-background hover:border-background transition-colors"
              >
                <Lock className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
