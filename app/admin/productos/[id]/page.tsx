"use client"

import { use, useEffect, useState } from "react"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductEditor } from "@/components/admin/product-editor"
import type { Product } from "@/lib/types"

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [product, setProduct] = useState<Product | null>(null)
  const [status, setStatus] = useState<"loading" | "ok" | "notfound">("loading")

  useEffect(() => {
    fetch(`/api/products?id=${encodeURIComponent(id)}`)
      .then(async (res) => {
        const json = await res.json()
        if (!res.ok || !json.product) return setStatus("notfound")
        setProduct(json.product)
        setStatus("ok")
      })
      .catch(() => setStatus("notfound"))
  }, [id])

  if (status === "loading") {
    return (
      <div className="p-12 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (status === "notfound" || !product) {
    return (
      <div className="p-6 lg:p-8 text-center">
        <h1 className="text-2xl font-semibold mb-4">Producto no encontrado</h1>
        <Button asChild>
          <Link href="/admin/productos">Volver a productos</Link>
        </Button>
      </div>
    )
  }

  return <ProductEditor product={product} />
}
