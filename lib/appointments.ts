export const APPT_STATUSES = [
  { value: "pendiente", label: "Pendiente", color: "bg-blue-100 text-blue-800" },
  { value: "confirmada", label: "Confirmada", color: "bg-emerald-100 text-emerald-800" },
  { value: "completada", label: "Completada", color: "bg-green-200 text-green-900" },
  { value: "cancelada", label: "Cancelada", color: "bg-red-100 text-red-800" },
  { value: "no-asistio", label: "No asistió", color: "bg-gray-200 text-gray-700" },
] as const

export interface Appointment {
  id: string
  created_at: string
  name: string
  email?: string
  phone: string
  date: string
  time: string
  modality: "presencial" | "videollamada"
  product_id?: string | null
  product_name?: string | null
  notes?: string | null
  lang?: string
  status: string
  admin_notes?: string | null
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + (m || 0)
}
const toHHMM = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`

/** Horarios del día según la configuración (ej. 09:00, 10:00 … hasta la hora de cierre) */
export function daySlots(start: string, end: string, minutes: number) {
  const out: string[] = []
  for (let t = toMin(start); t + minutes <= toMin(end); t += minutes) out.push(toHHMM(t))
  return out
}

/** Fecha y hora actuales en Colombia (UTC-5, sin horario de verano) */
export function nowInColombia() {
  const d = new Date(Date.now() - 5 * 3600 * 1000)
  return { date: d.toISOString().slice(0, 10), minutes: d.getUTCHours() * 60 + d.getUTCMinutes() }
}

export const slotMinutes = toMin
