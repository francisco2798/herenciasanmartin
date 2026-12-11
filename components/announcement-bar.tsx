"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { X } from "lucide-react"
import { usePrefs } from "@/lib/preferences"

type Active = { id: string; announcement: string; announcement_en?: string | null; link?: string | null; color?: string | null; ends_at: string }

const COLORS: Record<string, string> = {
  primary: "bg-primary text-primary-foreground",
  gold: "bg-[#c9a24a] text-[#1f2a24]",
  red: "bg-red-700 text-white",
  dark: "bg-foreground text-background",
}

/** Barra de anuncio de la campaña de temporada activa (Admin → Calendario) */
export function AnnouncementBar() {
  const { lang } = usePrefs()
  const [a, setA] = useState<Active | null>(null)
  const [closed, setClosed] = useState(true)

  useEffect(() => {
    fetch("/api/campaigns")
      .then((r) => r.json())
      .then((j) => {
        if (!j.active) return
        setA(j.active)
        try {
          setClosed(sessionStorage.getItem(`hsm-ann-${j.active.id}`) === "1")
        } catch {
          setClosed(false)
        }
      })
      .catch(() => {})
  }, [])

  // El encabezado es fijo: se baja el contenido de la página para que la barra no lo tape
  const visible = !!a && !closed
  useEffect(() => {
    document.body.style.paddingTop = visible ? "36px" : ""
    return () => {
      document.body.style.paddingTop = ""
    }
  }, [visible])

  if (!visible || !a) return null
  const text = lang === "en" && a.announcement_en ? a.announcement_en : a.announcement
  const content = <span className="truncate">{text}</span>

  return (
    <div className={`h-9 flex items-center justify-center gap-3 px-10 text-xs sm:text-sm font-[family-name:var(--font-montserrat)] relative ${COLORS[a.color ?? "primary"] ?? COLORS.primary}`}>
      {a.link ? (
        <Link href={a.link} className="hover:underline underline-offset-2 truncate">
          {content} →
        </Link>
      ) : (
        content
      )}
      <button
        onClick={() => {
          setClosed(true)
          try {
            sessionStorage.setItem(`hsm-ann-${a.id}`, "1")
          } catch {}
        }}
        className="absolute right-3 opacity-80 hover:opacity-100"
        aria-label="Cerrar"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
