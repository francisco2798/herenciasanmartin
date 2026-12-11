"use client"

import { useEffect, useState } from "react"
import { DatabaseBackup, Download, Loader2, Trash2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { fmtDate } from "@/lib/export-csv"

const font = "font-[family-name:var(--font-montserrat)]"
type Backup = { name: string; size: number; created_at?: string; url: string | null }

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)

export default function AdminRespaldosPage() {
  const [backups, setBackups] = useState<Backup[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const load = () =>
    fetch("/api/backup")
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setBackups(j.backups ?? [])
      })
      .catch((e) => setMsg({ ok: false, text: String(e.message ?? e) }))
      .finally(() => setLoading(false))

  useEffect(() => {
    load()
  }, [])

  const create = async () => {
    setCreating(true)
    setMsg(null)
    try {
      const res = await fetch("/api/backup", { method: "POST" })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error)
      const total = Object.values(j.counts as Record<string, number>).reduce((a, b) => a + b, 0)
      setMsg({
        ok: true,
        text: `Respaldo creado (${total} registros, ${kb(j.bytes)}). ${j.emailed ? "También se envió a tu correo." : "No se envió por correo: falta configurar EMAIL_USER y EMAIL_PASS."}`,
      })
      load()
    } catch (e: any) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setCreating(false)
    }
  }

  const remove = async (b: Backup) => {
    if (!confirm(`¿Borrar el respaldo ${b.name}? No se puede deshacer.`)) return
    const res = await fetch("/api/backup", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: b.name }) })
    if (res.ok) setBackups((p) => p.filter((x) => x.name !== b.name))
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Respaldos</h1>
          <p className={`text-muted-foreground mt-1 ${font}`}>Copias de seguridad de productos, pedidos, clientes y configuración</p>
        </div>
        <Button onClick={create} disabled={creating} className={`gap-2 ${font}`}>
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <DatabaseBackup className="h-4 w-4" />}
          Crear respaldo ahora
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">¿Cómo funciona?</CardTitle>
          <CardDescription className={`${font} space-y-1`}>
            <span className="block">• Cada <strong>lunes a las 6:00 a. m.</strong> se crea un respaldo automático y te llega al correo con archivos para Excel.</span>
            <span className="block">• Se guardan los últimos 12 respaldos (unos 3 meses). Los más viejos se borran solos.</span>
            <span className="block">• El archivo .json es la copia completa; guárdalo si algún día necesitas recuperar información.</span>
          </CardDescription>
        </CardHeader>
      </Card>

      {msg && <p className={`text-sm ${msg.ok ? "text-primary" : "text-destructive"} ${font}`}>{msg.text}</p>}

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : backups.length === 0 ? (
        <Card><CardContent className={`py-16 text-center text-muted-foreground ${font}`}>
          <DatabaseBackup className="h-8 w-8 mx-auto mb-3 opacity-40" />
          Aún no hay respaldos. Crea el primero con el botón de arriba.
        </CardContent></Card>
      ) : (
        <Card>
          <CardContent className="p-0 divide-y divide-border">
            {backups.map((b) => (
              <div key={b.name} className={`flex items-center gap-4 px-4 py-3 text-sm ${font}`}>
                <DatabaseBackup className="h-4 w-4 text-primary shrink-0" />
                <span className="flex-1 truncate">{b.name.replace("respaldo_", "Respaldo ").replace(".json", "").replace("_", " · ").replace(/-(\d\d)$/, ":$1")}</span>
                <span className="text-xs text-muted-foreground w-20 text-right">{kb(b.size)}</span>
                <span className="text-xs text-muted-foreground w-36 text-right hidden sm:block">{b.created_at ? fmtDate(b.created_at) : ""}</span>
                {b.url && (
                  <Button asChild size="sm" variant="outline" className="gap-2 bg-transparent">
                    <a href={b.url}><Download className="h-4 w-4" /> Descargar</a>
                  </Button>
                )}
                <Button size="icon" variant="ghost" className="text-destructive" onClick={() => remove(b)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
