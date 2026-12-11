"use client"

import { useEffect, useMemo, useState } from "react"
import { Check, Copy, Loader2, Mail, Trash2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ExportButton } from "@/components/admin/export-button"
import { downloadCsv, fmtDate } from "@/lib/export-csv"

const font = "font-[family-name:var(--font-montserrat)]"
type Sub = { id: string; created_at: string; email: string; source?: string; lang?: string }

export default function AdminSuscriptoresPage() {
  const [subs, setSubs] = useState<Sub[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch("/api/subscribers")
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setSubs(j.subscribers ?? [])
      })
      .catch((e) => setError(String(e.message ?? e)))
      .finally(() => setLoading(false))
  }, [])

  const shown = useMemo(() => subs.filter((s) => s.email.includes(search.toLowerCase().trim())), [subs, search])
  const thisMonth = subs.filter((s) => new Date(s.created_at).getTime() > Date.now() - 30 * 86400000).length

  const remove = async (s: Sub) => {
    if (!confirm(`¿Quitar a ${s.email} de la lista?`)) return
    const res = await fetch("/api/subscribers", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: s.id }) })
    if (res.ok) setSubs((p) => p.filter((x) => x.id !== s.id))
  }

  const copyAll = async () => {
    await navigator.clipboard.writeText(shown.map((s) => s.email).join(", "))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Suscriptores</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>
            Correos registrados en “Únete a nuestra lista” · {subs.length} en total · {thisMonth} en los últimos 30 días
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={copyAll} disabled={!shown.length} className={`gap-2 bg-transparent ${font}`}>
            {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
            {copied ? "¡Copiados!" : "Copiar correos"}
          </Button>
          <ExportButton
            disabled={!subs.length}
            onClick={() =>
              downloadCsv("suscriptores", subs, [
                ["Correo", (s) => s.email],
                ["Fecha", (s) => fmtDate(s.created_at)],
                ["Idioma", (s) => (s.lang === "en" ? "Inglés" : "Español")],
                ["Origen", (s) => s.source],
              ])
            }
          />
        </div>
      </div>

      <Input placeholder="Buscar correo..." value={search} onChange={(e) => setSearch(e.target.value)} className={`max-w-md mb-6 ${font}`} />
      {error && <p className={`text-sm text-destructive mb-4 ${font}`}>{error}</p>}

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : shown.length === 0 ? (
        <Card><CardContent className={`py-16 text-center text-muted-foreground ${font}`}>
          <Mail className="h-8 w-8 mx-auto mb-3 opacity-40" />
          Aún no hay suscriptores.
        </CardContent></Card>
      ) : (
        <Card>
          <CardContent className="p-0 divide-y divide-border">
            {shown.map((s) => (
              <div key={s.id} className={`flex items-center gap-4 px-4 py-3 text-sm ${font}`}>
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <a href={`mailto:${s.email}`} className="flex-1 truncate hover:text-primary">{s.email}</a>
                <span className="text-xs text-muted-foreground">{s.lang === "en" ? "EN" : "ES"}</span>
                <span className="text-xs text-muted-foreground w-36 text-right">{fmtDate(s.created_at)}</span>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={() => remove(s)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
