import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const runtime = "nodejs"

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]
const MAX_BYTES = 8 * 1024 * 1024 // 8 MB (las fotos ya llegan comprimidas desde el navegador)
const ALLOWED_FOLDERS = ["collections", "products", "settings", "banners", "blog"]

// POST /api/upload  (FormData: file, folder?)
export async function POST(req: Request) {
  try {
    const form = await req.formData()
    const file = form.get("file") as File | null
    const folderRaw = String(form.get("folder") || "collections")
    const folder = ALLOWED_FOLDERS.includes(folderRaw) ? folderRaw : "collections"

    if (!file) return NextResponse.json({ error: "No se envió ningún archivo" }, { status: 400 })
    if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Formato no permitido" }, { status: 400 })
    if (file.size > MAX_BYTES) return NextResponse.json({ error: "La imagen supera 8 MB" }, { status: 400 })

    const safeName = file.name.normalize("NFD").replace(/[^\w.-]+/g, "_")
    const filePath = `${folder}/${Date.now()}_${safeName}`

    const supabase = getSupabaseAdmin()
    const { error } = await supabase.storage
      .from("images")
      .upload(filePath, Buffer.from(await file.arrayBuffer()), { contentType: file.type })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    const { data } = supabase.storage.from("images").getPublicUrl(filePath)
    // "url" y "publicUrl" para compatibilidad con el código existente
    return NextResponse.json({ url: data.publicUrl, publicUrl: data.publicUrl, filePath })
  } catch (err) {
    console.error("upload error", err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
