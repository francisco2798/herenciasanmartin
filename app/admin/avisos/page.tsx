"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { BellRing, Loader2, Send, Trash2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ExportButton } from "@/components/admin/export-button"
import { downloadCsv, fmtDate } from "@/lib/export-csv"

const font = "font-[family-name:var(--font-montserrat)]"
type Alert = { id: string; created_at: string; product_id: string; product_name?: string; email: string; lang?: string; notified_at?: string }

export default function AdminAvisosPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState("")
  const [sending, setSending] = useState<string | null>(null)

  const load = () =>
    fetch("/api/stock-alerts")
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setAlerts(j.alerts ?? [])
      })
      .catch((e) => setMsg(String(e.message ?? e)))
      .finally(() => setLoading(false))

  useEffect(() => {
    load()
  }, [])

  // Agrupado por pieza: cuántas personas esperan cada una
  const groups = useMemo(() => {
    const m = new Map<string, { id: string; name: string; waiting: Alert[]; notified: Alert[] }>()
    for (const a of alerts) {
      const g = m.get(a.product_id) ?? { id: a.product_id, name: a.product_name ?? a.product_id, waiting: [], notified: [] }
      ;(a.notified_at ? g.notified : g.waiting).push(a)
      m.set(a.product_id, g)
    }
    return [...m.values()].sort((a, b) => b.waiting.length - a.waiting.length)
  }, [alerts])

  const resend = async (productId: string) => {
    setSending(productId)
    setMsg("")
    const res = await fetch("/api/stock-alerts", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId }) })
    const j = await res.json()
    setSending(null)
    setMsg(j.sent ? `Se enviaron ${j.sent} avisos.` : "No se envió nada: la pieza sigue agotada o falta configurar el correo (EMAIL_USER / EMAIL_PASS).")
    load()
  }

  const remove = async (a: Alert) => {
    const res = await fetch("/api/stock-alerts", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: a.id }) })
    if (res.ok) setAlerts((p) => p.filter((x) => x.id !== a.id))
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Avisos de disponibilidad</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>
            Personas que pidieron “Avísame cuando vuelva” en piezas agotadas. Cuando le subas el stock a la pieza, les llega un correo automáticamente.
          </p>
        </div>
        <ExportButton
          disabled={!alerts.length}
          onClick={() =>
            downloadCsv("avisos-stock", alerts, [
              ["Fecha", (a) => fmtDate(a.created_at)],
              ["Pieza", (a) => a.product_name],
              ["Correo", (a) => a.email],
              ["Avisado", (a) => (a.notified_at ? fmtDate(a.notified_at) : "Esperando")],
            ])
          }
        />
      </div>

      {msg && <p className={`text-sm mb-4 ${font}`}>{msg}</p>}

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : groups.length === 0 ? (
        <Card><CardContent className={`py-16 text-center text-muted-foreground ${font}`}>
          <BellRing className="h-8 w-8 mx-auto mb-3 opacity-40" />
          Nadie ha pedido avisos todavía.
        </CardContent></Card>
      ) : (
        <div className="space-y-4">
          {groups.map((g) => (
            <Card key={g.id}>
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className={font}>
                    <Link href={`/admin/productos/${g.id}`} className="font-semibold text-base hover:text-primary">{g.name}</Link>
                    <p className="text-sm text-muted-foreground">
                      {g.waiting.length} esperando · {g.notified.length} ya avisados
                    </p>
                  </div>
                  {g.waiting.length > 0 && (
                    <Button size="sm" variant="outline" disabled={sending === g.id} onClick={() => resend(g.id)} className={`gap-2 bg-transparent ${font}`}>
                      {sending === g.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      Avisar ahora
                    </Button>
                  )}
                </div>
                <div className="divide-y divide-border">
                  {[...g.waiting, ...g.notified].map((a) => (
                    <div key={a.id} className={`flex items-center gap-3 py-2 text-sm ${font}`}>
                      <a href={`mailto:${a.email}`} className="flex-1 truncate hover:text-primary">{a.email}</a>
                      {a.notified_at ? (
                        <Badge className="bg-emerald-100 text-emerald-800">Avisado {fmtDate(a.notified_at)}</Badge>
                      ) : (
                        <Badge className="bg-amber-100 text-amber-800">Esperando</Badge>
                      )}
                      <span className="text-xs text-muted-foreground hidden sm:block w-36 text-right">{fmtDate(a.created_at)}</span>
                      <Button size="icon" variant="ghost" className="text-destructive" onClick={() => remove(a)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
