import Image from "next/image"
import { Award, Diamond, Heart, Shield } from "lucide-react"
import { Header } from "@/components/header"
import { T } from "@/lib/preferences"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"

const values = [
  { icon: Diamond, key: "about.v1" },
  { icon: Heart, key: "about.v2" },
  { icon: Shield, key: "about.v3" },
  { icon: Award, key: "about.v4" },
]

export default function NosotrosPage() {
  return (
    <main className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="pt-28 pb-16 bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-sm tracking-[0.2em] text-primary mb-2 block font-[family-name:var(--font-montserrat)]">
                <T k="about.eyebrow" />
              </span>
              <h1 className="text-3xl sm:text-4xl font-semibold text-foreground mb-6">
                <T k="about.title" />
              </h1>
              <p className="text-muted-foreground leading-relaxed mb-6 font-[family-name:var(--font-montserrat)]">
                <T k="about.p1" />
              </p>
              <p className="text-muted-foreground leading-relaxed font-[family-name:var(--font-montserrat)]">
                <T k="about.p2" />
              </p>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src="/luxury-jewelry-workshop-craftsman-emerald.jpg"
                alt="Artesano trabajando en joyería"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-sm tracking-[0.2em] text-primary mb-2 block font-[family-name:var(--font-montserrat)]">
              <T k="about.valuesEyebrow" />
            </span>
            <h2 className="text-3xl font-semibold text-foreground"><T k="about.values" /></h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value) => (
              <div key={value.key} className="text-center p-6">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 text-primary mb-6">
                  <value.icon className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-3"><T k={`${value.key}.t`} /></h3>
                <p className="text-sm text-muted-foreground leading-relaxed font-[family-name:var(--font-montserrat)]">
                  <T k={`${value.key}.d`} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-semibold text-primary-foreground mb-4"><T k="about.cta" /></h2>
          <p className="text-primary-foreground/80 mb-8 font-[family-name:var(--font-montserrat)]">
            <T k="about.ctaText" />
          </p>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </main>
  )
}
