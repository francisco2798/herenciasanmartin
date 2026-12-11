import { getSupabaseAdmin } from "./supabase-admin"

export * from "./posts-shared"
import type { Post } from "./posts-shared"

export async function getPublishedPosts(): Promise<Post[]> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("posts")
      .select("*")
      .eq("published", true)
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
    if (error) throw error
    return (data ?? []) as Post[]
  } catch (e) {
    console.warn("posts:", (e as any)?.message ?? e)
    return []
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    const { data } = await getSupabaseAdmin().from("posts").select("*").eq("slug", slug).maybeSingle()
    if (!data || !data.published || (data.published_at && new Date(data.published_at) > new Date())) return null
    return data as Post
  } catch {
    return null
  }
}
