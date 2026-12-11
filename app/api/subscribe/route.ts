import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const runtime = "nodejs"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// POST /api/subscribe (público): { email, source?, lang? }
export async function POST(req: Request) {
  try {
    const b = await req.json()
    const email = String(b.email ?? "").trim().toLowerCase().slice(0, 200)
    if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Correo no válido" }, { status: 400 })
    const supabase = getSupabaseAdmin()
    const { data: existing } = await supabase.from("subscribers").select("id").eq("email", email).maybeSingle()
    if (existing) return NextResponse.json({ ok: true, existed: true })
    const { error } = await supabase.from("subscribers").insert({
      email,
      source: String(b.source ?? "web").slice(0, 50),
      lang: b.lang === "en" ? "en" : "es",
    })
    if (error) throw error
    return NextResponse.json({ ok: true, existed: false })
  } catch (err: any) {
    console.error("subscribe:", err)
    return NextResponse.json({ error: "No se pudo registrar" }, { status: 500 })
  }
}
