import { RING_SIZE_VALUES, needsRingSize } from "./ring-sizes"

// Valida y calcula los extras de una pieza del pedido (certificado, grabado y talla).
// Se usa en el servidor para que el precio no dependa de lo que envíe el navegador.
export function lineExtras(
  raw: any,
  product: { name: string; category: string; price: number },
  settings: { certificatePrice?: number; engravingPrice?: number; engravingCategories?: string[]; engravingMaxChars?: number },
) {
  const certFee = Math.max(0, Number(settings.certificatePrice) || 0)
  const engFee = Math.max(0, Number(settings.engravingPrice) || 0)
  const engCats = settings.engravingCategories ?? []
  const maxChars = Number(settings.engravingMaxChars) || 20

  const certificate = raw?.certificate === true && certFee > 0
  const engraving =
    engFee > 0 && engCats.includes(product.category)
      ? String(raw?.engraving ?? "").replace(/[\r\n<>]/g, " ").trim().slice(0, maxChars)
      : ""
  const ringSize = needsRingSize(product.category) && RING_SIZE_VALUES.includes(String(raw?.ringSize)) ? String(raw.ringSize) : ""

  const parts = [product.name]
  if (ringSize) parts.push(`talla ${ringSize}`)
  if (certificate) parts.push("+ certificado de autenticidad")
  if (engraving) parts.push(`+ grabado "${engraving}"`)

  return {
    certificate,
    certificatePrice: certificate ? certFee : 0,
    engraving: engraving || undefined,
    engravingPrice: engraving ? engFee : 0,
    ringSize: ringSize || undefined,
    unitPrice: product.price + (certificate ? certFee : 0) + (engraving ? engFee : 0),
    name: parts.join(" · ").replace(" · +", " +").replace(/ · \+/g, " +"),
  }
}
