import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { isAdminRequest } from "@/lib/admin-check"
import { adminEmail, button, esc, layout, sendMail, siteUrl } from "@/lib/mailer"
import { storagePathFromUrl } from "@/lib/product-mapper"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"]
const fail = (e: any, status = 500) => NextResponse.json({ error: e?.message ?? String(e) }, { status })

// GET /api/reviews?productId=1 (público): reseñas aprobadas + promedio
// GET /api/reviews?all=1       (admin): todas las reseñas
export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const supabase = getSupabaseAdmin()
    if (url.searchParams.get("all")) {
      if (!(await isAdminRequest())) return fail("No autorizado", 401)
      const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false })
      if (error) throw error
      return NextResponse.json({ reviews: data ?? [] })
    }
    const productId = url.searchParams.get("productId")
    if (!productId) return fail("Falta productId", 400)
    const { data, error } = await supabase
      .from("reviews")
      .select("id, created_at, name, city, rating, comment, photo_url, reply")
      .eq("product_id", productId)
      .eq("status", "aprobada")
      .order("created_at", { ascending: false })
    if (error) throw error
    const reviews = data ?? []
    const average = reviews.length ? reviews.reduce((s, r) => s + Number(r.rating), 0) / reviews.length : 0
    return NextResponse.json({ reviews, average, count: reviews.length })
  } catch (err) {
    console.error("GET reviews:", err)
    return fail(err)
  }
}

// POST /api/reviews (público, FormData): productId, name, email, city, rating, comment, photo?
// Queda "pendiente" hasta que el administrador la apruebe.
export async function POST(req: Request) {
  try {
    const f = await req.formData()
    const clean = (k: string, n = 200) => String(f.get(k) ?? "").trim().slice(0, n)
    if (clean("website")) return NextResponse.json({ ok: true }) // trampa para robots
    const productId = clean("productId", 50)
    const name = clean("name", 80)
    const email = clean("email").toLowerCase()
    const comment = clean("comment", 1500)
    const rating = Math.round(Number(f.get("rating")))
    if (!name || !comment) return fail("Escribe tu nombre y tu opinión", 400)
    if (comment.length < 10) return fail("Cuéntanos un poco más (mínimo 10 caracteres)", 400)
    if (!(rating >= 1 && rating <= 5)) return fail("Elige de 1 a 5 estrellas", 400)
    if (email && !EMAIL_RE.test(email)) return fail("Correo no válido", 400)

    const supabase = getSupabaseAdmin()
    const { data: p } = await supabase.from("products").select("id, name").eq("id", productId).maybeSingle()
    if (!p) return fail("Producto no encontrado", 404)

    let photo_url: string | null = null
    const photo = f.get("photo")
    if (photo && typeof photo !== "string" && photo.size > 0) {
      if (!PHOTO_TYPES.includes(photo.type)) return fail("La foto debe ser JPG, PNG o WEBP", 400)
      if (photo.size > 5 * 1024 * 1024) return fail("La foto supera 5 MB", 400)
      const ext = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg"
      const path = `reviews/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`
      const { error: upErr } = await supabase.storage
        .from("images")
        .upload(path, Buffer.from(await photo.arrayBuffer()), { contentType: photo.type })
      if (upErr) throw upErr
      photo_url = supabase.storage.from("images").getPublicUrl(path).data.publicUrl
    }

    const { error } = await supabase.from("reviews").insert({
      product_id: String(p.id),
      product_name: p.name,
      name,
      email: email || null,
      city: clean("city", 80) || null,
      rating,
      comment,
      photo_url,
    })
    if (error) throw error

    await sendMail({
      to: await adminEmail(),
      subject: `Nueva reseña (${"★".repeat(rating)}) para ${p.name}`,
      html: layout(
        "Nueva reseña por aprobar",
        `<p><strong>${esc(name)}</strong> calificó <strong>${esc(p.name)}</strong> con ${"★".repeat(rating)}${"☆".repeat(5 - rating)}</p>
         <p style="background:#faf7f2;padding:12px;border-left:3px solid #d8b45a">${esc(comment).replace(/\n/g, "<br/>")}</p>
         ${photo_url ? `<img src="${esc(photo_url)}" width="240"/>` : ""}
         ${button(`${siteUrl()}/admin/resenas`, "Aprobar o rechazar")}`,
      ),
    })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("POST reviews:", err)
    return fail(err)
  }
}

// PUT /api/reviews (admin): { id, status?, reply? }
export async function PUT(req: Request) {
  try {
    const { id, status, reply } = await req.json()
    const update: Record<string, any> = {}
    if (status) {
      if (!["pendiente", "aprobada", "rechazada"].includes(status)) return fail("Estado no válido", 400)
      update.status = status
    }
    if (reply !== undefined) update.reply = String(reply).trim().slice(0, 1000) || null
    const { data, error } = await getSupabaseAdmin().from("reviews").update(update).eq("id", id).select().single()
    if (error) throw error
    return NextResponse.json({ review: data })
  } catch (err) {
    return fail(err)
  }
}

// DELETE /api/reviews (admin): { id }
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase.from("reviews").delete().eq("id", id).select("photo_url")
    if (error) throw error
    const path = data?.[0]?.photo_url ? storagePathFromUrl(data[0].photo_url) : null
    if (path) await supabase.storage.from("images").remove([path])
    return NextResponse.json({ success: true })
  } catch (err) {
    return fail(err)
  }
}
