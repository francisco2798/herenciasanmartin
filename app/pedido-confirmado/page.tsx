"use client"

import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Check, MessageCircle } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { useStoreSettings } from "@/lib/use-store-settings"
import { PAYMENT_METHODS } from "@/lib/orders"

const font = "font-[family-name:var(--font-montserrat)]"

function Confirmacion() {
  const params = useSearchParams()
  const orderNumber = params.get("n") ?? ""
  const method = params.get("m") ?? "transfer"
  const { whatsapp } = useStoreSettings()
  const wa = `https://wa.me/${whatsapp}?text=${encodeURIComponent(
    `Hola, acabo de hacer el pedido ${orderNumber} en la página web. Quisiera coordinar el pago (${PAYMENT_METHODS[method] ?? "transferencia"}) y el envío.`,
  )}`

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 text-center">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-8">
        <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center">
          <Check className="h-8 w-8 text-primary-foreground" />
        </div>
      </div>

      <h1 className="text-3xl sm:text-4xl font-semibold text-foreground mb-4">¡Pedido recibido!</h1>
      <p className={`text-lg text-muted-foreground mb-8 ${font}`}>
        Gracias por tu compra. Te contactaremos pronto para coordinar el pago y el envío.
      </p>

      {orderNumber && (
        <div className="bg-secondary/30 p-6 rounded-lg mb-8">
          <p className={`text-sm text-muted-foreground ${font}`}>Número de pedido</p>
          <p className={`text-2xl font-semibold text-primary tracking-wide ${font}`}>{orderNumber}</p>
          <p className={`text-sm text-muted-foreground mt-2 ${font}`}>
            Método de pago: {PAYMENT_METHODS[method] ?? "Transferencia bancaria"}
          </p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button asChild size="lg" className={`bg-[#25D366] hover:bg-[#20BA5C] text-white ${font}`}>
          <a href={wa} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="mr-2 h-5 w-5" />
            Escribirnos por WhatsApp
          </a>
        </Button>
        <Button asChild variant="outline" size="lg" className={`bg-transparent ${font}`}>
          <Link href="/catalogo">Seguir comprando</Link>
        </Button>
      </div>
    </div>
  )
}

export default function PedidoConfirmadoPage() {
  return (
    <main className="min-h-screen">
      <Header />
      <section className="pt-28 pb-16">
        <Suspense>
          <Confirmacion />
        </Suspense>
      </section>
      <Footer />
    </main>
  )
}
