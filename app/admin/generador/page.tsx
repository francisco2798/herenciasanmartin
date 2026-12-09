"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Diamond, Loader2,FileDown } from "lucide-react"
import { CompanyInfoForm } from "@/components/gener/company-info-form"
import { ProductForm } from "@/components/gener/product-form"
import { ProductList } from "@/components/gener/product-list"
import { ImportStoreProducts } from "@/components/gener/import-store-products"
import { generateCatalogPDF } from "@/lib/generate-catalog-pdf"
import type { Product, CompanyInfo } from "@/lib/types"

export default function CatalogGenerator() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>({
    name: "Herencia San Martín",
    logo: "",
    email: "",
    phone: "",
    address: "",
    catalogTitle: `Catálogo Exclusivo ${new Date().getFullYear()}`,
    slogan: "Joyería fina con esmeraldas colombianas",
  })

  // Datos de contacto desde Admin → Configuración
  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then(({ settings: s }) => {
        if (!s) return
        setCompanyInfo((c) => ({
          ...c,
          name: s.storeName || c.name,
          email: c.email || s.email,
          phone: c.phone || s.phone,
          address: c.address || s.address,
          website: c.website || (typeof window !== "undefined" ? window.location.host : ""),
        }))
      })
      .catch(() => {})
  }, [])
  const [products, setProducts] = useState<Product[]>([])

  const handleAddProduct = (product: Product) => {
    setProducts((prev) => [...prev, product])
  }

  // Agrega productos traídos de la tienda (sin repetir)
  const handleImport = (items: Product[]) => {
    setProducts((prev) => [...prev, ...items.filter((i) => !prev.some((p) => p.id === i.id))])
  }

  const handleRemoveProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id))
  }

  const existingCollections = [
    ...new Set(products.map((p) => p.collection).filter(Boolean)),
  ]

  const handleGeneratePDF = async () => {
    if (products.length === 0) {
      alert("Agrega al menos una pieza de joyería para generar el catálogo")
      return
    }

    setIsGenerating(true)
    try {
      await generateCatalogPDF(companyInfo, products)
    } catch (error) {
      console.error("Error generating PDF:", error)
      alert("Error al generar el PDF. Por favor intenta de nuevo.")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Header (mismo estilo que el resto del panel) */}
      <div className="mb-8 flex items-start gap-4">
        <div className="rounded-lg bg-primary/10 p-3">
          <Diamond className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Generador de Catálogo</h1>
          <p className="text-muted-foreground mt-1 font-[family-name:var(--font-montserrat)]">
            Arma un catálogo en PDF con la información de la joyería y las piezas que elijas
          </p>
        </div>
      </div>

      <div className="max-w-5xl space-y-8">
        <CompanyInfoForm companyInfo={companyInfo} onChange={setCompanyInfo} />

        <ImportStoreProducts addedIds={products.map((p) => p.id)} onAdd={handleImport} />

        <details className="group">
          <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground mb-4 font-[family-name:var(--font-montserrat)]">
            ¿Necesitas una pieza que no está en la tienda? Agrégala a mano
          </summary>
          <ProductForm onAddProduct={handleAddProduct} collections={existingCollections} />
        </details>

        <ProductList products={products} onRemoveProduct={handleRemoveProduct} />

        {/* Botón PDF */}
        <div className="sticky bottom-6 flex flex-col items-center gap-2 pt-2">
          <Button
            size="lg"
            onClick={handleGeneratePDF}
            disabled={isGenerating || products.length === 0}
            className="px-10 py-6 text-base shadow-lg font-[family-name:var(--font-montserrat)]"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                Generando Catálogo...
              </>
            ) : (
              <>
                <FileDown className="mr-3 h-5 w-5" />
                Descargar Catálogo PDF
              </>
            )}
          </Button>
          {products.length > 0 && (
            <p className="text-sm text-muted-foreground font-[family-name:var(--font-montserrat)]">
              {products.length} pieza{products.length !== 1 ? "s" : ""} en el catálogo
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
