"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Check, Loader2, Sparkles } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { JewelPreview, METAL_COLORS, type GemShape, type JewelType, type Style } from "@/components/design/jewel-preview"
import { RING_SIZES } from "@/lib/ring-sizes"
import { usePrefs } from "@/lib/preferences"

const font = "font-[family-name:var(--font-montserrat)]"

const L = {
  es: {
    eyebrow: "DISEÑA TU JOYA",
    title: "Crea una pieza única",
    intro: "Elige cada detalle y te enviamos una cotización personalizada. Ideal para anillos de compromiso y regalos especiales.",
    steps: ["Tipo", "Metal", "Esmeralda", "Estilo", "Detalles", "Contacto"],
    types: { anillo: "Anillo", aretes: "Aretes", dije: "Dije / collar", pulsera: "Pulsera" },
    metals: { "oro-amarillo": "Oro amarillo 18K", "oro-blanco": "Oro blanco 18K", "oro-rosa": "Oro rosa 18K", platino: "Platino", plata: "Plata 925" },
    shapes: { esmeralda: "Talla esmeralda", oval: "Oval", redonda: "Redonda", pera: "Pera / gota", corazon: "Corazón", cojin: "Cojín" },
    size: "Tamaño aproximado de la esmeralda",
    styles: {
      solitario: ["Solitario", "La esmeralda sola, protagonista."],
      halo: ["Halo de diamantes", "Rodeada de pequeños diamantes."],
      tres: ["Tres piedras", "Esmeralda con dos diamantes a los lados."],
      vintage: ["Vintage", "Detalles tipo filigrana y milgrain."],
    },
    occasion: "Ocasión",
    occasions: ["Compromiso", "Matrimonio / aniversario", "Regalo", "Para mí", "Otra"],
    budget: "Presupuesto",
    budgets: { "0-5": "Menos de $5.000.000", "5-10": "$5 – $10 millones", "10-20": "$10 – $20 millones", "20-50": "$20 – $50 millones", "50+": "Más de $50 millones" },
    ringSize: "Talla del anillo",
    ringUnknown: "No la sé todavía",
    sizeGuide: "Ver guía de tallas",
    date: "¿Para cuándo la necesitas? (opcional)",
    notes: "Cuéntanos tu idea (opcional)",
    notesPh: "Iniciales para grabar, una foto de referencia que te guste, la historia detrás…",
    name: "Nombre completo",
    email: "Correo electrónico",
    phone: "Teléfono / WhatsApp",
    back: "Atrás",
    next: "Siguiente",
    send: "Solicitar mi cotización",
    previewNote: "Dibujo de referencia: tu joya será diseñada a mano por nuestros orfebres.",
    summary: "Tu diseño",
    doneTitle: "¡Recibimos tu diseño!",
    doneText: "Nuestro equipo lo revisará y te contactará en menos de 48 horas con la cotización y algunas propuestas.",
    again: "Diseñar otra joya",
    toCatalog: "Ver el catálogo",
    error: "No se pudo enviar. Intenta de nuevo o escríbenos por WhatsApp.",
    required: "Completa tu nombre, correo y teléfono",
    ct: "quilates",
  },
  en: {
    eyebrow: "DESIGN YOUR JEWEL",
    title: "Create a one-of-a-kind piece",
    intro: "Choose every detail and we'll send you a personalized quote. Perfect for engagement rings and special gifts.",
    steps: ["Type", "Metal", "Emerald", "Style", "Details", "Contact"],
    types: { anillo: "Ring", aretes: "Earrings", dije: "Pendant / necklace", pulsera: "Bracelet" },
    metals: { "oro-amarillo": "18K yellow gold", "oro-blanco": "18K white gold", "oro-rosa": "18K rose gold", platino: "Platinum", plata: "925 silver" },
    shapes: { esmeralda: "Emerald cut", oval: "Oval", redonda: "Round", pera: "Pear", corazon: "Heart", cojin: "Cushion" },
    size: "Approximate emerald size",
    styles: {
      solitario: ["Solitaire", "The emerald alone, as the star."],
      halo: ["Diamond halo", "Surrounded by small diamonds."],
      tres: ["Three stones", "Emerald with a diamond on each side."],
      vintage: ["Vintage", "Filigree and milgrain details."],
    },
    occasion: "Occasion",
    occasions: ["Engagement", "Wedding / anniversary", "Gift", "For me", "Other"],
    budget: "Budget",
    budgets: { "0-5": "Under COP 5,000,000", "5-10": "COP 5 – 10 million", "10-20": "COP 10 – 20 million", "20-50": "COP 20 – 50 million", "50+": "Over COP 50 million" },
    ringSize: "Ring size",
    ringUnknown: "I don't know yet",
    sizeGuide: "See size guide",
    date: "When do you need it? (optional)",
    notes: "Tell us your idea (optional)",
    notesPh: "Initials to engrave, a reference photo you like, the story behind it…",
    name: "Full name",
    email: "Email",
    phone: "Phone / WhatsApp",
    back: "Back",
    next: "Next",
    send: "Request my quote",
    previewNote: "Reference drawing: your jewel will be handcrafted by our goldsmiths.",
    summary: "Your design",
    doneTitle: "We received your design!",
    doneText: "Our team will review it and contact you within 48 hours with the quote and some proposals.",
    again: "Design another piece",
    toCatalog: "Browse the catalog",
    error: "Could not send. Try again or write to us on WhatsApp.",
    required: "Please fill in your name, email and phone",
    ct: "carats",
  },
}

