import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { DEFAULT_SETTINGS, type StoreSettings } from "@/lib/settings"
import { SOCIAL_NETWORKS, socialUrl } from "@/lib/social"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// La configuración vive en una sola fila (id = 1) de la tabla "settings", columna jsonb "data".
export async function GET() {
  try {
    const { data, error } = await getSupabaseAdmin().from("settings").select("data").eq("id", 1).maybeSingle()
    if (error) throw error
    return NextResponse.json({ settings: { ...DEFAULT_SETTINGS, ...((data?.data as object) ?? {}) } })
  } catch (err: any) {
    console.error("GET settings:", err)
    return NextResponse.json({ settings: DEFAULT_SETTINGS, warning: err.message })
  }
}

export async function PUT(req: Request) {
  try {
    const body = (await req.json()) as Partial<StoreSettings>
    const settings: StoreSettings = {
      ...DEFAULT_SETTINGS,
      ...body,
      shippingCost: Number(body.shippingCost ?? DEFAULT_SETTINGS.shippingCost),
      freeShippingMin: Number(body.freeShippingMin ?? DEFAULT_SETTINGS.freeShippingMin),
      whatsapp: String(body.whatsapp ?? "").replace(/\D/g, ""),
      invoiceTaxRate: Math.min(100, Math.max(0, Number(body.invoiceTaxRate ?? 0) || 0)),
      maintenanceMode: Boolean(body.maintenanceMode),
      engravingPrice: Math.max(0, Number(body.engravingPrice ?? DEFAULT_SETTINGS.engravingPrice) || 0),
      engravingMaxChars: Math.min(60, Math.max(1, Number(body.engravingMaxChars ?? 20) || 20)),
      engravingCategories: Array.isArray(body.engravingCategories) ? body.engravingCategories.map(String) : DEFAULT_SETTINGS.engravingCategories,
      certificatePrice: Math.max(0, Number(body.certificatePrice ?? DEFAULT_SETTINGS.certificatePrice) || 0),
      usdRate: Math.max(1, Number(body.usdRate ?? DEFAULT_SETTINGS.usdRate) || DEFAULT_SETTINGS.usdRate),
      apptSlotMinutes: Math.min(240, Math.max(15, Number(body.apptSlotMinutes ?? 60) || 60)),
      apptDays: Array.isArray(body.apptDays) ? body.apptDays.map(Number).filter((d) => d >= 0 && d <= 6) : DEFAULT_SETTINGS.apptDays,
    }
    for (const n of SOCIAL_NETWORKS) {
      ;(settings as any)[n.key] = socialUrl(n.key, (body as any)[n.key]) ?? ""
    }
    const { error } = await getSupabaseAdmin()
      .from("settings")
      .upsert({ id: 1, data: settings, updated_at: new Date().toISOString() })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ settings })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? String(err) }, { status: 500 })
  }
}
