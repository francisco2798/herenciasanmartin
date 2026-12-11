"use client"

import Link from "next/link"
import { CalendarDays, Droplets, Gem, Mountain, Scale, ShieldCheck, Sparkles, Scissors, HeartHandshake } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { Button } from "@/components/ui/button"
import { usePrefs } from "@/lib/preferences"

const font = "font-[family-name:var(--font-montserrat)]"

type Section = { id: string; icon: any; title: string; intro?: string; points: [string, string][] }

const CONTENT: Record<"es" | "en", { eyebrow: string; title: string; intro: string; toc: string; sections: Section[]; ctaTitle: string; ctaText: string; ctaCatalog: string; ctaVisit: string; ctaVerify: string }> = {
  es: {
    eyebrow: "GUÍA DE LA ESMERALDA",
    title: "Cómo elegir una esmeralda colombiana",
    intro:
      "Todo lo que necesitas saber para comprar con confianza: qué hace valiosa a una esmeralda, cómo se evalúa, de dónde viene y cómo cuidarla para que te acompañe toda la vida.",
    toc: "En esta guía",
    sections: [
      {
        id: "que-es",
        icon: Gem,
        title: "¿Qué es una esmeralda?",
        intro:
          "La esmeralda es la variedad verde del mineral berilo. Su color proviene de pequeñas cantidades de cromo y vanadio. Colombia produce la mayor parte de las esmeraldas finas del mundo y sus piedras son reconocidas por su verde intenso y su brillo.",
        points: [
          ["Dureza", "Tiene una dureza de 7,5 a 8 en la escala de Mohs: es resistente, pero puede astillarse con un golpe fuerte por sus inclusiones naturales."],
          ["Piedra de mayo", "Es la piedra de los nacidos en mayo y la tradicional de los 20 y 35 años de matrimonio."],
        ],
      },
      {
        id: "color",
        icon: Sparkles,
        title: "El color: lo más importante",
        intro: "En las esmeraldas el color pesa más que cualquier otro factor en el valor de la piedra. Se evalúa en tres aspectos:",
        points: [
          ["Tono", "Qué tan clara u oscura es. Las más apreciadas tienen un tono medio a medio-oscuro, ni muy pálidas ni casi negras."],
          ["Matiz", "El verde puro o ligeramente azulado es el más buscado. Un matiz amarillento reduce el valor."],
          ["Saturación", "La intensidad del color. Un verde vivo y aterciopelado vale mucho más que uno grisáceo."],
        ],
      },
      {
        id: "claridad",
        icon: Droplets,
        title: "La claridad y el “jardín”",
        intro:
          "Casi todas las esmeraldas naturales tienen inclusiones, a las que se les llama cariñosamente “jardín”. Son la huella de su formación y, en su justa medida, prueba de que la piedra es natural.",
        points: [
          ["Limpia a simple vista", "Lo ideal es que las inclusiones no se noten a una distancia normal de observación."],
          ["Desconfía de la perfección", "Una esmeralda grande, sin ninguna inclusión y a bajo precio puede ser sintética o una imitación."],
          ["Inclusiones que importan", "Las fisuras que llegan a la superficie afectan más la durabilidad que las inclusiones internas."],
        ],
      },
      {
        id: "talla",
        icon: Scissors,
        title: "La talla",
        intro: "Una buena talla resalta el color y protege la piedra.",
        points: [
          ["Talla esmeralda", "Rectangular con esquinas biseladas. Es la clásica: luce el color y protege las esquinas."],
          ["Oval, pera, redonda y corazón", "Dan más brillo y movimiento; muy usadas en anillos y aretes."],
          ["Cabujón", "Pulida en forma redondeada, sin facetas. Ideal para piedras con mucho jardín y color intenso."],
        ],
      },
      {
        id: "quilates",
        icon: Scale,
        title: "Los quilates",
        intro:
          "El quilate (ct) es la unidad de peso de las gemas: 1 ct equivale a 0,2 gramos. A igual calidad, el precio por quilate sube con el tamaño porque las piedras grandes y finas son mucho más escasas.",
        points: [
          ["Tamaño no es todo", "Una esmeralda pequeña con un color excepcional puede valer más que una grande y pálida."],
          ["Medidas", "Además del peso, fíjate en las medidas en milímetros: dos piedras del mismo peso pueden verse de distinto tamaño según su talla."],
        ],
      },
      {
        id: "tratamientos",
        icon: ShieldCheck,
        title: "Tratamientos",
        intro:
          "Es una práctica tradicional y aceptada rellenar las pequeñas fisuras de la esmeralda con aceite (por ejemplo, de cedro) o resina para mejorar su apariencia. Lo importante es que el tratamiento se informe.",
        points: [
          ["Grados", "Los laboratorios lo clasifican como ninguno, insignificante, menor, moderado o significativo. Menos tratamiento suele significar más valor."],
          ["Sin tratamiento", "Las esmeraldas sin ningún tratamiento son muy escasas y tienen un precio superior."],
          ["Pide la información", "En la ficha técnica de cada pieza indicamos el tratamiento de la gema."],
        ],
      },
      {
        id: "origen",
        icon: Mountain,
        title: "El origen: las minas de Colombia",
        intro: "Las principales zonas esmeraldíferas de Colombia están en Boyacá y Cundinamarca, y cada una tiene su carácter:",
        points: [
          ["Muzo", "Famosa por su verde cálido, profundo y aterciopelado. Es la referencia mundial de la esmeralda fina."],
          ["Chivor", "Sus piedras tienden a un verde ligeramente azulado, muy brillante y limpio."],
          ["Coscuez", "Produce esmeraldas de verde intenso, con gran variedad de tonos."],
          ["Gachalá", "De ella han salido piedras célebres por su tamaño y color."],
        ],
      },
      {
        id: "natural",
        icon: Gem,
        title: "Natural, sintética o imitación",
        points: [
          ["Natural", "Formada en la tierra durante millones de años. Es la que usamos en todas nuestras joyas."],
          ["Sintética", "Creada en laboratorio con la misma composición. Es una esmeralda real, pero su valor es mucho menor y siempre debe informarse."],
          ["Imitación", "Vidrio u otros materiales verdes. No es esmeralda."],
          ["Cómo estar seguro", "Compra con certificado de autenticidad. Puedes agregarlo a cualquiera de nuestras piezas (se cobra aparte) y verificar su código en línea."],
        ],
      },
      {
        id: "cuidados",
        icon: HeartHandshake,
        title: "Cómo cuidar tu esmeralda",
        points: [
          ["Limpieza", "Usa agua tibia, un poco de jabón suave y un cepillo de cerdas blandas. Seca con un paño suave."],
          ["Evita", "Limpiadores ultrasónicos, vapor, cambios bruscos de temperatura y químicos como cloro, perfumes o cremas."],
          ["Guárdala sola", "Guárdala por separado para que otras joyas no la rayen, y quítatela para hacer deporte o labores pesadas."],
          ["Revisión", "Revisa el engaste una vez al año. Te ayudamos con gusto con el mantenimiento."],
        ],
      },
    ],
    ctaTitle: "¿Quieres verla en persona?",
    ctaText: "Agenda una cita privada y te mostramos las piezas con calma y con lupa.",
    ctaCatalog: "Ver el catálogo",
    ctaVisit: "Agendar una cita",
    ctaVerify: "Verificar un certificado",
  },
  en: {
    eyebrow: "EMERALD GUIDE",
    title: "How to choose a Colombian emerald",
    intro:
      "Everything you need to know to buy with confidence: what makes an emerald valuable, how it is graded, where it comes from and how to care for it so it lasts a lifetime.",
    toc: "In this guide",
    sections: [
      {
        id: "que-es",
        icon: Gem,
        title: "What is an emerald?",
        intro:
          "Emerald is the green variety of the mineral beryl. Its color comes from small amounts of chromium and vanadium. Colombia produces most of the world's fine emeralds, renowned for their intense green and glow.",
        points: [
          ["Hardness", "It rates 7.5 to 8 on the Mohs scale: durable, but it can chip from a hard knock because of its natural inclusions."],
          ["May birthstone", "It is the birthstone for May and the traditional gem for the 20th and 35th wedding anniversaries."],
        ],
      },
      {
        id: "color",
        icon: Sparkles,
        title: "Color: the most important factor",
        intro: "For emeralds, color matters more than any other factor in a stone's value. It is judged on three aspects:",
        points: [
          ["Tone", "How light or dark it is. The most prized stones have a medium to medium-dark tone, neither pale nor almost black."],
          ["Hue", "Pure green or slightly bluish green is the most sought after. A yellowish hue lowers the value."],
          ["Saturation", "The intensity of the color. A vivid, velvety green is worth far more than a grayish one."],
        ],
      },
      {
        id: "claridad",
        icon: Droplets,
        title: "Clarity and the “jardin”",
        intro:
          "Almost all natural emeralds have inclusions, affectionately called “jardin” (garden). They are traces of the stone's formation and, in moderation, evidence that it is natural.",
        points: [
          ["Eye-clean", "Ideally, inclusions should not be visible at a normal viewing distance."],
          ["Beware of perfection", "A large, flawless emerald at a low price may be synthetic or an imitation."],
          ["Inclusions that matter", "Fissures reaching the surface affect durability more than internal inclusions."],
        ],
      },
      {
        id: "talla",
        icon: Scissors,
        title: "The cut",
        intro: "A good cut brings out the color and protects the stone.",
        points: [
          ["Emerald cut", "Rectangular with beveled corners. The classic: it shows off the color and protects the corners."],
          ["Oval, pear, round and heart", "More sparkle and movement; popular in rings and earrings."],
          ["Cabochon", "Polished into a smooth dome without facets. Ideal for stones with rich color and more jardin."],
        ],
      },
      {
        id: "quilates",
        icon: Scale,
        title: "Carat weight",
        intro:
          "The carat (ct) is the unit of weight for gems: 1 ct equals 0.2 grams. At the same quality, the price per carat rises with size because large fine stones are much rarer.",
        points: [
          ["Size isn't everything", "A small emerald with exceptional color can be worth more than a large, pale one."],
          ["Measurements", "Besides weight, check the size in millimeters: two stones of the same weight can look different depending on the cut."],
        ],
      },
      {
        id: "tratamientos",
        icon: ShieldCheck,
        title: "Treatments",
        intro:
          "Filling an emerald's small fissures with oil (such as cedar oil) or resin to improve its appearance is a traditional, accepted practice. What matters is that the treatment is disclosed.",
        points: [
          ["Grades", "Laboratories classify it as none, insignificant, minor, moderate or significant. Less treatment usually means more value."],
          ["Untreated", "Emeralds with no treatment at all are very rare and command higher prices."],
          ["Ask for it", "The technical sheet of each piece states the gem's treatment."],
        ],
      },
      {
        id: "origen",
        icon: Mountain,
        title: "Origin: Colombia's mines",
        intro: "Colombia's main emerald regions are in Boyacá and Cundinamarca, and each has its own character:",
        points: [
          ["Muzo", "Famous for its warm, deep, velvety green. The world benchmark for fine emeralds."],
          ["Chivor", "Its stones tend toward a slightly bluish green, very bright and clean."],
          ["Coscuez", "Produces intense green emeralds in a wide range of tones."],
          ["Gachalá", "Source of stones celebrated for their size and color."],
        ],
      },
      {
        id: "natural",
        icon: Gem,
        title: "Natural, synthetic or imitation",
        points: [
          ["Natural", "Formed in the earth over millions of years. This is what we use in all our jewelry."],
          ["Synthetic", "Lab-grown with the same composition. It is a real emerald, but worth much less and must always be disclosed."],
          ["Imitation", "Glass or other green materials. It is not emerald."],
          ["How to be sure", "Buy with a certificate of authenticity. You can add it to any of our pieces (sold separately) and verify its code online."],
        ],
      },
      {
        id: "cuidados",
        icon: HeartHandshake,
        title: "How to care for your emerald",
        points: [
          ["Cleaning", "Use warm water, a little mild soap and a soft brush. Dry with a soft cloth."],
          ["Avoid", "Ultrasonic cleaners, steam, sudden temperature changes and chemicals such as chlorine, perfume or lotions."],
          ["Store it alone", "Keep it separate so other jewelry doesn't scratch it, and take it off for sports or heavy work."],
          ["Check-up", "Have the setting checked once a year. We are happy to help with maintenance."],
        ],
      },
    ],
    ctaTitle: "Would you like to see it in person?",
    ctaText: "Book a private appointment and we'll show you the pieces at your pace, with a loupe.",
    ctaCatalog: "Browse the catalog",
    ctaVisit: "Book a visit",
    ctaVerify: "Verify a certificate",
  },
}

