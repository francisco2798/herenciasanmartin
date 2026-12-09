"use client"

import { useEffect, useMemo, useState } from "react"
import { Check, Loader2, PackagePlus, Search } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { categoryLabels, materialLabels } from "@/lib/data"
import { formatPrice } from "@/lib/format"
import type { Product } from "@/lib/types"

const font = "font-[family-name:var(--font-montserrat)]"

// Convierte un producto de la tienda (Supabase) al formato que usa el generador de PDF
export function toCatalogItem(p: Product): any {
  return {
    id: p.id,
    code: p.sku || `HSM-${String(p.id).slice(0, 6)}`,
    name: p.name,
    price: Number(p.price) || 0,
    description: p.description || "",
    image: p.images?.[0] || "",
    category: categoryLabels[p.category] ?? p.category ?? "Anillos",
    material: materialLabels[p.material] ?? p.material ?? "",
    availableMaterials: [],
    weight: p.weight || "",
    collection: p.collection || "",
  }
}

interface Props {
  /** ids de productos que ya están en el catálogo */
  addedIds: string[]
  onAdd: (items: any[]) => void
}

export function ImportStoreProducts({ addedIds, onAdd }: Props) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState("")
  const [collection, setCollection] = useState("todas")

  useEffect(() => {
    fetch("/api/products")
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setProducts(j.products ?? [])
      })
      .catch((e) => setError(String(e.message ?? e)))
      .finally(() => setLoading(false))
  }, [])

  const collections = useMemo(
    () => [...new Set(products.map((p) => p.collection).filter(Boolean))].sort(),
    [products],
  )

  const shown = useMemo(() => {
    const q = search.toLowerCase().trim()
    return products.filter(
      (p) =>
        (collection === "todas" || p.collection === collection) &&
        (!q || p.name.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q)),
    )
  }, [products, search, collection])

  const available = shown.filter((p) => !addedIds.includes(p.id))
  const allSelected = available.length > 0 && available.every((p) => selected.has(p.id))

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const toggleAll = () =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (allSelected) available.forEach((p) => next.delete(p.id))
      else available.forEach((p) => next.add(p.id))
      return next
    })

  const addSelected = () => {
    const items = products.filter((p) => selected.has(p.id) && !addedIds.includes(p.id)).map(toCatalogItem)
    if (items.length) onAdd(items)
    setSelected(new Set())
  }

  return (
    <Card>
      <CardHeader className="border-b border-border">
        <CardTitle className="flex items-center gap-3 font-semibold">
          <div className="p-2 rounded-lg bg-primary/10">
            <PackagePlus className="h-5 w-5 text-primary" />
          </div>
          Productos de la tienda
        </CardTitle>
        <p className={`text-sm text-muted-foreground ${font}`}>
          Elige las piezas que ya subiste en Productos para incluirlas en el catálogo.
        </p>
      </CardHeader>
      <CardContent className="pt-6 space-y-4">
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
        ) : error ? (
          <p className={`text-sm text-destructive ${font}`}>{error}</p>
        ) : products.length === 0 ? (
          <p className={`text-sm text-muted-foreground ${font}`}>Aún no hay productos en la tienda.</p>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar por nombre o referencia..." value={search} onChange={(e) => setSearch(e.target.value)} className={`pl-9 ${font}`} />
              </div>
              <select
                value={collection}
                onChange={(e) => setCollection(e.target.value)}
                className={`h-9 rounded-md border border-input bg-background px-3 text-sm ${font}`}
              >
                <option value="todas">Todas las colecciones</option>
                {collections.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <label className={`flex items-center gap-3 text-sm cursor-pointer ${font}`}>
              <Checkbox checked={allSelected} onCheckedChange={toggleAll} disabled={available.length === 0} />
              Seleccionar todos ({available.length})
            </label>

            <div className="max-h-96 overflow-y-auto divide-y divide-border rounded-lg border border-border">
              {shown.map((p) => {
                const added = addedIds.includes(p.id)
                return (
                  <label
                    key={p.id}
                    className={`flex items-center gap-3 p-3 ${added ? "opacity-50" : "cursor-pointer hover:bg-secondary/40"}`}
                  >
                    {added ? (
                      <Check className="h-4 w-4 text-primary shrink-0" />
                    ) : (
                      <Checkbox checked={selected.has(p.id)} onCheckedChange={() => toggle(p.id)} />
                    )}
                    {p.images?.[0] ? (
                      <img src={p.images[0]} alt="" className="h-12 w-12 rounded object-cover shrink-0" />
                    ) : (
                      <div className="h-12 w-12 rounded bg-secondary shrink-0" />
                    )}
                    <div className={`flex-1 min-w-0 ${font}`}>
                      <p className="text-sm font-medium truncate">{p.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {p.sku} · {categoryLabels[p.category] ?? p.category}
                        {p.collection ? ` · ${p.collection}` : ""}
                      </p>
                    </div>
                    <span className={`text-sm ${font}`}>{added ? "Agregado" : formatPrice(p.price)}</span>
                  </label>
                )
              })}
            </div>

            <Button onClick={addSelected} disabled={selected.size === 0} className={font}>
              <PackagePlus className="h-4 w-4 mr-2" />
              Agregar {selected.size > 0 ? `${selected.size} ` : ""}al catálogo
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  )
}
