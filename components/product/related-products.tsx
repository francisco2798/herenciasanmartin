import { ProductCard } from "@/components/product-card"
import { getProducts } from "@/lib/products-server"
import type { Product } from "@/lib/types"
import { T } from "@/lib/preferences"
import { pickLook } from "@/components/product/complete-look"

interface RelatedProductsProps {
  currentProduct: Product
}

export async function RelatedProducts({ currentProduct, products: given }: RelatedProductsProps & { products?: Product[] }) {
  const products = given ?? (await getProducts())
  // No repetir las piezas que ya salen en "Completa el look"
  const inLook = new Set(pickLook(currentProduct, products).map((p) => p.id))
  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== currentProduct.id &&
        !inLook.has(p.id) &&
        (p.category === currentProduct.category || p.collection === currentProduct.collection),
    )
    .slice(0, 4)

  if (relatedProducts.length === 0) return null

  return (
    <section className="py-16 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-semibold text-foreground mb-8 text-center">
          <T k="related.title" />
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {relatedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
