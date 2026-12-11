import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { calcShipping, ORDER_STATUSES, PAYMENT_METHODS, type OrderItem } from "@/lib/orders"
import { rowToProduct } from "@/lib/product-mapper"
import { DEFAULT_SETTINGS } from "@/lib/settings"
import { lineExtras } from "@/lib/line-extras"
import { needsRingSize } from "@/lib/ring-sizes"
import { notifyRestock } from "@/lib/restock"
import { sendNewOrderEmails, sendStatusEmail } from "@/lib/order-emails"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const fail = (err: any, status = 500) =>
  NextResponse.json({ error: err?.message ?? String(err) }, { status })

// POST /api/orders (público): el cliente confirma su pedido desde el checkout.
// Los precios se recalculan en el servidor con los datos reales de Supabase.
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const c = body.customer ?? {}
    for (const k of ["firstName", "lastName", "email", "phone", "address", "city", "state"]) {
      if (!String(c[k] ?? "").trim()) return fail(`Falta el campo ${k}`, 400)
    }
    const payment = PAYMENT_METHODS[body.paymentMethod] ? body.paymentMethod : "transfer"
    const wanted: { productId: string; quantity: number; raw: any }[] = (body.items ?? [])
      .map((i: any) => ({
        productId: String(i.productId),
        quantity: Math.max(1, Math.floor(Number(i.quantity) || 1)),
        raw: i,
      }))
      .slice(0, 50)
    if (!wanted.length) return fail("El carrito está vacío", 400)

    const supabase = getSupabaseAdmin()
    const { data: rows, error } = await supabase
      .from("products")
      .select("*")
      .in("id", wanted.map((w) => w.productId))
    if (error) throw error

    const { data: st } = await supabase.from("settings").select("data").eq("id", 1).maybeSingle()
    const settings = { ...DEFAULT_SETTINGS, ...((st?.data as object) ?? {}) }

    const items: OrderItem[] = []
    for (const w of wanted) {
      const p = rows?.find((r: any) => String(r.id) === w.productId)
      if (!p) return fail("Uno de los productos ya no está disponible. Actualiza tu carrito.", 409)
      if (!p.in_stock || Number(p.stock_quantity ?? 0) <= 0) return fail(`"${p.name}" está agotado`, 409)
      if (w.quantity > Number(p.stock_quantity)) {
        return fail(`Solo quedan ${p.stock_quantity} unidades de "${p.name}"`, 409)
      }
      // Precio vigente (con oferta si está activa)
      const current = rowToProduct(p)
      // Certificado, grabado y talla: se validan y cobran con los valores de Configuración
      const ex = lineExtras(w.raw, current, settings)
      if (needsRingSize(current.category) && !ex.ringSize) return fail(`Elige la talla del anillo "${p.name}"`, 400)
      items.push({
        productId: String(p.id),
        name: ex.name,
        sku: p.sku ?? "",
        price: ex.unitPrice,
        quantity: w.quantity,
        image: Array.isArray(p.images) ? p.images[0] : undefined,
        certificate: ex.certificate,
        certificatePrice: ex.certificatePrice,
        engraving: ex.engraving,
        engravingPrice: ex.engravingPrice,
        ringSize: ex.ringSize,
      })
    }

    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
    const shipping = calcShipping(subtotal, Number(settings.shippingCost), Number(settings.freeShippingMin))
    const orderNumber = `HSM-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`

    const clean = (v: any) => String(v ?? "").trim().slice(0, 500)
    const { data, error: insErr } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer: {
          firstName: clean(c.firstName), lastName: clean(c.lastName), email: clean(c.email), phone: clean(c.phone),
          address: clean(c.address), city: clean(c.city), state: clean(c.state), zip: clean(c.zip), notes: clean(c.notes), document: clean(c.document).slice(0, 30),
          lang: body.lang === "en" ? "en" : "es",
        },
        items,
        subtotal,
        shipping,
        total: subtotal + shipping,
        payment_method: payment,
      })
      .select("*")
      .single()
    if (insErr) throw insErr

    // Inventario automático: descontar el stock de cada pieza del pedido
    await applyStock(supabase, items, -1)
    await supabase.from("orders").update({ stock_applied: true }).eq("id", data.id)

    // El carrito ya no está "abandonado": se convirtió en pedido
    if (body.cartSession) {
      await supabase
        .from("carts")
        .update({ status: "convertido", order_number: data.order_number, updated_at: new Date().toISOString() })
        .eq("session_id", String(body.cartSession).slice(0, 80))
    }

    // Correos automáticos (si fallan, el pedido igual queda guardado)
    await sendNewOrderEmails(data).catch((e) => console.error("correo pedido:", e))

    return NextResponse.json({ orderNumber: data.order_number, total: data.total })
  } catch (err) {
    console.error("POST orders:", err)
    return fail(err)
  }
}

