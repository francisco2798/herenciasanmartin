import type { Product } from "./types"

// Convierte una fila de Supabase (snake_case o camelCase) al tipo Product del frontend.
// ¿Está activa una fecha de inicio/fin? (vacías = sin límite)
export function inWindow(start?: string | null, end?: string | null, now = Date.now()) {
  if (start && now < new Date(start).getTime()) return false
  if (end && now > new Date(end).getTime()) return false
  return true
}

export function rowToProduct(r: any): Product {
  const images = Array.isArray(r.images) ? r.images.filter(Boolean) : []
  const basePrice = Number(r.price ?? 0)
  const salePrice = r.sale_price != null && r.sale_price !== "" ? Number(r.sale_price) : null
  const onSale = !!salePrice && salePrice > 0 && salePrice < basePrice && inWindow(r.sale_start, r.sale_end)
  const manualCompare = r.compare_at_price != null ? Number(r.compare_at_price) : undefined
  const showNew = !!r.is_new && inWindow(null, r.new_until)
  return {
    id: String(r.id),
    sku: r.sku ?? "",
    name: r.name ?? "",
    description: r.description ?? "",
    price: onSale ? salePrice! : basePrice,
    compareAtPrice: onSale ? basePrice : manualCompare && manualCompare > basePrice ? manualCompare : undefined,
    manualCompareAtPrice: manualCompare ?? null,
    basePrice,
    salePrice,
    saleStart: r.sale_start ?? null,
    saleEnd: r.sale_end ?? null,
    onSale,
    isNew: !!r.is_new,
    newUntil: r.new_until ?? null,
    showNew,
    gemCarats: r.gem_carats != null ? Number(r.gem_carats) : null,
    gemColor: r.gem_color ?? "",
    gemClarity: r.gem_clarity ?? "",
    gemOrigin: r.gem_origin ?? "",
    gemCut: r.gem_cut ?? "",
    gemTreatment: r.gem_treatment ?? "",
    gemDimensions: r.gem_dimensions ?? "",
    certificateCode: r.certificate_code ?? "",
    videoUrl: r.video_url ?? "",
    nameEn: r.name_en ?? "",
    descriptionEn: r.description_en ?? "",
    spinImages: Array.isArray(r.spin_images) ? r.spin_images.filter(Boolean) : [],
    tryOnImage: r.try_on_image ?? "",
    saleCampaign: r.sale_campaign ?? null,
    images,
    category: r.category ?? "anillos",
    material: r.material ?? "oro-18k",
    gemstone: r.gemstone ?? "esmeralda",
    weight: r.weight ?? "",
    collection: r.collection ?? "",
    season: r.season ?? "",
    inStock: Boolean(r.in_stock ?? r.inStock ?? false),
    stockQuantity: Number(r.stock_quantity ?? r.stockQuantity ?? 0),
    featured: Boolean(r.featured ?? false),
    createdAt: r.created_at ?? r.createdAt ?? new Date().toISOString(),
  }
}

// Convierte lo que envía el formulario del admin a columnas de la tabla products.
export function productToRow(p: Partial<Product> & Record<string, any>) {
  const row: Record<string, any> = {
    sku: p.sku,
    name: p.name,
    description: p.description,
    price: p.price !== undefined ? Number(p.price) : undefined,
    compare_at_price:
      p.compareAtPrice === undefined || p.compareAtPrice === null || (p.compareAtPrice as any) === ""
        ? null
        : Number(p.compareAtPrice),
    images: Array.isArray(p.images) ? p.images.filter(Boolean) : undefined,
    category: p.category,
    material: p.material,
    gemstone: p.gemstone,
    weight: p.weight,
    collection: p.collection,
    season: p.season,
    in_stock: p.inStock,
    stock_quantity: p.stockQuantity !== undefined ? Number(p.stockQuantity) : undefined,
    featured: p.featured,
    is_new: p.isNew,
    new_until: emptyToNull(p.newUntil),
    sale_price: p.salePrice === undefined ? undefined : p.salePrice === null || (p.salePrice as any) === "" ? null : Number(p.salePrice),
    sale_start: emptyToNull(p.saleStart),
    sale_end: emptyToNull(p.saleEnd),
    gem_carats: p.gemCarats === undefined ? undefined : p.gemCarats === null || (p.gemCarats as any) === "" ? null : Number(p.gemCarats),
    gem_color: p.gemColor,
    gem_clarity: p.gemClarity,
    gem_origin: p.gemOrigin,
    gem_cut: p.gemCut,
    gem_treatment: p.gemTreatment,
    gem_dimensions: p.gemDimensions,
    certificate_code: p.certificateCode === undefined ? undefined : String(p.certificateCode).trim().toUpperCase() || null,
    video_url: p.videoUrl === undefined ? undefined : String(p.videoUrl).trim() || null,
    name_en: p.nameEn,
    description_en: p.descriptionEn,
    spin_images: Array.isArray(p.spinImages) ? p.spinImages.filter(Boolean) : undefined,
    try_on_image: p.tryOnImage === undefined ? undefined : String(p.tryOnImage).trim() || null,
  }
  Object.keys(row).forEach((k) => row[k] === undefined && delete row[k])
  return row
}

function emptyToNull(v: any) {
  if (v === undefined) return undefined
  if (v === null || v === "") return null
  return v
}

// Código de certificado único, p. ej. HSM-2026-7K4Q9P
export function newCertificateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let s = ""
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return `HSM-${new Date().getFullYear()}-${s}`
}

// Extrae la ruta interna del bucket "images" a partir de la URL pública.
export function storagePathFromUrl(url: string): string | null {
  const marker = "/storage/v1/object/public/images/"
  const i = url.indexOf(marker)
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length))
}
