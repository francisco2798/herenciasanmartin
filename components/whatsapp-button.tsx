"use client"

import type React from "react"
import { MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useStoreSettings } from "@/lib/use-store-settings"
import { formatPrice } from "@/lib/format"

interface WhatsAppButtonProps {
  productName?: string
  productSku?: string
  productPrice?: number
  fixed?: boolean
}

export function WhatsAppButton({ productName, productSku, productPrice, fixed = true }: WhatsAppButtonProps) {
  const { whatsapp } = useStoreSettings()

  const buildUrl = () => {
    let message = "Hola, me gustaría obtener más información sobre su joyería."
    if (productName) {
      const lines = [
        "Hola, estoy interesado/a en esta pieza:",
        `• ${productName}`,
        productSku ? `• Referencia: ${productSku}` : "",
        productPrice ? `• Precio: ${formatPrice(productPrice)}` : "",
        typeof window !== "undefined" ? `• ${window.location.href}` : "",
        "¿Me pueden dar más información?",
      ]
      message = lines.filter(Boolean).join("\n")
    }
    return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`
  }

  // El enlace se arma al hacer clic, para incluir la dirección exacta de la página
  const open = (e: React.MouseEvent) => {
    e.preventDefault()
    window.open(buildUrl(), "_blank", "noopener,noreferrer")
  }

  if (fixed) {
    return (
      <a
        href={`https://wa.me/${whatsapp}`}
        onClick={open}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg hover:bg-[#20BA5C] transition-colors"
        aria-label="Contactar por WhatsApp"
      >
        <MessageCircle className="h-7 w-7" />
      </a>
    )
  }

  return (
    <Button asChild className="bg-[#25D366] hover:bg-[#20BA5C] text-white gap-2">
      <a href={`https://wa.me/${whatsapp}`} onClick={open}>
        <MessageCircle className="h-5 w-5" />
        Consultar por WhatsApp
      </a>
    </Button>
  )
}
