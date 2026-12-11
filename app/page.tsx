import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { HeroSection, type HeroSlide } from "@/components/home/hero-section"
import { FeaturedProducts } from "@/components/home/featured-products"
import { CollectionsSection } from "@/components/home/collections-section"
import { ServicesSection } from "@/components/home/services-section"
import { NewsletterSection } from "@/components/home/newsletter-section"
import { getProducts } from "@/lib/products-server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  // 1) Anuncios del carrusel (Admin → Carrusel)
  let slides: HeroSlide[] = []
  try {
    const { data } = await getSupabaseAdmin()
      .from("banners")
      .select("*")
      .eq("active", true)
      .order("position")
      .order("created_at")
    const now = Date.now()
    slides = (data ?? [])
      // Anuncios programados: solo los que están dentro de sus fechas
      .filter((b: any) => (!b.starts_at || new Date(b.starts_at).getTime() <= now) && (!b.ends_at || new Date(b.ends_at).getTime() >= now))
      .map((b: any) => ({
      src: b.image,
      title: b.title ?? "",
      description: b.subtitle ?? "",
      href: b.link || undefined,
      buttonText: b.button_text || undefined,
    }))
  } catch (e) {
    console.warn("banners:", e)
  }

  // 2) Si no hay anuncios, se usan los productos destacados con foto
  const products = slides.length ? [] : await getProducts()
  if (!slides.length) slides = products
    .filter((p) => p.featured && p.images[0])
    .slice(0, 5)
    .map((p) => ({ src: p.images[0], title: p.name, description: p.description, href: `/producto/${p.id}`, titleEn: p.nameEn, descriptionEn: p.descriptionEn }))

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
