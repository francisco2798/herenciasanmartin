"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Film, Rotate3d, Hand, Gem, Languages, Loader2, Printer, RefreshCw, ShieldCheck, Tag, Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { categoryLabels, materialLabels, gemstoneLabels } from "@/lib/data"
import { uploadToServer, uploadLargeFile } from "@/lib/upload"
import { newCertificateCode } from "@/lib/product-mapper"
import type { Product, Collection } from "@/lib/types"

type FormState = {
  sku: string
  name: string
  description: string
  price: string
  compareAtPrice: string
  images: string[]
  category: Product["category"]
  material: Product["material"]
  gemstone: Product["gemstone"]
  weight: string
  collection: string
  season: string
  inStock: boolean
  stockQuantity: string
  featured: boolean
  // Oferta programada y "Nuevo"
  salePrice: string
  saleStart: string
  saleEnd: string
  isNew: boolean
  newUntil: string
  // Ficha técnica de la gema
  gemCarats: string
  gemColor: string
  gemClarity: string
  gemOrigin: string
  gemCut: string
  gemTreatment: string
  gemDimensions: string
  // Certificado, video e inglés
  certificateCode: string
  videoUrl: string
  nameEn: string
  descriptionEn: string
  spinImages: string[]
  tryOnImage: string
}

// ISO → valor para <input type="datetime-local"> en hora local
const toLocalInput = (iso?: string | null) => {
  if (!iso) return ""
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null)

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
  salePrice: "",
  saleStart: "",
  saleEnd: "",
  isNew: true,
  newUntil: "",
  gemCarats: "",
  gemColor: "",
  gemClarity: "",
  gemOrigin: "",
  gemCut: "",
  gemTreatment: "",
  gemDimensions: "",
  certificateCode: "",
  videoUrl: "",
  nameEn: "",
  descriptionEn: "",
  spinImages: [],
  tryOnImage: "",
}

const ORIGINS = ["Muzo", "Chivor", "Coscuez", "Gachalá", "La Pita", "Peñas Blancas", "Otra (Colombia)"]
const CUTS = ["Esmeralda (rectangular)", "Oval", "Redondo", "Pera / gota", "Corazón", "Cojín", "Cabujón", "Princesa"]
const TREATMENTS = ["Ninguno", "Insignificante (F1)", "Menor (F2)", "Moderado (F3)", "Aceite de cedro", "Resina"]

const font = "font-[family-name:var(--font-montserrat)]"

