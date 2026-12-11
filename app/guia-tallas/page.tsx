"use client"

import Link from "next/link"
import { CircleDot, Printer, Ruler, Scissors } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { Button } from "@/components/ui/button"
import { usePrefs } from "@/lib/preferences"
import { RING_SIZES } from "@/lib/ring-sizes"

const font = "font-[family-name:var(--font-montserrat)]"

const TXT = {
  es: {
    eyebrow: "GUÍA DE TALLAS",
    title: "¿Cuál es tu talla de anillo?",
    intro: "Mide en casa en 2 minutos con uno de estos métodos y busca tu talla en la tabla.",
    m1: "Con un anillo que ya te quede bien",
    m1s: [
      "Pon el anillo sobre la regla y mide el diámetro interior, de borde interno a borde interno.",
      "Busca ese número en la columna “Diámetro” de la tabla.",
    ],
    m2: "Con una tira de papel o un hilo",
    m2s: [
      "Rodea la base del dedo con la tira, sin apretar y de modo que pase por el nudillo.",
      "Marca donde se juntan los extremos y mide esa longitud en milímetros.",
      "Busca el número en la columna “Circunferencia”.",
    ],
    ruler: "Regla imprimible",
    rulerText: "Imprime esta página al 100% (sin “ajustar a la página”) y comprueba con una regla real que la barra mida exactamente 10 cm.",
    print: "Imprimir regla",
    table: "Tabla de tallas",
    cols: ["Talla (EE. UU.)", "Diámetro (mm)", "Circunferencia (mm)", "Talla europea"],
    tips: "Consejos",
    tipList: [
      "Mide al final del día: los dedos se hinchan un poco con el calor y la actividad.",
      "Si quedas entre dos tallas, elige la más grande.",
      "Para anillos de banda ancha (más de 6 mm) sube media talla.",
      "¿Es un regalo sorpresa? Pide prestado un anillo que la persona use en el mismo dedo.",
      "Si tienes dudas, agenda una cita y te medimos en el showroom.",
    ],
    cta: "Ver anillos",
    visit: "Agendar una cita",
  },
  en: {
    eyebrow: "SIZE GUIDE",
    title: "What is your ring size?",
    intro: "Measure at home in 2 minutes with one of these methods and find your size in the chart.",
    m1: "With a ring that already fits",
    m1s: ["Place the ring on the ruler and measure the inside diameter, edge to edge.", "Find that number in the “Diameter” column."],
    m2: "With a paper strip or string",
    m2s: [
      "Wrap the strip around the base of your finger, snug but able to slide over the knuckle.",
      "Mark where the ends meet and measure that length in millimeters.",
      "Find the number in the “Circumference” column.",
    ],
    ruler: "Printable ruler",
    rulerText: "Print this page at 100% (no “fit to page”) and check with a real ruler that the bar measures exactly 10 cm.",
    print: "Print ruler",
    table: "Size chart",
    cols: ["US size", "Diameter (mm)", "Circumference (mm)", "EU size"],
    tips: "Tips",
    tipList: [
      "Measure at the end of the day: fingers swell slightly with heat and activity.",
      "If you're between two sizes, choose the larger one.",
      "For wide bands (over 6 mm) go up half a size.",
      "Is it a surprise gift? Borrow a ring the person wears on the same finger.",
      "Not sure? Book a visit and we'll measure you at the showroom.",
    ],
    cta: "Shop rings",
    visit: "Book a visit",
  },
}

export default function GuiaTallasPage() {
  const { lang } = usePrefs()
  const c = TXT[lang === "en" ? "en" : "es"]

  return (
    <main className="min-h-screen">
      <div className="print:hidden"><Header /></div>

      <section className="pt-28 pb-12 bg-secondary/30 print:hidden">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <span className={`text-sm tracking-[0.2em] text-primary mb-2 block ${font}`}>{c.eyebrow}</span>
          <h1 className="text-3xl sm:text-5xl font-semibold text-foreground">{c.title}</h1>
          <p className={`text-muted-foreground mt-4 ${font}`}>{c.intro}</p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Métodos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:hidden">
            {[
              [CircleDot, c.m1, c.m1s],
              [Scissors, c.m2, c.m2s],
            ].map(([Icon, title, steps]: any) => (
              <div key={title} className="rounded-lg border border-border p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center"><Icon className="h-5 w-5 text-primary" /></div>
                  <h2 className="text-xl font-semibold">{title}</h2>
                </div>
                <ol className={`space-y-2 text-sm text-foreground/80 list-decimal pl-5 ${font}`}>
                  {steps.map((s: string) => <li key={s}>{s}</li>)}
                </ol>
              </div>
            ))}
          </div>

          {/* Regla imprimible (usa milímetros reales al imprimir) */}
          <div className="rounded-lg border border-border p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Ruler className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold">{c.ruler}</h2>
              </div>
              <Button variant="outline" onClick={() => window.print()} className={`gap-2 bg-transparent print:hidden ${font}`}>
                <Printer className="h-4 w-4" /> {c.print}
              </Button>
            </div>
            <p className={`text-sm text-muted-foreground mb-6 ${font}`}>{c.rulerText}</p>
            <div className="overflow-x-auto pb-2">
              <svg width="110mm" height="22mm" viewBox="0 0 110 22" className="text-foreground">
                <rect x="5" y="1" width="100" height="20" fill="none" stroke="currentColor" strokeWidth="0.3" />
                {Array.from({ length: 101 }).map((_, i) => (
                  <line key={i} x1={5 + i} x2={5 + i} y1="1" y2={i % 10 === 0 ? 9 : i % 5 === 0 ? 6.5 : 4.5} stroke="currentColor" strokeWidth={i % 10 === 0 ? 0.35 : 0.2} />
                ))}
                {Array.from({ length: 11 }).map((_, i) => (
                  <text key={i} x={5 + i * 10} y="14" fontSize="3.2" textAnchor="middle" fill="currentColor" fontFamily="sans-serif">{i}</text>
                ))}
                <text x="55" y="19.5" fontSize="2.6" textAnchor="middle" fill="currentColor" fontFamily="sans-serif">cm</text>
              </svg>
            </div>
          </div>

          {/* Tabla */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">{c.table}</h2>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className={`w-full text-sm ${font}`}>
                <thead className="bg-primary text-primary-foreground">
                  <tr>{c.cols.map((h) => <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {RING_SIZES.map((r) => (
                    <tr key={r.us} className="odd:bg-secondary/30">
                      <td className="px-4 py-2.5 font-semibold">{r.us}</td>
                      <td className="px-4 py-2.5">{r.diameter.toFixed(1)}</td>
                      <td className="px-4 py-2.5">{r.circumference.toFixed(1)}</td>
                      <td className="px-4 py-2.5">{Math.round(r.circumference)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Consejos */}
          <div className="rounded-lg bg-secondary/40 p-6 print:hidden">
            <h2 className="text-xl font-semibold mb-3">{c.tips}</h2>
            <ul className={`space-y-2 text-sm text-foreground/80 list-disc pl-5 ${font}`}>
              {c.tipList.map((tip) => <li key={tip}>{tip}</li>)}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className={font}><Link href="/catalogo?category=anillos">{c.cta}</Link></Button>
              <Button asChild variant="outline" className={`bg-transparent ${font}`}><Link href="/agendar-cita">{c.visit}</Link></Button>
            </div>
          </div>
        </div>
      </section>

      <div className="print:hidden">
        <Footer />
        <WhatsAppButton />
      </div>
    </main>
  )
}
