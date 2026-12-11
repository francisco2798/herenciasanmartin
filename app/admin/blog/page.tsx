"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Bold, Eye, EyeOff, Heading2, ImagePlus, Italic, Link2, List, Loader2, Pencil, Plus, Quote, Trash2, Upload, X } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { uploadToServer } from "@/lib/upload"
import { MiniMarkdown } from "@/lib/mini-markdown"
import { slugify, type Post } from "@/lib/posts-shared"
import { fmtDate } from "@/lib/export-csv"

const font = "font-[family-name:var(--font-montserrat)]"

type Draft = {
  id?: string
  title: string
  title_en: string
  slug: string
  excerpt: string
  excerpt_en: string
  content: string
  content_en: string
  cover: string
  tags: string
  published: boolean
  published_at: string
}

const EMPTY: Draft = { title: "", title_en: "", slug: "", excerpt: "", excerpt_en: "", content: "", content_en: "", cover: "", tags: "", published: false, published_at: "" }

const toLocal = (iso?: string | null) => {
  if (!iso) return ""
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

/** Editor de texto con botones para dar formato (negrita, títulos, listas, imágenes…) */
function ContentEditor({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const imgRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState(false)
  const [uploading, setUploading] = useState(false)

  const wrap = (before: string, after = before, sample = "texto") => {
    const el = ref.current
    if (!el) return
    const { selectionStart: a, selectionEnd: b } = el
    const sel = value.slice(a, b) || sample
    onChange(value.slice(0, a) + before + sel + after + value.slice(b))
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(a + before.length, a + before.length + sel.length)
    })
  }
  const linePrefix = (prefix: string) => {
    const el = ref.current
    if (!el) return
    const a = value.lastIndexOf("\n", el.selectionStart - 1) + 1
    onChange(value.slice(0, a) + prefix + value.slice(a))
    requestAnimationFrame(() => el.focus())
  }
  const insertBlock = (block: string) => {
    const el = ref.current
    const pos = el?.selectionStart ?? value.length
    const before = value.slice(0, pos).replace(/\n*$/, "")
    onChange(`${before}${before ? "\n\n" : ""}${block}\n\n${value.slice(pos).replace(/^\n*/, "")}`)
  }
  const uploadImage = async (file?: File) => {
    if (!file) return
    setUploading(true)
    try {
      const { url } = await uploadToServer(file, "blog")
      insertBlock(`![${file.name.replace(/\.[^.]+$/, "")}](${url})`)
    } catch (e: any) {
      alert(e.message)
    } finally {
      setUploading(false)
      if (imgRef.current) imgRef.current.value = ""
    }
  }

  const tools: [any, string, () => void][] = [
    [Heading2, "Título", () => linePrefix("## ")],
    [Bold, "Negrita", () => wrap("**")],
    [Italic, "Cursiva", () => wrap("*")],
    [List, "Lista", () => linePrefix("- ")],
    [Quote, "Cita", () => linePrefix("> ")],
    [Link2, "Enlace", () => wrap("[", "](https://)", "texto del enlace")],
  ]

  return (
    <div className="rounded-md border border-border">
      <div className="flex flex-wrap items-center gap-1 border-b border-border p-1.5 bg-secondary/40">
        {tools.map(([Icon, label, fn]) => (
          <Button key={label} type="button" size="icon" variant="ghost" className="h-8 w-8" title={label} onClick={fn} disabled={preview}>
            <Icon className="h-4 w-4" />
          </Button>
        ))}
        <Button type="button" size="sm" variant="ghost" className={`h-8 gap-1.5 ${font}`} onClick={() => imgRef.current?.click()} disabled={preview || uploading}>
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Imagen
        </Button>
        <input ref={imgRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => uploadImage(e.target.files?.[0])} />
        <div className="flex-1" />
        <Button type="button" size="sm" variant={preview ? "default" : "ghost"} className={`h-8 gap-1.5 ${font}`} onClick={() => setPreview((p) => !p)}>
          {preview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {preview ? "Editar" : "Vista previa"}
        </Button>
      </div>
      {preview ? (
        <div className={`p-5 min-h-[320px] text-foreground/85 ${font}`}>
          {value.trim() ? <MiniMarkdown text={value} /> : <p className="text-muted-foreground">Nada que mostrar todavía.</p>}
        </div>
      ) : (
        <Textarea
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={16}
          placeholder={placeholder}
          className={`border-0 rounded-none focus-visible:ring-0 font-mono text-sm leading-relaxed`}
        />
      )}
    </div>
  )
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [tab, setTab] = useState<"es" | "en">("es")
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const coverRef = useRef<HTMLInputElement>(null)

  const load = () =>
    fetch("/api/posts?all=1")
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setPosts(j.posts ?? [])
      })
      .catch((e) => setError(String(e.message ?? e)))
      .finally(() => setLoading(false))

  useEffect(() => {
    load()
  }, [])

  const edit = (p?: Post) => {
    setError("")
    setTab("es")
    setDraft(
      p
        ? {
            id: p.id,
            title: p.title,
            title_en: p.title_en ?? "",
            slug: p.slug,
            excerpt: p.excerpt ?? "",
            excerpt_en: p.excerpt_en ?? "",
            content: p.content,
            content_en: p.content_en ?? "",
            cover: p.cover ?? "",
            tags: (p.tags ?? []).join(", "),
            published: p.published,
            published_at: toLocal(p.published_at),
          }
        : { ...EMPTY },
    )
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d))

  const uploadCover = async (file?: File) => {
    if (!file) return
    setUploading(true)
    try {
      set("cover", (await uploadToServer(file, "blog")).url)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setUploading(false)
      if (coverRef.current) coverRef.current.value = ""
    }
  }

  const save = async () => {
    if (!draft) return
    setSaving(true)
    setError("")
    try {
      const res = await fetch("/api/posts", {
        method: draft.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          slug: draft.slug || draft.title,
          tags: draft.tags.split(",").map((t) => t.trim()).filter(Boolean),
          published_at: draft.published_at ? new Date(draft.published_at).toISOString() : null,
        }),
      })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error)
      setDraft(null)
      load()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (p: Post) => {
    if (!confirm(`¿Borrar el artículo "${p.title}"? No se puede deshacer.`)) return
    const res = await fetch("/api/posts", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id }) })
    if (res.ok) setPosts((x) => x.filter((y) => y.id !== p.id))
  }

  const status = (p: Post) => {
    if (!p.published) return <Badge className="bg-gray-200 text-gray-700">Borrador</Badge>
    if (p.published_at && new Date(p.published_at) > new Date()) return <Badge className="bg-blue-100 text-blue-800">Programado {fmtDate(p.published_at)}</Badge>
    return <Badge className="bg-emerald-100 text-emerald-800">Publicado</Badge>
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Blog</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>Artículos para atraer visitas desde Google: historias de las minas, cuidados, regalos por temporada…</p>
        </div>
        {!draft && (
          <Button onClick={() => edit()} className={`gap-2 ${font}`}><Plus className="h-4 w-4" /> Nuevo artículo</Button>
        )}
      </div>

      {error && <p className={`text-sm text-destructive ${font}`}>{error}</p>}

      {draft && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{draft.id ? "Editar artículo" : "Nuevo artículo"}</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => setDraft(null)}><X className="h-5 w-5" /></Button>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Portada */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="w-full sm:w-64 aspect-[16/10] rounded-lg bg-secondary/40 overflow-hidden flex items-center justify-center shrink-0">
                {draft.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={draft.cover} alt="" className="h-full w-full object-cover" />
                ) : (
                  <ImagePlus className="h-8 w-8 text-muted-foreground/50" />
                )}
              </div>
              <div className="space-y-2">
                <Label className={font}>Imagen de portada</Label>
                <p className={`text-xs text-muted-foreground ${font}`}>Horizontal, idealmente 1600×1000 px.</p>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => coverRef.current?.click()} disabled={uploading} className={`gap-2 bg-transparent ${font}`}>
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} {draft.cover ? "Cambiar" : "Subir"}
                  </Button>
                  {draft.cover && <Button type="button" variant="ghost" onClick={() => set("cover", "")} className={font}>Quitar</Button>}
                </div>
                <input ref={coverRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => uploadCover(e.target.files?.[0])} />
              </div>
            </div>

            {/* Idioma */}
            <div className="flex gap-2">
              {(["es", "en"] as const).map((l) => (
                <Button key={l} type="button" size="sm" variant={tab === l ? "default" : "outline"} onClick={() => setTab(l)} className={font}>
                  {l === "es" ? "Español" : "Inglés (opcional)"}
                </Button>
              ))}
            </div>

            {tab === "es" ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className={font}>Título *</Label>
                  <Input value={draft.title} onChange={(e) => set("title", e.target.value)} placeholder="Ej: Cómo reconocer una esmeralda de Muzo" className={font} />
                </div>
                <div className="space-y-2">
                  <Label className={font}>Resumen (aparece en Google y en la lista del blog)</Label>
                  <Textarea value={draft.excerpt} onChange={(e) => set("excerpt", e.target.value)} rows={2} maxLength={400} className={font} />
                </div>
                <div className="space-y-2">
                  <Label className={font}>Contenido *</Label>
                  <ContentEditor value={draft.content} onChange={(v) => set("content", v)} placeholder={"Escribe aquí. Deja una línea en blanco entre párrafos.\n\n## Así se pone un título\n\n- Así una lista"} />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className={`text-xs text-muted-foreground ${font}`}>Si lo dejas vacío, los visitantes en inglés verán la versión en español.</p>
                <div className="space-y-2">
                  <Label className={font}>Title</Label>
                  <Input value={draft.title_en} onChange={(e) => set("title_en", e.target.value)} className={font} />
                </div>
                <div className="space-y-2">
                  <Label className={font}>Summary</Label>
                  <Textarea value={draft.excerpt_en} onChange={(e) => set("excerpt_en", e.target.value)} rows={2} maxLength={400} className={font} />
                </div>
                <div className="space-y-2">
                  <Label className={font}>Content</Label>
                  <ContentEditor value={draft.content_en} onChange={(v) => set("content_en", v)} />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className={font}>Dirección del artículo</Label>
                <Input value={draft.slug} onChange={(e) => set("slug", e.target.value)} placeholder={slugify(draft.title) || "se-crea-con-el-titulo"} className={font} />
                <p className={`text-xs text-muted-foreground ${font}`}>/blog/{slugify(draft.slug || draft.title) || "…"}</p>
              </div>
              <div className="space-y-2">
                <Label className={font}>Etiquetas (separadas por coma)</Label>
                <Input value={draft.tags} onChange={(e) => set("tags", e.target.value)} placeholder="Muzo, cuidados, regalos" className={font} />
              </div>
              <div className="space-y-2">
                <Label className={font}>Fecha de publicación</Label>
                <Input type="datetime-local" value={draft.published_at} onChange={(e) => set("published_at", e.target.value)} className={font} />
                <p className={`text-xs text-muted-foreground ${font}`}>Pon una fecha futura para programarlo.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              <label className={`flex items-center gap-3 ${font}`}>
                <Switch checked={draft.published} onCheckedChange={(v) => set("published", v)} />
                <span className="text-sm">{draft.published ? "Publicado (visible en la página)" : "Borrador (solo lo ves tú)"}</span>
              </label>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setDraft(null)} className={font}>Cancelar</Button>
                <Button onClick={save} disabled={saving || !draft.title.trim()} className={`gap-2 ${font}`}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />} Guardar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : posts.length === 0 && !draft ? (
        <Card><CardContent className={`py-16 text-center text-muted-foreground ${font}`}>Aún no hay artículos. Crea el primero con “Nuevo artículo”.</CardContent></Card>
      ) : (
        <Card>
          <CardContent className="p-0 divide-y divide-border">
            {posts.map((p) => (
              <div key={p.id} className={`flex items-center gap-4 px-4 py-3 ${font}`}>
                <div className="h-14 w-20 shrink-0 rounded bg-secondary/40 overflow-hidden">
                  {p.cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.cover} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{p.title}</p>
                  <p className="text-xs text-muted-foreground truncate">/blog/{p.slug} · {fmtDate(p.updated_at)}</p>
                </div>
                {status(p)}
                {p.published && (
                  <Button asChild size="sm" variant="ghost"><Link href={`/blog/${p.slug}`} target="_blank">Ver</Link></Button>
                )}
                <Button size="icon" variant="ghost" onClick={() => edit(p)}><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={() => remove(p)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
