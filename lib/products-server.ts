import { getSupabaseAdmin } from "./supabase-admin"
import { rowToProduct } from "./product-mapper"
import type { Product, Collection } from "./types"

// Lee productos de Supabase. Si falla (sin conexión / sin tabla), usa los datos de ejemplo.
export async function getProducts(): Promise<Product[]> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("products")
      .select("*")
      .order("id", { ascending: false })
    if (error) throw error
    return (data ?? []).map(rowToProduct)
  } catch (e) {
    console.warn("getProducts: sin datos:", (e as any)?.message ?? e)
    return []
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  try {
    const { data, error } = await getSupabaseAdmin().from("products").select("*").eq("id", id).maybeSingle()
    if (error) throw error
    if (data) return rowToProduct(data)
  } catch (e) {
    console.warn("getProductById:", (e as any)?.message ?? e)
  }
  return null
}

export async function getCollections(): Promise<Collection[]> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("collections")
      .select("*")
      .order("id", { ascending: false })
    if (error) throw error
    return (data ?? []) as Collection[]
  } catch (e) {
    console.warn("getCollections: sin datos:", (e as any)?.message ?? e)
    return []
  }
}
