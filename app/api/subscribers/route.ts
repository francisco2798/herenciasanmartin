import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Solo admin (protegido en proxy.ts)
export async function GET() {
  try {
    const { data, error } = await getSupabaseAdmin().from("subscribers").select("*").order("created_at", { ascending: false })
    if (error) throw error
    return NextResponse.json({ subscribers: data ?? [] })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    if (!id) return NextResponse.json({ error: "Falta el id" }, { status: 400 })
    const { error } = await getSupabaseAdmin().from("subscribers").delete().eq("id", id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 })
  }
}
