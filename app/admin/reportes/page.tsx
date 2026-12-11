"use client"

import { useEffect, useMemo, useState } from "react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { CalendarDays, DollarSign, Loader2, Percent, Receipt, ShoppingBag, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ExportButton } from "@/components/admin/export-button"
import { downloadCsv } from "@/lib/export-csv"
import { formatPrice } from "@/lib/format"
import { ORDER_STATUSES, type Order, type Quote } from "@/lib/orders"
import type { Appointment } from "@/lib/appointments"

const font = "font-[family-name:var(--font-montserrat)]"
const EMERALD = "#006641"
const GOLD = "#C9A24B"
// Pedidos que cuentan como venta (no cancelados ni solo "nuevo" sin confirmar, si se elige "confirmadas")
const CONFIRMED = ["confirmado", "pagado", "enviado", "entregado"]

const short = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M` : n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`

export default function ReportesPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [appts, setAppts] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [months, setMonths] = useState(12)
  const [onlyConfirmed, setOnlyConfirmed] = useState(false)

  useEffect(() => {
    const get = (u: string) => fetch(u).then(async (r) => {
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      return j
    })
    Promise.all([get("/api/orders"), get("/api/quotes"), get("/api/appointments").catch(() => ({ appointments: [] }))])
      .then(([o, q, a]) => {
        setOrders(o.orders ?? [])
        setQuotes(q.quotes ?? [])
        setAppts(a.appointments ?? [])
      })
      .catch((e) => setError(String(e.message ?? e)))
      .finally(() => setLoading(false))
  }, [])

  const since = useMemo(() => {
    const d = new Date()
    d.setMonth(d.getMonth() - (months - 1), 1)
    d.setHours(0, 0, 0, 0)
    return d
  }, [months])

  const sales = useMemo(
    () =>
      orders.filter(
        (o) =>
          new Date(o.created_at) >= since &&
          o.status !== "cancelado" &&
          (!onlyConfirmed || CONFIRMED.includes(o.status)),
      ),
    [orders, since, onlyConfirmed],
  )

  // Ventas por mes
  const monthly = useMemo(() => {
    const rows: { key: string; mes: string; ventas: number; pedidos: number }[] = []
    for (let i = 0; i < months; i++) {
      const d = new Date(since)
      d.setMonth(since.getMonth() + i)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
      rows.push({ key, mes: d.toLocaleDateString("es-CO", { month: "short", year: "2-digit" }), ventas: 0, pedidos: 0 })
    }
    for (const o of sales) {
      const d = new Date(o.created_at)
      const r = rows.find((x) => x.key === `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`)
      if (r) {
        r.ventas += Number(o.subtotal)
        r.pedidos++
      }
    }
    return rows
  }, [sales, since, months])

  // Productos más vendidos
  const top = useMemo(() => {
    const m = new Map<string, { name: string; sku: string; units: number; revenue: number }>()
    for (const o of sales)
      for (const i of o.items) {
        const r = m.get(i.productId) ?? { name: i.name, sku: i.sku, units: 0, revenue: 0 }
        r.units += i.quantity
        r.revenue += i.price * i.quantity
        m.set(i.productId, r)
      }
    return [...m.values()].sort((a, b) => b.revenue - a.revenue)
  }, [sales])

  const revenue = sales.reduce((s, o) => s + Number(o.subtotal), 0)
  const avgTicket = sales.length ? revenue / sales.length : 0
  const quotesInRange = quotes.filter((q) => new Date(q.created_at) >= since)
  const closed = quotesInRange.filter((q) => q.status === "cerrado").length
  const conversion = quotesInRange.length ? (closed / quotesInRange.length) * 100 : 0
  const apptsInRange = appts.filter((a) => new Date(`${a.date}T12:00:00`) >= since)
  const apptsDone = apptsInRange.filter((a) => a.status === "completada").length
  const byStatus = ORDER_STATUSES.map((s) => ({
    estado: s.label,
    pedidos: orders.filter((o) => new Date(o.created_at) >= since && o.status === s.value).length,
  }))

  const kpis = [
    { title: "Ventas", value: formatPrice(revenue), hint: "Sin envío", icon: DollarSign },
    { title: "Pedidos", value: sales.length, hint: onlyConfirmed ? "Confirmados o más" : "Sin cancelados", icon: ShoppingBag },
    { title: "Ticket promedio", value: formatPrice(Math.round(avgTicket)), hint: "Por pedido", icon: Receipt },
    { title: "Conversión de cotizaciones", value: `${conversion.toFixed(0)}%`, hint: `${closed} de ${quotesInRange.length} cerradas`, icon: Percent },
    { title: "Citas", value: apptsInRange.length, hint: `${apptsDone} completadas`, icon: CalendarDays },
  ]

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Reportes</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>Ventas, productos más vendidos y conversión de cotizaciones</p>
        </div>
        <ExportButton
          disabled={!monthly.length}
          onClick={() => {
            downloadCsv("reporte-ventas-por-mes", monthly, [
              ["Mes", (r) => r.key],
              ["Pedidos", (r) => r.pedidos],
              ["Ventas (COP)", (r) => r.ventas],
            ])
            downloadCsv("reporte-productos-mas-vendidos", top, [
              ["Producto", (r) => r.name],
              ["SKU", (r) => r.sku],
              ["Unidades", (r) => r.units],
              ["Ventas (COP)", (r) => r.revenue],
            ])
          }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-8">
        {[3, 6, 12, 24].map((m) => (
          <Button key={m} size="sm" variant={months === m ? "default" : "outline"} className={font} onClick={() => setMonths(m)}>
            {m} meses
          </Button>
        ))}
        <label className={`ml-2 flex items-center gap-2 text-sm ${font}`}>
          <input type="checkbox" checked={onlyConfirmed} onChange={(e) => setOnlyConfirmed(e.target.checked)} className="accent-[var(--primary)]" />
          Contar solo pedidos confirmados, pagados, enviados o entregados
        </label>
      </div>

      {error && <p className={`text-sm text-destructive mb-4 ${font}`}>{error}</p>}
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            {kpis.map((k) => (
              <Card key={k.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className={`text-sm font-medium text-muted-foreground ${font}`}>{k.title}</CardTitle>
                  <k.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${font}`}>{k.value}</div>
                  <p className={`text-xs text-muted-foreground ${font}`}>{k.hint}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <Card className="xl:col-span-2">
              <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" /> Ventas por mes</CardTitle></CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthly} margin={{ left: 8, right: 8 }}>
                      <CartesianGrid vertical={false} stroke="#e7e2d6" />
                      <XAxis dataKey="mes" tickLine={false} axisLine={false} fontSize={12} />
                      <YAxis tickFormatter={short} tickLine={false} axisLine={false} fontSize={12} width={56} />
                      <Tooltip
                        cursor={{ fill: "rgba(0,102,65,0.06)" }}
                        formatter={(v: number, n: string) => (n === "ventas" ? [formatPrice(v), "Ventas"] : [v, "Pedidos"])}
                      />
                      <Bar dataKey="ventas" fill={EMERALD} radius={[4, 4, 0, 0]} maxBarSize={44} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Pedidos por estado</CardTitle></CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byStatus} layout="vertical" margin={{ left: 8, right: 16 }}>
                      <XAxis type="number" allowDecimals={false} hide />
                      <YAxis type="category" dataKey="estado" tickLine={false} axisLine={false} fontSize={12} width={80} />
                      <Tooltip formatter={(v: number) => [v, "Pedidos"]} cursor={{ fill: "rgba(201,162,75,0.08)" }} />
                      <Bar dataKey="pedidos" fill={GOLD} radius={[0, 4, 4, 0]} maxBarSize={22} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="xl:col-span-3">
              <CardHeader><CardTitle>Productos más vendidos</CardTitle></CardHeader>
              <CardContent>
                {top.length === 0 ? (
                  <p className={`text-sm text-muted-foreground ${font}`}>Aún no hay ventas en este periodo.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className={`w-full text-sm ${font}`}>
                      <thead>
                        <tr className="border-b border-border text-left text-muted-foreground">
                          <th className="py-2 pr-4 font-medium">#</th>
                          <th className="py-2 pr-4 font-medium">Producto</th>
                          <th className="py-2 pr-4 font-medium">SKU</th>
                          <th className="py-2 pr-4 font-medium text-right">Unidades</th>
                          <th className="py-2 pr-4 font-medium text-right">Ventas</th>
                          <th className="py-2 font-medium text-right">% del total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {top.slice(0, 10).map((r, i) => (
                          <tr key={r.sku + i} className="border-b border-border last:border-0">
                            <td className="py-2.5 pr-4 text-muted-foreground">{i + 1}</td>
                            <td className="py-2.5 pr-4 font-medium">{r.name}</td>
                            <td className="py-2.5 pr-4 text-muted-foreground">{r.sku}</td>
                            <td className="py-2.5 pr-4 text-right">{r.units}</td>
                            <td className="py-2.5 pr-4 text-right">{formatPrice(r.revenue)}</td>
                            <td className="py-2.5 text-right">{revenue ? ((r.revenue / revenue) * 100).toFixed(1) : 0}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
