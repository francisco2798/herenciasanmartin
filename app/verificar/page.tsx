import type { Metadata } from "next"
import { ShieldCheck } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { T } from "@/lib/preferences"
import { VerifyForm } from "./verify-form"

export const metadata: Metadata = { title: "Verificar certificado | Herencia San Martín" }

export default function VerificarPage() {
  return (
    <main className="min-h-screen">
      <Header />
      <section className="pt-32 pb-24 bg-secondary/30 min-h-[70vh]">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-6">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <span className="block text-sm tracking-[0.2em] text-primary mb-2 font-[family-name:var(--font-montserrat)]">
            <T k="verify.eyebrow" />
          </span>
          <h1 className="text-4xl sm:text-5xl font-semibold mb-4"><T k="verify.title" /></h1>
          <p className="text-muted-foreground mb-10 max-w-xl mx-auto font-[family-name:var(--font-montserrat)]">
            <T k="verify.subtitle" />
          </p>
          <VerifyForm />
        </div>
      </section>
      <Footer />
    </main>
  )
}
