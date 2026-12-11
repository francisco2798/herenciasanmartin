"use client"

import { useEffect, useMemo, useState } from "react"
import { Loader2, MessageCircle, Phone, Mail, MapPin, Trash2, ShoppingBag, FileText } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatPrice } from "@/lib/format"
import { ORDER_STATUSES, PAYMENT_METHODS, type Order } from "@/lib/orders"
import { ExportButton } from "@/components/admin/export-button"
import { downloadCsv, fmtDate } from "@/lib/export-csv"

const font = "font-[family-name:var(--font-montserrat)]"
const statusInfo = (v: string) => ORDER_STATUSES.find((s) => s.value === v) ?? ORDER_STATUSES[0]

export default function AdminPedidosPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState("todos")
  const [search, setSearch] = useState("")
  const [openId, setOpenId] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})

  useEffect(() => {
    fetch("/api/orders")
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setOrders(j.orders ?? [])
      })
      .catch((e) => setError(String(e.message ?? e)))
      .finally(() => setLoading(false))
  }, [])

  const update = async (id: string, patch: Partial<Order>) => {
    const res = await fetch("/api/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    })
    const j = await res.json()
    if (!res.ok) return alert(j.error)
    setOrders((prev) => prev.map((o) => (o.id === id ? j.order : o)))
    if (patch.status) setError(j.emailed ? "✓ Estado actualizado y se le avisó al cliente por correo." : "")
  }

  const remove = async (o: Order) => {
    if (!confirm(`¿Eliminar el pedido ${o.order_number}? Esta acción no se puede deshacer.`)) return
    const res = await fetch("/api/orders", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: o.id }),
    })
    if (res.ok) setOrders((prev) => prev.filter((x) => x.id !== o.id))
  }

  const shown = useMemo(() => {
    const q = search.toLowerCase().trim()
    return orders.filter(
      (o) =>
        (filter === "todos" || o.status === filter) &&
        (!q ||
          o.order_number.toLowerCase().includes(q) ||
          `${o.customer.firstName} ${o.customer.lastName}`.toLowerCase().includes(q) ||
          o.customer.phone?.includes(q)),
    )
  }, [orders, filter, search])

  const counts = useMemo(
    () => Object.fromEntries(ORDER_STATUSES.map((s) => [s.value, orders.filter((o) => o.status === s.value).length])),
    [orders],
  )

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Pedidos</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>
            Pedidos que los clientes confirman desde la tienda. Al recibir un pedido se descuenta el stock; al cancelarlo, se devuelve.
          </p>
        </div>
        <ExportButton
          disabled={!orders.length}
          onClick={() =>
            downloadCsv(
              "pedidos",
              orders.flatMap((o) => o.items.map((i) => ({ o, i }))),
              [
                ["Pedido", ({ o }) => o.order_number],
                ["Fecha", ({ o }) => fmtDate(o.created_at)],
                ["Estado", ({ o }) => statusInfo(o.status).label],
                ["Cliente", ({ o }) => `${o.customer.firstName} ${o.customer.lastName}`],
                ["Teléfono", ({ o }) => o.customer.phone],
                ["Correo", ({ o }) => o.customer.email],
                ["Ciudad", ({ o }) => o.customer.city],
                ["Pago", ({ o }) => PAYMENT_METHODS[o.payment_method] ?? o.payment_method],
                ["Producto", ({ i }) => i.name],
                ["SKU", ({ i }) => i.sku],
                ["Cantidad", ({ i }) => i.quantity],
                ["Precio unitario (COP)", ({ i }) => i.price],
                ["Subtotal línea (COP)", ({ i }) => i.price * i.quantity],
                ["Envío pedido (COP)", ({ o }) => o.shipping],
                ["Total pedido (COP)", ({ o }) => o.total],
                ["Notas internas", ({ o }) => o.admin_notes],
              ],
            )
          }
        />
      </div>

      {/* Filtros por estado */}
      <div className="flex flex-wrap gap-2 mb-4">
        <Button size="sm" variant={filter === "todos" ? "default" : "outline"} className={font} onClick={() => setFilter("todos")}>
          Todos ({orders.length})
        </Button>
        {ORDER_STATUSES.map((s) => (
          <Button key={s.value} size="sm" variant={filter === s.value ? "default" : "outline"} className={font} onClick={() => setFilter(s.value)}>
            {s.label} ({counts[s.value] ?? 0})
          </Button>
        ))}
      </div>
      <Input
        placeholder="Buscar por número, cliente o teléfono..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={`max-w-md mb-6 ${font}`}
      />

      {error && <p className={`text-sm ${error.startsWith("✓") ? "text-primary" : "text-destructive"} mb-4 ${font}`}>{error}</p>}
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : shown.length === 0 ? (
        <Card><CardContent className={`py-16 text-center text-muted-foreground ${font}`}>
          <ShoppingBag className="h-8 w-8 mx-auto mb-3 opacity-40" />
          No hay pedidos {filter !== "todos" ? "con este estado" : "todavía"}.
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {shown.map((o) => {
            const st = statusInfo(o.status)
            const open = openId === o.id
            const c = o.customer
            const wa = `https://wa.me/${(c.phone || "").replace(/\D/g, "").replace(/^(3\d{9})$/, "57$1")}?text=${encodeURIComponent(
              `Hola ${c.firstName}, te escribimos de Herencia San Martín por tu pedido ${o.order_number}.`,
            )}`
            return (
              <Card key={o.id}>
                <CardContent className="p-4 sm:p-5">
                  <button className="w-full text-left" onClick={() => setOpenId(open ? null : o.id)}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className={`font-semibold ${font}`}>{o.order_number}</p>
                        <p className={`text-sm text-muted-foreground ${font}`}>
                          {c.firstName} {c.lastName} · {new Date(o.created_at).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full ${st.color} ${font}`}>{st.label}</span>
                        <span className={`font-semibold ${font}`}>{formatPrice(o.total)}</span>
                      </div>
                    </div>
                  </button>

                  {open && (
                    <div className="mt-5 pt-5 border-t border-border grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className={`space-y-2 text-sm ${font}`}>
                          <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" />{c.phone}</p>
                          <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" />{c.email}</p>
                          <p className="flex items-start gap-2"><MapPin className="h-4 w-4 text-primary mt-0.5" />{c.address}, {c.city}, {c.state} {c.zip}</p>
                          <p className="text-muted-foreground">Pago: {PAYMENT_METHODS[o.payment_method] ?? o.payment_method}</p>
                          {c.notes && <p className="text-muted-foreground">Notas del cliente: {c.notes}</p>}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button asChild size="sm" className={`bg-[#25D366] hover:bg-[#20BA5C] text-white ${font}`}>
                            <a href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4 mr-1" />WhatsApp</a>
                          </Button>
                          <Button asChild size="sm" variant="outline" className={font}>
                            <a href={`mailto:${c.email}?subject=${encodeURIComponent("Tu pedido " + o.order_number)}`}><Mail className="h-4 w-4 mr-1" />Correo</a>
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          {o.items.map((i) => (
                            <div key={i.productId} className={`flex items-center gap-3 text-sm ${font}`}>
                              {i.image ? <img src={i.image} alt="" className="h-10 w-10 rounded object-cover" /> : <div className="h-10 w-10 rounded bg-secondary" />}
                              <span className="flex-1">{i.name} <span className="text-muted-foreground">({i.sku}) × {i.quantity}</span></span>
                              <span>{formatPrice(i.price * i.quantity)}</span>
                            </div>
                          ))}
                          <div className={`text-sm pt-2 border-t border-border space-y-1 ${font}`}>
                            <p className="flex justify-between"><span className="text-muted-foreground">Subtotal</span>{formatPrice(o.subtotal)}</p>
                            <p className="flex justify-between"><span className="text-muted-foreground">Envío</span>{o.shipping ? formatPrice(o.shipping) : "Gratis"}</p>
                            <p className="flex justify-between font-semibold"><span>Total</span>{formatPrice(o.total)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`text-sm ${font}`}>Estado:</span>
                          <Select value={o.status} onValueChange={(v) => update(o.id, { status: v })}>
                            <SelectTrigger className={`w-48 ${font}`}><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {ORDER_STATUSES.map((s) => <SelectItem key={s.value} value={s.value} className={font}>{s.label}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <Textarea
                          placeholder="Notas internas (solo las ves tú)..."
                          defaultValue={o.admin_notes ?? ""}
                          onChange={(e) => setNotes((n) => ({ ...n, [o.id]: e.target.value }))}
                          className={font}
                        />
                        <div className="flex justify-between gap-2">
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className={font} disabled={notes[o.id] === undefined}
                              onClick={() => update(o.id, { admin_notes: notes[o.id] })}>
                              Guardar notas
                            </Button>
                            <Button asChild size="sm" className={`gap-1.5 ${font}`}>
                              <a href={`/admin/comprobante/${o.id}`} target="_blank" rel="noopener noreferrer">
                                <FileText className="h-4 w-4" /> Comprobante PDF
                              </a>
                            </Button>
                          </div>
                          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(o)}>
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
