import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

// GET /api/collections  (público)
export async function GET() {
  const { data, error } = await getSupabaseAdmin()
    .from("collections")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ collections: data ?? [] })
}

// POST /api/collections  (admin) body: { name, description, season, image, file_path }
export async function POST(req: Request) {
  const b = await req.json()
  if (!b.name?.trim()) return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 })
  const { data, error } = await getSupabaseAdmin()
    .from("collections")
    .insert({
      name: b.name.trim(),
      slug: slugify(b.name),
      description: b.description ?? "",
      season: b.season ?? "",
      image: b.image || "/placeholder.svg",
      file_path: b.file_path ?? null,
    })
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ collection: data })
}

// PUT /api/collections  (admin) body: { id, name, description, season, image?, file_path? }
// Si cambia la imagen, borra la anterior del storage. Si cambia el nombre, actualiza los productos.
export async function PUT(req: Request) {
  const b = await req.json()
  if (!b.id) return NextResponse.json({ error: "Falta el id" }, { status: 400 })
  if (!b.name?.trim()) return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 })
  const supabase = getSupabaseAdmin()

  const { data: before } = await supabase.from("collections").select("*").eq("id", b.id).maybeSingle()
  if (!before) return NextResponse.json({ error: "Colección no encontrada" }, { status: 404 })

  const update: Record<string, any> = {
    name: b.name.trim(),
    slug: slugify(b.name),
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
}

// DELETE /api/collections  (admin) body: { id }  -> borra fila + imagen
export async function DELETE(req: Request) {
  const { id } = await req.json()
  if (!id) return NextResponse.json({ error: "Falta el id" }, { status: 400 })
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.from("collections").delete().eq("id", id).select()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!data?.length) return NextResponse.json({ error: "No se encontró la colección" }, { status: 404 })
  if (data[0].file_path) await supabase.storage.from("images").remove([data[0].file_path])
  return NextResponse.json({ success: true })
}
