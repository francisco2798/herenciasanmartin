import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { isAdminRequest } from "@/lib/admin-check"
import { getPublishedPosts, slugify } from "@/lib/posts"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const fail = (e: any, status = 500) => NextResponse.json({ error: e?.message ?? String(e) }, { status })

// GET /api/posts (público: publicados) · GET /api/posts?all=1 (admin: todos, incluso borradores)
export async function GET(req: Request) {
  try {
    if (new URL(req.url).searchParams.get("all")) {
      if (!(await isAdminRequest())) return fail("No autorizado", 401)
      const { data, error } = await getSupabaseAdmin().from("posts").select("*").order("created_at", { ascending: false })
      if (error) throw error
      return NextResponse.json({ posts: data ?? [] })
    }
    return NextResponse.json({ posts: await getPublishedPosts() })
  } catch (err) {
    return fail(err)
  }
}

function toRow(b: any) {
  const clean = (v: any, n: number) => (v == null ? null : String(v).slice(0, n) || null)
  const row: Record<string, any> = {
    title: String(b.title ?? "").trim().slice(0, 200),
    title_en: clean(b.title_en, 200),
    excerpt: clean(b.excerpt, 400),
    excerpt_en: clean(b.excerpt_en, 400),
    content: String(b.content ?? "").slice(0, 60000),
    content_en: clean(b.content_en, 60000),
    cover: clean(b.cover, 1000),
    tags: Array.isArray(b.tags) ? b.tags.map((t: any) => String(t).trim()).filter(Boolean).slice(0, 10) : [],
    published: !!b.published,
    published_at: b.published ? b.published_at || new Date().toISOString() : b.published_at || null,
    slug: slugify(b.slug || b.title || ""),
    updated_at: new Date().toISOString(),
  }
  return row
}

// POST (admin): crear artículo
export async function POST(req: Request) {
  try {
    const row = toRow(await req.json())
    if (!row.title) return fail("El título es obligatorio", 400)
    if (!row.slug) return fail("La dirección (slug) no es válida", 400)
    const { data, error } = await getSupabaseAdmin().from("posts").insert(row).select().single()
    if (error) return fail(error.code === "23505" ? "Ya existe un artículo con esa dirección. Cambia el título o la dirección." : error, 400)
    return NextResponse.json({ post: data })
  } catch (err) {
    return fail(err)
  }
}

// PUT (admin): { id, ... }
export async function PUT(req: Request) {
  try {
    const b = await req.json()
    if (!b.id) return fail("Falta el id", 400)
    const row = toRow(b)
    if (!row.title) return fail("El título es obligatorio", 400)
    const { data, error } = await getSupabaseAdmin().from("posts").update(row).eq("id", b.id).select().single()
    if (error) return fail(error.code === "23505" ? "Ya existe un artículo con esa dirección." : error, 400)
    return NextResponse.json({ post: data })
  } catch (err) {
    return fail(err)
  }
}

// DELETE (admin): { id }
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    const { error } = await getSupabaseAdmin().from("posts").delete().eq("id", id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (err) {
    return fail(err)
  }
}
