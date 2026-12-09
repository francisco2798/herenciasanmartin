import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { QUOTE_STATUSES } from "@/lib/orders"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const fail = (err: any, status = 500) => NextResponse.json({ error: err?.message ?? String(err) }, { status })

// Todo /api/quotes es solo para el admin (protegido en proxy.ts).
// Las cotizaciones nuevas las crea /api/sendQuote.
export async function GET() {
  try {
    const { data, error } = await getSupabaseAdmin().from("quotes").select("*").order("created_at", { ascending: false })
    if (error) throw error
    return NextResponse.json({ quotes: data ?? [] })
  } catch (err) {
    return fail(err)
  }
}

export async function PUT(req: Request) {
  try {
    const { id, status, admin_notes } = await req.json()
    if (!id) return fail("Falta el id", 400)
    const update: Record<string, any> = {}
    if (status) {
      if (!QUOTE_STATUSES.some((s) => s.value === status)) return fail("Estado no válido", 400)
      update.status = status
    }
    if (admin_notes !== undefined) update.admin_notes = String(admin_notes).slice(0, 2000)
    const { data, error } = await getSupabaseAdmin().from("quotes").update(update).eq("id", id).select().single()
    if (error) throw error
    return NextResponse.json({ quote: data })
  } catch (err) {
    return fail(err)
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    if (!id) return fail("Falta el id", 400)
    const { error } = await getSupabaseAdmin().from("quotes").delete().eq("id", id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (err) {
    return fail(err)
  }
}