const CARATS = [0.5, 1, 1.5, 2, 3]
const CATEGORY: Record<JewelType, string> = { anillo: "anillos", aretes: "aretes", dije: "collares", pulsera: "pulseras" }
const MATERIAL: Record<string, string> = { "oro-amarillo": "oro-18k", "oro-blanco": "oro-18k", "oro-rosa": "oro-18k", platino: "platino", plata: "plata-925" }

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative rounded-lg border-2 p-4 text-left transition-colors ${font} ${active ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
    >
      {active && <Check className="absolute top-2 right-2 h-4 w-4 text-primary" />}
      {children}
    </button>
  )
}

export default function DisenaTuJoyaPage() {
  const { lang } = usePrefs()
  const t = L[lang === "en" ? "en" : "es"]
  const [step, setStep] = useState(0)
  const [type, setType] = useState<JewelType>("anillo")
  const [metal, setMetal] = useState("oro-amarillo")
  const [shape, setShape] = useState<GemShape>("esmeralda")
  const [carats, setCarats] = useState(1)
  const [style, setStyle] = useState<Style>("solitario")
  const [occasion, setOccasion] = useState(0)
  const [budget, setBudget] = useState("5-10")
  const [ringSize, setRingSize] = useState("")
  const [date, setDate] = useState("")
  const [notes, setNotes] = useState("")
  const [contact, setContact] = useState({ name: "", email: "", phone: "" })
  const [state, setState] = useState<"idle" | "sending" | "done">("idle")
  const [error, setError] = useState("")

  const es = L.es
  const summaryRows: [string, string][] = [
    [t.steps[0], t.types[type]],
    [t.steps[1], t.metals[metal as keyof typeof t.metals]],
    [t.steps[2], `${t.shapes[shape]} · ~${carats} ${t.ct}`],
    [t.steps[3], t.styles[style][0]],
    [t.budget, t.budgets[budget as keyof typeof t.budgets]],
  ]

  const submit = async () => {
    if (!contact.name.trim() || !contact.email.trim() || !contact.phone.trim()) return setError(t.required)
    setState("sending")
    setError("")
    // El mensaje queda en español para el administrador
    const message = [
      "DISEÑO PERSONALIZADO (Diseña tu joya)",
      `Tipo: ${es.types[type]}`,
      `Metal: ${es.metals[metal as keyof typeof es.metals]}`,
      `Esmeralda: ${es.shapes[shape]}, aprox. ${carats} quilates`,
      `Estilo: ${es.styles[style][0]}`,
      type === "anillo" ? `Talla: ${ringSize || "no la sabe todavía"}` : "",
      `Ocasión: ${es.occasions[occasion]}`,
      date ? `Fecha deseada: ${date}` : "",
      notes.trim() ? `Idea del cliente: ${notes.trim()}` : "",
      lang === "en" ? "(Cliente en inglés)" : "",
    ]
      .filter(Boolean)
      .join("\n")
    try {
      const res = await fetch("/api/sendQuote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...contact,
          productId: "custom",
          category: CATEGORY[type],
          material: MATERIAL[metal],
          budget,
          message,
        }),
      })
      if (!res.ok) throw new Error()
      setState("done")
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch {
      setError(t.error)
      setState("idle")
    }
  }

  const canNext = step < t.steps.length - 1

  return (
    <main className="min-h-screen">
      <Header />
      <section className="pt-28 pb-10 bg-secondary/30">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <span className={`text-sm tracking-[0.2em] text-primary mb-2 block ${font}`}>{t.eyebrow}</span>
          <h1 className="text-3xl sm:text-5xl font-semibold text-foreground">{t.title}</h1>
          <p className={`text-muted-foreground mt-4 ${font}`}>{t.intro}</p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {state === "done" ? (
            <div className="max-w-xl mx-auto text-center py-10">
              <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6"><Sparkles className="h-8 w-8 text-primary" /></div>
              <h2 className="text-3xl font-semibold">{t.doneTitle}</h2>
              <p className={`text-muted-foreground mt-3 ${font}`}>{t.doneText}</p>
              <div className="mx-auto mt-8 w-64 aspect-square"><JewelPreview type={type} metal={metal} shape={shape} carats={carats} style={style} /></div>
              <div className="mt-8 flex flex-wrap gap-3 justify-center">
                <Button onClick={() => (setState("idle"), setStep(0))} className={font}>{t.again}</Button>
                <Button asChild variant="outline" className={`bg-transparent ${font}`}><Link href="/catalogo">{t.toCatalog}</Link></Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-10">
              {/* Pasos */}
              <div>
                <ol className={`flex flex-wrap gap-2 mb-8 ${font}`}>
                  {t.steps.map((name, i) => (
                    <li key={name}>
                      <button
                        type="button"
                        onClick={() => setStep(i)}
                        className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs sm:text-sm ${i === step ? "bg-primary text-primary-foreground" : i < step ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"}`}
                      >
                        <span className="font-semibold">{i + 1}</span> {name}
                      </button>
                    </li>
                  ))}
                </ol>

                <div className="min-h-[320px]">
                  {step === 0 && (
                    <div className="grid grid-cols-2 gap-3">
                      {(Object.keys(t.types) as JewelType[]).map((k) => (
                        <Choice key={k} active={type === k} onClick={() => setType(k)}>
                          <div className="h-24 mb-2"><JewelPreview type={k} metal={metal} shape={shape} carats={1} style="solitario" /></div>
                          <p className="font-semibold text-center">{t.types[k]}</p>
                        </Choice>
                      ))}
                    </div>
                  )}

                  {step === 1 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {Object.keys(t.metals).map((k) => (
                        <Choice key={k} active={metal === k} onClick={() => setMetal(k)}>
                          <span className="block h-10 w-10 rounded-full mb-3 border border-black/10" style={{ background: `linear-gradient(135deg, ${METAL_COLORS[k][0]}, ${METAL_COLORS[k][1]})` }} />
                          <p className="font-semibold">{t.metals[k as keyof typeof t.metals]}</p>
                        </Choice>
                      ))}
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-8">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {(Object.keys(t.shapes) as GemShape[]).map((k) => (
                          <Choice key={k} active={shape === k} onClick={() => setShape(k)}>
                            <svg viewBox="-30 -30 60 60" className="h-12 w-12 mb-2">
                              <JewelShapeIcon shape={k} />
                            </svg>
                            <p className="font-semibold">{t.shapes[k]}</p>
                          </Choice>
                        ))}
                      </div>
                      <div>
                        <p className={`font-semibold mb-3 ${font}`}>{t.size}</p>
                        <div className="flex flex-wrap gap-2">
                          {CARATS.map((c) => (
                            <button key={c} type="button" onClick={() => setCarats(c)} className={`h-11 px-4 rounded-md border-2 text-sm ${font} ${carats === c ? "border-primary bg-primary/5 font-semibold" : "border-border"}`}>
                              {c === 3 ? "3+" : c} {t.ct}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(Object.keys(t.styles) as Style[]).map((k) => (
                        <Choice key={k} active={style === k} onClick={() => setStyle(k)}>
                          <div className="h-28 mb-2"><JewelPreview type={type} metal={metal} shape={shape} carats={1} style={k} /></div>
                          <p className="font-semibold">{t.styles[k][0]}</p>
                          <p className="text-sm text-muted-foreground">{t.styles[k][1]}</p>
                        </Choice>
                      ))}
                    </div>
                  )}

                  {step === 4 && (
                    <div className={`space-y-6 ${font}`}>
                      <div>
                        <p className="font-semibold mb-3">{t.occasion}</p>
                        <div className="flex flex-wrap gap-2">
                          {t.occasions.map((o, i) => (
                            <button key={o} type="button" onClick={() => setOccasion(i)} className={`h-10 px-4 rounded-full border-2 text-sm ${occasion === i ? "border-primary bg-primary/5 font-semibold" : "border-border"}`}>{o}</button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="font-semibold mb-3">{t.budget}</p>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(t.budgets).map(([k, l]) => (
                            <button key={k} type="button" onClick={() => setBudget(k)} className={`h-10 px-4 rounded-full border-2 text-sm ${budget === k ? "border-primary bg-primary/5 font-semibold" : "border-border"}`}>{l}</button>
                          ))}
                        </div>
                      </div>
                      {type === "anillo" && (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-semibold">{t.ringSize}</p>
                            <Link href="/guia-tallas" target="_blank" className="text-sm text-primary hover:underline">{t.sizeGuide}</Link>
                          </div>
                          <select value={ringSize} onChange={(e) => setRingSize(e.target.value)} className="h-11 w-full max-w-xs rounded-md border border-border bg-background px-3 text-sm">
                            <option value="">{t.ringUnknown}</option>
                            {RING_SIZES.map((r) => <option key={r.us} value={r.us}>{r.us} ({r.diameter.toFixed(1)} mm)</option>)}
                          </select>
                        </div>
                      )}
                      <div className="space-y-2">
                        <p className="font-semibold">{t.date}</p>
                        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="max-w-xs" />
                      </div>
                      <div className="space-y-2">
                        <p className="font-semibold">{t.notes}</p>
                        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} maxLength={1500} placeholder={t.notesPh} />
                      </div>
                    </div>
                  )}

                  {step === 5 && (
                    <div className={`space-y-4 max-w-md ${font}`}>
                      {(["name", "email", "phone"] as const).map((k) => (
                        <div key={k} className="space-y-2">
                          <p className="font-semibold">{t[k]} *</p>
                          <Input
                            type={k === "email" ? "email" : k === "phone" ? "tel" : "text"}
                            value={contact[k]}
                            onChange={(e) => setContact((c) => ({ ...c, [k]: e.target.value }))}
                            maxLength={k === "name" ? 120 : 200}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {error && <p className={`text-sm text-destructive mt-4 ${font}`}>{error}</p>}

                <div className="mt-8 flex justify-between gap-3">
                  <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className={`gap-2 bg-transparent ${font}`}>
                    <ArrowLeft className="h-4 w-4" /> {t.back}
                  </Button>
                  {canNext ? (
                    <Button onClick={() => setStep((s) => s + 1)} className={`gap-2 ${font}`}>
                      {t.next} <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button onClick={submit} disabled={state === "sending"} className={`gap-2 ${font}`}>
                      {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {t.send}
                    </Button>
                  )}
                </div>
              </div>

              {/* Vista previa */}
              <aside className="lg:sticky lg:top-28 self-start rounded-xl border border-border p-5 bg-card">
                <div className="aspect-square"><JewelPreview type={type} metal={metal} shape={shape} carats={carats} style={style} /></div>
                <p className={`text-xs text-muted-foreground text-center mt-2 ${font}`}>{t.previewNote}</p>
                <p className="font-semibold mt-5 mb-2">{t.summary}</p>
                <dl className={`text-sm divide-y divide-border ${font}`}>
                  {summaryRows.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3 py-2">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="font-medium text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
              </aside>
            </div>
          )}
        </div>
      </section>
      <Footer />
      <WhatsAppButton />
    </main>
  )
}

/** Ícono pequeño con la forma de la esmeralda */
function JewelShapeIcon({ shape }: { shape: GemShape }) {
  const d: Record<GemShape, string> = {
    esmeralda: "M-12,-22 L12,-22 L18,-16 L18,16 L12,22 L-12,22 L-18,16 L-18,-16 Z",
    oval: "M0,-22 A16,22 0 1,1 0,22 A16,22 0 1,1 0,-22 Z",
    redonda: "M0,-19 A19,19 0 1,1 0,19 A19,19 0 1,1 0,-19 Z",
    pera: "M0,-22 C8,-10 17,1 16,10 C14,22 -14,22 -16,10 C-17,1 -8,-10 0,-22 Z",
    corazon: "M0,20 C-24,1 -21,-21 0,-10 C21,-21 24,1 0,20 Z",
    cojin: "M-11,-18 H11 Q18,-18 18,-11 V11 Q18,18 11,18 H-11 Q-18,18 -18,11 V-11 Q-18,-18 -11,-18 Z",
  }
  return <path d={d[shape]} fill="#11965f" stroke="#064a30" strokeWidth="1.5" />
}
