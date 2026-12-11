import { NextResponse } from "next/server"
import { createBackup, deleteBackup, listBackups } from "@/lib/backup"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

const fail = (e: any, status = 500) => NextResponse.json({ error: e?.message ?? String(e) }, { status })

// GET /api/backup (admin): lista de respaldos con enlace de descarga
export async function GET() {
  try {
    return NextResponse.json({ backups: await listBackups() })
  } catch (err) {
    return fail(err)
  }
}

// POST /api/backup (admin): crear un respaldo ahora
export async function POST() {
  try {
    return NextResponse.json(await createBackup("manual"))
  } catch (err) {
    console.error("backup:", err)
    return fail(err)
  }
}

// DELETE /api/backup (admin): { name }
export async function DELETE(req: Request) {
  try {
    const { name } = await req.json()
    await deleteBackup(String(name))
    return NextResponse.json({ success: true })
  } catch (err) {
    return fail(err, 400)
  }
}
