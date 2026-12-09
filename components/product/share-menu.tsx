"use client"

import { useState } from "react"
import { Check, Facebook, Link2, Mail, MessageCircle, Send, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// Ícono de X (Twitter) y Pinterest, que no vienen en lucide
const XIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)
const PinterestIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.48 2 2 6.48 2 12c0 4.24 2.64 7.86 6.36 9.32-.09-.79-.17-2 .04-2.86l1.17-4.96s-.3-.6-.3-1.48c0-1.39.81-2.43 1.81-2.43.85 0 1.26.64 1.26 1.41 0 .86-.55 2.14-.83 3.33-.24 1 .5 1.81 1.48 1.81 1.78 0 3.14-1.87 3.14-4.58 0-2.39-1.72-4.07-4.18-4.07-2.85 0-4.52 2.14-4.52 4.35 0 .86.33 1.78.74 2.28.08.1.09.19.07.29l-.28 1.13c-.04.18-.15.22-.34.13-1.25-.58-2.03-2.41-2.03-3.88 0-3.16 2.29-6.06 6.62-6.06 3.47 0 6.17 2.48 6.17 5.79 0 3.45-2.18 6.23-5.2 6.23-1.02 0-1.97-.53-2.3-1.15l-.62 2.38c-.23.87-.84 1.96-1.25 2.63.94.29 1.94.45 2.98.45 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
  </svg>
)

interface ShareButtonProps {
  title: string
  text?: string
  image?: string
}

export function ShareButton({ title, text, image }: ShareButtonProps) {
  const [copied, setCopied] = useState(false)

  const url = () => (typeof window !== "undefined" ? window.location.href.split("#")[0] : "")
  const message = () => `${title}${text ? ` — ${text}` : ""}`
  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer,width=640,height=560")

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url())
    } catch {
      const t = document.createElement("textarea")
      t.value = url()
      document.body.appendChild(t)
      t.select()
      document.execCommand("copy")
      t.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const nativeShare = async () => {
    try {
      await navigator.share({ title, text: message(), url: url() })
    } catch {
      /* el usuario canceló */
    }
  }

  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function"
  const enc = encodeURIComponent

  const options = [
    { label: "WhatsApp", icon: <MessageCircle className="h-4 w-4 text-[#25D366]" />, href: () => `https://wa.me/?text=${enc(`${message()}\n${url()}`)}` },
    { label: "Facebook", icon: <Facebook className="h-4 w-4 text-[#1877F2]" />, href: () => `https://www.facebook.com/sharer/sharer.php?u=${enc(url())}` },
    { label: "X (Twitter)", icon: <XIcon />, href: () => `https://twitter.com/intent/tweet?text=${enc(message())}&url=${enc(url())}` },
    { label: "Pinterest", icon: <span className="text-[#E60023]"><PinterestIcon /></span>, href: () => `https://pinterest.com/pin/create/button/?url=${enc(url())}&description=${enc(message())}${image ? `&media=${enc(image)}` : ""}` },
    { label: "Telegram", icon: <Send className="h-4 w-4 text-[#229ED9]" />, href: () => `https://t.me/share/url?url=${enc(url())}&text=${enc(message())}` },
    { label: "Correo", icon: <Mail className="h-4 w-4" />, href: () => `mailto:?subject=${enc(title)}&body=${enc(`${message()}\n\n${url()}`)}` },
  ]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Compartir" title="Compartir">
          <Share2 className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 font-[family-name:var(--font-montserrat)]">
        <DropdownMenuLabel>Compartir esta pieza</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {canNativeShare && (
          <DropdownMenuItem onSelect={nativeShare} className="gap-3">
            <Share2 className="h-4 w-4" /> Más opciones…
          </DropdownMenuItem>
        )}
        {options.map((o) => (
          <DropdownMenuItem
            key={o.label}
            className="gap-3"
            onSelect={() => (o.label === "Correo" ? (window.location.href = o.href()) : open(o.href()))}
          >
            {o.icon} {o.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="gap-3"
          onSelect={(e) => {
            e.preventDefault()
            copy()
          }}
        >
          {copied ? <Check className="h-4 w-4 text-primary" /> : <Link2 className="h-4 w-4" />}
          {copied ? "¡Enlace copiado!" : "Copiar enlace"}
        </DropdownMenuItem>
        <p className="px-2 pb-1 pt-1 text-[11px] text-muted-foreground">
          Instagram no permite compartir enlaces desde la web: copia el enlace y pégalo en tu historia o mensaje.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
