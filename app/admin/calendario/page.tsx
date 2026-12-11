"use client"

import { useEffect, useMemo, useState } from "react"
import { CalendarDays, ChevronLeft, ChevronRight, Loader2, Megaphone, Pencil, Plus, Sparkles, Trash2, X } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { categoryLabels } from "@/lib/data"
import { specialDates } from "@/lib/special-dates"
import type { Campaign } from "@/lib/campaigns"
import type { Product } from "@/lib/types"

const font = "font-[family-name:var(--font-montserrat)]"
const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]
const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]

type Ev = { start: Date; end: Date; label: string; kind: "campaign" | "banner" | "offer" | "post" | "appt" | "special"; onClick?: () => void }
const KIND: Record<Ev["kind"], { color: string; name: string }> = {
  campaign: { color: "bg-primary text-primary-foreground", name: "Campaña" },
  banner: { color: "bg-violet-600 text-white", name: "Anuncio del carrusel" },
  offer: { color: "bg-red-600 text-white", name: "Oferta de una pieza" },
  post: { color: "bg-sky-600 text-white", name: "Artículo del blog" },
  appt: { color: "bg-amber-500 text-white", name: "Citas" },
  special: { color: "bg-[#c9a24a]/25 text-[#7a5b13] border border-[#c9a24a]", name: "Fecha especial" },
}

type Draft = {
  id?: string
  name: string
  starts_at: string
  ends_at: string
  discount_pct: string
  scope: "all" | "category" | "collection"
  scope_value: string
  announcement: string
  announcement_en: string
  link: string
  color: string
}
const EMPTY: Draft = { name: "", starts_at: "", ends_at: "", discount_pct: "10", scope: "all", scope_value: "", announcement: "", announcement_en: "", link: "/catalogo", color: "primary" }

