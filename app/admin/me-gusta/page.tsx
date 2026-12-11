"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Heart, Loader2, TrendingUp, Trophy } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatPrice } from "@/lib/format"
import { ExportButton } from "@/components/admin/export-button"
import { downloadCsv } from "@/lib/export-csv"

const font = "font-[family-name:var(--font-montserrat)]"

type Row = { id: string; name: string; sku: string; price: number; image: string | null; collection?: string; total: number; last30: number }

export default function AdminMeGustaPage() {
  const [data, setData] = useState<{ totalLikes: number; last30: number; ranking: Row[] } | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/likes/stats")
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setData(j)
      })
      .catch((e) => setError(String(e.message ?? e)))
  }, [])

  const max = Math.max(1, ...(data?.ranking ?? []).map((r) => r.total))

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Me gusta</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>Las piezas que más les gustan a tus clientes en la tienda</p>
        </div>
        <ExportButton
          disabled={!data?.ranking.length}
          onClick={() =>
            downloadCsv("me-gusta", data!.ranking, [
              ["Puesto", (r) => data!.ranking.indexOf(r) + 1],
              ["Producto", (r) => r.name],
              ["SKU", (r) => r.sku],
              ["Colección", (r) => r.collection],
              ["Precio (COP)", (r) => r.price],
              ["Me gusta total", (r) => r.total],
              ["Me gusta últimos 30 días", (r) => r.last30],
            ])
          }
        />
      </div>

      {error && <p className={`text-sm text-destructive mb-4 ${font}`}>{error}</p>}
      {!data && !error ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {[
              { title: "Me gusta en total", value: data.totalLikes, icon: Heart },
              { title: "Últimos 30 días", value: data.last30, icon: TrendingUp },
              { title: "Pieza favorita", value: data.ranking[0]?.name ?? "—", icon: Trophy },
            ].map((s) => (
              <Card key={s.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className={`text-sm font-medium text-muted-foreground ${font}`}>{s.title}</CardTitle>
                  <s.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold truncate ${font}`}>{s.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader><CardTitle>Ranking de productos</CardTitle></CardHeader>
            <CardContent>
              {data.ranking.length === 0 ? (
                <p className={`text-sm text-muted-foreground py-8 text-center ${font}`}>
                  Todavía nadie ha dado “me gusta”. Aparecerán aquí cuando tus clientes toquen el corazón en una pieza.
                </p>
              ) : (
                <div className="space-y-4">
                  {data.ranking.map((r, i) => (
                    <Link key={r.id} href={`/producto/${r.id}`} target="_blank" className="flex items-center gap-4 hover:opacity-80">
                      <span className={`w-6 text-center font-semibold ${i < 3 ? "text-primary" : "text-muted-foreground"} ${font}`}>{i + 1}</span>
                      {r.image ? <img src={r.image} alt="" className="h-12 w-12 rounded object-cover" /> : <div className="h-12 w-12 rounded bg-secondary" />}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{r.name}</p>
                        <div className="mt-1.5 h-2 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${(r.total / max) * 100}%` }} />
                        </div>
                        <p className={`text-xs text-muted-foreground mt-1 ${font}`}>
                          {r.sku}{r.collection ? ` · ${r.collection}` : ""} · {formatPrice(r.price)}
                        </p>
                      </div>
                      <div className={`text-right ${font}`}>
                        <p className="flex items-center gap-1 font-semibold justify-end"><Heart className="h-4 w-4 fill-red-500 text-red-500" />{r.total}</p>
                        <p className="text-xs text-muted-foreground">{r.last30} este mes</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  )
}
