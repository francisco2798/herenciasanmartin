"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Package, DollarSign, AlertTriangle, TrendingUp, FolderOpen, Loader2, Heart } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatPrice } from "@/lib/format"
import type { Product } from "@/lib/types"

const font = "font-[family-name:var(--font-montserrat)]"

export default function AdminDashboardPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [collectionsCount, setCollectionsCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [topLiked, setTopLiked] = useState<{ id: string; name: string; image: string | null; total: number }[]>([])
  const [error, setError] = useState("")

  useEffect(() => {
    // Lee JSON de forma segura: si la API no responde bien, muestra el motivo real
    const safeJson = async (url: string) => {
      const res = await fetch(url)
      const text = await res.text()
      try {
        return JSON.parse(text)
      } catch {
        return { error: `${url} respondió ${res.status} sin datos. Revisa las variables de Supabase en Vercel.` }
      }
    }
    safeJson("/api/likes/stats").then((l) => setTopLiked((l.ranking ?? []).slice(0, 5)))
    Promise.all([safeJson("/api/products"), safeJson("/api/collections")])
      .then(([p, c]) => {
        if (p.error || c.error) setError(p.error || c.error)
        setProducts(p.products ?? [])
        setCollectionsCount(c.collections?.length ?? 0)
      })
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false))
  }, [])

  const inStock = products.filter((p) => p.inStock && p.stockQuantity > 0)
  const lowStock = products.filter((p) => p.inStock && p.stockQuantity > 0 && p.stockQuantity <= 2)
  const soldOut = products.length - inStock.length
  const totalValue = products.reduce((sum, p) => sum + p.price * (p.stockQuantity || 0), 0)

  const stats = [
    { title: "Total Productos", value: products.length, description: `${inStock.length} disponibles`, icon: Package },
    { title: "Valor de Inventario", value: formatPrice(totalValue), description: "Precio × stock", icon: DollarSign },
    { title: "Destacados", value: products.filter((p) => p.featured).length, description: "En la página de inicio", icon: TrendingUp },
    { title: "Colecciones", value: collectionsCount, description: "Activas", icon: FolderOpen },
    { title: "Agotados", value: soldOut, description: "Requieren restock", icon: AlertTriangle },
  ]

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Dashboard</h1>
        <p className={`text-muted-foreground mt-1 ${font}`}>Resumen de la tienda en tiempo real</p>
      </div>

      {error && <p className={`mb-6 text-sm text-destructive ${font}`}>Error cargando datos: {error}</p>}

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            {stats.map((stat) => (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className={`text-sm font-medium text-muted-foreground ${font}`}>{stat.title}</CardTitle>
                  <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${font}`}>{stat.value}</div>
                  <p className={`text-xs text-muted-foreground ${font}`}>{stat.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Productos Recientes</CardTitle></CardHeader>
              <CardContent>
                {products.length === 0 && <p className={`text-sm text-muted-foreground ${font}`}>Aún no hay productos.</p>}
                <div className="space-y-4">
                  {products.slice(0, 5).map((product) => (
                    <Link
                      key={product.id}
                      href={`/admin/productos/${product.id}`}
                      className="flex items-center justify-between py-2 border-b border-border last:border-0 hover:opacity-80"
                    >
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className={`text-sm text-muted-foreground ${font}`}>
                          {product.sku}{product.collection ? ` · ${product.collection}` : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`font-medium ${font}`}>{formatPrice(product.price)}</p>
                        <p className={`text-sm ${font} ${product.inStock ? "text-green-600" : "text-red-500"}`}>
                          {product.inStock ? `${product.stockQuantity} en stock` : "Agotado"}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Stock bajo (≤ 2 unidades)</CardTitle></CardHeader>
              <CardContent>
                {lowStock.length === 0 ? (
                  <p className={`text-sm text-muted-foreground ${font}`}>Todo en orden.</p>
                ) : (
                  <div className="space-y-3">
                    {lowStock.map((p) => (
                      <Link key={p.id} href={`/admin/productos/${p.id}`} className="flex justify-between text-sm hover:opacity-80">
                        <span>{p.name}</span>
                        <span className={`text-amber-600 ${font}`}>{p.stockQuantity} uds</span>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Los que más gustan</CardTitle>
                <Link href="/admin/me-gusta" className={`text-sm text-primary hover:underline ${font}`}>Ver todo</Link>
              </CardHeader>
              <CardContent>
                {topLiked.length === 0 ? (
                  <p className={`text-sm text-muted-foreground ${font}`}>Aún no hay “me gusta”.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                    {topLiked.map((p, i) => (
                      <Link key={p.id} href={`/admin/productos/${p.id}`} className="text-center hover:opacity-80">
                        {p.image ? <img src={p.image} alt="" className="aspect-square w-full rounded object-cover mb-2" /> : <div className="aspect-square w-full rounded bg-secondary mb-2" />}
                        <p className="text-sm font-medium truncate">{i + 1}. {p.name}</p>
                        <p className={`text-xs text-muted-foreground flex items-center justify-center gap-1 ${font}`}>
                          <Heart className="h-3 w-3 fill-red-500 text-red-500" /> {p.total}
                        </p>
                      </Link>
                    ))}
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
