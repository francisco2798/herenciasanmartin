import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// El navegador guarda un identificador anónimo (UUID) para que cada visitante cuente una sola vez
const VISITOR_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const fail = (err: any, status = 500) => NextResponse.json({ error: err?.message ?? String(err) }, { status })

async function state(productId: string, visitorId?: string | null) {
  const supabase = getSupabaseAdmin()
  const { count } = await supabase
    .from("product_likes")
    .select("id", { count: "exact", head: true })
    .eq("product_id", productId)
  let liked = false
  if (visitorId && VISITOR_RE.test(visitorId)) {
    const { data } = await supabase
      .from("product_likes")
      .select("id")
      .eq("product_id", productId)
      .eq("visitor_id", visitorId)
      .maybeSingle()
    liked = !!data
  }
  return { count: count ?? 0, liked }
}

// GET /api/likes?productId=..&visitorId=..  (público)
export async function GET(req: Request) {
  try {
    const sp = new URL(req.url).searchParams
    const productId = sp.get("productId")
    if (!productId) return fail("Falta productId", 400)
    return NextResponse.json(await state(productId, sp.get("visitorId")))
  } catch (err) {
    return fail(err)
  }
}

// POST /api/likes  { productId, visitorId, like: boolean }  (público)
export async function POST(req: Request) {
  try {
    const { productId, visitorId, like } = await req.json()
    if (!productId || !VISITOR_RE.test(String(visitorId ?? ""))) return fail("Datos inválidos", 400)
    const supabase = getSupabaseAdmin()

    const { data: exists } = await supabase.from("products").select("id").eq("id", productId).maybeSingle()
    if (!exists) return fail("Producto no encontrado", 404)

    if (like) {
      await supabase
        .from("product_likes")
        .upsert({ product_id: String(productId), visitor_id: visitorId }, { onConflict: "product_id,visitor_id", ignoreDuplicates: true })
    } else {
      await supabase.from("product_likes").delete().eq("product_id", productId).eq("visitor_id", visitorId)
    }
    return NextResponse.json(await state(String(productId), visitorId))
  } catch (err) {
    return fail(err)
  }
}
