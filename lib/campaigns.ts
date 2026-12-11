import { getSupabaseAdmin } from "./supabase-admin"

type Supa = ReturnType<typeof getSupabaseAdmin>

export type Campaign = {
  id: string
  created_at?: string
  name: string
  starts_at: string
  ends_at: string
  discount_pct: number
  scope: "all" | "category" | "collection"
  scope_value?: string | null
  announcement?: string | null
  announcement_en?: string | null
  link?: string | null
  color?: string | null
  applied_count?: number
}

const overlaps = (aS?: string | null, aE?: string | null, bS?: string | null, bE?: string | null) => {
  const s1 = aS ? new Date(aS).getTime() : -Infinity
  const e1 = aE ? new Date(aE).getTime() : Infinity
  const s2 = bS ? new Date(bS).getTime() : -Infinity
  const e2 = bE ? new Date(bE).getTime() : Infinity
  return s1 <= e2 && s2 <= e1
}

/** Quita la oferta que puso la campaña en los productos */
export async function clearCampaign(supabase: Supa, id: string) {
  await supabase.from("products").update({ sale_price: null, sale_start: null, sale_end: null, sale_campaign: null }).eq("sale_campaign", id)
}

/**
 * Pone el descuento de la campaña como "oferta programada" en los productos que le corresponden.
 * Las piezas que ya tienen una oferta propia en esas mismas fechas no se tocan.
 */
export async function applyCampaign(supabase: Supa, c: Campaign) {
  await clearCampaign(supabase, c.id)
  const pct = Number(c.discount_pct) || 0
  if (pct <= 0) return { applied: 0, skipped: [] as string[] }

  let q = supabase.from("products").select("id, name, price, sale_price, sale_start, sale_end, sale_campaign, category, collection")
  if (c.scope === "category" && c.scope_value) q = q.eq("category", c.scope_value)
  if (c.scope === "collection" && c.scope_value) q = q.eq("collection", c.scope_value)
  const { data: rows, error } = await q
  if (error) throw error

  let applied = 0
  const skipped: string[] = []
  for (const p of rows ?? []) {
    const hasOwnSale = p.sale_price && !p.sale_campaign && overlaps(p.sale_start, p.sale_end, c.starts_at, c.ends_at)
    const otherCampaign = p.sale_campaign && p.sale_campaign !== c.id
    if (hasOwnSale || otherCampaign) {
      skipped.push(p.name)
      continue
    }
    // Precio con descuento, redondeado a miles
    const sale = Math.max(1000, Math.round((Number(p.price) * (1 - pct / 100)) / 1000) * 1000)
    if (sale >= Number(p.price)) continue
    await supabase
      .from("products")
      .update({ sale_price: sale, sale_start: c.starts_at, sale_end: c.ends_at, sale_campaign: c.id })
      .eq("id", p.id)
    applied++
  }
  await supabase.from("campaigns").update({ applied_count: applied }).eq("id", c.id)
  return { applied, skipped }
}
