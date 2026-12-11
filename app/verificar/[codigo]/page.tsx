import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { CheckCircle2, XCircle } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { T } from "@/lib/preferences"
import { findByCertificate } from "@/lib/certificates"
import { CertificateDetails } from "@/components/certificate-details"
import { VerifyForm } from "../verify-form"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Verificación de certificado | Herencia San Martín", robots: { index: false } }

export default async function VerificarCodigoPage({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params
  const code = decodeURIComponent(codigo).toUpperCase()
  const product = await findByCertificate(code)

  return (
    <main className="min-h-screen">
      <Header />
      <section className="pt-32 pb-24 bg-secondary/30">
        <div className="mx-auto max-w-4xl px-4">
          {product ? (
            <>
              <div className="text-center mb-10">
                <CheckCircle2 className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="text-3xl sm:text-4xl font-semibold mb-2"><T k="verify.ok" /></h1>
                <p className="text-muted-foreground font-[family-name:var(--font-montserrat)]"><T k="verify.okText" /></p>
                <p className="mt-3 inline-block rounded-full border border-primary/30 bg-background px-4 py-1.5 text-sm tracking-[0.2em] text-primary font-[family-name:var(--font-montserrat)]">
                  {code}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 rounded-xl bg-background p-6 sm:p-8 border border-border">
                <div className="relative aspect-square overflow-hidden rounded-lg bg-secondary">
                  {product.images[0] && <Image src={product.images[0]} alt={product.name} fill className="object-cover" />}
                </div>
                <CertificateDetails product={product} />
              </div>
              <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild className="font-[family-name:var(--font-montserrat)]">
                  <Link href={`/producto/${product.id}`}><T k="verify.view" /></Link>
                </Button>
                <Button asChild variant="outline" className="bg-transparent font-[family-name:var(--font-montserrat)]">
                  <Link href="/verificar"><T k="verify.another" /></Link>
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center">
              <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
              <h1 className="text-3xl sm:text-4xl font-semibold mb-2"><T k="verify.fail" /></h1>
              <p className="text-muted-foreground mb-8 font-[family-name:var(--font-montserrat)]">
                <T k="verify.failText" vars={{ code }} />
              </p>
              <VerifyForm initial={code} />
              <Button asChild variant="link" className="mt-6 font-[family-name:var(--font-montserrat)]">
                <Link href="/contacto"><T k="verify.contact" /></Link>
              </Button>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </main>
  )
}
