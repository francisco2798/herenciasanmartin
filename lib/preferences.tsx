"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { DICT, type Lang } from "./i18n-dict"
import {
  categoryLabels,
  categoryLabelsEn,
  gemstoneLabels,
  gemstoneLabelsEn,
  materialLabels,
  materialLabelsEn,
} from "./data"
import { useStoreSettings } from "./use-store-settings"
import type { Product } from "./types"

export type Currency = "COP" | "USD"

interface Prefs {
  lang: Lang
  currency: Currency
  usdRate: number
  setLang: (l: Lang) => void
  setCurrency: (c: Currency) => void
}

const Ctx = createContext<Prefs>({
  lang: "es",
  currency: "COP",
  usdRate: 4000,
  setLang: () => {},
  setCurrency: () => {},
})

/** Idioma y moneda elegidos por el visitante (se recuerdan en su navegador) */
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("es")
  const [currency, setCurrencyState] = useState<Currency>("COP")
  const settings = useStoreSettings() as any
  const usdRate = Number(settings.usdRate) > 0 ? Number(settings.usdRate) : 4000

  useEffect(() => {
    try {
      const l = localStorage.getItem("hsm-lang")
      const c = localStorage.getItem("hsm-currency")
      if (l === "en" || l === "es") setLangState(l)
      if (c === "USD" || c === "COP") setCurrencyState(c)
    } catch {}
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem("hsm-lang", l)
    } catch {}
  }, [])
  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c)
    try {
      localStorage.setItem("hsm-currency", c)
    } catch {}
  }, [])

  const value = useMemo(() => ({ lang, currency, usdRate, setLang, setCurrency }), [lang, currency, usdRate, setLang, setCurrency])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const usePrefs = () => useContext(Ctx)

/** Traducción: t("clave") o t("clave", { n: 3 }) */
export function useT() {
  const { lang } = usePrefs()
  return useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      let s = DICT[lang][key] ?? DICT.es[key] ?? key
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
      return s
    },
    [lang],
  )
}

/** Formatea un precio guardado en COP según la moneda elegida */
export function useMoney() {
  const { currency, usdRate } = usePrefs()
  return useCallback(
    (cop: number) =>
      currency === "USD"
        ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cop / usdRate >= 100 ? 0 : 2 }).format(cop / usdRate)
        : new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(cop),
    [currency, usdRate],
  )
}

/** Componente de precio para usar dentro de páginas del servidor */
export function Price({ value, className }: { value: number; className?: string }) {
  const money = useMoney()
  return <span className={className}>{money(value)}</span>
}

/** Texto traducido para usar dentro de páginas del servidor */
export function T({ k, vars }: { k: string; vars?: Record<string, string | number> }) {
  const t = useT()
  return <>{t(k, vars)}</>
}

/** Nombre, descripción y etiquetas del producto en el idioma elegido */
export function useLocalized() {
  const { lang } = usePrefs()
  return useMemo(
    () => ({
      name: (p: Product) => (lang === "en" && p.nameEn ? p.nameEn : p.name),
      description: (p: Product) => (lang === "en" && p.descriptionEn ? p.descriptionEn : p.description),
      category: (c: string) => (lang === "en" ? categoryLabelsEn[c] : categoryLabels[c]) ?? c,
      material: (m: string) => (lang === "en" ? materialLabelsEn[m] : materialLabels[m]) ?? m,
      gemstone: (g: string) => (lang === "en" ? gemstoneLabelsEn[g] : gemstoneLabels[g]) ?? g,
    }),
    [lang],
  )
}
