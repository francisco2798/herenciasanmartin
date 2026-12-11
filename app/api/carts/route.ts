import { NextResponse } from "next/server"
import { DEFAULT_SETTINGS } from "@/lib/settings"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { rowToProduct } from "@/lib/product-mapper"
import { lineExtras } from "@/lib/line-extras"
import { button, esc, itemsTable, layout, money, sendMail, siteUrl } from "@/lib/mailer"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const fail = (e: any, status = 500) => NextResponse.json({ error: e?.message ?? String(e) }, { status })
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// POST /api/carts (público): el checkout guarda el carrito en cuanto el cliente escribe su correo o teléfono.
// Si no termina la compra, aparece en Admin → Carritos para contactarlo.
export async function POST(req: Request) {
  try {
    const b = await req.json()
    const sessionId = String(b.sessionId ?? "").slice(0, 80)
    const clean = (v: any, n = 200) => String(v ?? "").trim().slice(0, n)
    const email = clean(b.email).toLowerCase()
    const phone = clean(b.phone, 40)
    if (!sessionId || (!EMAIL_RE.test(email) && phone.replace(/\D/g, "").length < 7)) return NextResponse.json({ ok: false })

    const wanted = (b.items ?? [])
      .map((i: any) => ({ productId: String(i.productId), quantity: Math.max(1, Math.floor(Number(i.quantity) || 1)), raw: i }))
      .slice(0, 50) as { productId: string; quantity: number; raw: any }[]
    if (!wanted.length) return NextResponse.json({ ok: false })

    const supabase = getSupabaseAdmin()
    const { data: existing } = await supabase.from("carts").select("status").eq("session_id", sessionId).maybeSingle()
    if (existing && existing.status === "convertido") return NextResponse.json({ ok: true })

    const { data: rows } = await supabase.from("products").select("*").in("id", wanted.map((w) => w.productId))
    const { data: st } = await supabase.from("settings").select("data").eq("id", 1).maybeSingle()
    const settings = { ...DEFAULT_SETTINGS, ...((st?.data as object) ?? {}) }
    const items = wanted
      .map((w) => {
        const r = rows?.find((x: any) => String(x.id) === w.productId)
        if (!r) return null
        const p = rowToProduct(r)
        const ex = lineExtras(w.raw, p, settings)
        return { productId: p.id, name: ex.name, sku: p.sku, price: ex.unitPrice, quantity: w.quantity, image: p.images[0] }
      })
      .filter(Boolean) as any[]
    const total = items.reduce((s, i) => s + i.price * i.quantity, 0)

    const { error } = await supabase.from("carts").upsert(
      {
        session_id: sessionId,
        name: clean(b.name, 120) || null,
        email: EMAIL_RE.test(email) ? email : null,
        phone: phone || null,
        lang: b.lang === "en" ? "en" : "es",
        items,
        total,
        updated_at: new Date().toISOString(),
        ...(existing ? {} : { status: "abierto" }),
      },
      { onConflict: "session_id" },
    )
    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("POST carts:", err)
    return fail(err)
  }
}

// GET /api/carts (admin)
export async function GET() {
  try {
    const { data, error } = await getSupabaseAdmin().from("carts").select("*").order("updated_at", { ascending: false }).limit(500)
    if (error) throw error
    return NextResponse.json({ carts: data ?? [] })
  } catch (err) {
    return fail(err)
  }
}

// PUT /api/carts (admin): { id, status } o { id, action: "remind" } -> correo recordatorio al cliente
export async function PUT(req: Request) {
  try {
    const { id, status, action } = await req.json()
    const supabase = getSupabaseAdmin()
    if (action === "remind") {
      const { data: c } = await supabase.from("carts").select("*").eq("id", id).maybeSingle()
      if (!c?.email) return fail("Este carrito no tiene correo", 400)
      const en = c.lang === "en"
      const body = `
        <p style="font-size:15px">${en ? "Hi" : "Hola"}${c.name ? ` ${esc(String(c.name).split(" ")[0])}` : ""},</p>
        <p style="font-size:15px;line-height:1.6">${
          en
            ? "We noticed you left these pieces in your cart. They are unique pieces and we would love to help you complete your purchase or answer any questions."
            : "Vimos que dejaste estas piezas en tu carrito. Son piezas únicas y con gusto te ayudamos a terminar tu compra o resolvemos cualquier duda."
        }</p>
        ${itemsTable(c.items ?? [], en ? "en" : "es")}
        <p style="text-align:right;font-weight:bold;font-size:16px">Total: ${money(c.total)}</p>
        ${button(`${siteUrl()}/carrito`, en ? "Complete my purchase" : "Terminar mi compra")}`
      const ok = await sendMail({
        to: c.email,
        subject: en ? "Your pieces are waiting for you · Herencia San Martín" : "Tus joyas te esperan · Herencia San Martín",
        html: layout(en ? "Your cart is waiting" : "Tu carrito te espera", body, en ? "en" : "es"),
      })
      if (!ok) return fail("No se pudo enviar el correo. Revisa EMAIL_USER y EMAIL_PASS.", 500)
      const { data } = await supabase
        .from("carts")
        .update({ reminded_at: new Date().toISOString(), status: "contactado" })
        .eq("id", id)
        .select()
        .single()
      return NextResponse.json({ cart: data })
    }
    if (!["abierto", "contactado", "descartado", "convertido"].includes(status)) return fail("Estado no válido", 400)
    const { data, error } = await supabase.from("carts").update({ status }).eq("id", id).select().single()
    if (error) throw error
    return NextResponse.json({ cart: data })
  } catch (err) {
    return fail(err)
  }
}

// DELETE /api/carts (admin): { id }
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    const { error } = await getSupabaseAdmin().from("carts").delete().eq("id", id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (err) {
    return fail(err)
  }
}
