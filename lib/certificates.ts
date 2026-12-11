import { getSupabaseAdmin } from "./supabase-admin"
import { rowToProduct } from "./product-mapper"

/** Busca la pieza dueña de un código de certificado (solo en el servidor) */
export async function findByCertificate(code: string) {
  const clean = decodeURIComponent(code).trim().toUpperCase()
  if (!clean) return null
  try {
    const { data } = await getSupabaseAdmin().from("products").select("*").eq("certificate_code", clean).maybeSingle()
    return data ? rowToProduct(data) : null
  } catch {
    return null
  }
}
