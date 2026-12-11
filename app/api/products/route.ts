import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { rowToProduct, productToRow, storagePathFromUrl, newCertificateCode } from "@/lib/product-mapper"
import { notifyRestock } from "@/lib/restock"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// GET /api/products          -> todos
// GET /api/products?id=123   -> uno
export async function GET(req: Request) {
  try {
    const supabase = getSupabaseAdmin()
    const id = new URL(req.url).searchParams.get("id")
    if (id) {
      const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle()
      if (error) throw error
      if (!data) return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 })
      return NextResponse.json({ product: rowToProduct(data) })
    }
    const { data, error } = await supabase.from("products").select("*").order("id", { ascending: false })
    if (error) throw error
    return NextResponse.json({ products: (data ?? []).map(rowToProduct) })
  } catch (err: any) {
    console.error("GET products:", err)
    return NextResponse.json({ error: err.message ?? String(err) }, { status: 500 })
  }
}

const dupMessage = (m: string) =>
  m.includes("certificate") ? "Ese código de certificado ya está asignado a otra pieza" : "Ya existe un producto con ese SKU"

function validate(body: any): string | null {
  if (!body.name?.trim()) return "El nombre es obligatorio"
  if (!body.sku?.trim()) return "El SKU es obligatorio"
  if (!body.category) return "La categoría es obligatoria"
  if (!body.material) return "El material es obligatorio"
  if (body.price === undefined || body.price === "" || Number(body.price) < 0) return "El precio no es válido"
  if (body.salePrice != null && body.salePrice !== "" && Number(body.salePrice) >= Number(body.price))
    return "El precio de oferta debe ser menor que el precio normal"
  if (body.saleStart && body.saleEnd && new Date(body.saleEnd) <= new Date(body.saleStart))
    return "La fecha final de la oferta debe ser posterior a la inicial"
  return null
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const invalid = validate(body)
    if (invalid) return NextResponse.json({ error: invalid }, { status: 400 })

    // Todo producto nuevo recibe su código de certificado si no trae uno
    const row = productToRow(body)
    if (!row.certificate_code) row.certificate_code = newCertificateCode()
    const { data, error } = await getSupabaseAdmin().from("products").insert(row).select().single()
    if (error) {
      const msg = error.code === "23505" ? dupMessage(error.message) : error.message
      return NextResponse.json({ error: msg }, { status: 400 })
    }
    return NextResponse.json({ product: rowToProduct(data) })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? String(err) }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json()
    if (!body.id) return NextResponse.json({ error: "Falta el id" }, { status: 400 })
    const invalid = validate(body)
    if (invalid) return NextResponse.json({ error: invalid }, { status: 400 })

    const supabase = getSupabaseAdmin()
    // Imágenes que se quitaron en la edición -> borrarlas del storage
    const { data: before } = await supabase.from("products").select("images, in_stock, stock_quantity").eq("id", body.id).maybeSingle()

    const { data, error } = await supabase
      .from("products")
      .update(productToRow(body))
      .eq("id", body.id)
      .select()
      .single()
    if (error) {
      const msg = error.code === "23505" ? dupMessage(error.message) : error.message
      return NextResponse.json({ error: msg }, { status: 400 })
    }

    const removed = ((before?.images as string[]) ?? []).filter((u) => !(body.images ?? []).includes(u))
    const paths = removed.map(storagePathFromUrl).filter(Boolean) as string[]
    if (paths.length) await supabase.storage.from("images").remove(paths)

    // Si la pieza estaba agotada y ahora tiene stock, avisar a quienes pidieron "Avísame"
    const wasOut = !before?.in_stock || Number(before?.stock_quantity ?? 0) <= 0
    if (wasOut && data.in_stock && Number(data.stock_quantity ?? 0) > 0) await notifyRestock(supabase, String(data.id))

    return NextResponse.json({ product: rowToProduct(data) })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? String(err) }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    if (!id) return NextResponse.json({ error: "Falta el id" }, { status: 400 })
    const supabase = getSupabaseAdmin()

    const { data, error } = await supabase.from("products").delete().eq("id", id).select("images")
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    if (!data?.length) return NextResponse.json({ error: "No se encontró el producto" }, { status: 404 })

    // Borrar también sus imágenes del bucket
    const paths = ((data[0].images as string[]) ?? []).map(storagePathFromUrl).filter(Boolean) as string[]
    if (paths.length) await supabase.storage.from("images").remove(paths)

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? String(err) }, { status: 500 })
  }
}