export function ProductEditor({ product }: { product?: Product }) {
  const router = useRouter()
  const isEdit = Boolean(product)
  const fileInput = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState<FormState>(() =>
    product
      ? {
          ...EMPTY,
          sku: product.sku,
          name: product.name,
          description: product.description,
          images: product.images,
          category: product.category,
          material: product.material,
          gemstone: product.gemstone,
          weight: product.weight,
          collection: product.collection,
          season: product.season,
          inStock: product.inStock,
          featured: product.featured,
          // Se edita el precio guardado, no el de oferta
          price: String(product.basePrice ?? product.price ?? ""),
          compareAtPrice: product.manualCompareAtPrice ? String(product.manualCompareAtPrice) : "",
          stockQuantity: String(product.stockQuantity ?? 0),
          salePrice: product.salePrice ? String(product.salePrice) : "",
          saleStart: toLocalInput(product.saleStart),
          saleEnd: toLocalInput(product.saleEnd),
          isNew: !!product.isNew,
          newUntil: product.newUntil ? product.newUntil.slice(0, 10) : "",
          gemCarats: product.gemCarats ? String(product.gemCarats) : "",
          gemColor: product.gemColor ?? "",
          gemClarity: product.gemClarity ?? "",
          gemOrigin: product.gemOrigin ?? "",
          gemCut: product.gemCut ?? "",
          gemTreatment: product.gemTreatment ?? "",
          gemDimensions: product.gemDimensions ?? "",
          certificateCode: product.certificateCode ?? "",
          videoUrl: product.videoUrl ?? "",
          spinImages: product.spinImages ?? [],
          tryOnImage: product.tryOnImage ?? "",
          nameEn: product.nameEn ?? "",
          descriptionEn: product.descriptionEn ?? "",
        }
      : EMPTY,
  )
  const [collections, setCollections] = useState<Collection[]>([])
  const [uploading, setUploading] = useState(false)
  const [videoProgress, setVideoProgress] = useState<string>("")
  const videoInput = useRef<HTMLInputElement>(null)
  const [siteOrigin, setSiteOrigin] = useState("")
  useEffect(() => setSiteOrigin(window.location.origin), [])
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

  // Subida de video directa a Supabase (archivos grandes, sin pasar por el servidor)
  const handleVideo = async (file?: File) => {
    if (!file) return
    if (file.size > 50 * 1024 * 1024) return setError("El video supera 50 MB. Súbelo a YouTube y pega el enlace.")
    setError("")
    setVideoProgress("Subiendo video…")
    try {
      const url = await uploadLargeFile(file, "videos")
      set("videoUrl", url)
      setVideoProgress("")
    } catch (err: any) {
      setVideoProgress("")
      setError(err.message)
    } finally {
      if (videoInput.current) videoInput.current.value = ""
    }
  }

  // Fotos 360°: se suben en orden (girando la pieza) y se muestran como una vista que se arrastra
  const spinInput = useRef<HTMLInputElement>(null)
  const [spinUploading, setSpinUploading] = useState("")
  const handleSpin = async (files: FileList | null) => {
    if (!files?.length) return
    setError("")
    const list = Array.from(files).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    try {
      const urls: string[] = []
      for (let i = 0; i < list.length; i++) {
        setSpinUploading(`Subiendo ${i + 1} de ${list.length}…`)
        urls.push((await uploadToServer(list[i], "products")).url)
      }
      setForm((f) => ({ ...f, spinImages: [...f.spinImages, ...urls] }))
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSpinUploading("")
      if (spinInput.current) spinInput.current.value = ""
    }
  }

  // Pruébatela virtual: imagen de la joya sin fondo
  const tryOnInput = useRef<HTMLInputElement>(null)
  const [tryOnUploading, setTryOnUploading] = useState(false)
  const handleTryOn = async (file?: File) => {
    if (!file) return
    if (!["image/png", "image/webp"].includes(file.type)) return setError("Para la prueba virtual usa un PNG o WEBP con fondo transparente")
    setTryOnUploading(true)
    setError("")
    try {
      set("tryOnImage", (await uploadToServer(file, "products")).url)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setTryOnUploading(false)
      if (tryOnInput.current) tryOnInput.current.value = ""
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
      salePrice: form.salePrice ? Number(form.salePrice) : null,
      saleStart: fromLocalInput(form.saleStart),
      saleEnd: fromLocalInput(form.saleEnd),
      newUntil: form.newUntil ? new Date(`${form.newUntil}T23:59:59`).toISOString() : null,
      gemCarats: form.gemCarats ? Number(form.gemCarats) : null,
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

            {/* Pruébatela virtual */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Hand className="h-5 w-5 text-primary" /> Pruébatela virtual</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className={`text-xs text-muted-foreground ${font}`}>
                  Sube una foto de la joya <strong>sin fondo</strong> (PNG o WEBP transparente), vista de frente. El cliente podrá ponerla sobre una foto de su mano,
                  oreja o cuello. Para quitar el fondo de una foto puedes usar herramientas gratuitas como remove.bg. Si lo dejas vacío, el botón no aparece.
                </p>
                <div className="flex items-center gap-4">
                  <div className="h-24 w-24 rounded-lg border border-border bg-[conic-gradient(#eee_25%,#fff_0_50%,#eee_0_75%,#fff_0)] bg-[length:16px_16px] flex items-center justify-center overflow-hidden">
                    {form.tryOnImage ? <img src={form.tryOnImage} alt="" className="max-h-full max-w-full object-contain" /> : <Hand className="h-6 w-6 text-muted-foreground/40" />}
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button type="button" variant="outline" disabled={tryOnUploading} onClick={() => tryOnInput.current?.click()} className={`gap-2 bg-transparent ${font}`}>
                      {tryOnUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} {form.tryOnImage ? "Cambiar imagen" : "Subir imagen sin fondo"}
                    </Button>
                    {form.tryOnImage && <Button type="button" variant="ghost" size="sm" onClick={() => set("tryOnImage", "")} className={`text-destructive ${font}`}>Quitar</Button>}
                  </div>
                  <input ref={tryOnInput} type="file" accept="image/png,image/webp" hidden onChange={(e) => handleTryOn(e.target.files?.[0])} />
                </div>
              </CardContent>
            </Card>

            {/* Vista 360° */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Rotate3d className="h-5 w-5 text-primary" /> Vista 360°</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className={`text-xs text-muted-foreground ${font}`}>
                  Toma entre 12 y 36 fotos girando la joya poco a poco (mismo fondo, misma distancia, misma luz) y súbelas todas juntas.
                  Se ordenan por nombre de archivo (foto1, foto2…). El cliente podrá arrastrar para girarla. Déjalo vacío si no la quieres.
                </p>
                {form.spinImages.length > 0 && (
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {form.spinImages.map((src, i) => (
                      <img key={src + i} src={src} alt={`360 ${i + 1}`} className="h-14 w-14 shrink-0 rounded object-cover border border-border" />
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" variant="outline" disabled={!!spinUploading} onClick={() => spinInput.current?.click()} className={`gap-2 bg-transparent ${font}`}>
                    {spinUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {spinUploading || (form.spinImages.length ? "Agregar más fotos" : "Subir fotos 360°")}
                  </Button>
                  {form.spinImages.length > 0 && (
                    <>
                      <span className={`text-sm text-muted-foreground ${font}`}>{form.spinImages.length} fotos</span>
                      <Button type="button" variant="ghost" size="sm" onClick={() => set("spinImages", [])} className={`text-destructive ${font}`}>Quitar todas</Button>
                    </>
                  )}
                  <input ref={spinInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => handleSpin(e.target.files)} />
                </div>
              </CardContent>
            </Card>

            {/* Video */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Film className="h-5 w-5 text-primary" /> Video</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className={`text-xs text-muted-foreground ${font}`}>
                  Pega un enlace de YouTube o Vimeo, o sube un video corto (MP4, máx. 50 MB). Aparece como la última miniatura de la galería.
                </p>
                <div className="flex gap-2">
                  <Input name="videoUrl" placeholder="https://youtube.com/watch?v=…" value={form.videoUrl} onChange={onInput} className={font} />
                  <Button type="button" variant="outline" className="shrink-0 gap-2 bg-transparent" disabled={!!videoProgress} onClick={() => videoInput.current?.click()}>
                    {videoProgress ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {videoProgress || "Subir video"}
                  </Button>
                  <input ref={videoInput} type="file" accept="video/mp4,video/webm,video/quicktime" hidden onChange={(e) => handleVideo(e.target.files?.[0])} />
                </div>
                {form.videoUrl && (
                  <div className="flex items-center justify-between gap-3 rounded-md bg-secondary/40 px-3 py-2">
                    <a href={form.videoUrl} target="_blank" rel="noopener noreferrer" className={`truncate text-sm text-primary hover:underline ${font}`}>{form.videoUrl}</a>
                    <Button type="button" size="icon" variant="ghost" onClick={() => set("videoUrl", "")}><X className="h-4 w-4" /></Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Ficha técnica de la gema */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Gem className="h-5 w-5 text-primary" /> Ficha técnica de la gema</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className={`text-xs text-muted-foreground ${font}`}>Se muestra en la página del producto y en el certificado. Deja vacío lo que no aplique.</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="gemCarats" className={font}>Quilates (ct)</Label>
                    <Input id="gemCarats" name="gemCarats" type="number" step="0.01" min="0" placeholder="2.15" value={form.gemCarats} onChange={onInput} className={font} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gemColor" className={font}>Color</Label>
                    <Input id="gemColor" name="gemColor" placeholder="Verde intenso / Verde vivo" value={form.gemColor} onChange={onInput} className={font} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gemClarity" className={font}>Claridad</Label>
                    <Input id="gemClarity" name="gemClarity" placeholder="Limpia al ojo / Jardín leve" value={form.gemClarity} onChange={onInput} className={font} />
                  </div>
                  <div className="space-y-2">
                    <Label className={font}>Origen (mina)</Label>
                    <Input list="gem-origins" name="gemOrigin" placeholder="Muzo" value={form.gemOrigin} onChange={onInput} className={font} />
                    <datalist id="gem-origins">{ORIGINS.map((o) => <option key={o} value={o} />)}</datalist>
                  </div>
                  <div className="space-y-2">
                    <Label className={font}>Tallado</Label>
                    <Input list="gem-cuts" name="gemCut" placeholder="Esmeralda (rectangular)" value={form.gemCut} onChange={onInput} className={font} />
                    <datalist id="gem-cuts">{CUTS.map((o) => <option key={o} value={o} />)}</datalist>
                  </div>
                  <div className="space-y-2">
                    <Label className={font}>Tratamiento</Label>
                    <Input list="gem-treatments" name="gemTreatment" placeholder="Menor (F2)" value={form.gemTreatment} onChange={onInput} className={font} />
                    <datalist id="gem-treatments">{TREATMENTS.map((o) => <option key={o} value={o} />)}</datalist>
                  </div>
                  <div className="space-y-2 sm:col-span-3">
                    <Label htmlFor="gemDimensions" className={font}>Medidas de la gema</Label>
                    <Input id="gemDimensions" name="gemDimensions" placeholder="8.2 × 6.1 × 4.0 mm" value={form.gemDimensions} onChange={onInput} className={font} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Versión en inglés */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Languages className="h-5 w-5 text-primary" /> Versión en inglés</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className={`text-xs text-muted-foreground ${font}`}>Opcional. Si la dejas vacía, la página en inglés muestra el texto en español.</p>
                <div className="space-y-2">
                  <Label htmlFor="nameEn" className={font}>Nombre en inglés</Label>
                  <Input id="nameEn" name="nameEn" placeholder="Square emerald stud earrings" value={form.nameEn} onChange={onInput} className={font} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="descriptionEn" className={font}>Descripción en inglés</Label>
                  <Textarea id="descriptionEn" name="descriptionEn" rows={3} value={form.descriptionEn} onChange={onInput} className={font} />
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
                  <Label htmlFor="compareAtPrice" className={font}>Precio anterior tachado (opcional)</Label>
                  <Input id="compareAtPrice" name="compareAtPrice" type="number" min="0" value={form.compareAtPrice} onChange={onInput} className={font} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Tag className="h-5 w-5 text-primary" /> Oferta y etiquetas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="salePrice" className={font}>Precio de oferta (COP)</Label>
                  <Input id="salePrice" name="salePrice" type="number" min="0" placeholder="Vacío = sin oferta" value={form.salePrice} onChange={onInput} className={font} />
                  {form.salePrice && form.price && Number(form.salePrice) < Number(form.price) && (
                    <p className={`text-xs text-red-700 ${font}`}>
                      Descuento del {Math.round((1 - Number(form.salePrice) / Number(form.price)) * 100)}%
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="saleStart" className={`text-xs ${font}`}>La oferta empieza</Label>
                    <Input id="saleStart" name="saleStart" type="datetime-local" value={form.saleStart} onChange={onInput} className={font} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="saleEnd" className={`text-xs ${font}`}>La oferta termina</Label>
                    <Input id="saleEnd" name="saleEnd" type="datetime-local" value={form.saleEnd} onChange={onInput} className={font} />
                  </div>
                  <p className={`text-xs text-muted-foreground ${font}`}>Sin fechas, la oferta está activa de inmediato y no vence.</p>
                </div>
                <div className="border-t border-border pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="isNew" className={font}>Etiqueta “Nuevo”</Label>
                      <p className={`text-xs text-muted-foreground ${font}`}>Se muestra en la tarjeta y la página</p>
                    </div>
                    <Switch id="isNew" checked={form.isNew} onCheckedChange={(v) => set("isNew", v)} />
                  </div>
                  {form.isNew && (
                    <div className="space-y-1">
                      <Label htmlFor="newUntil" className={`text-xs ${font}`}>Mostrar “Nuevo” hasta (opcional)</Label>
                      <Input id="newUntil" name="newUntil" type="date" value={form.newUntil} onChange={onInput} className={font} />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-primary" /> Certificado</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Label htmlFor="certificateCode" className={font}>Código del certificado</Label>
                <div className="flex gap-2">
                  <Input
                    id="certificateCode"
                    name="certificateCode"
                    placeholder="Se genera al guardar"
                    value={form.certificateCode}
                    onChange={(e) => set("certificateCode", e.target.value.toUpperCase())}
                    className={`${font} tracking-wide`}
                  />
                  <Button type="button" size="icon" variant="outline" title="Generar código nuevo" onClick={() => set("certificateCode", newCertificateCode())}>
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
                {form.certificateCode && siteOrigin && (
                  <div className="flex flex-col items-center gap-2 pt-2">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(`${siteOrigin}/verificar/${form.certificateCode}`)}`}
                      alt="Código QR del certificado"
                      className="h-36 w-36 rounded border border-border bg-white"
                    />
                    <p className={`text-[11px] text-muted-foreground text-center ${font}`}>
                      El QR lleva a la página de verificación. Guarda los cambios antes de imprimir.
                    </p>
                    {isEdit && (
                      <Button asChild type="button" variant="outline" size="sm" className={`gap-2 bg-transparent ${font}`}>
                        <Link href={`/admin/certificado/${product!.id}`} target="_blank">
                          <Printer className="h-4 w-4" /> Imprimir certificado
                        </Link>
                      </Button>
                    )}
                  </div>
                )}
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
