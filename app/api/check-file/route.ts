import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const runtime = "nodejs"

// GET /api/check-file?path=collections/123_foto.jpg -> { exists: boolean }
export async function GET(req: Request) {
  const path = new URL(req.url).searchParams.get("path")?.replace(/^\/+/, "")
  if (!path) return NextResponse.json({ error: "Falta path" }, { status: 400 })

  const slash = path.lastIndexOf("/")
  const folder = slash === -1 ? "" : path.slice(0, slash)
  const name = path.slice(slash + 1)

  const { data, error } = await getSupabaseAdmin().storage.from("images").list(folder, { search: name })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ exists: (data ?? []).some((f) => f.name === name) })
}
