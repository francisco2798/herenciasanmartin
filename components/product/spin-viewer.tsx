"use client"

import { useEffect, useRef, useState } from "react"
import { Rotate3d } from "lucide-react"

/** Vista 360°: el cliente arrastra (o desliza con el dedo) para girar la joya */
export function SpinViewer({ images, alt, hint }: { images: string[]; alt: string; hint: string }) {
  const [frame, setFrame] = useState(0)
  const [loaded, setLoaded] = useState(0)
  const [touched, setTouched] = useState(false)
  const drag = useRef<{ x: number; f: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)

  // Precarga todas las fotos para que el giro sea fluido
  useEffect(() => {
    let n = 0
    images.forEach((src) => {
      const img = new Image()
      img.onload = img.onerror = () => setLoaded(++n)
      img.src = src
    })
  }, [images])

  // Giro automático suave hasta que el cliente toque la vista
  useEffect(() => {
    if (touched || loaded < images.length) return
    const t = setInterval(() => setFrame((f) => (f + 1) % images.length), 120)
    return () => clearInterval(t)
  }, [touched, loaded, images.length])

  const onDown = (x: number) => {
    setTouched(true)
    drag.current = { x, f: frame }
  }
  const onMove = (x: number) => {
    if (!drag.current || !box.current) return
    const pxPerFrame = box.current.clientWidth / images.length / 1.2
    const delta = Math.round((x - drag.current.x) / pxPerFrame)
    setFrame((((drag.current.f - delta) % images.length) + images.length) % images.length)
  }
  const onUp = () => (drag.current = null)

  const pct = Math.round((loaded / images.length) * 100)

  return (
    <div
      ref={box}
      className="relative aspect-square bg-secondary/30 overflow-hidden select-none cursor-grab active:cursor-grabbing touch-pan-y"
      onMouseDown={(e) => onDown(e.clientX)}
      onMouseMove={(e) => onMove(e.clientX)}
      onMouseUp={onUp}
      onMouseLeave={onUp}
      onTouchStart={(e) => onDown(e.touches[0].clientX)}
      onTouchMove={(e) => onMove(e.touches[0].clientX)}
      onTouchEnd={onUp}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={images[frame]} alt={alt} draggable={false} className="absolute inset-0 h-full w-full object-cover pointer-events-none" />
      {loaded < images.length && (
        <div className="absolute inset-x-0 bottom-0 h-1 bg-border">
          <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
      )}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full bg-background/85 px-3 py-1.5 text-xs font-[family-name:var(--font-montserrat)] shadow">
        <Rotate3d className="h-4 w-4 text-primary" />
        {hint}
      </div>
    </div>
  )
}
