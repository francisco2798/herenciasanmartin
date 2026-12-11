import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const fail = (err: any, status = 500) => NextResponse.json({ error: err?.message ?? String(err) }, { status })

const pick = (b: any) => {
  const row: Record<string, any> = {}
  for (const k of ["image", "file_path", "title", "subtitle", "button_text", "link"]) {
    if (b[k] !== undefined) row[k] = b[k] === "" ? null : String(b[k]).slice(0, 500)
  }
  if (b.position !== undefined) row.position = Number(b.position) || 0
  if (b.active !== undefined) row.active = Boolean(b.active)
  // Fechas para programar el anuncio (vacías = siempre)
  for (const k of ["starts_at", "ends_at"]) if (b[k] !== undefined) row[k] = b[k] ? new Date(b[k]).toISOString() : null
  return row
}

// GET /api/banners (público). ?all=1 incluye los inactivos (lo usa el admin)
export async function GET(req: Request) {
  try {
    const all = new URL(req.url).searchParams.get("all") === "1"
    let q = getSupabaseAdmin().from("banners").select("*").order("position").order("created_at")
    if (!all) q = q.eq("active", true)
    const { data, error } = await q
    if (error) throw error
    const now = Date.now()
    const live = (b: any) => (!b.starts_at || new Date(b.starts_at).getTime() <= now) && (!b.ends_at || new Date(b.ends_at).getTime() >= now)
    return NextResponse.json({ banners: all ? data ?? [] : (data ?? []).filter(live) })
  } catch (err) {
    return fail(err)
  }
}

// POST (admin): crear anuncio
export async function POST(req: Request) {
  try {
    const b = await req.json()
    if (!b.image) return fail("La imagen es obligatoria", 400)
    const supabase = getSupabaseAdmin()
    const { data: last } = await supabase.from("banners").select("position").order("position", { ascending: false }).limit(1)
    const row = { position: (last?.[0]?.position ?? -1) + 1, active: true, ...pick(b) }
    const { data, error } = await supabase.from("banners").insert(row).select().single()
    if (error) throw error
    return NextResponse.json({ banner: data })
  } catch (err) {
    return fail(err)
  }
}

// PUT (admin): editar un anuncio { id, ... } o reordenar { order: [id1, id2, ...] }
export async function PUT(req: Request) {
  try {
    const b = await req.json()
    const supabase = getSupabaseAdmin()

    if (Array.isArray(b.order)) {
      await Promise.all(b.order.map((id: string, i: number) => supabase.from("banners").update({ position: i }).eq("id", id)))
      return NextResponse.json({ success: true })
    }

    if (!b.id) return fail("Falta el id", 400)
    const { data: before } = await supabase.from("banners").select("file_path").eq("id", b.id).maybeSingle()
    const { data, error } = await supabase.from("banners").update(pick(b)).eq("id", b.id).select().single()
    if (error) throw error
    // Si cambió la imagen, borrar la anterior
    if (b.file_path && before?.file_path && before.file_path !== b.file_path) {
      await supabase.storage.from("images").remove([before.file_path])
    }
    return NextResponse.json({ banner: data })
  } catch (err) {
    return fail(err)
  }
}

// DELETE (admin): { id } -> borra anuncio e imagen
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    if (!id) return fail("Falta el id", 400)
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase.from("banners").delete().eq("id", id).select("file_path")
    if (error) throw error
    if (data?.[0]?.file_path) await supabase.storage.from("images").remove([data[0].file_path])
    return NextResponse.json({ success: true })
  } catch (err) {
    return fail(err)
  }
}
