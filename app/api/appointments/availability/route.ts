import { NextResponse } from "next/server"
import { availability } from "@/lib/appointments-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// GET /api/appointments/availability?date=YYYY-MM-DD (público)
export async function GET(req: Request) {
  try {
    const date = new URL(req.url).searchParams.get("date") ?? ""
    const { open, slots, settings } = await availability(date)
    return NextResponse.json({ open, slots, days: settings.apptDays, address: settings.apptAddress || settings.address })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 })
  }
}
