"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CalendarCheck, CalendarDays, Clock, Loader2, MapPin, Store, Video } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useLocalized, usePrefs, useT } from "@/lib/preferences"
import { useStoreSettings } from "@/lib/use-store-settings"
import type { Product } from "@/lib/types"

const font = "font-[family-name:var(--font-montserrat)]"

// Próximos 30 días a partir de hoy (hora de Colombia)
function nextDays(n = 30) {
  const base = new Date(Date.now() - 5 * 3600 * 1000)
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + i, 12))
    return { iso: d.toISOString().slice(0, 10), dow: d.getUTCDay(), date: d }
  })
}

function AgendarCita() {
  const t = useT()
  const loc = useLocalized()
  const { lang } = usePrefs()
  const settings = useStoreSettings() as any
  const params = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [productId, setProductId] = useState(params.get("producto") ?? "")
  const [modality, setModality] = useState<"presencial" | "videollamada">("presencial")
  const [date, setDate] = useState("")
  const [slots, setSlots] = useState<{ time: string; available: boolean }[] | null>(null)
  const [open, setOpen] = useState(true)
  const [time, setTime] = useState("")
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const [done, setDone] = useState<{ date: string; time: string } | null>(null)

  const days = useMemo(() => nextDays(30), [])
  const workDays: number[] = Array.isArray(settings.apptDays) ? settings.apptDays : [1, 2, 3, 4, 5, 6]

  useEffect(() => {
    fetch("/api/products").then((r) => r.json()).then((j) => setProducts(j.products ?? [])).catch(() => {})
  }, [])

  useEffect(() => {
    if (!date) return
    setLoadingSlots(true)
    setTime("")
    fetch(`/api/appointments/availability?date=${date}`)
      .then((r) => r.json())
      .then((j) => {
        setOpen(!!j.open)
        setSlots(j.slots ?? [])
      })
      .finally(() => setLoadingSlots(false))
  }, [date])

  const fmtDay = (d: Date, opts: Intl.DateTimeFormatOptions) =>
    d.toLocaleDateString(lang === "en" ? "en-US" : "es-CO", { ...opts, timeZone: "UTC" })

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!date || !time) return setError(t("appt.missing"))
    setError("")
    setSending(true)
    const f = Object.fromEntries(new FormData(e.currentTarget).entries())
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, date, time, modality, productId: productId || null, lang }),
      })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error || t("appt.error"))
      setDone({ date, time })
    } catch (err: any) {
      setError(err.message)
      // Si la hora se ocupó, refrescar horarios
      if (date) fetch(`/api/appointments/availability?date=${date}`).then((r) => r.json()).then((j) => setSlots(j.slots ?? []))
    } finally {
      setSending(false)
    }
  }

  if (done) {
    const d = days.find((x) => x.iso === done.date)?.date ?? new Date(`${done.date}T12:00:00Z`)
    return (
      <div className="mx-auto max-w-xl text-center">
        <CalendarCheck className="h-16 w-16 text-primary mx-auto mb-4" />
        <h2 className="text-3xl font-semibold mb-3">{t("appt.done")}</h2>
        <p className={`text-muted-foreground mb-6 ${font}`}>
          {t("appt.doneText", { date: fmtDay(d, { weekday: "long", day: "numeric", month: "long" }), time: done.time })}
        </p>
        {modality === "presencial" && (settings.apptAddress || settings.address) && (
          <p className={`inline-flex items-center gap-2 text-sm mb-8 ${font}`}>
            <MapPin className="h-4 w-4 text-primary" /> {settings.apptAddress || settings.address}
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild className={font}><Link href="/catalogo">{t("cart.explore")}</Link></Button>
          <Button variant="outline" className={`bg-transparent ${font}`} onClick={() => { setDone(null); setDate(""); setSlots(null); setTime("") }}>
            {t("appt.another")}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-5 gap-10">
      <div className="lg:col-span-3 space-y-8">
        {/* Modalidad */}
        <div>
          <h2 className="text-xl font-semibold mb-4">1. {t("appt.mode")}</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { v: "presencial" as const, icon: Store, title: "appt.inPerson", desc: "appt.inPersonD" },
              { v: "videollamada" as const, icon: Video, title: "appt.video", desc: "appt.videoD" },
            ].map((m) => (
              <button
                key={m.v}
                type="button"
                onClick={() => setModality(m.v)}
                className={`rounded-lg border-2 p-4 text-left transition-colors ${modality === m.v ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
              >
                <m.icon className="h-5 w-5 text-primary mb-2" />
                <p className="font-semibold">{t(m.title)}</p>
                <p className={`text-xs text-muted-foreground ${font}`}>{t(m.desc)}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Día */}
        <div>
          <h2 className="text-xl font-semibold mb-4">2. {t("appt.date")}</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((d) => {
              const closed = !workDays.includes(d.dow)
              return (
                <button
                  key={d.iso}
                  type="button"
                  disabled={closed}
                  onClick={() => setDate(d.iso)}
                  className={`flex w-16 shrink-0 flex-col items-center rounded-lg border py-2 transition-colors ${font} ${
                    date === d.iso
                      ? "border-primary bg-primary text-primary-foreground"
                      : closed
                        ? "border-border opacity-35 cursor-not-allowed"
                        : "border-border hover:border-primary"
                  }`}
                >
                  <span className="text-[11px] uppercase">{fmtDay(d.date, { weekday: "short" })}</span>
                  <span className="text-xl font-semibold">{d.date.getUTCDate()}</span>
                  <span className="text-[11px] uppercase">{fmtDay(d.date, { month: "short" })}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Hora */}
        <div>
          <h2 className="text-xl font-semibold mb-4">3. {t("appt.time")}</h2>
          {!date ? (
            <p className={`text-sm text-muted-foreground ${font}`}>{t("appt.pickDate")}</p>
          ) : loadingSlots ? (
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          ) : !open ? (
            <p className={`text-sm text-muted-foreground ${font}`}>{t("appt.closed")}</p>
          ) : slots && !slots.some((s) => s.available) ? (
            <p className={`text-sm text-muted-foreground ${font}`}>{t("appt.full")}</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {slots?.map((s) => (
                <button
                  key={s.time}
                  type="button"
                  disabled={!s.available}
                  onClick={() => setTime(s.time)}
                  className={`rounded-md border py-2 text-sm transition-colors ${font} ${
                    time === s.time
                      ? "border-primary bg-primary text-primary-foreground"
                      : s.available
                        ? "border-border hover:border-primary"
                        : "border-border opacity-35 line-through cursor-not-allowed"
                  }`}
                >
                  {s.time}
                </button>
              ))}
            </div>
          )}
          <p className={`mt-3 flex items-center gap-1.5 text-xs text-muted-foreground ${font}`}>
            <Clock className="h-3.5 w-3.5" /> {t("appt.duration", { n: settings.apptSlotMinutes || 60 })}
          </p>
        </div>
      </div>

      {/* Datos */}
      <div className="lg:col-span-2">
        <div className="rounded-xl border border-border bg-background p-6 space-y-4 lg:sticky lg:top-28">
          <h2 className="text-xl font-semibold">4. {t("appt.yourData")}</h2>
          <div className="space-y-2">
            <Label htmlFor="name" className={font}>{t("appt.name")}</Label>
            <Input id="name" name="name" required className={font} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone" className={font}>{t("appt.phone")}</Label>
            <Input id="phone" name="phone" type="tel" required className={font} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className={font}>{t("appt.email")}</Label>
            <Input id="email" name="email" type="email" className={font} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="product" className={font}>{t("appt.piece")}</Label>
            <select
              id="product"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className={`h-9 w-full rounded-md border border-input bg-background px-3 text-sm ${font}`}
            >
              <option value="">{t("appt.anyPiece")}</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{loc.name(p)} · {p.sku}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes" className={font}>{t("appt.notes")}</Label>
            <Textarea id="notes" name="notes" rows={3} placeholder={t("appt.notesPh")} className={font} />
          </div>

          {date && time && (
            <div className={`rounded-md bg-primary/5 border border-primary/20 p-3 text-sm ${font}`}>
              <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" />
                {fmtDay(new Date(`${date}T12:00:00Z`), { weekday: "long", day: "numeric", month: "long" })} · {time}
              </p>
              {modality === "presencial" && (settings.apptAddress || settings.address) && (
                <p className="flex items-center gap-2 mt-1 text-muted-foreground"><MapPin className="h-4 w-4" /> {settings.apptAddress || settings.address}</p>
              )}
            </div>
          )}

          {error && <p className={`text-sm text-destructive ${font}`}>{error}</p>}
          <Button type="submit" size="lg" disabled={sending} className={`w-full ${font}`}>
            {sending ? t("appt.sending") : t("appt.submit")}
          </Button>
        </div>
      </div>
    </form>
  )
}

export default function AgendarCitaPage() {
  return (
    <main className="min-h-screen">
      <Header />
      <section className="pt-28 pb-12 bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <Intro />
        </div>
      </section>
      <section className="py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Suspense>
            <AgendarCita />
          </Suspense>
        </div>
      </section>
      <Footer />
      <WhatsAppButton />
    </main>
  )
}

function Intro() {
  const t = useT()
  return (
    <>
      <span className="text-sm tracking-[0.2em] text-primary mb-2 block font-[family-name:var(--font-montserrat)]">{t("appt.eyebrow")}</span>
      <h1 className="text-4xl sm:text-5xl font-semibold text-foreground mb-4">{t("appt.title")}</h1>
      <p className="text-muted-foreground max-w-2xl mx-auto font-[family-name:var(--font-montserrat)]">{t("appt.subtitle")}</p>
    </>
  )
}
