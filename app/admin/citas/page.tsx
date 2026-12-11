"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { CalendarDays, Loader2, Mail, MessageCircle, Phone, Store, Trash2, Video } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ExportButton } from "@/components/admin/export-button"
import { APPT_STATUSES, nowInColombia, type Appointment } from "@/lib/appointments"
import { downloadCsv, fmtDate } from "@/lib/export-csv"

const font = "font-[family-name:var(--font-montserrat)]"
const statusInfo = (v: string) => APPT_STATUSES.find((s) => s.value === v) ?? APPT_STATUSES[0]
const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

export default function AdminCitasPage() {
  const [items, setItems] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [view, setView] = useState<"proximas" | "pasadas" | "todas">("proximas")
  const [notes, setNotes] = useState<Record<string, string>>({})

  useEffect(() => {
    fetch("/api/appointments")
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setItems(j.appointments ?? [])
      })
      .catch((e) => setError(String(e.message ?? e)))
      .finally(() => setLoading(false))
  }, [])

  const today = nowInColombia().date
  const shown = useMemo(() => {
    const list = items.filter((a) => (view === "todas" ? true : view === "proximas" ? a.date >= today : a.date < today))
    return list.sort((a, b) => (view === "pasadas" ? -1 : 1) * (`${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)))
  }, [items, view, today])

  const groups = useMemo(() => {
    const m = new Map<string, Appointment[]>()
    for (const a of shown) m.set(a.date, [...(m.get(a.date) ?? []), a])
    return [...m.entries()]
  }, [shown])

  const update = async (id: string, patch: Partial<Appointment>) => {
    const res = await fetch("/api/appointments", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...patch }) })
    const j = await res.json()
    if (!res.ok) return alert(j.error)
    setItems((p) => p.map((a) => (a.id === id ? j.appointment : a)))
  }
  const remove = async (a: Appointment) => {
    if (!confirm(`¿Eliminar la cita de ${a.name}?`)) return
    const res = await fetch("/api/appointments", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: a.id }) })
    if (res.ok) setItems((p) => p.filter((x) => x.id !== a.id))
  }

  const upcoming = items.filter((a) => a.date >= today && a.status !== "cancelada").length

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Citas</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>
            Citas agendadas desde la página · {upcoming} próxima{upcoming === 1 ? "" : "s"}. Los horarios se configuran en{" "}
            <Link href="/admin/configuracion" className="text-primary hover:underline">Configuración → Citas</Link>.
          </p>
        </div>
        <ExportButton
          disabled={!items.length}
          onClick={() =>
            downloadCsv("citas", items, [
              ["Fecha", (a) => a.date],
              ["Hora", (a) => a.time],
              ["Modalidad", (a) => a.modality],
              ["Estado", (a) => statusInfo(a.status).label],
              ["Nombre", (a) => a.name],
              ["Teléfono", (a) => a.phone],
              ["Correo", (a) => a.email],
              ["Pieza", (a) => a.product_name],
              ["Notas del cliente", (a) => a.notes],
              ["Notas internas", (a) => a.admin_notes],
              ["Agendada el", (a) => fmtDate(a.created_at)],
            ])
          }
        />
      </div>

      <div className="flex gap-2 mb-6">
        {([
          ["proximas", "Próximas"],
          ["pasadas", "Pasadas"],
          ["todas", "Todas"],
        ] as const).map(([v, label]) => (
          <Button key={v} size="sm" variant={view === v ? "default" : "outline"} className={font} onClick={() => setView(v)}>{label}</Button>
        ))}
      </div>

      {error && <p className={`text-sm text-destructive mb-4 ${font}`}>{error}</p>}
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : groups.length === 0 ? (
        <Card><CardContent className={`py-16 text-center text-muted-foreground ${font}`}>
          <CalendarDays className="h-8 w-8 mx-auto mb-3 opacity-40" />
          No hay citas {view === "proximas" ? "próximas" : view === "pasadas" ? "pasadas" : ""}.
        </CardContent></Card>
      ) : (
        <div className="space-y-8">
          {groups.map(([date, list]) => (
            <div key={date}>
              <h2 className={`mb-3 text-sm font-semibold capitalize ${date === today ? "text-primary" : "text-muted-foreground"} ${font}`}>
                {date === today ? "Hoy · " : ""}{longDate(date)}
              </h2>
              <div className="space-y-3">
                {list.map((a) => {
                  const st = statusInfo(a.status)
                  const wa = `https://wa.me/${(a.phone || "").replace(/\D/g, "").replace(/^(3\d{9})$/, "57$1")}?text=${encodeURIComponent(
                    `Hola ${a.name}, te escribimos de Herencia San Martín para confirmar tu cita del ${longDate(a.date)} a las ${a.time}.`,
                  )}`
                  return (
                    <Card key={a.id}>
                      <CardContent className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-[auto_1fr_auto] gap-4 items-start">
                        <div className="flex lg:flex-col items-center gap-2 lg:w-20">
                          <span className={`text-2xl font-semibold ${font}`}>{a.time}</span>
                          <span className={`inline-flex items-center gap-1 text-xs text-muted-foreground ${font}`}>
                            {a.modality === "videollamada" ? <Video className="h-3.5 w-3.5" /> : <Store className="h-3.5 w-3.5" />}
                            {a.modality === "videollamada" ? "Video" : "Presencial"}
                          </span>
                        </div>
                        <div className={`space-y-1.5 text-sm ${font}`}>
                          <p className="text-base font-semibold">{a.name} {a.lang === "en" && <span className="ml-1 text-xs text-muted-foreground">(EN)</span>}</p>
                          <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" />{a.phone}</p>
                          {a.email && <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" />{a.email}</p>}
                          {a.product_name && <p><span className="text-muted-foreground">Pieza:</span> {a.product_name}</p>}
                          {a.notes && <p className="whitespace-pre-wrap bg-secondary/40 rounded p-2">{a.notes}</p>}
                          <div className="flex flex-wrap gap-2 pt-1">
                            <Button asChild size="sm" className={`bg-[#25D366] hover:bg-[#20BA5C] text-white ${font}`}>
                              <a href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4 mr-1" />WhatsApp</a>
                            </Button>
                          </div>
                        </div>
                        <div className="space-y-2 lg:w-64">
                          <span className={`inline-block text-xs px-2.5 py-1 rounded-full ${st.color} ${font}`}>{st.label}</span>
                          <Select value={a.status} onValueChange={(v) => update(a.id, { status: v })}>
                            <SelectTrigger className={font}><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {APPT_STATUSES.map((s) => <SelectItem key={s.value} value={s.value} className={font}>{s.label}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <Textarea
                            rows={2}
                            placeholder="Notas internas…"
                            defaultValue={a.admin_notes ?? ""}
                            onChange={(e) => setNotes((n) => ({ ...n, [a.id]: e.target.value }))}
                            className={font}
                          />
                          <div className="flex justify-between">
                            <Button size="sm" variant="outline" className={font} disabled={notes[a.id] === undefined} onClick={() => update(a.id, { admin_notes: notes[a.id] })}>
                              Guardar notas
                            </Button>
                            <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(a)}><Trash2 className="h-4 w-4" /></Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