export default function GuiaEsmeraldaPage() {
  const { lang } = usePrefs()
  const c = CONTENT[lang === "en" ? "en" : "es"]

  return (
    <main className="min-h-screen">
      <Header />

      <section className="pt-28 pb-14 bg-secondary/30">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <span className={`text-sm tracking-[0.2em] text-primary mb-2 block ${font}`}>{c.eyebrow}</span>
          <h1 className="text-3xl sm:text-5xl font-semibold text-foreground">{c.title}</h1>
          <p className={`text-muted-foreground mt-5 leading-relaxed ${font}`}>{c.intro}</p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-12">
          {/* Índice */}
          <aside className="hidden lg:block">
            <nav className={`sticky top-28 space-y-2 text-sm ${font}`}>
              <p className="text-xs tracking-[0.2em] text-muted-foreground mb-3">{c.toc.toUpperCase()}</p>
              {c.sections.map((s) => (
                <a key={s.id} href={`#${s.id}`} className="block text-muted-foreground hover:text-primary transition-colors">
                  {s.title}
                </a>
              ))}
            </nav>
          </aside>

          <div className="space-y-16">
            {c.sections.map((s) => (
              <article key={s.id} id={s.id} className="scroll-mt-28">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-11 w-11 rounded-full bg-primary/10 flex items-center justify-center">
                    <s.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-foreground">{s.title}</h2>
                </div>
                {s.intro && <p className={`text-foreground/80 leading-relaxed mb-6 ${font}`}>{s.intro}</p>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {s.points.map(([t, d]) => (
                    <div key={t} className="rounded-lg border border-border p-5 bg-card">
                      <p className="font-semibold text-foreground mb-1">{t}</p>
                      <p className={`text-sm text-muted-foreground leading-relaxed ${font}`}>{d}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))}

            <div className="rounded-lg bg-primary text-primary-foreground p-8 sm:p-10 text-center">
              <h2 className="text-2xl sm:text-3xl font-semibold">{c.ctaTitle}</h2>
              <p className={`mt-3 opacity-90 ${font}`}>{c.ctaText}</p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild variant="secondary" className={`gap-2 ${font}`}>
                  <Link href="/agendar-cita"><CalendarDays className="h-4 w-4" /> {c.ctaVisit}</Link>
                </Button>
                <Button asChild variant="outline" className={`bg-transparent text-primary-foreground border-primary-foreground/50 hover:bg-primary-foreground/10 hover:text-primary-foreground ${font}`}>
                  <Link href="/catalogo">{c.ctaCatalog}</Link>
                </Button>
                <Button asChild variant="outline" className={`bg-transparent text-primary-foreground border-primary-foreground/50 hover:bg-primary-foreground/10 hover:text-primary-foreground ${font}`}>
                  <Link href="/verificar">{c.ctaVerify}</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </main>
  )
}
