import type { Product } from "./types"

// Convierte una fila de Supabase (snake_case o camelCase) al tipo Product del frontend.
export function rowToProduct(r: any): Product {
  const images = Array.isArray(r.images) ? r.images.filter(Boolean) : []
  return {
    id: String(r.id),
    sku: r.sku ?? "",
    name: r.name ?? "",
    description: r.description ?? "",
    price: Number(r.price ?? 0),
    compareAtPrice: r.compare_at_price ?? r.compareAtPrice ?? undefined,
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
  }
  Object.keys(row).forEach((k) => row[k] === undefined && delete row[k])
  return row
}

// Extrae la ruta interna del bucket "images" a partir de la URL pública.
export function storagePathFromUrl(url: string): string | null {
  const marker = "/storage/v1/object/public/images/"
  const i = url.indexOf(marker)
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length))
}
