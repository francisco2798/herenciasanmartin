"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Play, Rotate3d, X, ZoomIn, ZoomOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { SpinViewer } from "@/components/product/spin-viewer"
import { useT } from "@/lib/preferences"

interface ImageGalleryProps {
  images: string[]
  productName: string
  videoUrl?: string
  spinImages?: string[]
}

/** Convierte enlaces de YouTube/Vimeo a su versión para incrustar; devuelve null si es un archivo de video */
function embedUrl(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?rel=0`
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`
  return null
}

type Media =
  | { type: "image"; src: string }
  | { type: "video"; src: string; embed: string | null }
  | { type: "spin"; frames: string[] }

/** Lupa: al pasar el mouse sobre la foto se amplía la zona donde está el cursor */
function HoverZoom({ src, alt, onOpen }: { src: string; alt: string; onOpen: () => void }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  return (
    <div
      className="relative aspect-square bg-secondary/30 cursor-zoom-in overflow-hidden"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
      }}
      onMouseLeave={() => setPos(null)}
      onClick={onOpen}
    >
      <Image src={src} alt={alt} fill priority className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
      {pos && (
        <div
          className="absolute inset-0 hidden md:block pointer-events-none"
          style={{ backgroundImage: `url("${src}")`, backgroundSize: "250%", backgroundPosition: `${pos.x}% ${pos.y}%`, backgroundRepeat: "no-repeat" }}
        />
      )}
      <div className="absolute bottom-3 right-3 bg-background/90 rounded-full p-2.5 shadow">
        <ZoomIn className="h-5 w-5 text-foreground" />
      </div>
    </div>
  )
}

