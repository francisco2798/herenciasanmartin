import { NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { APPT_STATUSES } from "@/lib/appointments"
import { availability } from "@/lib/appointments-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const fail = (err: any, status = 500) => NextResponse.json({ error: err?.message ?? String(err) }, { status })
const clean = (v: any, n = 300) => String(v ?? "").trim().slice(0, n)

// POST /api/appointments (público): agendar una cita
export async function POST(req: Request) {
  try {
    const b = await req.json()
    const name = clean(b.name), phone = clean(b.phone, 40), email = clean(b.email, 200)
    const date = clean(b.date, 10), time = clean(b.time, 5)
    const modality = b.modality === "videollamada" ? "videollamada" : "presencial"
    if (!name || !phone) return fail("Escribe tu nombre y teléfono", 400)

    const { open, slots } = await availability(date)
    const slot = slots.find((s) => s.time === time)
    if (!open || !slot) return fail("Ese día u hora no está disponible", 400)
    if (!slot.available) return fail("Esa hora acaba de ser reservada. Elige otra, por favor.", 409)

    const supabase = getSupabaseAdmin()
    let productName: string | null = null
    if (b.productId) {
      const { data: p } = await supabase.from("products").select("name, sku").eq("id", b.productId).maybeSingle()
      if (p) productName = `${p.name} (${p.sku})`
    }

    const { data, error } = await supabase
      .from("appointments")
      .insert({
        name, phone, email: email || null, date, time, modality,
        product_id: b.productId ? clean(b.productId) : null,
        product_name: productName,
        notes: clean(b.notes, 1000) || null,
        lang: b.lang === "en" ? "en" : "es",
      })
      .select("id, date, time, modality")
      .single()
    if (error) throw error

    // Aviso por correo (si está configurado); la cita queda guardada aunque falle
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS && process.env.EMAIL_TO) {
      try {
        await nodemailer
          .createTransport({ service: "gmail", auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } })
          .sendMail({
            from: `"Citas Web" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_TO,
            replyTo: email || undefined,
            subject: `Nueva cita: ${name} - ${date} ${time}`,
            text: `${name}\nTel: ${phone}\nCorreo: ${email || "-"}\nFecha: ${date} ${time}\nModalidad: ${modality}\nPieza: ${productName || "-"}\nNotas: ${clean(b.notes, 1000) || "-"}`,
          })
      } catch (e) {
        console.error("Cita guardada, falló el correo:", e)
      }
    }
    return NextResponse.json({ appointment: data })
  } catch (err) {
    console.error("POST appointments:", err)
    return fail(err)
  }
}

// GET /api/appointments (admin)
export async function GET() {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("appointments")
      .select("*")
      .order("date", { ascending: false })
      .order("time", { ascending: true })
    if (error) throw error
    return NextResponse.json({ appointments: data ?? [] })
  } catch (err) {
    return fail(err)
  }
}

// PUT /api/appointments (admin): { id, status?, admin_notes? }
export async function PUT(req: Request) {
  try {
    const { id, status, admin_notes } = await req.json()
    if (!id) return fail("Falta el id", 400)
    const update: Record<string, any> = {}
    if (status) {
      if (!APPT_STATUSES.some((s) => s.value === status)) return fail("Estado no válido", 400)
      update.status = status
    }
    if (admin_notes !== undefined) update.admin_notes = String(admin_notes).slice(0, 2000)
    const { data, error } = await getSupabaseAdmin().from("appointments").update(update).eq("id", id).select().single()
    if (error) throw error
    return NextResponse.json({ appointment: data })
  } catch (err) {
    return fail(err)
  }
}

// DELETE /api/appointments (admin): { id }
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    if (!id) return fail("Falta el id", 400)
    const { error } = await getSupabaseAdmin().from("appointments").delete().eq("id", id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (err) {
    return fail(err)
  }
}
