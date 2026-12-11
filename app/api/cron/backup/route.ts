import { NextResponse } from "next/server"
import { createBackup } from "@/lib/backup"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

// Vercel llama esta ruta cada lunes (ver vercel.json) con "Authorization: Bearer <CRON_SECRET>"
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }
  try {
    const r = await createBackup("automatico")
    return NextResponse.json({ ok: true, ...r })
  } catch (err: any) {
    console.error("cron backup:", err)
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 })
  }
}
