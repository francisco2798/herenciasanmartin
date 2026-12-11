"use client"

import Link from "next/link"
import Image from "next/image";

import { useState } from "react"
import { CalendarDays, Heart, Menu, ShoppingBag } from "lucide-react"
import { useShortlists } from "@/lib/shortlists"
import { AnnouncementBar } from "@/components/announcement-bar"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useCart } from "@/lib/cart-context"
import { SocialLinks, SocialMenu } from "@/components/social-links"
import { SearchButton } from "@/components/search-dialog"
import { PrefsSwitcher } from "@/components/prefs-switcher"
import { useT } from "@/lib/preferences"

const navigation = [
  { key: "nav.home", href: "/" },
  { key: "nav.catalog", href: "/catalogo" },
  { key: "nav.collections", href: "/colecciones" },
  { key: "nav.guideShort", href: "/guia-esmeralda" },
  { key: "nav.about", href: "/nosotros" },
  { key: "nav.contact", href: "/contacto" },
]

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const { totalItems } = useCart()
  const { favorites } = useShortlists()
  const t = useT()

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <AnnouncementBar />
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
              <Link href="/" className="flex items-center gap-2 shrink-0 mr-6">
                <Image 
                  src="/logo2.png" 
                  alt="Logo Esmeralda" 
                  width={50} 
                  height={50} 
                  className="rounded-full"
                />
                <div className="flex flex-col">
                  <span className="text-2xl font-semibold tracking-wider text-primary">ESMERALDAS</span>
                  <span className="text-xs tracking-[0.3em] text-muted-foreground font-[family-name:var(--font-montserrat)]">
                    Herencia san Martin
                  </span>
                </div>
              </Link>
          {/* Desktop Navigation */}
          <div className="hidden lg:flex lg:items-center lg:gap-5 xl:gap-8">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap text-sm font-medium text-foreground/80 hover:text-primary transition-colors tracking-wide font-[family-name:var(--font-montserrat)]"
              >
                {t(item.key)}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Redes sociales (se configuran en Admin → Configuración) */}
            {/* Redes sociales: un solo botón que las despliega todas (en el celular están dentro del menú) */}
            <SocialMenu className="hidden md:inline-flex" label={t("header.social")} />
            <SearchButton />

            <Link href="/agendar-cita" className="hidden sm:flex" title={t("nav.appointment")}>
              <Button variant="ghost" size="icon" aria-label={t("nav.appointment")}>
                <CalendarDays className="h-5 w-5" />
              </Button>
            </Link>

            <div className="hidden sm:block">
              <PrefsSwitcher />
            </div>

            <Link href="/favoritos" title={t("fav.title")}>
              <Button variant="ghost" size="icon" className="relative" aria-label={t("fav.title")}>
                <Heart className="h-5 w-5" />
                {favorites.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-[family-name:var(--font-montserrat)]">
                    {favorites.length}
                  </span>
                )}
              </Button>
            </Link>

            <Link href="/carrito">
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingBag className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-[family-name:var(--font-montserrat)]">
                    {totalItems}
                  </span>
                )}
                <span className="sr-only">{t("header.cart")}</span>
              </Button>
            </Link>

            {/* Mobile menu */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">{t("header.menu")}</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:w-80">
                <SheetTitle className="sr-only">{t("header.menuTitle")}</SheetTitle>
                <div className="flex flex-col gap-6 mt-8">
                  {navigation.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="text-lg font-medium text-foreground hover:text-primary transition-colors"
                    >
                      {t(item.key)}
                    </Link>
                  ))}
                  <Link
                    href="/agendar-cita"
                    onClick={() => setIsOpen(false)}
                    className="text-lg font-medium text-foreground hover:text-primary transition-colors flex items-center gap-2"
                  >
                    <CalendarDays className="h-5 w-5" /> {t("nav.appointment")}
                  </Link>
                  <hr className="border-border" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs tracking-[0.2em] text-muted-foreground font-[family-name:var(--font-montserrat)]">
                      {t("header.lang").toUpperCase()} / {t("header.currency").toUpperCase()}
                    </span>
                    <PrefsSwitcher />
                  </div>
                  <div>
                    <p className="text-xs tracking-[0.2em] text-muted-foreground mb-2 font-[family-name:var(--font-montserrat)]">{t("header.follow")}</p>
                    <SocialLinks className="-ml-2 flex-wrap" iconClassName="h-5 w-5" />
                  </div>
                  <Link
                    href="/admin"
                    onClick={() => setIsOpen(false)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors font-[family-name:var(--font-montserrat)]"
                  >
                    {t("header.admin")}
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>
    </header>
  )
}
