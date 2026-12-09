import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { calcShipping, ORDER_STATUSES, PAYMENT_METHODS, type OrderItem } from "@/lib/orders"
import { DEFAULT_SETTINGS } from "@/lib/settings"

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
    const wanted: { productId: string; quantity: number }[] = (body.items ?? [])
      .map((i: any) => ({ productId: String(i.productId), quantity: Math.max(1, Math.floor(Number(i.quantity) || 1)) }))
      .slice(0, 50)
    if (!wanted.length) return fail("El carrito está vacío", 400)

    const supabase = getSupabaseAdmin()
    const { data: rows, error } = await supabase
      .from("products")
      .select("id, name, sku, price, images, in_stock, stock_quantity")
      .in("id", wanted.map((w) => w.productId))
    if (error) throw error

    const items: OrderItem[] = []
    for (const w of wanted) {
      const p = rows?.find((r: any) => String(r.id) === w.productId)
      if (!p) return fail("Uno de los productos ya no está disponible. Actualiza tu carrito.", 409)
      if (!p.in_stock) return fail(`"${p.name}" está agotado`, 409)
      items.push({
        productId: String(p.id),
        name: p.name,
        sku: p.sku ?? "",
        price: Number(p.price),
        quantity: w.quantity,
        image: Array.isArray(p.images) ? p.images[0] : undefined,
      })
    }

    const { data: st } = await supabase.from("settings").select("data").eq("id", 1).maybeSingle()
    const settings = { ...DEFAULT_SETTINGS, ...((st?.data as object) ?? {}) }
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
          address: clean(c.address), city: clean(c.city), state: clean(c.state), zip: clean(c.zip), notes: clean(c.notes),
        },
        items,
        subtotal,
        shipping,
        total: subtotal + shipping,
        payment_method: payment,
      })
      .select("order_number, total")
      .single()
    if (insErr) throw insErr

    return NextResponse.json({ orderNumber: data.order_number, total: data.total })
  } catch (err) {
    console.error("POST orders:", err)
    return fail(err)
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
    const { data, error } = await getSupabaseAdmin().from("orders").update(update).eq("id", id).select().single()
    if (error) throw error
    return NextResponse.json({ order: data })
  } catch (err) {
    return fail(err)
  }
}

// DELETE /api/orders (admin): { id }
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    if (!id) return fail("Falta el id", 400)
    const { error } = await getSupabaseAdmin().from("orders").delete().eq("id", id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (err) {
    return fail(err)
  }
}
