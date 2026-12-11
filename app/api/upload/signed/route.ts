import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const runtime = "nodejs"

const ALLOWED = ["video/mp4", "video/webm", "video/quicktime"]

// POST /api/upload/signed (admin): entrega una URL firmada para subir un video directo a Supabase
export async function POST(req: Request) {
  try {
    const { fileName, contentType, folder } = await req.json()
    if (!ALLOWED.includes(contentType)) return NextResponse.json({ error: "Formato de video no permitido (usa MP4)" }, { status: 400 })
    const safe = String(fileName || "video.mp4").normalize("NFD").replace(/[^\w.-]+/g, "_").slice(-80)
    const path = `${folder === "videos" ? "videos" : "videos"}/${Date.now()}_${safe}`
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase.storage.from("images").createSignedUploadUrl(path)
    if (error) throw error
    const { data: pub } = supabase.storage.from("images").getPublicUrl(path)
    return NextResponse.json({ path, token: data.token, publicUrl: pub.publicUrl })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 })
  }
}
