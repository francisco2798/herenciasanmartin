"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, Loader2, Pencil, Trash2, Upload } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { uploadToServer } from "@/lib/upload"
import type { Banner } from "@/lib/orders"

const font = "font-[family-name:var(--font-montserrat)]"

type Draft = {
  id?: string
  image: string
  file_path?: string | null
  title: string
  subtitle: string
  button_text: string
  link: string
  active: boolean
  starts_at: string
  ends_at: string
}
const EMPTY: Draft = { image: "", title: "", subtitle: "", button_text: "", link: "", active: true, starts_at: "", ends_at: "" }
const toLocal = (iso?: string | null) => {
  if (!iso) return ""
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
const dateLabel = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("es-CO", { day: "numeric", month: "short" }) : "")

export default function AdminCarruselPage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const fileRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLDivElement>(null)

  const load = () =>
    fetch("/api/banners?all=1")
      .then((r) => r.json())
      .then((j) => setBanners(j.banners ?? []))
      .finally(() => setLoading(false))
  useEffect(() => {
    load()
  }, [])

  const startNew = () => {
    setDraft({ ...EMPTY })
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 50)
  }
  const startEdit = (b: Banner) => {
    setDraft({
      id: b.id, image: b.image, file_path: b.file_path, title: b.title ?? "", subtitle: b.subtitle ?? "",
      button_text: b.button_text ?? "", link: b.link ?? "", active: b.active,
      starts_at: toLocal(b.starts_at), ends_at: toLocal(b.ends_at),
    })
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 50)
  }

  const onFile = async (file?: File) => {
    if (!file || !draft) return
    setUploading(true)
    setError("")
    try {
      const { url, filePath } = await uploadToServer(file, "banners")
      setDraft({ ...draft, image: url, file_path: filePath })
    } catch (e: any) {
      setError(e.message)
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  const save = async () => {
    if (!draft?.image) return setError("Sube una imagen para el anuncio")
    setSaving(true)
    setError("")
    const res = await fetch("/api/banners", {
      method: draft.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...draft,
        starts_at: draft.starts_at ? new Date(draft.starts_at).toISOString() : null,
        ends_at: draft.ends_at ? new Date(draft.ends_at).toISOString() : null,
      }),
    })
    const j = await res.json()
    setSaving(false)
    if (!res.ok) return setError(j.error)
    setDraft(null)
    load()
  }

  const toggle = async (b: Banner) => {
    await fetch("/api/banners", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: b.id, active: !b.active }),
    })
    load()
  }

  const remove = async (b: Banner) => {
    if (!confirm("¿Eliminar este anuncio y su imagen?")) return
    await fetch("/api/banners", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: b.id }),
    })
    load()
  }

  const move = async (index: number, dir: -1 | 1) => {
    const next = [...banners]
    const j = index + dir
    if (j < 0 || j >= next.length) return
    ;[next[index], next[j]] = [next[j], next[index]]
    setBanners(next)
    await fetch("/api/banners", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: next.map((b) => b.id) }),
    })
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Carrusel del inicio</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>
            Los anuncios que rotan en la parte de arriba de la página principal
          </p>
        </div>
        <Button onClick={startNew} className={font}>
          <ImagePlus className="h-4 w-4 mr-2" />
          Nuevo anuncio
        </Button>
      </div>

      <p className={`text-sm text-muted-foreground mb-6 ${font}`}>
        Usa imágenes horizontales (ideal 1920 × 1080 px). Si no hay anuncios activos, el carrusel muestra tus productos
        destacados.
      </p>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : banners.length === 0 ? (
        <Card><CardContent className={`py-16 text-center text-muted-foreground ${font}`}>
          Aún no hay anuncios. Crea el primero con “Nuevo anuncio”.
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {banners.map((b, i) => (
            <Card key={b.id} className={b.active ? "" : "opacity-60"}>
              <CardContent className="p-3 flex items-center gap-4">
                <div className="flex flex-col">
                  <Button size="icon" variant="ghost" className="h-7 w-7" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7" disabled={i === banners.length - 1} onClick={() => move(i, 1)}><ArrowDown className="h-4 w-4" /></Button>
                </div>
                <img src={b.image} alt="" className="h-20 w-36 object-cover rounded" />
                <div className={`flex-1 min-w-0 ${font}`}>
                  <p className="font-medium truncate">{b.title || <span className="text-muted-foreground">(sin título)</span>}</p>
                  <p className="text-sm text-muted-foreground truncate">{b.subtitle}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {i + 1}° · {b.active ? "Visible" : "Oculto"}{b.link ? ` · enlace: ${b.link}` : ""}
                    {(b.starts_at || b.ends_at) && ` · 📅 ${b.starts_at ? dateLabel(b.starts_at) : "ya"} → ${b.ends_at ? dateLabel(b.ends_at) : "sin fin"}`}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" title={b.active ? "Ocultar" : "Mostrar"} onClick={() => toggle(b)}>
                    {b.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => startEdit(b)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => remove(b)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {draft && (
        <div ref={formRef} className="mt-8">
          <Card>
            <CardHeader><CardTitle>{draft.id ? "Editar anuncio" : "Nuevo anuncio"}</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Vista previa */}
              <div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="relative w-full aspect-video rounded-lg overflow-hidden border-2 border-dashed border-border bg-secondary/30 flex items-center justify-center group"
                >
                  {draft.image ? (
                    <>
                      <img src={draft.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/40 to-transparent" />
                      <div className="relative z-10 px-6 text-center text-background">
                        <p className="text-xl font-semibold">{draft.title || "Título del anuncio"}</p>
                        <p className={`text-sm opacity-80 ${font}`}>{draft.subtitle}</p>
                      </div>
                      <span className={`absolute bottom-2 right-2 z-10 text-xs bg-background/90 text-foreground rounded px-2 py-1 opacity-0 group-hover:opacity-100 ${font}`}>
                        Cambiar imagen
                      </span>
                    </>
                  ) : (
                    <span className={`flex flex-col items-center gap-2 text-muted-foreground ${font}`}>
                      {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Upload className="h-6 w-6" />}
                      {uploading ? "Subiendo y optimizando..." : "Subir imagen"}
                    </span>
                  )}
                  {uploading && draft.image && (
                    <span className="absolute inset-0 z-20 flex items-center justify-center bg-background/60"><Loader2 className="h-6 w-6 animate-spin" /></span>
                  )}
                </button>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
              </div>

              {/* Textos */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className={font}>Título</Label>
                  <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Ej: 20% de descuento en anillos" className={font} />
                </div>
                <div className="space-y-2">
                  <Label className={font}>Texto</Label>
                  <Textarea value={draft.subtitle} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} placeholder="Ej: Solo hasta el 31 de diciembre" rows={2} className={font} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className={font}>Texto del botón</Label>
                    <Input value={draft.button_text} onChange={(e) => setDraft({ ...draft, button_text: e.target.value })} placeholder="Ver colección" className={font} />
                  </div>
                  <div className="space-y-2">
                    <Label className={font}>Enlace del botón</Label>
                    <Input value={draft.link} onChange={(e) => setDraft({ ...draft, link: e.target.value })} placeholder="/catalogo" className={font} />
                  </div>
                </div>
                <p className={`text-xs text-muted-foreground ${font}`}>
                  Enlaces útiles: <code>/catalogo</code>, <code>/catalogo?collection=TOPOS</code>, <code>/cotizacion</code>, o la dirección de un producto.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className={font}>Mostrar desde (opcional)</Label>
                    <Input type="datetime-local" value={draft.starts_at} onChange={(e) => setDraft({ ...draft, starts_at: e.target.value })} className={font} />
                  </div>
                  <div className="space-y-2">
                    <Label className={font}>Mostrar hasta (opcional)</Label>
                    <Input type="datetime-local" value={draft.ends_at} onChange={(e) => setDraft({ ...draft, ends_at: e.target.value })} className={font} />
                  </div>
                </div>
                <p className={`text-xs text-muted-foreground -mt-2 ${font}`}>Así programas anuncios de temporada: aparecen y desaparecen solos en esas fechas.</p>
                <div className="flex items-center gap-3">
                  <Switch checked={draft.active} onCheckedChange={(v) => setDraft({ ...draft, active: v })} />
                  <Label className={font}>Visible en la página</Label>
                </div>
                {error && <p className={`text-sm text-destructive ${font}`}>{error}</p>}
                <div className="flex gap-3">
                  <Button onClick={save} disabled={saving || uploading} className={font}>{saving ? "Guardando..." : "Guardar anuncio"}</Button>
                  <Button variant="outline" onClick={() => { setDraft(null); setError("") }} className={`bg-transparent ${font}`}>Cancelar</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
