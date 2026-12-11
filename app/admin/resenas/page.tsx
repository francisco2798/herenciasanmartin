"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Check, Loader2, MessageSquareQuote, Star, Trash2, X } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { ExportButton } from "@/components/admin/export-button"
import { downloadCsv, fmtDate } from "@/lib/export-csv"

const font = "font-[family-name:var(--font-montserrat)]"

type Review = {
  id: string
  created_at: string
  product_id: string
  product_name?: string
  name: string
  email?: string
  city?: string
  rating: number
  comment: string
  photo_url?: string
  status: string
  reply?: string
}

const STATUS: Record<string, { label: string; color: string }> = {
  pendiente: { label: "Por revisar", color: "bg-amber-100 text-amber-800" },
  aprobada: { label: "Publicada", color: "bg-emerald-100 text-emerald-800" },
  rechazada: { label: "Rechazada", color: "bg-gray-200 text-gray-700" },
}

export default function AdminResenasPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState("pendiente")
  const [replying, setReplying] = useState<string | null>(null)
  const [replyText, setReplyText] = useState("")

  useEffect(() => {
    fetch("/api/reviews?all=1")
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setReviews(j.reviews ?? [])
      })
      .catch((e) => setError(String(e.message ?? e)))
      .finally(() => setLoading(false))
  }, [])

  const shown = useMemo(() => (filter === "todas" ? reviews : reviews.filter((r) => r.status === filter)), [reviews, filter])
  const published = reviews.filter((r) => r.status === "aprobada")
  const avg = published.length ? published.reduce((s, r) => s + r.rating, 0) / published.length : 0

  const update = async (r: Review, body: object) => {
    setError("")
    const res = await fetch("/api/reviews", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: r.id, ...body }) })
    const j = await res.json()
    if (!res.ok) return setError(j.error)
    setReviews((p) => p.map((x) => (x.id === r.id ? j.review : x)))
  }

  const remove = async (r: Review) => {
    if (!confirm(`¿Borrar la reseña de ${r.name}? No se puede deshacer.`)) return
    const res = await fetch("/api/reviews", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: r.id }) })
    if (res.ok) setReviews((p) => p.filter((x) => x.id !== r.id))
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Reseñas</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>
            Las reseñas nuevas no se publican hasta que las apruebes · {published.length} publicadas · promedio {avg.toFixed(1)} ★
          </p>
        </div>
        <ExportButton
          disabled={!reviews.length}
          onClick={() =>
            downloadCsv("resenas", reviews, [
              ["Fecha", (r) => fmtDate(r.created_at)],
              ["Producto", (r) => r.product_name],
              ["Nombre", (r) => r.name],
              ["Correo", (r) => r.email],
              ["Ciudad", (r) => r.city],
              ["Estrellas", (r) => r.rating],
              ["Comentario", (r) => r.comment],
              ["Estado", (r) => STATUS[r.status]?.label ?? r.status],
              ["Respuesta", (r) => r.reply],
            ])
          }
        />
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {[["pendiente", "Por revisar"], ["aprobada", "Publicadas"], ["rechazada", "Rechazadas"], ["todas", "Todas"]].map(([v, l]) => (
          <Button key={v} size="sm" variant={filter === v ? "default" : "outline"} onClick={() => setFilter(v)} className={font}>
            {l} ({v === "todas" ? reviews.length : reviews.filter((r) => r.status === v).length})
          </Button>
        ))}
      </div>

      {error && <p className={`text-sm text-destructive mb-4 ${font}`}>{error}</p>}

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : shown.length === 0 ? (
        <Card><CardContent className={`py-16 text-center text-muted-foreground ${font}`}>
          <MessageSquareQuote className="h-8 w-8 mx-auto mb-3 opacity-40" />
          No hay reseñas en esta lista.
        </CardContent></Card>
      ) : (
        <div className="space-y-4">
          {shown.map((r) => (
            <Card key={r.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className={`text-sm ${font}`}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-base">{r.name}</span>
                      <span className="flex">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} className={`h-4 w-4 ${n <= r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
                        ))}
                      </span>
                      <Badge className={STATUS[r.status]?.color}>{STATUS[r.status]?.label}</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">
                      <Link href={`/producto/${r.product_id}#resenas`} target="_blank" className="text-primary hover:underline">{r.product_name}</Link>
                      {" · "}{[r.city, r.email, fmtDate(r.created_at)].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {r.status !== "aprobada" && (
                      <Button size="sm" onClick={() => update(r, { status: "aprobada" })} className={`gap-1.5 ${font}`}><Check className="h-4 w-4" /> Publicar</Button>
                    )}
                    {r.status !== "rechazada" && (
                      <Button size="sm" variant="outline" onClick={() => update(r, { status: "rechazada" })} className={`gap-1.5 bg-transparent ${font}`}><X className="h-4 w-4" /> {r.status === "aprobada" ? "Ocultar" : "Rechazar"}</Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => { setReplying(r.id); setReplyText(r.reply ?? "") }} className={font}>Responder</Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => remove(r)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
                <p className="text-foreground/85 whitespace-pre-line">{r.comment}</p>
                {r.photo_url && (
                  <a href={r.photo_url} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.photo_url} alt="" className="h-28 w-28 rounded-md object-cover border border-border" />
                  </a>
                )}
                {replying === r.id ? (
                  <div className="space-y-2">
                    <Textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} rows={3} placeholder="Tu respuesta pública (opcional)" className={font} />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={async () => { await update(r, { reply: replyText }); setReplying(null) }} className={font}>Guardar respuesta</Button>
                      <Button size="sm" variant="ghost" onClick={() => setReplying(null)} className={font}>Cancelar</Button>
                    </div>
                  </div>
                ) : (
                  r.reply && (
                    <div className={`rounded-md bg-primary/5 border-l-2 border-primary px-4 py-2 text-sm ${font}`}>
                      <span className="font-semibold text-primary">Tu respuesta: </span>{r.reply}
                    </div>
                  )
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