const toLocal = (d: Date | string) => {
  const x = new Date(d)
  return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
const sameOrBetween = (day: Date, s: Date, e: Date) => {
  const d0 = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime()
  const d1 = d0 + 86400000 - 1
  return s.getTime() <= d1 && e.getTime() >= d0
}
const fmt = (d: string | Date) => new Date(d).toLocaleDateString("es-CO", { day: "numeric", month: "short" })

export default function AdminCalendarioPage() {
  const today = new Date()
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [banners, setBanners] = useState<any[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [posts, setPosts] = useState<any[]>([])
  const [appts, setAppts] = useState<any[]>([])
  const [collections, setCollections] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const load = async () => {
    const get = (u: string) => fetch(u).then((r) => r.json()).catch(() => ({}))
    const [c, b, p, po, a, col] = await Promise.all([
      get("/api/campaigns?all=1"),
      get("/api/banners?all=1"),
      get("/api/products"),
      get("/api/posts?all=1"),
      get("/api/appointments"),
      get("/api/collections"),
    ])
    setCampaigns(c.campaigns ?? [])
    setBanners(b.banners ?? [])
    setProducts(p.products ?? [])
    setPosts(po.posts ?? [])
    setAppts(a.appointments ?? [])
    setCollections((col.collections ?? []).map((x: any) => x.name).filter(Boolean))
    setLoading(false)
  }
  useEffect(() => {
    load()
  }, [])

  const edit = (c?: Campaign, preset?: Partial<Draft>) => {
    setMsg(null)
    setDraft(
      c
        ? {
            id: c.id,
            name: c.name,
            starts_at: toLocal(c.starts_at),
            ends_at: toLocal(c.ends_at),
            discount_pct: String(c.discount_pct ?? 0),
            scope: c.scope,
            scope_value: c.scope_value ?? "",
            announcement: c.announcement ?? "",
            announcement_en: c.announcement_en ?? "",
            link: c.link ?? "",
            color: c.color ?? "primary",
          }
        : { ...EMPTY, ...preset },
    )
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const year = month.getFullYear()
  const specials = useMemo(() => [...specialDates(year - 1), ...specialDates(year), ...specialDates(year + 1)], [year])

  const events = useMemo<Ev[]>(() => {
    const ev: Ev[] = []
    for (const c of campaigns)
      ev.push({ start: new Date(c.starts_at), end: new Date(c.ends_at), label: `${c.name}${Number(c.discount_pct) ? ` −${c.discount_pct}%` : ""}`, kind: "campaign", onClick: () => edit(c) })
    for (const b of banners)
      if (b.starts_at || b.ends_at)
        ev.push({ start: new Date(b.starts_at ?? b.created_at), end: new Date(b.ends_at ?? "2100-01-01"), label: `Carrusel: ${b.title || "anuncio"}`, kind: "banner" })
    for (const p of products)
      if (p.salePrice && !p.saleCampaign && (p.saleStart || p.saleEnd))
        ev.push({ start: new Date(p.saleStart ?? p.createdAt), end: new Date(p.saleEnd ?? "2100-01-01"), label: `Oferta: ${p.name}`, kind: "offer" })
    for (const po of posts)
      if (po.published && po.published_at) {
        const d = new Date(po.published_at)
        ev.push({ start: d, end: d, label: `Blog: ${po.title}`, kind: "post" })
      }
    const byDay = new Map<string, number>()
    for (const a of appts) if (a.status !== "cancelada") byDay.set(a.date, (byDay.get(a.date) ?? 0) + 1)
    for (const [d, n] of byDay) {
      const day = new Date(`${d}T12:00:00`)
      ev.push({ start: day, end: day, label: `${n} cita${n > 1 ? "s" : ""}`, kind: "appt" })
    }
    for (const s of specials)
      ev.push({
        start: s.date,
        end: s.date,
        label: `★ ${s.name}`,
        kind: "special",
        onClick: () => {
          const start = new Date(s.date.getTime() - s.leadDays * 86400000)
          start.setHours(0, 0, 0, 0)
          const end = new Date(s.date)
          end.setHours(23, 59, 0, 0)
          edit(undefined, { name: `${s.name} ${s.date.getFullYear()}`, starts_at: toLocal(start), ends_at: toLocal(end), announcement: `${s.name}: regala una joya con esmeralda colombiana` })
        },
      })
    return ev
  }, [campaigns, banners, products, posts, appts, specials])

  // Cuadrícula del mes (semanas de lunes a domingo)
  const cells = useMemo(() => {
    const first = new Date(month)
    const offset = (first.getDay() + 6) % 7
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset)
    return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
  }, [month])

  const upcomingSpecials = specials.filter((s) => s.date.getTime() >= Date.now() - 86400000).slice(0, 4)

  const save = async () => {
    if (!draft) return
    setSaving(true)
    setMsg(null)
    try {
      const res = await fetch("/api/campaigns", {
        method: draft.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, starts_at: draft.starts_at ? new Date(draft.starts_at).toISOString() : null, ends_at: draft.ends_at ? new Date(draft.ends_at).toISOString() : null }),
      })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error)
      const parts = [`Campaña guardada.`]
      if (Number(draft.discount_pct) > 0) parts.push(`Descuento puesto en ${j.applied} pieza${j.applied === 1 ? "" : "s"}.`)
      if (j.skipped?.length) parts.push(`No se tocaron (ya tienen otra oferta en esas fechas): ${j.skipped.join(", ")}.`)
      setMsg({ ok: true, text: parts.join(" ") })
      setDraft(null)
      load()
    } catch (e: any) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setSaving(false)
    }
  }

  const remove = async (c: Campaign) => {
    if (!confirm(`¿Borrar la campaña "${c.name}"? Se quitará su descuento de las piezas.`)) return
    const res = await fetch("/api/campaigns", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id }) })
    if (res.ok) {
      setDraft(null)
      load()
    }
  }

  const status = (c: Campaign) => {
    const now = Date.now()
    if (new Date(c.ends_at).getTime() < now) return { t: "Terminada", cls: "bg-gray-200 text-gray-700" }
    if (new Date(c.starts_at).getTime() > now) return { t: "Programada", cls: "bg-blue-100 text-blue-800" }
    return { t: "Activa ahora", cls: "bg-emerald-100 text-emerald-800" }
  }

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d))

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Calendario de temporadas</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>
            Programa campañas con descuento y mensaje en la barra superior. Empiezan y terminan solas en las fechas que elijas.
          </p>
        </div>
        {!draft && <Button onClick={() => edit()} className={`gap-2 ${font}`}><Plus className="h-4 w-4" /> Nueva campaña</Button>}
      </div>

      {msg && <p className={`text-sm ${msg.ok ? "text-primary" : "text-destructive"} ${font}`}>{msg.text}</p>}

      {/* Próximas fechas especiales */}
      {!draft && upcomingSpecials.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {upcomingSpecials.map((s) => {
            const days = Math.ceil((s.date.getTime() - Date.now()) / 86400000)
            const exists = campaigns.some((c) => new Date(c.starts_at) <= s.date && new Date(c.ends_at) >= s.date)
            return (
              <Card key={s.name + s.date.getFullYear()} className="border-[#c9a24a]/50">
                <CardContent className={`p-4 ${font}`}>
                  <p className="text-xs text-muted-foreground">{s.date.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })}</p>
                  <p className="font-semibold mt-1">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{days <= 0 ? "¡Es hoy!" : `Faltan ${days} días`}</p>
                  {exists ? (
                    <p className="text-xs text-primary mt-2">✓ Ya tiene campaña</p>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2 h-7 text-xs gap-1 bg-transparent"
                      onClick={() => events.find((e) => e.kind === "special" && e.start.getTime() === s.date.getTime())?.onClick?.()}
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Preparar campaña
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Formulario de campaña */}
      {draft && (
        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>{draft.id ? "Editar campaña" : "Nueva campaña"}</CardTitle>
              <CardDescription className={font}>El descuento se pone como oferta en las piezas elegidas y se quita solo al terminar.</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setDraft(null)}><X className="h-5 w-5" /></Button>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2 md:col-span-1">
                <Label className={font}>Nombre *</Label>
                <Input value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="Día de la Madre 2027" className={font} />
              </div>
              <div className="space-y-2">
                <Label className={font}>Empieza *</Label>
                <Input type="datetime-local" value={draft.starts_at} onChange={(e) => set("starts_at", e.target.value)} className={font} />
              </div>
              <div className="space-y-2">
                <Label className={font}>Termina *</Label>
                <Input type="datetime-local" value={draft.ends_at} onChange={(e) => set("ends_at", e.target.value)} className={font} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className={font}>Descuento (%)</Label>
                <Input type="number" min="0" max="90" value={draft.discount_pct} onChange={(e) => set("discount_pct", e.target.value)} className={font} />
                <p className={`text-xs text-muted-foreground ${font}`}>0 = solo mensaje, sin descuento.</p>
              </div>
              <div className="space-y-2">
                <Label className={font}>¿A qué piezas?</Label>
                <select value={draft.scope} onChange={(e) => (set("scope", e.target.value as Draft["scope"]), set("scope_value", ""))} className={`w-full h-9 rounded-md border border-border bg-background px-3 text-sm ${font}`}>
                  <option value="all">Todo el catálogo</option>
                  <option value="category">Una categoría</option>
                  <option value="collection">Una colección</option>
                </select>
              </div>
              {draft.scope !== "all" && (
                <div className="space-y-2">
                  <Label className={font}>{draft.scope === "category" ? "Categoría" : "Colección"}</Label>
                  <select value={draft.scope_value} onChange={(e) => set("scope_value", e.target.value)} className={`w-full h-9 rounded-md border border-border bg-background px-3 text-sm ${font}`}>
                    <option value="">Elegir…</option>
                    {(draft.scope === "category" ? Object.entries(categoryLabels) : collections.map((c) => [c, c])).map(([v, l]) => (
                      <option key={v} value={v}>{l}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="rounded-lg border border-border p-4 space-y-4">
              <p className={`text-sm font-semibold flex items-center gap-2 ${font}`}><Megaphone className="h-4 w-4 text-primary" /> Mensaje en la barra superior (opcional)</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input value={draft.announcement} onChange={(e) => set("announcement", e.target.value)} placeholder="Día de la Madre: 15% en toda la tienda" maxLength={140} className={font} />
                <Input value={draft.announcement_en} onChange={(e) => set("announcement_en", e.target.value)} placeholder="Mother's Day: 15% off everything (inglés)" maxLength={140} className={font} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className={font}>Al hacer clic lleva a</Label>
                  <Input value={draft.link} onChange={(e) => set("link", e.target.value)} placeholder="/catalogo" className={font} />
                </div>
                <div className="space-y-2">
                  <Label className={font}>Color</Label>
                  <div className="flex gap-2">
                    {[["primary", "bg-primary", "Verde"], ["gold", "bg-[#c9a24a]", "Dorado"], ["red", "bg-red-700", "Rojo"], ["dark", "bg-foreground", "Oscuro"]].map(([v, cls, l]) => (
                      <button key={v} type="button" title={l} onClick={() => set("color", v)} className={`h-9 w-9 rounded-full ${cls} ${draft.color === v ? "ring-2 ring-offset-2 ring-primary" : ""}`} />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-3">
              {draft.id ? (
                <Button variant="ghost" className={`text-destructive gap-2 ${font}`} onClick={() => remove(campaigns.find((c) => c.id === draft.id)!)}>
                  <Trash2 className="h-4 w-4" /> Borrar campaña
                </Button>
              ) : <span />}
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setDraft(null)} className={font}>Cancelar</Button>
                <Button onClick={save} disabled={saving} className={`gap-2 ${font}`}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Guardar y aplicar</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Calendario */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2"><CalendarDays className="h-5 w-5 text-primary" /> {MONTHS[month.getMonth()]} {month.getFullYear()}</CardTitle>
          <div className="flex gap-1">
            <Button size="icon" variant="outline" className="bg-transparent" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft className="h-4 w-4" /></Button>
            <Button size="sm" variant="outline" className={`bg-transparent ${font}`} onClick={() => setMonth(new Date(today.getFullYear(), today.getMonth(), 1))}>Hoy</Button>
            <Button size="icon" variant="outline" className="bg-transparent" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : (
            <>
              <div className={`grid grid-cols-7 text-xs text-muted-foreground mb-1 ${font}`}>
                {DAYS.map((d) => <div key={d} className="px-2 py-1">{d}</div>)}
              </div>
              <div className="grid grid-cols-7 border-l border-t border-border">
                {cells.map((day) => {
                  const inMonth = day.getMonth() === month.getMonth()
                  const isToday = dayKey(day) === dayKey(today)
                  const dayEvents = events.filter((e) => sameOrBetween(day, e.start, e.end))
                  return (
                    <div key={dayKey(day)} className={`min-h-[96px] border-r border-b border-border p-1 ${inMonth ? "" : "bg-secondary/30 opacity-60"}`}>
                      <p className={`text-xs mb-1 ${font} ${isToday ? "inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground" : "text-muted-foreground"}`}>{day.getDate()}</p>
                      <div className="space-y-0.5">
                        {dayEvents.slice(0, 4).map((e, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={e.onClick}
                            title={`${KIND[e.kind].name}: ${e.label}`}
                            className={`block w-full truncate rounded px-1 py-0.5 text-left text-[10px] leading-tight ${font} ${KIND[e.kind].color} ${e.onClick ? "hover:opacity-80" : "cursor-default"}`}
                          >
                            {e.label}
                          </button>
                        ))}
                        {dayEvents.length > 4 && <p className={`text-[10px] text-muted-foreground ${font}`}>+{dayEvents.length - 4} más</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
              <div className={`flex flex-wrap gap-3 mt-4 text-xs ${font}`}>
                {Object.values(KIND).map((k) => (
                  <span key={k.name} className="inline-flex items-center gap-1.5"><span className={`h-3 w-3 rounded ${k.color}`} /> {k.name}</span>
                ))}
              </div>
              <p className={`text-xs text-muted-foreground mt-2 ${font}`}>Haz clic en una campaña para editarla, o en una fecha especial (★) para preparar su campaña.</p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Lista de campañas */}
      {campaigns.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Campañas</CardTitle></CardHeader>
          <CardContent className="p-0 divide-y divide-border">
            {campaigns.map((c) => {
              const st = status(c)
              return (
                <div key={c.id} className={`flex flex-wrap items-center gap-3 px-4 py-3 text-sm ${font}`}>
                  <div className="flex-1 min-w-[200px]">
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {fmt(c.starts_at)} → {fmt(c.ends_at)}
                      {Number(c.discount_pct) ? ` · −${c.discount_pct}% en ${c.applied_count ?? 0} piezas` : " · solo mensaje"}
                      {c.scope !== "all" ? ` · ${c.scope === "category" ? categoryLabels[c.scope_value ?? ""] ?? c.scope_value : c.scope_value}` : ""}
                    </p>
                  </div>
                  <span className={`text-xs rounded-full px-2.5 py-1 ${st.cls}`}>{st.t}</span>
                  <Button size="icon" variant="ghost" onClick={() => edit(c)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => remove(c)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
