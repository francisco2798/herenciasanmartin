import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { ImageGallery } from "@/components/product/image-gallery"
import { ProductInfo } from "@/components/product/product-info"
import { RelatedProducts } from "@/components/product/related-products"
import { CompleteLook } from "@/components/product/complete-look"
import { ProductReviews } from "@/components/product/reviews"
import { getProductById, getProducts } from "@/lib/products-server"

export const dynamic = "force-dynamic"

interface ProductPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params
  const product = await getProductById(id)

  if (!product) {
    return {
      title: "Producto no encontrado | Herencia San Martín",
    }
  }

  const price = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(product.price)
  const description = `${price} · ${product.description || "Joyería con esmeraldas colombianas"}`.slice(0, 200)
  return {
    title: `${product.name} | Herencia San Martín`,
    description,
    alternates: { canonical: `/producto/${product.id}` },
    openGraph: {
      title: product.name,
      description,
      url: `/producto/${product.id}`,
      siteName: "Herencia San Martín Esmeraldas",
      type: "website",
      locale: "es_CO",
      images: product.images[0] ? [{ url: product.images[0], alt: product.name }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: product.images[0] ? [product.images[0]] : [],
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params
  const product = await getProductById(id)

  if (!product) {
    notFound()
  }
  const allProducts = await getProducts()

  return (
    <main className="min-h-screen">
      <Header />

      <section className="pt-24 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <ImageGallery images={product.images} productName={product.name} videoUrl={product.videoUrl} spinImages={product.spinImages} />
            <ProductInfo product={product} />
          </div>
        </div>
      </section>

      <CompleteLook currentProduct={product} products={allProducts} />

      <ProductReviews productId={product.id} />

      <RelatedProducts currentProduct={product} products={allProducts} />

      <Footer />
      <WhatsAppButton productName={product.name} productSku={product.sku} productPrice={product.price} />
    </main>
  )
}
