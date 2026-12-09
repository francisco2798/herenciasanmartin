import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { HeroSection, type HeroSlide } from "@/components/home/hero-section"
import { FeaturedProducts } from "@/components/home/featured-products"
import { CollectionsSection } from "@/components/home/collections-section"
import { ServicesSection } from "@/components/home/services-section"
import { NewsletterSection } from "@/components/home/newsletter-section"
import { getProducts } from "@/lib/products-server"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  // El carrusel muestra los productos destacados del admin (con foto)
  const products = await getProducts()
  const slides: HeroSlide[] = products
    .filter((p) => p.featured && p.images[0])
    .slice(0, 5)
    .map((p) => ({ src: p.images[0], title: p.name, description: p.description, href: `/producto/${p.id}` }))

  return (
    <main className="min-h-screen">
      <Header />
      <HeroSection slides={slides} />
      <FeaturedProducts />
      <CollectionsSection />
      <ServicesSection />
      <NewsletterSection />
      <Footer />
      <WhatsAppButton />
    </main>
  )
}