/**
 * Suma (+1) o resta (-1) del stock las cantidades de un pedido.
 * Al llegar a 0 la pieza queda "Agotada"; al devolver stock vuelve a estar disponible.
 */
async function applyStock(supabase: ReturnType<typeof getSupabaseAdmin>, items: OrderItem[], sign: 1 | -1) {
  for (const it of items) {
    const { data: p } = await supabase.from("products").select("stock_quantity").eq("id", it.productId).maybeSingle()
    if (!p) continue
    const qty = Math.max(0, Number(p.stock_quantity ?? 0) + sign * it.quantity)
    await supabase.from("products").update({ stock_quantity: qty, in_stock: qty > 0 }).eq("id", it.productId)
    if (sign === 1 && Number(p.stock_quantity ?? 0) <= 0 && qty > 0) await notifyRestock(supabase, it.productId)
  }
}

// GET /api/orders (admin)
export async function GET() {
  try {
    const { data, error } = await getSupabaseAdmin().from("orders").select("*").order("created_at", { ascending: false })
    if (error) throw error
    return NextResponse.json({ orders: data ?? [] })
  } catch (err) {
    return fail(err)
  }
}

// PUT /api/orders (admin): { id, status?, admin_notes? }
export async function PUT(req: Request) {
  try {
    const { id, status, admin_notes } = await req.json()
    if (!id) return fail("Falta el id", 400)
    const update: Record<string, any> = {}
    if (status) {
      if (!ORDER_STATUSES.some((s) => s.value === status)) return fail("Estado no válido", 400)
      update.status = status
    }
    if (admin_notes !== undefined) update.admin_notes = String(admin_notes).slice(0, 2000)
    const supabase = getSupabaseAdmin()
    const { data: before } = await supabase.from("orders").select("status, items, stock_applied").eq("id", id).maybeSingle()
    if (!before) return fail("Pedido no encontrado", 404)

    // Cancelar devuelve el stock; reactivar un pedido cancelado lo vuelve a descontar
    if (update.status === "cancelado" && before.stock_applied) {
      await applyStock(supabase, before.items as OrderItem[], 1)
      update.stock_applied = false
    } else if (update.status && update.status !== "cancelado" && !before.stock_applied) {
      await applyStock(supabase, before.items as OrderItem[], -1)
      update.stock_applied = true
    }

    const { data, error } = await supabase.from("orders").update(update).eq("id", id).select().single()
    if (error) throw error

    // Avisar al cliente cuando cambia el estado de su pedido
    let emailed = false
    if (update.status && update.status !== before.status) {
      emailed = await sendStatusEmail(data, update.status).catch(() => false)
    }
    return NextResponse.json({ order: data, emailed })
  } catch (err) {
    return fail(err)
  }
}

// DELETE /api/orders (admin): { id }
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    if (!id) return fail("Falta el id", 400)
    const supabase = getSupabaseAdmin()
    // Si el pedido aún tenía stock reservado, se devuelve al borrarlo
    const { data: before } = await supabase.from("orders").select("items, stock_applied").eq("id", id).maybeSingle()
    if (before?.stock_applied) await applyStock(supabase, before.items as OrderItem[], 1)
    const { error } = await supabase.from("orders").delete().eq("id", id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (err) {
    return fail(err)
  }
}
