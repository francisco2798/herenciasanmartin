"use client"

import { useEffect, useRef, useState } from "react"
import { Camera, Check, Loader2, MessageSquareQuote, Star, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { compressImage } from "@/lib/upload"
import { usePrefs, useT } from "@/lib/preferences"

const font = "font-[family-name:var(--font-montserrat)]"

type Review = {
  id: string
  created_at: string
  name: string
  city?: string
  rating: number
  comment: string
  photo_url?: string
  reply?: string
}

function Stars({ value, size = "h-4 w-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${size} ${n <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
      ))}
    </span>
  )
}

/** Reseñas de clientes (solo se muestran las aprobadas en el admin) */
export function ProductReviews({ productId }: { productId: string }) {
  const t = useT()
  const { lang } = usePrefs()
  const [reviews, setReviews] = useState<Review[]>([])
  const [avg, setAvg] = useState(0)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [zoom, setZoom] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`)
      .then((r) => r.json())
      .then((j) => {
        setReviews(j.reviews ?? [])
        setAvg(j.average ?? 0)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [productId])

  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r) => r.rating === n).length }))

  return (
    <section id="resenas" className="py-16 bg-secondary/30 scroll-mt-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className={`text-sm tracking-[0.3em] text-primary mb-2 ${font}`}>{t("reviews.eyebrow")}</p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-foreground">{t("reviews.title")}</h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Resumen */}
            <div className="space-y-4">
              {reviews.length > 0 ? (
                <>
                  <div className="flex items-end gap-3">
                    <span className="text-5xl font-semibold">{avg.toFixed(1)}</span>
                    <div className="pb-1.5">
                      <Stars value={avg} />
                      <p className={`text-sm text-muted-foreground ${font}`}>{t("reviews.count", { n: reviews.length })}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    {dist.map(({ n, c }) => (
                      <div key={n} className={`flex items-center gap-2 text-sm ${font}`}>
                        <span className="w-3">{n}</span>
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <div className="flex-1 h-2 rounded-full bg-border overflow-hidden">
                          <div className="h-full bg-amber-400" style={{ width: `${(c / reviews.length) * 100}%` }} />
                        </div>
                        <span className="w-6 text-right text-muted-foreground">{c}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className={`text-muted-foreground ${font}`}>{t("reviews.none")}</p>
              )}
              <Button onClick={() => setOpen((o) => !o)} variant={open ? "outline" : "default"} className={`w-full ${font}`}>
                {open ? t("reviews.cancel") : t("reviews.write")}
              </Button>
            </div>

            {/* Formulario + lista */}
            <div className="md:col-span-2 space-y-6">
              {open && <ReviewForm productId={productId} onDone={() => setOpen(false)} />}
              {reviews.map((r) => (
                <article key={r.id} className="rounded-lg bg-background border border-border p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">{r.name}</p>
                      <p className={`text-xs text-muted-foreground ${font}`}>
                        {[r.city, new Date(r.created_at).toLocaleDateString(lang === "en" ? "en-US" : "es-CO", { year: "numeric", month: "long" })]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <Stars value={r.rating} />
                  </div>
                  <p className="mt-3 text-foreground/85 leading-relaxed whitespace-pre-line">{r.comment}</p>
                  {r.photo_url && (
                    <button type="button" onClick={() => setZoom(r.photo_url!)} className="mt-3 block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={r.photo_url} alt="" className="h-28 w-28 rounded-md object-cover border border-border hover:opacity-90" />
                    </button>
                  )}
                  {r.reply && (
                    <div className={`mt-4 rounded-md bg-primary/5 border-l-2 border-primary px-4 py-3 text-sm ${font}`}>
                      <p className="font-semibold text-primary mb-1">{t("reviews.reply")}</p>
                      <p className="text-foreground/80 whitespace-pre-line">{r.reply}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {zoom && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setZoom(null)}>
          <button className="absolute top-4 right-4 text-white" aria-label="Cerrar"><X className="h-7 w-7" /></button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoom} alt="" className="max-h-[85vh] max-w-full rounded-md" />
        </div>
      )}
    </section>
  )
}

function ReviewForm({ productId, onDone }: { productId: string; onDone: () => void }) {
  const t = useT()
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [photo, setPhoto] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [state, setState] = useState<"idle" | "sending" | "done">("idle")
  const [error, setError] = useState("")
  const fileRef = useRef<HTMLInputElement>(null)

  const pickPhoto = async (f?: File | null) => {
    if (!f) return
    const small = await compressImage(f, 1200, 0.8).catch(() => f)
    setPhoto(small)
    setPreview(URL.createObjectURL(small))
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!rating) return setError(t("reviews.needStars"))
    setState("sending")
    setError("")
    const fd = new FormData(e.currentTarget)
    fd.set("productId", productId)
    fd.set("rating", String(rating))
    if (photo) fd.set("photo", photo, photo.name || "foto.jpg")
    try {
      const res = await fetch("/api/reviews", { method: "POST", body: fd })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(j.error || t("reviews.error"))
      setState("done")
    } catch (err: any) {
      setError(err.message)
      setState("idle")
    }
  }

  if (state === "done") {
    return (
      <div className="rounded-lg border border-primary/30 bg-primary/5 p-6 text-center">
        <Check className="h-8 w-8 text-primary mx-auto mb-2" />
        <p className="font-semibold">{t("reviews.thanks")}</p>
        <p className={`text-sm text-muted-foreground mt-1 ${font}`}>{t("reviews.thanksText")}</p>
        <Button variant="link" onClick={onDone} className={font}>{t("reviews.close")}</Button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="rounded-lg bg-background border border-border p-5 space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquareQuote className="h-5 w-5 text-primary" />
        <p className="font-semibold">{t("reviews.formTitle")}</p>
      </div>
      <div>
        <Label className={font}>{t("reviews.yourRating")} *</Label>
        <div className="flex gap-1 mt-1.5" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onMouseEnter={() => setHover(n)} onClick={() => setRating(n)} aria-label={`${n}`}>
              <Star className={`h-8 w-8 transition-colors ${n <= (hover || rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} />
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="rv-name" className={font}>{t("reviews.name")} *</Label>
          <Input id="rv-name" name="name" required maxLength={80} className={font} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="rv-city" className={font}>{t("reviews.city")}</Label>
          <Input id="rv-city" name="city" maxLength={80} className={font} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="rv-email" className={font}>{t("reviews.email")}</Label>
        <Input id="rv-email" name="email" type="email" className={font} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="rv-comment" className={font}>{t("reviews.comment")} *</Label>
        <Textarea id="rv-comment" name="comment" required minLength={10} maxLength={1500} rows={4} className={font} />
      </div>
      {/* Campo trampa para robots (oculto) */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="flex items-center gap-3">
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => pickPhoto(e.target.files?.[0])} />
        <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} className={`gap-2 bg-transparent ${font}`}>
          <Camera className="h-4 w-4" /> {t("reviews.photo")}
        </Button>
        {preview && (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="" className="h-14 w-14 rounded object-cover" />
            <button type="button" onClick={() => (setPhoto(null), setPreview(null))} className="absolute -top-2 -right-2 rounded-full bg-foreground text-background p-0.5">
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
      {error && <p className={`text-sm text-destructive ${font}`}>{error}</p>}
      <Button type="submit" disabled={state === "sending"} className={`gap-2 ${font}`}>
        {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" />}
        {t("reviews.send")}
      </Button>
      <p className={`text-xs text-muted-foreground ${font}`}>{t("reviews.moderated")}</p>
    </form>
  )
}
