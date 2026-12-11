import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { notifyRestock } from "@/lib/restock"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const fail = (e: any, status = 500) => NextResponse.json({ error: e?.message ?? String(e) }, { status })

// POST /api/stock-alerts (público): { productId, email, lang } -> "Avísame cuando vuelva"
export async function POST(req: Request) {
  try {
    const b = await req.json()
    const email = String(b.email ?? "").trim().toLowerCase().slice(0, 200)
    const productId = String(b.productId ?? "").slice(0, 50)
    if (!EMAIL_RE.test(email)) return fail("Correo no válido", 400)
    const supabase = getSupabaseAdmin()
    const { data: p } = await supabase.from("products").select("id, name").eq("id", productId).maybeSingle()
    if (!p) return fail("Producto no encontrado", 404)
    const { error } = await supabase.from("stock_alerts").upsert(
      { product_id: String(p.id), product_name: p.name, email, lang: b.lang === "en" ? "en" : "es", notified_at: null },
      { onConflict: "product_id,email" },
    )
    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("stock-alerts POST:", err)
    return fail(err)
  }
}

// GET /api/stock-alerts (admin)
export async function GET() {
  try {
    const { data, error } = await getSupabaseAdmin().from("stock_alerts").select("*").order("created_at", { ascending: false })
    if (error) throw error
    return NextResponse.json({ alerts: data ?? [] })
  } catch (err) {
    return fail(err)
  }
}

// PUT /api/stock-alerts (admin): { productId } -> reenviar avisos pendientes de esa pieza
export async function PUT(req: Request) {
  try {
    const { productId } = await req.json()
    const sent = await notifyRestock(getSupabaseAdmin(), String(productId))
    return NextResponse.json({ sent })
  } catch (err) {
    return fail(err)
  }
}

// DELETE /api/stock-alerts (admin): { id }
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    const { error } = await getSupabaseAdmin().from("stock_alerts").delete().eq("id", id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (err) {
    return fail(err)
  }
}
