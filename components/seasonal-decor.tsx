"use client"

import { useEffect, useMemo, useState } from "react"
import { usePathname } from "next/navigation"
import { Sparkles, X } from "lucide-react"
import { useStoreSettings } from "@/lib/use-store-settings"
import { seasonFor, type Season } from "@/lib/seasons"

// Figuras de cada temporada (SVG pequeños)
const SHAPES: Record<Exclude<Season, "none">, { color: string[]; svg: (c: string) => React.ReactNode }> = {
  navidad: {
    color: ["#ffffff", "#e8f1ff", "#d8e6f3"],
    svg: (c) => (
      <g stroke={c} strokeWidth="1.6" strokeLinecap="round">
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a} 12 12)`}>
            <line x1="12" y1="2" x2="12" y2="22" />
            <line x1="12" y1="5" x2="9.5" y2="3" /><line x1="12" y1="5" x2="14.5" y2="3" />
            <line x1="12" y1="19" x2="9.5" y2="21" /><line x1="12" y1="19" x2="14.5" y2="21" />
          </g>
        ))}
      </g>
    ),
  },
  amor: {
    color: ["#e11d48", "#f43f5e", "#fb7185", "#c9a24a"],
    svg: (c) => <path fill={c} d="M12 21s-7.5-4.6-9.6-9.2C.8 8.3 2.9 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.7 0 5.8 3.8 4.2 7.3C19.5 16.4 12 21 12 21z" />,
  },
  madre: {
    color: ["#f9a8d4", "#fbcfe8", "#f472b6", "#fde68a"],
    svg: (c) => <path fill={c} d="M12 2c3 3 4.5 6.5 4 10-.5 3.6-2.4 6.6-4 10-1.6-3.4-3.5-6.4-4-10-.5-3.5 1-7 4-10z" />,
  },
  fin: {
    color: ["#c9a24a", "#e9c46a", "#f5deb3", "#1f6a4c"],
    svg: (c) => <path fill={c} d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" />,
  },
}

/** Decoración de temporada: figuras que caen suavemente (no tapan nada y se pueden apagar) */
export function SeasonalDecor() {
  const s = useStoreSettings() as any
  const pathname = usePathname()
  const [hidden, setHidden] = useState(true)
  const [reduced, setReduced] = useState(false)

  const mode: string = s.seasonalDecor ?? "auto"
  const season: Season = mode === "off" ? "none" : mode === "auto" ? seasonFor() : (mode as Season)

  useEffect(() => {
    try {
      setHidden(localStorage.getItem(`hsm-decor-off-${season}`) === "1")
      setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    } catch {
      setHidden(false)
    }
  }, [season])

  // Posiciones al azar, pero fijas mientras la página está abierta
  const flakes = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        left: Math.random() * 100,
        size: 10 + Math.random() * 14,
        duration: 9 + Math.random() * 10,
        delay: -Math.random() * 18,
        drift: (Math.random() - 0.5) * 120,
        opacity: 0.55 + Math.random() * 0.4,
        color: i,
      })),
    [],
  )

  if (season === "none" || pathname?.startsWith("/admin") || pathname === "/mantenimiento") return null
  const shape = SHAPES[season]

  if (hidden) return null

  return (
    <>
      <style>{`
        @keyframes hsm-fall { 0% { transform: translate3d(0,-10vh,0) rotate(0deg) } 100% { transform: translate3d(var(--drift),110vh,0) rotate(360deg) } }
      `}</style>
      {!reduced && (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[45] overflow-hidden">
          {flakes.map((f, i) => (
            <svg
              key={i}
              viewBox="0 0 24 24"
              width={f.size}
              height={f.size}
              style={{
                position: "absolute",
                left: `${f.left}%`,
                top: 0,
                opacity: f.opacity,
                filter: season === "navidad" ? "drop-shadow(0 0 2px rgba(31,106,76,.35))" : undefined,
                animation: `hsm-fall ${f.duration}s linear ${f.delay}s infinite`,
                ["--drift" as any]: `${f.drift}px`,
              }}
            >
              {shape.svg(shape.color[f.color % shape.color.length])}
            </svg>
          ))}
        </div>
      )}
      <button
        onClick={() => {
          setHidden(true)
          try {
            localStorage.setItem(`hsm-decor-off-${season}`, "1")
          } catch {}
        }}
        title="Quitar decoración"
        aria-label="Quitar decoración de temporada"
        className="fixed bottom-4 left-16 z-[46] inline-flex items-center gap-1 rounded-full bg-background/90 border border-border px-2.5 py-1 text-[11px] text-muted-foreground shadow hover:text-foreground font-[family-name:var(--font-montserrat)]"
      >
        <Sparkles className="h-3 w-3 text-primary" />
        <X className="h-3 w-3" />
      </button>
    </>
  )
}
