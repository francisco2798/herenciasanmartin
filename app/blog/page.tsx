import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { getPublishedPosts } from "@/lib/posts"
import { BlogList } from "./post-views"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Blog | Herencia San Martín Esmeraldas",
  description: "Historias de las minas de esmeraldas de Colombia, cómo nacen nuestras joyas, ideas de regalo y consejos de cuidado.",
}

export default async function BlogPage() {
  const posts = await getPublishedPosts()
  return (
    <main className="min-h-screen">
      <Header />
      <BlogList posts={posts} />
      <Footer />
      <WhatsAppButton />
    </main>
  )
}
