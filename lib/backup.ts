import { getSupabaseAdmin } from "./supabase-admin"
import { adminEmail, button, layout, sendMail, siteUrl } from "./mailer"

// Respaldo de la tienda: copia todas las tablas a un archivo JSON (guardado en Supabase, bucket privado "backups")
// y envía por correo al administrador el JSON + archivos para Excel (CSV) de lo más importante.

const BUCKET = "backups"
const KEEP = 12 // se guardan los últimos 12 respaldos (≈ 3 meses si es semanal)

const TABLES = [
  "products",
  "collections",
  "orders",
  "quotes",
  "appointments",
  "subscribers",
  "reviews",
  "stock_alerts",
  "carts",
  "banners",
  "settings",
  "product_likes",
] as const

const EXCEL: [string, (typeof TABLES)[number]][] = [
  ["productos", "products"],
  ["pedidos", "orders"],
  ["cotizaciones", "quotes"],
  ["citas", "appointments"],
  ["suscriptores", "subscribers"],
  ["resenas", "reviews"],
]

function toCsv(rows: any[]) {
  if (!rows.length) return "﻿"
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))]
  const cell = (v: unknown) => {
    if (v === null || v === undefined) return ""
    const s = typeof v === "object" ? JSON.stringify(v) : String(v)
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return "﻿" + [cols.join(";"), ...rows.map((r) => cols.map((c) => cell(r[c])).join(";"))].join("\r\n")
}

async function ensureBucket(supabase: ReturnType<typeof getSupabaseAdmin>) {
  const { data } = await supabase.storage.getBucket(BUCKET)
  if (!data) await supabase.storage.createBucket(BUCKET, { public: false })
}

export async function createBackup(reason: "manual" | "automatico" = "manual") {
  const supabase = getSupabaseAdmin()
  const data: Record<string, any[]> = {}
  const counts: Record<string, number> = {}
  for (const t of TABLES) {
    const all: any[] = []
    // Se lee de 1000 en 1000 para no dejar filas por fuera
    for (let from = 0; ; from += 1000) {
      const { data: rows, error } = await supabase.from(t).select("*").range(from, from + 999)
      if (error) break // tabla que aún no existe: se omite
      all.push(...(rows ?? []))
      if (!rows || rows.length < 1000) break
    }
    data[t] = all
    counts[t] = all.length
  }

  const now = new Date()
  const bogota = new Date(now.getTime() - 5 * 3600 * 1000).toISOString() // hora de Colombia
  const stamp = bogota.slice(0, 16).replace("T", "_").replace(":", "-")
  const fileName = `respaldo_${stamp}.json`
  const json = JSON.stringify({ created_at: now.toISOString(), reason, counts, data }, null, 1)

  await ensureBucket(supabase)
  const { error: upErr } = await supabase.storage
    .from(BUCKET)
    .upload(fileName, Buffer.from(json, "utf8"), { contentType: "application/json", upsert: true })
  if (upErr) throw upErr

  // Borrar los respaldos más viejos
  const { data: files } = await supabase.storage.from(BUCKET).list("", { limit: 1000, sortBy: { column: "name", order: "desc" } })
  const old = (files ?? []).filter((f) => f.name.startsWith("respaldo_")).slice(KEEP)
  if (old.length) await supabase.storage.from(BUCKET).remove(old.map((f) => f.name))

  const day = stamp.slice(0, 10)
  const summary = EXCEL.map(([label, t]) => `<tr><td style="padding:4px 0">${label}</td><td style="text-align:right">${counts[t] ?? 0}</td></tr>`).join("")
  const emailed = await sendMail({
    to: await adminEmail(),
    subject: `Respaldo ${reason === "automatico" ? "semanal" : "manual"} de la tienda · ${day}`,
    html: layout(
      "Respaldo de la tienda",
      `<p style="font-size:14px;line-height:1.6">Adjunto encuentras la copia de seguridad de tu tienda. Los archivos <strong>.csv</strong> se abren en Excel;
       el archivo <strong>.json</strong> es la copia completa para restaurar la información si algún día hiciera falta.</p>
       <table width="100%" style="font-size:14px;margin:12px 0">${summary}</table>
       ${button(`${siteUrl()}/admin/respaldos`, "Ver todos los respaldos")}`,
    ),
    attachments: [
      { filename: fileName, content: json, contentType: "application/json" },
      ...EXCEL.map(([label, t]) => ({ filename: `${label}_${day}.csv`, content: toCsv(data[t] ?? []), contentType: "text/csv" })),
    ],
  })

  return { fileName, counts, emailed, bytes: Buffer.byteLength(json) }
}

export async function listBackups() {
  const supabase = getSupabaseAdmin()
  await ensureBucket(supabase)
  const { data: files, error } = await supabase.storage.from(BUCKET).list("", { limit: 100, sortBy: { column: "name", order: "desc" } })
  if (error) throw error
  const list = (files ?? []).filter((f) => f.name.startsWith("respaldo_"))
  const out = []
  for (const f of list) {
    const { data } = await supabase.storage.from(BUCKET).createSignedUrl(f.name, 3600, { download: f.name })
    out.push({ name: f.name, size: (f.metadata as any)?.size ?? 0, created_at: f.created_at, url: data?.signedUrl ?? null })
  }
  return out
}

export async function deleteBackup(name: string) {
  if (!/^respaldo_[\w-]+\.json$/.test(name)) throw new Error("Nombre no válido")
  const { error } = await getSupabaseAdmin().storage.from(BUCKET).remove([name])
  if (error) throw error
}
