import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

// Genera un slug que no exista todavía (eterno-verdor, eterno-verdor-2, ...)
async function uniqueSlug(supabase: ReturnType<typeof getSupabaseAdmin>, name: string, excludeId?: string) {
  const base = slugify(name) || "coleccion"
  let q = supabase.from("collections").select("slug").like("slug", `${base}%`)
  if (excludeId) q = q.neq("id", excludeId)
  const { data } = await q
  const taken = new Set((data ?? []).map((r: any) => r.slug))
  if (!taken.has(base)) return base
  let n = 2
  while (taken.has(`${base}-${n}`)) n++
  return `${base}-${n}`
}

// GET /api/collections  (público)
export async function GET() {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("collections")
      .select("*")
      .order("created_at", { ascending: false })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ collections: data ?? [] })
  } catch (err: any) {
    console.error("collections GET:", err)
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 })
  }
}

// POST /api/collections  (admin) body: { name, description, season, image, file_path }
export async function POST(req: Request) {
  try {
    const b = await req.json()
    if (!b.name?.trim()) return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 })
    const supabase = getSupabaseAdmin()
    // Evitar duplicados por doble clic: si ya existe una con el mismo nombre, avisar
    const { data: same } = await supabase.from("collections").select("id").ilike("name", b.name.trim()).limit(1)
    if (same?.length) {
      return NextResponse.json({ error: `Ya existe una colección llamada "${b.name.trim()}"` }, { status: 400 })
    }
    const { data, error } = await supabase
      .from("collections")
      .insert({
        name: b.name.trim(),
        slug: await uniqueSlug(supabase, b.name),
        description: b.description ?? "",
        season: b.season ?? "",
        image: b.image || "/placeholder.svg",
        file_path: b.file_path ?? null,
      })
      .select()
      .single()
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    return NextResponse.json({ collection: data })
  } catch (err: any) {
    console.error("collections POST:", err)
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 })
  }
}

// PUT /api/collections  (admin) body: { id, name, description, season, image?, file_path? }
// Si cambia la imagen, borra la anterior del storage. Si cambia el nombre, actualiza los productos.
export async function PUT(req: Request) {
  try {
    const b = await req.json()
    if (!b.id) return NextResponse.json({ error: "Falta el id" }, { status: 400 })
    if (!b.name?.trim()) return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 })
    const supabase = getSupabaseAdmin()

    const { data: before } = await supabase.from("collections").select("*").eq("id", b.id).maybeSingle()
    if (!before) return NextResponse.json({ error: "Colección no encontrada" }, { status: 404 })

    const update: Record<string, any> = {
      name: b.name.trim(),
      slug: before.name === b.name.trim() ? before.slug : await uniqueSlug(supabase, b.name, b.id),
      description: b.description ?? before.description,
      season: b.season ?? before.season,
    }
    if (b.image) {
      update.image = b.image
      update.file_path = b.file_path ?? null
    }

    const { data, error } = await supabase.from("collections").update(update).eq("id", b.id).select().single()
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    if (b.image && before.file_path && before.file_path !== b.file_path) {
      await supabase.storage.from("images").remove([before.file_path])
    }
    if (before.name !== update.name) {
      await supabase.from("products").update({ collection: update.name }).eq("collection", before.name)
    }
    return NextResponse.json({ collection: data })
  } catch (err: any) {
    console.error("collections PUT:", err)
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 })
  }
}

// DELETE /api/collections  (admin) body: { id }  -> borra fila + imagen
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    if (!id) return NextResponse.json({ error: "Falta el id" }, { status: 400 })
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase.from("collections").delete().eq("id", id).select()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    if (!data?.length) return NextResponse.json({ error: "No se encontró la colección" }, { status: 404 })
    if (data[0].file_path) await supabase.storage.from("images").remove([data[0].file_path])
    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error("collections DELETE:", err)
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 })
  }
}
