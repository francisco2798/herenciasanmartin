import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// GET /api/likes/stats (admin): productos ordenados por cantidad de me gusta
export async function GET() {
  try {
    const supabase = getSupabaseAdmin()
    const { data: likes, error } = await supabase.from("product_likes").select("product_id, created_at").limit(50000)
    if (error) throw error

    const since = Date.now() - 30 * 24 * 60 * 60 * 1000
    const totals = new Map<string, { total: number; last30: number }>()
    for (const l of likes ?? []) {
      const t = totals.get(l.product_id) ?? { total: 0, last30: 0 }
      t.total++
      if (new Date(l.created_at).getTime() >= since) t.last30++
      totals.set(l.product_id, t)
    }

    const ids = [...totals.keys()]
    const { data: products } = ids.length
      ? await supabase.from("products").select("id, name, sku, price, images, collection").in("id", ids)
      : { data: [] as any[] }

    const ranking = (products ?? [])
      .map((p: any) => ({
        id: String(p.id),
        name: p.name,
        sku: p.sku,
        price: Number(p.price),
        image: Array.isArray(p.images) ? p.images[0] : null,
        collection: p.collection,
        ...totals.get(String(p.id))!,
      }))
      .sort((a, b) => b.total - a.total)

    return NextResponse.json({
      totalLikes: likes?.length ?? 0,
      last30: ranking.reduce((s, r) => s + r.last30, 0),
      ranking,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 })
  }
}
