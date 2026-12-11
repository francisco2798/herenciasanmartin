import { getSupabaseAdmin } from "./supabase-admin"
import { DEFAULT_SETTINGS } from "./settings"
import { daySlots, nowInColombia, slotMinutes } from "./appointments"

export async function getApptSettings() {
  const { data } = await getSupabaseAdmin().from("settings").select("data").eq("id", 1).maybeSingle()
  return { ...DEFAULT_SETTINGS, ...((data?.data as object) ?? {}) }
}

/** Horarios libres de una fecha */
export async function availability(date: string) {
  const s = await getApptSettings()
  const day = new Date(`${date}T12:00:00Z`).getUTCDay()
  const now = nowInColombia()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < now.date || !s.apptDays.includes(day)) {
    return { open: false, slots: [] as { time: string; available: boolean }[], settings: s }
  }
  const { data: taken } = await getSupabaseAdmin()
    .from("appointments")
    .select("time")
    .eq("date", date)
    .neq("status", "cancelada")
  const busy = new Set((taken ?? []).map((r: any) => r.time))
  const slots = daySlots(s.apptStart, s.apptEnd, Number(s.apptSlotMinutes) || 60).map((time) => ({
    time,
    // No se permiten horas ya ocupadas ni horas que ya pasaron hoy (con 1 hora de anticipación)
    available: !busy.has(time) && !(date === now.date && slotMinutes(time) < now.minutes + 60),
  }))
  return { open: true, slots, settings: s }
}

