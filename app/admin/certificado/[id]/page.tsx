import { notFound } from "next/navigation"
import { getProductById } from "@/lib/products-server"
import { CertificateDetails } from "@/components/certificate-details"
import { PrintButton } from "./print-button"

export const dynamic = "force-dynamic"

// Certificado imprimible (tamaño carta / A4). Se abre desde el editor de productos.
export default async function CertificadoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await getProductById(id)
  if (!product || !product.certificateCode) notFound()

  const site = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "")
  const qrTarget = `${site}/verificar/${product.certificateCode}`

  return (
    <div className="min-h-screen bg-secondary/40 py-8 print:bg-white print:py-0">
      <style>{`@page { size: A4; margin: 12mm } @media print { aside, nav, header, .no-print, body > div > div.lg\\:hidden { display: none !important } main { padding: 0 !important; margin: 0 !important } }`}</style>
      <div className="no-print mx-auto mb-6 flex max-w-3xl justify-end gap-3 px-4">
        <PrintButton />
      </div>
      <article className="mx-auto max-w-3xl bg-[#FCFBF8] p-10 shadow-sm border-[6px] border-double border-[#C9A24B] print:shadow-none">
        <div className="text-center">
          <img src="/logo.png" alt="" className="mx-auto h-20 w-auto" />
          <p className="mt-4 text-xs tracking-[0.35em] text-primary font-[family-name:var(--font-montserrat)]">HERENCIA SAN MARTÍN · ESMERALDAS</p>
          <h1 className="mt-3 text-4xl font-semibold">Certificado de Autenticidad</h1>
          <p className="text-lg italic text-primary">Certificate of Authenticity</p>
          <div className="mx-auto my-5 h-px w-40 bg-[#C9A24B]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-8 items-start">
          <div>
            <p className="mb-4 text-sm text-muted-foreground font-[family-name:var(--font-montserrat)]">
              Certificamos que la pieza descrita a continuación es una joya original elaborada por Herencia San Martín,
              con esmeralda colombiana natural.
            </p>
            <CertificateDetails product={product} forceLang="es" />
          </div>
          <div className="flex flex-col items-center gap-2">
            {product.images[0] && <img src={product.images[0]} alt="" className="h-40 w-40 rounded object-cover border border-border" />}
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=6&data=${encodeURIComponent(qrTarget)}`}
              alt="QR de verificación"
              className="h-32 w-32 bg-white"
            />
            <p className="text-[11px] text-center text-muted-foreground font-[family-name:var(--font-montserrat)]">Escanea para verificar</p>
          </div>
        </div>

        <div className="mt-8 rounded-md border border-primary/30 bg-background px-5 py-4 text-center">
          <p className="text-xs tracking-[0.25em] text-muted-foreground font-[family-name:var(--font-montserrat)]">CÓDIGO DE CERTIFICADO</p>
          <p className="text-2xl font-semibold tracking-[0.2em] text-primary">{product.certificateCode}</p>
          <p className="mt-1 text-xs text-muted-foreground font-[family-name:var(--font-montserrat)]">
            Verifícalo en {site.replace(/^https?:\/\//, "") || "nuestra página"}/verificar
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-10 text-center text-xs text-muted-foreground font-[family-name:var(--font-montserrat)]">
          <div className="border-t border-foreground/40 pt-2">Firma autorizada</div>
          <div className="border-t border-foreground/40 pt-2">Fecha de entrega</div>
        </div>
      </article>
    </div>
  )
}
