"use client"

import { useEffect, useMemo, useState } from "react"
import { Loader2, Mail, MessageCircle, ShoppingCart, Trash2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ExportButton } from "@/components/admin/export-button"
import { downloadCsv, fmtDate } from "@/lib/export-csv"
import { formatPrice } from "@/lib/format"

const font = "font-[family-name:var(--font-montserrat)]"

type Cart = {
  id: string
  created_at: string
  updated_at: string
  name?: string
  email?: string
  phone?: string
  lang?: string
  items: { productId: string; name: string; price: number; quantity: number; image?: string }[]
  total: number
  status: string
  order_number?: string
  reminded_at?: string
}

const STATUS: Record<string, { label: string; color: string }> = {
  abierto: { label: "Sin contactar", color: "bg-amber-100 text-amber-800" },
  contactado: { label: "Contactado", color: "bg-blue-100 text-blue-800" },
  convertido: { label: "Compró", color: "bg-emerald-100 text-emerald-800" },
  descartado: { label: "Descartado", color: "bg-gray-200 text-gray-700" },
}

// Un carrito se considera abandonado si lleva más de 30 minutos sin terminar la compra
const ABANDON_MS = 30 * 60 * 1000

export default function AdminCarritosPage() {
  const [carts, setCarts] = useState<Cart[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState("pendientes")
  const [busy, setBusy] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/carts")
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setCarts(j.carts ?? [])
      })
      .catch((e) => setError(String(e.message ?? e)))
      .finally(() => setLoading(false))
  }, [])

  const abandoned = (c: Cart) => c.status !== "convertido" && Date.now() - new Date(c.updated_at).getTime() > ABANDON_MS
  const shown = useMemo(() => {
    if (filter === "pendientes") return carts.filter((c) => abandoned(c) && c.status === "abierto")
    if (filter === "abandonados") return carts.filter(abandoned)
    return carts
  }, [carts, filter])

  const lost = carts.filter((c) => abandoned(c) && c.status !== "descartado")
  const recovered = carts.filter((c) => c.status === "convertido" && c.reminded_at).length

  const update = async (c: Cart, body: object) => {
    setBusy(c.id)
    setError("")
    try {
      const res = await fetch("/api/carts", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, ...body }) })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error)
      setCarts((p) => p.map((x) => (x.id === c.id ? j.cart : x)))
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusy(null)
    }
  }

  const remove = async (c: Cart) => {
    if (!confirm("¿Borrar este carrito?")) return
    const res = await fetch("/api/carts", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id }) })
    if (res.ok) setCarts((p) => p.filter((x) => x.id !== c.id))
  }

  const waLink = (c: Cart) => {
    const phone = (c.phone ?? "").replace(/\D/g, "")
    const num = phone.length === 10 ? `57${phone}` : phone
    const first = (c.name ?? "").split(" ")[0]
    const list = c.items.map((i) => `• ${i.name}`).join("\n")
    const msg =
      c.lang === "en"
        ? `Hello${first ? ` ${first}` : ""}! This is Herencia San Martín Esmeraldas. We saw you were interested in:\n${list}\nCan we help you complete your purchase?`
        : `¡Hola${first ? ` ${first}` : ""}! Te escribimos de Herencia San Martín Esmeraldas. Vimos que te interesaron:\n${list}\n¿Te ayudamos a terminar tu compra o tienes alguna pregunta?`
    return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Carritos abandonados</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>
            Clientes que escribieron su contacto en el checkout pero no terminaron la compra
          </p>
        </div>
        <ExportButton
          disabled={!carts.length}
          onClick={() =>
            downloadCsv("carritos", carts, [
              ["Fecha", (c) => fmtDate(c.updated_at)],
              ["Nombre", (c) => c.name],
              ["Correo", (c) => c.email],
              ["Teléfono", (c) => c.phone],
              ["Piezas", (c) => c.items.map((i) => `${i.quantity}x ${i.name}`).join(" | ")],
              ["Total", (c) => c.total],
              ["Estado", (c) => STATUS[c.status]?.label ?? c.status],
              ["Pedido", (c) => c.order_number],
            ])
          }
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card><CardContent className="p-5">
          <p className={`text-sm text-muted-foreground ${font}`}>Por contactar</p>
          <p className="text-2xl font-semibold">{carts.filter((c) => abandoned(c) && c.status === "abierto").length}</p>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <p className={`text-sm text-muted-foreground ${font}`}>Valor en carritos sin comprar</p>
          <p className="text-2xl font-semibold">{formatPrice(lost.reduce((s, c) => s + Number(c.total), 0))}</p>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <p className={`text-sm text-muted-foreground ${font}`}>Recuperados tras recordatorio</p>
          <p className="text-2xl font-semibold">{recovered}</p>
        </CardContent></Card>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {[["pendientes", "Por contactar"], ["abandonados", "Todos los abandonados"], ["todos", "Todos (incluye los que compraron)"]].map(([v, l]) => (
          <Button key={v} size="sm" variant={filter === v ? "default" : "outline"} onClick={() => setFilter(v)} className={font}>{l}</Button>
        ))}
      </div>

      {error && <p className={`text-sm text-destructive mb-4 ${font}`}>{error}</p>}

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : shown.length === 0 ? (
        <Card><CardContent className={`py-16 text-center text-muted-foreground ${font}`}>
          <ShoppingCart className="h-8 w-8 mx-auto mb-3 opacity-40" />
          No hay carritos en esta lista.
        </CardContent></Card>
      ) : (
        <div className="space-y-4">
          {shown.map((c) => (
            <Card key={c.id}>
              <CardContent className="p-5">
                <div className="flex flex-col lg:flex-row lg:items-start gap-4 justify-between">
                  <div className={`space-y-1 text-sm ${font}`}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-base">{c.name || "Sin nombre"}</p>
                      <Badge className={`${STATUS[c.status]?.color} hover:${STATUS[c.status]?.color}`}>{STATUS[c.status]?.label ?? c.status}</Badge>
                      {c.order_number && <span className="text-xs text-muted-foreground">Pedido {c.order_number}</span>}
                    </div>
                    <p className="text-muted-foreground">
                      {[c.email, c.phone].filter(Boolean).join(" · ")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Última actividad: {fmtDate(c.updated_at)}
                      {c.reminded_at ? ` · Recordatorio enviado ${fmtDate(c.reminded_at)}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {c.phone && (
                      <Button asChild size="sm" className={`gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white ${font}`}>
                        <a href={waLink(c)} target="_blank" rel="noreferrer" onClick={() => c.status === "abierto" && update(c, { status: "contactado" })}>
                          <MessageCircle className="h-4 w-4" /> WhatsApp
                        </a>
                      </Button>
                    )}
                    {c.email && c.status !== "convertido" && (
                      <Button size="sm" variant="outline" disabled={busy === c.id} onClick={() => update(c, { action: "remind" })} className={`gap-2 bg-transparent ${font}`}>
                        {busy === c.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                        Enviar recordatorio
                      </Button>
                    )}
                    {c.status !== "convertido" && c.status !== "descartado" && (
                      <Button size="sm" variant="ghost" onClick={() => update(c, { status: "descartado" })} className={font}>Descartar</Button>
                    )}
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => remove(c)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  {c.items.map((i) => (
                    <div key={i.productId} className={`flex items-center gap-2 rounded-md border border-border p-2 pr-3 text-sm ${font}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {i.image && <img src={i.image} alt="" className="h-10 w-10 rounded object-cover" />}
                      <div>
                        <p className="font-medium leading-tight">{i.name}</p>
                        <p className="text-xs text-muted-foreground">{i.quantity} × {formatPrice(i.price)}</p>
                      </div>
                    </div>
                  ))}
                  <div className={`ml-auto self-center font-semibold ${font}`}>{formatPrice(c.total)}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
