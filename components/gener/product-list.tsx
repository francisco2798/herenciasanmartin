"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Diamond, Trash2, ImageIcon, Sparkles, Scale, Layers } from "lucide-react"
import type { Product, JewelryCategory } from "@/lib/types"

interface ProductListProps {
  products: Product[]
  onRemoveProduct: (id: string) => void
}

const CATEGORY_ORDER: JewelryCategory[] = [
  "Anillos",
  "Collares",
  "Aretes",
  "Pulseras",
  "Pendientes",
  "Cadenas",
  "Topos",
]

export function ProductList({ products, onRemoveProduct }: ProductListProps) {
  if (products.length === 0) {
    return (
      <Card className="border-border bg-card overflow-hidden">
        <div className="h-px bg-border" />
        <CardContent className="flex flex-col items-center justify-center py-20 text-center">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-primary blur-xl opacity-30" />
            <div className="relative rounded-full border border-primary/30 bg-card p-5">
              <Diamond className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h3 className="text-xl font-semibold tracking-wide text-foreground">
            No hay piezas en el catálogo
          </h3>
          <p className="mt-2 text-sm text-muted-foreground tracking-wide">
            Agrega piezas de joyería usando el formulario de arriba
          </p>
        </CardContent>
      </Card>
    )
  }

  // Group by category
  const productsByCategory = products.reduce(
    (acc, product) => {
      const category = product.category || "Sin categoría"
      if (!acc[category]) {
        acc[category] = []
      }
      acc[category].push(product)
      return acc
    },
    {} as Record<string, Product[]>
  )

  // Sort categories
  const sortedCategories = CATEGORY_ORDER.filter(
    (cat) => productsByCategory[cat]
  )

  return (
    <Card className="border-border bg-card overflow-hidden">
      {/* Gold accent line */}
      <div className="h-px bg-border" />
      
      <CardHeader className="border-b border-border bg-secondary/40">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-3 text-foreground font-semibold tracking-wide">
            <div className="p-2 rounded-lg bg-card border border-primary/20">
              <Diamond className="h-5 w-5 text-primary" />
            </div>
            Catálogo de Joyería
          </span>
          <Badge className="bg-primary/10 text-primary border border-primary/30 px-3 py-1 text-sm font-medium">
            {products.length} pieza{products.length !== 1 ? "s" : ""}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {sortedCategories.map((category) => {
          const categoryProducts = productsByCategory[category]
          if (!categoryProducts) return null

          return (
            <div key={category} className="border-b border-border last:border-b-0">
              {/* Category Header */}
              <div className="flex items-center gap-3 bg-secondary px-5 py-3">
                <Diamond className="h-4 w-4 text-primary" />
                <h4 className="font-semibold text-foreground tracking-wide">{category}</h4>
                <span className="text-xs text-foreground/60 tracking-wide">
                  ({categoryProducts.length})
                </span>
              </div>

              {/* Products */}
              <div className="divide-y divide-border">
                {categoryProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-start gap-5 p-5 transition-all duration-300 hover:bg-card/50 group"
                  >
                    {/* Image */}
                    {product.image ? (
                      <div className="relative flex-shrink-0">
                        <div className="absolute inset-0 bg-primary blur-lg opacity-0 group-hover:opacity-20 transition-opacity" />
                        <img
                          src={product.image || "/placeholder.svg"}
                          alt={product.name}
                          className="relative h-24 w-24 rounded-lg border-2 border-primary/30 object-cover shadow-lg group-hover:border-primary/60 transition-colors"
                        />
                      </div>
                    ) : (
                      <div className="flex h-24 w-24 flex-shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-border bg-card">
                        <ImageIcon className="h-10 w-10 text-muted-foreground/30" />
                      </div>
                    )}

                    {/* Details */}
                    <div className="flex-1 min-w-0 space-y-2">
                      {/* Code and Name */}
                      <div className="flex items-center gap-3 flex-wrap">
                        <Badge
                          variant="outline"
                          className="border-primary/40 text-primary bg-primary/5 text-xs tracking-wide"
                        >
                          {product.code}
                        </Badge>
                        <h5 className="font-semibold text-foreground text-lg truncate">
                          {product.name}
                        </h5>
                      </div>

                      {/* Collection */}
                      {product.collection && (
                        <p className="flex items-center gap-2 text-xs text-primary/80 tracking-wide">
                          <Layers className="h-3.5 w-3.5" />
                          Colección: {product.collection}
                        </p>
                      )}

                      {/* Material and Weight */}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        {product.material && (
                          <span className="flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5 text-primary" />
                            {product.material}
                          </span>
                        )}
                        {product.weight && (
                          <span className="flex items-center gap-1.5">
                            <Scale className="h-3.5 w-3.5 text-primary" />
                            {product.weight}
                          </span>
                        )}
                      </div>

                      {/* Available Materials */}
                      {product.availableMaterials &&
                        product.availableMaterials.length > 0 && (
                          <p className="text-xs text-muted-foreground/70 tracking-wide">
                            También disponible en: {product.availableMaterials.join(", ")}
                          </p>
                        )}

                      {/* Description */}
                      {product.description && (
                        <p className="text-xs text-muted-foreground/60 line-clamp-2">
                          {product.description}
                        </p>
                      )}
                    </div>

                    {/* Price and Delete */}
                    <div className="flex flex-col items-end gap-3 flex-shrink-0">
                      <p className="font-semibold font-bold text-primary text-xl">
                        ${product.price.toLocaleString("es-CO")}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onRemoveProduct(product.id)}
                        className="text-muted-foreground/50 hover:bg-red-950/50 hover:text-red-400 transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Eliminar pieza</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
