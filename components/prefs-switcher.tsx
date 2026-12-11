"use client"

import { Check, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { usePrefs, useT } from "@/lib/preferences"

/** Selector de idioma (ES/EN) y moneda (COP/USD) */
export function PrefsSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, currency, setLang, setCurrency } = usePrefs()
  const t = useT()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size={compact ? "icon" : "sm"} className="gap-1.5 px-2 font-[family-name:var(--font-montserrat)]" aria-label={`${t("header.lang")} / ${t("header.currency")}`}>
          <Globe className="h-4 w-4" />
          {!compact && (
            <span className="text-xs font-medium">
              {lang.toUpperCase()} · {currency}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 font-[family-name:var(--font-montserrat)]">
        <DropdownMenuLabel>{t("header.lang")}</DropdownMenuLabel>
        {(
          [
            ["es", "Español"],
            ["en", "English"],
          ] as const
        ).map(([code, label]) => (
          <DropdownMenuItem key={code} onSelect={() => setLang(code)} className="justify-between">
            {label} {lang === code && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t("header.currency")}</DropdownMenuLabel>
        {(
          [
            ["COP", "Pesos (COP)"],
            ["USD", "Dólares (USD)"],
          ] as const
        ).map(([code, label]) => (
          <DropdownMenuItem key={code} onSelect={() => setCurrency(code)} className="justify-between">
            {label} {currency === code && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
