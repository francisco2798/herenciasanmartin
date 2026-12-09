import { createClient } from "@supabase/supabase-js"

// Cliente con service role: SOLO se usa en el servidor (rutas /api y server components).
export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Faltan SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY en .env.local")
  return createClient(url, key, { auth: { persistSession: false } })
}
