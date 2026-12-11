"use client"

import { useEffect, useRef, useState } from "react"
import { Camera, Copy, Download, Hand, ImagePlus, RotateCw, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { useT } from "@/lib/preferences"

const font = "font-[family-name:var(--font-montserrat)]"

type Piece = { x: number; y: number; size: number; rot: number; flip: boolean }

/**
 * Pruébatela virtual: el cliente sube (o toma) una foto de su mano, oreja o cuello y pone la joya encima.
 * Todo ocurre en su navegador: la foto no se sube a ningún servidor.
 */
export function TryOnButton({ jewelImage, productName, category }: { jewelImage: string; productName: string; category: string }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button type="button" variant="outline" size="lg" onClick={() => setOpen(true)} className={`w-full gap-2 bg-transparent border-primary/40 ${font}`}>
        <Hand className="h-5 w-5 text-primary" /> {t("tryon.button")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden">
          <DialogTitle className="sr-only">{t("tryon.title")}</DialogTitle>
          {open && <TryOnStudio jewelImage={jewelImage} productName={productName} pair={category === "aretes" || category === "topos"} onClose={() => setOpen(false)} />}
        </DialogContent>
      </Dialog>
    </>
  )
}

function TryOnStudio({ jewelImage, productName, pair, onClose }: { jewelImage: string; productName: string; pair: boolean; onClose: () => void }) {
  const t = useT()
  const [photo, setPhoto] = useState<string | null>(null)
  const [pieces, setPieces] = useState<Piece[]>([])
  const [active, setActive] = useState(0)
  const [saving, setSaving] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const camRef = useRef<HTMLInputElement>(null)
  const drag = useRef<{ i: number; dx: number; dy: number } | null>(null)

  // Al cargar la foto se ubica la joya en el centro (y su par, si son aretes)
  useEffect(() => {
    if (!photo) return
    setPieces(
      pair
        ? [
            { x: 35, y: 50, size: 16, rot: 0, flip: false },
            { x: 65, y: 50, size: 16, rot: 0, flip: true },
          ]
        : [{ x: 50, y: 50, size: 26, rot: 0, flip: false }],
    )
    setActive(0)
  }, [photo, pair])

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo)
  }, [photo])

  const pick = (f?: File | null) => {
    if (!f || !f.type.startsWith("image/")) return
    setPhoto(URL.createObjectURL(f))
  }

  const pos = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }
  }
  const update = (patch: Partial<Piece>) => setPieces((p) => p.map((x, i) => (i === active ? { ...x, ...patch } : x)))
  const cur = pieces[active]

  const download = async () => {
    if (!photo || !stage.current) return
    setSaving(true)
    try {
      const load = (src: string) =>
        new Promise<HTMLImageElement>((res, rej) => {
          const img = new Image()
          img.crossOrigin = "anonymous"
          img.onload = () => res(img)
          img.onerror = rej
          img.src = src
        })
      const [base, jewel] = await Promise.all([load(photo), load(jewelImage)])
      const scale = Math.min(1, 1600 / Math.max(base.width, base.height))
      const W = Math.round(base.width * scale)
      const H = Math.round(base.height * scale)
      const canvas = document.createElement("canvas")
      canvas.width = W
      canvas.height = H
      const ctx = canvas.getContext("2d")!
      ctx.drawImage(base, 0, 0, W, H)
      for (const p of pieces) {
        const w = (p.size / 100) * W
        const h = w * (jewel.height / jewel.width)
        ctx.save()
        ctx.translate((p.x / 100) * W, (p.y / 100) * H)
        ctx.rotate((p.rot * Math.PI) / 180)
        if (p.flip) ctx.scale(-1, 1)
        ctx.shadowColor = "rgba(0,0,0,0.35)"
        ctx.shadowBlur = w * 0.06
        ctx.shadowOffsetY = w * 0.03
        ctx.drawImage(jewel, -w / 2, -h / 2, w, h)
        ctx.restore()
      }
      const a = document.createElement("a")
      a.download = `${productName.replace(/[^\w\s-]/g, "").trim() || "joya"} - prueba virtual.jpg`
      a.href = canvas.toDataURL("image/jpeg", 0.9)
      a.click()
    } catch {
      alert(t("tryon.saveError"))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={font}>
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <div>
          <p className="font-serif text-lg font-semibold">{t("tryon.title")}</p>
          <p className="text-xs text-muted-foreground">{productName}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}><X className="h-5 w-5" /></Button>
      </div>

      {!photo ? (
        <div className="p-8 text-center space-y-5">
          <div className="mx-auto h-28 w-28 rounded-full bg-primary/10 flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={jewelImage} alt="" className="h-20 w-20 object-contain" />
          </div>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">{t("tryon.intro")}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => camRef.current?.click()} className="gap-2"><Camera className="h-4 w-4" /> {t("tryon.camera")}</Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()} className="gap-2 bg-transparent"><ImagePlus className="h-4 w-4" /> {t("tryon.upload")}</Button>
          </div>
          <p className="text-xs text-muted-foreground">🔒 {t("tryon.privacy")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-[1fr_240px]">
          <div
            ref={stage}
            className="relative bg-black touch-none select-none overflow-hidden"
            onPointerMove={(e) => {
              const d = drag.current
              if (!d) return
              const p = pos(e)
              setPieces((ps) => ps.map((x, i) => (i === d.i ? { ...x, x: Math.min(100, Math.max(0, p.x - d.dx)), y: Math.min(100, Math.max(0, p.y - d.dy)) } : x)))
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerLeave={() => (drag.current = null)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" className="block w-full max-h-[70vh] object-contain pointer-events-none" draggable={false} />
            {pieces.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={jewelImage}
                alt=""
                draggable={false}
                onPointerDown={(e) => {
                  e.preventDefault()
                  ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
                  setActive(i)
                  const q = pos(e)
                  drag.current = { i, dx: q.x - p.x, dy: q.y - p.y }
                }}
                className={`absolute cursor-move drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)] ${i === active && pieces.length > 1 ? "outline outline-1 outline-dashed outline-white/70" : ""}`}
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  width: `${p.size}%`,
                  transform: `translate(-50%, -50%) rotate(${p.rot}deg) scaleX(${p.flip ? -1 : 1})`,
                }}
              />
            ))}
          </div>

          <div className="p-4 space-y-5 border-t md:border-t-0 md:border-l border-border">
            <p className="text-xs text-muted-foreground">{t("tryon.help")}</p>
            {pieces.length > 1 && (
              <div className="flex gap-2">
                {pieces.map((_, i) => (
                  <Button key={i} size="sm" variant={active === i ? "default" : "outline"} onClick={() => setActive(i)} className="flex-1">
                    {i === 0 ? t("tryon.left") : t("tryon.right")}
                  </Button>
                ))}
              </div>
            )}
            {cur && (
              <>
                <label className="block text-sm">
                  {t("tryon.size")}
                  <input type="range" min="4" max="80" step="0.5" value={cur.size} onChange={(e) => update({ size: Number(e.target.value) })} className="w-full accent-[var(--primary)]" />
                </label>
                <label className="block text-sm">
                  <span className="inline-flex items-center gap-1"><RotateCw className="h-3.5 w-3.5" /> {t("tryon.rotate")}</span>
                  <input type="range" min="-180" max="180" value={cur.rot} onChange={(e) => update({ rot: Number(e.target.value) })} className="w-full accent-[var(--primary)]" />
                </label>
                <Button size="sm" variant="outline" className="w-full gap-2 bg-transparent" onClick={() => update({ flip: !cur.flip })}>
                  <Copy className="h-4 w-4" /> {t("tryon.flip")}
                </Button>
              </>
            )}
            <div className="space-y-2 pt-2 border-t border-border">
              <Button className="w-full gap-2" onClick={download} disabled={saving}><Download className="h-4 w-4" /> {t("tryon.save")}</Button>
              <Button variant="ghost" className="w-full" onClick={() => setPhoto(null)}>{t("tryon.other")}</Button>
            </div>
          </div>
        </div>
      )}

      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  )
}