/** Pantalla completa: clic o doble toque para acercar, arrastra para moverte */
function Lightbox({ src, alt, onPrev, onNext, onClose, many }: { src: string; alt: string; onPrev: () => void; onNext: () => void; onClose: () => void; many: boolean }) {
  const [scale, setScale] = useState(1)
  const [off, setOff] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; ox: number; oy: number; moved: boolean } | null>(null)
  const reset = () => (setScale(1), setOff({ x: 0, y: 0 }))
  const zoomTo = (s: number) => (s <= 1 ? reset() : setScale(s))

  return (
    <div className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center select-none" onWheel={(e) => zoomTo(Math.min(4, Math.max(1, scale - e.deltaY / 400)))}>
      <div
        className={`relative h-full w-full overflow-hidden ${scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}
        onPointerDown={(e) => (drag.current = { x: e.clientX, y: e.clientY, ox: off.x, oy: off.y, moved: false })}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d || scale === 1) return
          if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 4) d.moved = true
          setOff({ x: d.ox + (e.clientX - d.x), y: d.oy + (e.clientY - d.y) })
        }}
        onPointerUp={() => {
          const d = drag.current
          drag.current = null
          if (!d?.moved) zoomTo(scale > 1 ? 1 : 2.5)
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="absolute inset-0 m-auto max-h-full max-w-full object-contain transition-transform duration-150"
          style={{ transform: `translate(${off.x}px, ${off.y}px) scale(${scale})` }}
        />
      </div>
      <div className="absolute top-4 right-4 flex gap-2">
        <Button size="icon" variant="secondary" onClick={() => zoomTo(Math.min(4, scale + 0.75))} aria-label="Acercar"><ZoomIn className="h-5 w-5" /></Button>
        <Button size="icon" variant="secondary" onClick={() => zoomTo(scale - 0.75)} aria-label="Alejar"><ZoomOut className="h-5 w-5" /></Button>
        <Button size="icon" variant="secondary" onClick={onClose} aria-label="Cerrar"><X className="h-5 w-5" /></Button>
      </div>
      {many && (
        <>
          <Button size="icon" variant="secondary" className="absolute left-4 top-1/2 -translate-y-1/2" onClick={() => (reset(), onPrev())}><ChevronLeft className="h-5 w-5" /></Button>
          <Button size="icon" variant="secondary" className="absolute right-4 top-1/2 -translate-y-1/2" onClick={() => (reset(), onNext())}><ChevronRight className="h-5 w-5" /></Button>
        </>
      )}
    </div>
  )
}

export function ImageGallery({ images, productName, videoUrl, spinImages = [] }: ImageGalleryProps) {
  const t = useT()
  const imgs = images.length ? images : ["/placeholder.svg"]
  const media: Media[] = [
    ...imgs.map((src) => ({ type: "image" as const, src })),
    ...(spinImages.length >= 4 ? [{ type: "spin" as const, frames: spinImages }] : []),
    ...(videoUrl ? [{ type: "video" as const, src: videoUrl, embed: embedUrl(videoUrl) }] : []),
  ]
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const current = media[selectedIndex] ?? media[0]

  const goToPrevious = () => setSelectedIndex((prev) => (prev === 0 ? media.length - 1 : prev - 1))
  const goToNext = () => setSelectedIndex((prev) => (prev === media.length - 1 ? 0 : prev + 1))
  const imageIndexes = media.map((m, i) => (m.type === "image" ? i : -1)).filter((i) => i >= 0)

  const arrows =
    media.length > 1 ? (
      <>
        <Button variant="ghost" size="icon" className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-background/80 hover:bg-background md:opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => (e.stopPropagation(), goToPrevious())}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-background/80 hover:bg-background md:opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => (e.stopPropagation(), goToNext())}>
          <ChevronRight className="h-5 w-5" />
        </Button>
      </>
    ) : null

  const lbMedia = lightbox !== null ? media[lightbox] : null
  const stepLightbox = (dir: 1 | -1) => {
    const pos = imageIndexes.indexOf(lightbox ?? 0)
    setLightbox(imageIndexes[(pos + dir + imageIndexes.length) % imageIndexes.length])
  }

  return (
    <div className="space-y-4">
      <div className="relative group">
        {current.type === "video" ? (
          <div className="relative aspect-square bg-foreground overflow-hidden">
            {current.embed ? (
              <iframe src={current.embed} title={`${productName} - video`} className="absolute inset-0 h-full w-full" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
            ) : (
              <video src={current.src} controls playsInline className="absolute inset-0 h-full w-full object-contain" />
            )}
          </div>
        ) : current.type === "spin" ? (
          <SpinViewer images={current.frames} alt={`${productName} 360°`} hint={t("gallery.spinHint")} />
        ) : (
          <HoverZoom src={current.src} alt={`${productName} - ${selectedIndex + 1}`} onOpen={() => setLightbox(selectedIndex)} />
        )}
        {arrows}
      </div>

      {/* Miniaturas */}
      {media.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {media.map((m, index) => (
            <button
              key={index}
              onClick={() => setSelectedIndex(index)}
              className={`relative w-20 h-20 shrink-0 overflow-hidden border-2 transition-colors ${index === selectedIndex ? "border-primary" : "border-transparent hover:border-border"}`}
            >
              {m.type === "image" ? (
                <Image src={m.src} alt={`${productName} - ${index + 1}`} fill className="object-cover" />
              ) : m.type === "spin" ? (
                <span className="absolute inset-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.frames[0]} alt="" className="h-full w-full object-cover opacity-60" />
                  <span className="absolute inset-0 flex flex-col items-center justify-center text-foreground">
                    <Rotate3d className="h-6 w-6 text-primary" />
                    <span className="text-[11px] font-semibold">360°</span>
                  </span>
                </span>
              ) : (
                <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-foreground text-background">
                  <Play className="h-6 w-6 fill-current" />
                  <span className="text-[10px] tracking-widest">VIDEO</span>
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <Dialog open={lightbox !== null} onOpenChange={(o) => !o && setLightbox(null)}>
        <DialogContent className="max-w-none w-screen h-screen p-0 border-none bg-transparent [&>button]:hidden">
          <DialogTitle className="sr-only">{productName}</DialogTitle>
          {lbMedia?.type === "image" && (
            <Lightbox
              src={lbMedia.src}
              alt={productName}
              many={imageIndexes.length > 1}
              onPrev={() => stepLightbox(-1)}
              onNext={() => stepLightbox(1)}
              onClose={() => setLightbox(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
