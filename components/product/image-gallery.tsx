"use client"

import { useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Play, ZoomIn } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface ImageGalleryProps {
  images: string[]
  productName: string
  videoUrl?: string
}

/** Convierte enlaces de YouTube/Vimeo a su versión para incrustar; devuelve null si es un archivo de video */
function embedUrl(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?rel=0`
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`
  return null
}

type Media = { type: "image"; src: string } | { type: "video"; src: string; embed: string | null }

export function ImageGallery({ images, productName, videoUrl }: ImageGalleryProps) {
  const media: Media[] = [
    ...(images.length ? images : ["/placeholder.svg"]).map((src) => ({ type: "image" as const, src })),
    ...(videoUrl ? [{ type: "video" as const, src: videoUrl, embed: embedUrl(videoUrl) }] : []),
  ]
  const [selectedIndex, setSelectedIndex] = useState(0)
  const current = media[selectedIndex] ?? media[0]

  const goToPrevious = () => setSelectedIndex((prev) => (prev === 0 ? media.length - 1 : prev - 1))
  const goToNext = () => setSelectedIndex((prev) => (prev === media.length - 1 ? 0 : prev + 1))

  const arrows =
    media.length > 1 ? (
      <>
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-background/80 hover:bg-background opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation()
            goToPrevious()
          }}
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-background/80 hover:bg-background opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation()
            goToNext()
          }}
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </>
    ) : null

  return (
    <div className="space-y-4">
      {current.type === "video" ? (
        <div className="relative aspect-square bg-foreground group overflow-hidden">
          {current.embed ? (
            <iframe
              src={current.embed}
              title={`${productName} - video`}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <video src={current.src} controls playsInline className="absolute inset-0 h-full w-full object-contain" />
          )}
          {arrows}
        </div>
      ) : (
        <Dialog>
          <DialogTrigger asChild>
            <div className="relative aspect-square bg-secondary/30 cursor-zoom-in group overflow-hidden">
              <Image
                src={current.src}
                alt={`${productName} - Imagen ${selectedIndex + 1}`}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                priority
              />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-foreground/10">
                <div className="bg-background/90 rounded-full p-3">
                  <ZoomIn className="h-6 w-6 text-foreground" />
                </div>
              </div>
              {arrows}
            </div>
          </DialogTrigger>
          <DialogContent className="max-w-4xl p-0 bg-transparent border-none">
            <DialogTitle className="sr-only">{productName}</DialogTitle>
            <div className="relative aspect-square">
              <Image src={current.src} alt={productName} fill className="object-contain" />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Thumbnails */}
      {media.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {media.map((m, index) => (
            <button
              key={index}
              onClick={() => setSelectedIndex(index)}
              className={`relative w-20 h-20 shrink-0 overflow-hidden border-2 transition-colors ${
                index === selectedIndex ? "border-primary" : "border-transparent hover:border-border"
              }`}
            >
              {m.type === "image" ? (
                <Image src={m.src} alt={`${productName} - ${index + 1}`} fill className="object-cover" />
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
    </div>
  )
}
