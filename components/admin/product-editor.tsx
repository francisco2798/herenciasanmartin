"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Loader2, Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { categoryLabels, materialLabels, gemstoneLabels } from "@/lib/data"
import { uploadToServer } from "@/lib/upload"
import type { Product, Collection } from "@/lib/types"

type FormState = Omit<Product, "id" | "createdAt" | "compareAtPrice" | "price" | "stockQuantity"> & {
  price: string
  compareAtPrice: string
  stockQuantity: string
}

const EMPTY: FormState = {
  sku: "",
  name: "",
  description: "",
  price: "",
  compareAtPrice: "",
  images: [],
  category: "" as Product["category"],
  material: "" as Product["material"],
  gemstone: "esmeralda",
  weight: "",
  collection: "",
  season: "",
  inStock: true,
  stockQuantity: "1",
  featured: false,
}

const font = "font-[family-name:var(--font-montserrat)]"

export function ProductEditor({ product }: { product?: Product }) {
  const router = useRouter()
  const isEdit = Boolean(product)
  const fileInput = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState<FormState>(() =>
    product
      ? {
          ...EMPTY,
          ...product,
          price: String(product.price ?? ""),
          compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : "",
          stockQuantity: String(product.stockQuantity ?? 0),
        }
      : EMPTY,
  )
  const [collections, setCollections] = useState<Collection[]>([])
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/collections")
      .then((r) => r.json())
      .then((j) => setCollections(j.collections ?? []))
      .catch(() => setCollections([]))
  }, [])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onInput = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    set(e.target.name as keyof FormState, e.target.value as any)

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true)
    setError("")
    try {
      const urls: string[] = []
      for (const file of Array.from(files)) {
        const { url } = await uploadToServer(file, "products")
        urls.push(url)
      }
      setForm((f) => ({ ...f, images: [...f.images, ...urls] }))
    } catch (err: any) {
      setError(err.message)
    } finally {
      setUploading(false)
      if (fileInput.current) fileInput.current.value = ""
    }
  }

  const removeImage = (index: number) => set("images", form.images.filter((_, i) => i !== index))
  const makeMain = (index: number) =>
    set("images", [form.images[index], ...form.images.filter((_, i) => i !== index)])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!form.category || !form.material) return setError("Selecciona la categoría y el material")

    setSaving(true)
    const payload = {
      ...form,
      id: product?.id,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      stockQuantity: form.inStock ? Number(form.stockQuantity || 0) : 0,
    }
    try {
      const res = await fetch("/api/products", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "No se pudo guardar")
      router.push("/admin/productos")
      router.refresh()
    } catch (err: any) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <Link
        href="/admin/productos"
        className={`inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 ${font}`}
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a productos
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">
          {isEdit ? "Editar Producto" : "Nuevo Producto"}
        </h1>
        <p className={`text-muted-foreground mt-1 ${font}`}>
          {isEdit ? `${product!.name} · ${product!.sku}` : "Agrega un nuevo producto al catálogo"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Información General</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className={font}>Nombre del producto *</Label>
                    <Input id="name" name="name" required value={form.name} onChange={onInput} className={font} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sku" className={font}>SKU *</Label>
                    <Input id="sku" name="sku" required placeholder="EV-AN-001" value={form.sku} onChange={onInput} className={font} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className={font}>Descripción *</Label>
                  <Textarea id="description" name="description" rows={4} required value={form.description} onChange={onInput} className={font} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className={font}>Categoría *</Label>
                    <Select value={form.category} onValueChange={(v) => set("category", v as Product["category"])}>
                      <SelectTrigger className={font}><SelectValue placeholder="Selecciona" /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(categoryLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value} className={font}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className={font}>Material *</Label>
                    <Select value={form.material} onValueChange={(v) => set("material", v as Product["material"])}>
                      <SelectTrigger className={font}><SelectValue placeholder="Selecciona" /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(materialLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value} className={font}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className={font}>Gema principal</Label>
                    <Select value={form.gemstone} onValueChange={(v) => set("gemstone", v as Product["gemstone"])}>
                      <SelectTrigger className={font}><SelectValue placeholder="Selecciona" /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(gemstoneLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value} className={font}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className={font}>Colección</Label>
                    <Select
                      value={form.collection || "none"}
                      onValueChange={(v) => {
                        const col = collections.find((c) => c.name === v)
                        setForm((f) => ({ ...f, collection: v === "none" ? "" : v, season: col?.season || f.season }))
                      }}
                    >
                      <SelectTrigger className={font}><SelectValue placeholder="Selecciona" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none" className={font}>Sin colección</SelectItem>
                        {collections.map((col) => (
                          <SelectItem key={col.id} value={col.name} className={font}>{col.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="season" className={font}>Temporada</Label>
                    <Input id="season" name="season" placeholder="Primavera 2026" value={form.season} onChange={onInput} className={font} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="weight" className={font}>Peso</Label>
                    <Input id="weight" name="weight" placeholder="8.5g" value={form.weight} onChange={onInput} className={font} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Imágenes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`text-xs text-muted-foreground mb-4 ${font}`}>
                  La primera imagen es la principal. Haz clic en una imagen para volverla principal. JPG, PNG o WEBP. Se optimizan automáticamente al subirlas.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {form.images.map((image, index) => (
                    <div key={image} className="relative aspect-square bg-secondary/30 rounded-lg overflow-hidden group">
                      <img
                        src={image}
                        alt={`Producto ${index + 1}`}
                        className="w-full h-full object-cover cursor-pointer"
                        onClick={() => makeMain(index)}
                      />
                      {index === 0 && (
                        <span className={`absolute bottom-2 left-2 text-[10px] bg-primary text-primary-foreground px-2 py-0.5 rounded ${font}`}>
                          Principal
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 p-1 bg-background/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInput.current?.click()}
                    className="aspect-square border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
                  >
                    {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Upload className="h-6 w-6" />}
                    <span className={`text-xs ${font}`}>{uploading ? "Subiendo..." : "Subir"}</span>
                  </button>
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    multiple
                    hidden
                    onChange={(e) => handleFiles(e.target.files)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Precio</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="price" className={font}>Precio (COP) *</Label>
                  <Input id="price" name="price" type="number" min="0" required value={form.price} onChange={onInput} className={font} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="compareAtPrice" className={font}>Precio anterior (opcional)</Label>
                  <Input id="compareAtPrice" name="compareAtPrice" type="number" min="0" value={form.compareAtPrice} onChange={onInput} className={font} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Inventario</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="inStock" className={font}>Disponible</Label>
                  <Switch id="inStock" checked={form.inStock} onCheckedChange={(v) => set("inStock", v)} />
                </div>
                {form.inStock && (
                  <div className="space-y-2">
                    <Label htmlFor="stockQuantity" className={font}>Cantidad en stock</Label>
                    <Input id="stockQuantity" name="stockQuantity" type="number" min="0" value={form.stockQuantity} onChange={onInput} className={font} />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Visibilidad</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="featured" className={font}>Producto destacado</Label>
                    <p className={`text-xs text-muted-foreground ${font}`}>Aparecerá en la página de inicio</p>
                  </div>
                  <Switch id="featured" checked={form.featured} onCheckedChange={(v) => set("featured", v)} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {error && <p className={`text-sm text-destructive ${font}`}>{error}</p>}

        <div className="flex flex-col sm:flex-row gap-4">
          <Button type="submit" size="lg" className={font} disabled={saving || uploading}>
            {saving ? "Guardando..." : isEdit ? "Guardar Cambios" : "Guardar Producto"}
          </Button>
          <Button type="button" variant="outline" size="lg" className={`${font} bg-transparent`} onClick={() => router.back()}>
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  )
}
