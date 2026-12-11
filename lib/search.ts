import type { Product } from "./types"
import { categoryLabels, categoryLabelsEn, materialLabels, materialLabelsEn } from "./data"

// Quita tildes y pasa a minúsculas para buscar "anillo" = "Anillo", "esmeralda" = "Esmeraldá"
export const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim()

/** ¿El producto coincide con todas las palabras buscadas? */
export function matchesSearch(p: Product, query: string) {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const hay = normalize(
    [
      p.name,
      p.nameEn,
      p.sku,
      p.description,
      p.descriptionEn,
      p.collection,
      categoryLabels[p.category],
      categoryLabelsEn[p.category],
      materialLabels[p.material],
      materialLabelsEn[p.material],
      p.gemOrigin,
      p.gemColor,
      p.certificateCode,
    ]
      .filter(Boolean)
      .join(" "),
  )
  return words.every((w) => hay.includes(w))
}
