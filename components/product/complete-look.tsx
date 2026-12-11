import { ProductCard } from "@/components/product-card"
import { getProducts } from "@/lib/products-server"
import type { Product } from "@/lib/types"
import { T } from "@/lib/preferences"

/**
 * "Completa el look": piezas de OTRA categoría que combinan con esta
 * (primero de la misma colección, luego con la misma gema). Solo piezas disponibles.
 */
export function pickLook(current: Product, all: Product[], max = 4) {
  const pool = all.filter((p) => p.id !== current.id && p.inStock && p.category !== current.category)
  const score = (p: Product) =>
    (current.collection && p.collection === current.collection ? 4 : 0) +
    (p.gemstone === current.gemstone && p.gemstone !== "sin-piedra" ? 2 : 0) +
    (p.material === current.material ? 1 : 0)
  const picked: Product[] = []
  const usedCats = new Set<string>()
  const ranked = pool.filter((p) => score(p) >= 2).sort((a, b) => score(b) - score(a))
  // Una pieza por categoría primero (anillo + aretes + collar…), luego el resto
  for (const p of ranked) if (picked.length < max && !usedCats.has(p.category)) (picked.push(p), usedCats.add(p.category))
  for (const p of ranked) if (picked.length < max && !picked.includes(p)) picked.push(p)
  return picked
}

export async function CompleteLook({ currentProduct, products }: { currentProduct: Product; products?: Product[] }) {
  const all = products ?? (await getProducts())
  const look = pickLook(currentProduct, all)
  if (look.length === 0) return null

  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-sm tracking-[0.3em] text-primary mb-2 font-[family-name:var(--font-montserrat)]">
            <T k="look.eyebrow" />
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-foreground">
            <T k="look.title" />
          </h2>
          <p className="text-muted-foreground mt-2 font-[family-name:var(--font-montserrat)]">
            <T k="look.text" />
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {look.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
