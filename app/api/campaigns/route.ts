import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { isAdminRequest } from "@/lib/admin-check"
import { applyCampaign, clearCampaign } from "@/lib/campaigns"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const fail = (e: any, status = 500) => NextResponse.json({ error: e?.message ?? String(e) }, { status })

// GET /api/campaigns          (público): mensaje de la campaña activa para la barra superior
// GET /api/campaigns?all=1    (admin): todas
export async function GET(req: Request) {
  try {
    const supabase = getSupabaseAdmin()
    if (new URL(req.url).searchParams.get("all")) {
      if (!(await isAdminRequest())) return fail("No autorizado", 401)
      const { data, error } = await supabase.from("campaigns").select("*").order("starts_at", { ascending: false })
      if (error) throw error
      return NextResponse.json({ campaigns: data ?? [] })
    }
    const now = new Date().toISOString()
    const { data } = await supabase
      .from("campaigns")
      .select("id, name, announcement, announcement_en, link, color, ends_at")
      .lte("starts_at", now)
      .gte("ends_at", now)
      .not("announcement", "is", null)
      .order("starts_at", { ascending: false })
      .limit(1)
    return NextResponse.json({ active: data?.[0] ?? null })
  } catch (err) {
    return NextResponse.json({ active: null, warning: String((err as any)?.message ?? err) })
  }
}

function toRow(b: any) {
  const pct = Math.min(90, Math.max(0, Number(b.discount_pct) || 0))
  const scope = ["all", "category", "collection"].includes(b.scope) ? b.scope : "all"
  const txt = (v: any, n = 300) => (v == null || String(v).trim() === "" ? null : String(v).trim().slice(0, n))
  return {
    name: String(b.name ?? "").trim().slice(0, 120),
    starts_at: b.starts_at ? new Date(b.starts_at).toISOString() : null,
    ends_at: b.ends_at ? new Date(b.ends_at).toISOString() : null,
    discount_pct: pct,
    scope,
    scope_value: scope === "all" ? null : txt(b.scope_value, 120),
    announcement: txt(b.announcement),
    announcement_en: txt(b.announcement_en),
    link: txt(b.link, 300),
    color: ["primary", "gold", "red", "dark"].includes(b.color) ? b.color : "primary",
  }
}

function validate(r: ReturnType<typeof toRow>) {
  if (!r.name) return "Ponle un nombre a la campaña"
  if (!r.starts_at || !r.ends_at) return "Elige las fechas de inicio y fin"
  if (new Date(r.ends_at) <= new Date(r.starts_at)) return "La fecha final debe ser posterior a la inicial"
  if (r.scope !== "all" && !r.scope_value) return "Elige la categoría o colección"
  return null
}

// POST (admin): crear campaña y aplicar el descuento a las piezas
export async function POST(req: Request) {
  try {
    const row = toRow(await req.json())
    const bad = validate(row)
    if (bad) return fail(bad, 400)
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase.from("campaigns").insert(row).select().single()
    if (error) throw error
    const result = await applyCampaign(supabase, data)
    return NextResponse.json({ campaign: { ...data, applied_count: result.applied }, ...result })
  } catch (err) {
    return fail(err)
  }
}

// PUT (admin): { id, ... } -> actualiza y vuelve a aplicar
export async function PUT(req: Request) {
  try {
    const b = await req.json()
    if (!b.id) return fail("Falta el id", 400)
    const row = toRow(b)
    const bad = validate(row)
    if (bad) return fail(bad, 400)
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase.from("campaigns").update(row).eq("id", b.id).select().single()
    if (error) throw error
    const result = await applyCampaign(supabase, data)
    return NextResponse.json({ campaign: { ...data, applied_count: result.applied }, ...result })
  } catch (err) {
    return fail(err)
  }
}

// DELETE (admin): { id } -> quita los descuentos que puso y borra la campaña
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    const supabase = getSupabaseAdmin()
    await clearCampaign(supabase, id)
    const { error } = await supabase.from("campaigns").delete().eq("id", id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (err) {
    return fail(err)
  }
}
