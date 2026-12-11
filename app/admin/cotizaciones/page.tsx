"use client"

import { useEffect, useMemo, useState } from "react"
import { Loader2, MessageCircle, Phone, Mail, Trash2, FileText } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { QUOTE_STATUSES, type Quote } from "@/lib/orders"
import { ExportButton } from "@/components/admin/export-button"
import { downloadCsv, fmtDate } from "@/lib/export-csv"

const font = "font-[family-name:var(--font-montserrat)]"
const statusInfo = (v: string) => QUOTE_STATUSES.find((s) => s.value === v) ?? QUOTE_STATUSES[0]

export default function AdminCotizacionesPage() {
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState("todos")
  const [search, setSearch] = useState("")
  const [openId, setOpenId] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})

  useEffect(() => {
    fetch("/api/quotes")
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setQuotes(j.quotes ?? [])
      })
      .catch((e) => setError(String(e.message ?? e)))
      .finally(() => setLoading(false))
  }, [])

  const update = async (id: string, patch: Partial<Quote>) => {
    const res = await fetch("/api/quotes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    })
    const j = await res.json()
    if (!res.ok) return alert(j.error)
    setQuotes((prev) => prev.map((q) => (q.id === id ? j.quote : q)))
  }

  const remove = async (q: Quote) => {
    if (!confirm(`¿Eliminar la cotización de ${q.name}? Esta acción no se puede deshacer.`)) return
    const res = await fetch("/api/quotes", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: q.id }),
    })
    if (res.ok) setQuotes((prev) => prev.filter((x) => x.id !== q.id))
  }

  const shown = useMemo(() => {
    const s = search.toLowerCase().trim()
    return quotes.filter(
      (q) =>
        (filter === "todos" || q.status === filter) &&
        (!s || q.name?.toLowerCase().includes(s) || q.email?.toLowerCase().includes(s) || q.phone?.includes(s)),
    )
  }, [quotes, filter, search])

  const counts = useMemo(
    () => Object.fromEntries(QUOTE_STATUSES.map((s) => [s.value, quotes.filter((q) => q.status === s.value).length])),
    [quotes],
  )

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Cotizaciones</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>Solicitudes que llegan desde el formulario de cotización</p>
        </div>
        <ExportButton
          disabled={!quotes.length}
          onClick={() =>
            downloadCsv("cotizaciones", quotes, [
              ["Fecha", (q) => fmtDate(q.created_at)],
              ["Estado", (q) => statusInfo(q.status).label],
              ["Nombre", (q) => q.name],
              ["Correo", (q) => q.email],
              ["Teléfono", (q) => q.phone],
              ["Empresa", (q) => q.company],
              ["Producto", (q) => q.product_name],
              ["Tipo de joya", (q) => q.category],
              ["Material", (q) => q.material],
              ["Presupuesto", (q) => q.budget],
              ["Mensaje", (q) => q.message],
              ["Notas internas", (q) => q.admin_notes],
            ])
          }
        />
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <Button size="sm" variant={filter === "todos" ? "default" : "outline"} className={font} onClick={() => setFilter("todos")}>
          Todas ({quotes.length})
        </Button>
        {QUOTE_STATUSES.map((s) => (
          <Button key={s.value} size="sm" variant={filter === s.value ? "default" : "outline"} className={font} onClick={() => setFilter(s.value)}>
            {s.label} ({counts[s.value] ?? 0})
          </Button>
        ))}
      </div>
      <Input placeholder="Buscar por nombre, correo o teléfono..." value={search} onChange={(e) => setSearch(e.target.value)} className={`max-w-md mb-6 ${font}`} />

      {error && <p className={`text-sm text-destructive mb-4 ${font}`}>{error}</p>}
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : shown.length === 0 ? (
        <Card><CardContent className={`py-16 text-center text-muted-foreground ${font}`}>
          <FileText className="h-8 w-8 mx-auto mb-3 opacity-40" />
          No hay cotizaciones {filter !== "todos" ? "con este estado" : "todavía"}.
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {shown.map((q) => {
            const st = statusInfo(q.status)
            const open = openId === q.id
            const wa = `https://wa.me/${(q.phone || "").replace(/\D/g, "").replace(/^(3\d{9})$/, "57$1")}?text=${encodeURIComponent(
              `Hola ${q.name}, te escribimos de Herencia San Martín por tu solicitud de cotización${q.product_name ? " de " + q.product_name : ""}.`,
            )}`
            return (
              <Card key={q.id}>
                <CardContent className="p-4 sm:p-5">
                  <button className="w-full text-left" onClick={() => setOpenId(open ? null : q.id)}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className={`font-semibold ${font}`}>{q.name}</p>
                        <p className={`text-sm text-muted-foreground ${font}`}>
                          {q.product_name || q.category || "Consulta general"} · {new Date(q.created_at).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })}
                        </p>
                      </div>
                      <span className={`text-xs px-2.5 py-1 rounded-full ${st.color} ${font}`}>{st.label}</span>
                    </div>
                  </button>

                  {open && (
                    <div className="mt-5 pt-5 border-t border-border grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className={`space-y-2 text-sm ${font}`}>
                        <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" />{q.phone}</p>
                        <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" />{q.email}</p>
                        {q.company && <p><span className="text-muted-foreground">Empresa:</span> {q.company}</p>}
                        {q.product_name && <p><span className="text-muted-foreground">Producto:</span> {q.product_name}</p>}
                        {q.category && <p><span className="text-muted-foreground">Tipo de joya:</span> {q.category}</p>}
                        {q.material && <p><span className="text-muted-foreground">Material:</span> {q.material}</p>}
                        {q.budget && <p><span className="text-muted-foreground">Presupuesto:</span> {q.budget}</p>}
                        <p className="whitespace-pre-wrap bg-secondary/40 rounded p-3 mt-2">{q.message}</p>
                        <div className="flex flex-wrap gap-2 pt-2">
                          <Button asChild size="sm" className={`bg-[#25D366] hover:bg-[#20BA5C] text-white ${font}`}>
                            <a href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4 mr-1" />WhatsApp</a>
                          </Button>
                          <Button asChild size="sm" variant="outline" className={font}>
                            <a href={`mailto:${q.email}?subject=${encodeURIComponent("Tu cotización - Herencia San Martín")}`}><Mail className="h-4 w-4 mr-1" />Correo</a>
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm ${font}`}>Estado:</span>
                          <Select value={q.status} onValueChange={(v) => update(q.id, { status: v })}>
                            <SelectTrigger className={`w-48 ${font}`}><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {QUOTE_STATUSES.map((s) => <SelectItem key={s.value} value={s.value} className={font}>{s.label}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <Textarea
                          placeholder="Notas internas: precio cotizado, seguimiento..."
                          defaultValue={q.admin_notes ?? ""}
                          onChange={(e) => setNotes((n) => ({ ...n, [q.id]: e.target.value }))}
                          className={font}
                        />
                        <div className="flex justify-between">
                          <Button size="sm" variant="outline" className={font} disabled={notes[q.id] === undefined}
                            onClick={() => update(q.id, { admin_notes: notes[q.id] })}>
                            Guardar notas
                          </Button>
                          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(q)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
