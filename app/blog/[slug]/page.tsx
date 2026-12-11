import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { getPostBySlug, getPublishedPosts } from "@/lib/posts"
import { PostView } from "../post-views"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPostBySlug((await params).slug)
  if (!post) return { title: "Artículo no encontrado | Herencia San Martín" }
  const description = (post.excerpt || post.content.replace(/[#*>\[\]()!-]/g, "")).slice(0, 180)
  return {
    title: `${post.title} | Herencia San Martín Esmeraldas`,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description,
      type: "article",
      url: `/blog/${post.slug}`,
      publishedTime: post.published_at ?? undefined,
      images: post.cover ? [{ url: post.cover }] : [],
    },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getPostBySlug((await params).slug)
  if (!post) notFound()
  const related = (await getPublishedPosts()).filter((p) => p.id !== post.id).slice(0, 3)
  return (
    <main className="min-h-screen">
      <Header />
      <PostView post={post} related={related} />
      <Footer />
      <WhatsAppButton />
    </main>
  )
}
