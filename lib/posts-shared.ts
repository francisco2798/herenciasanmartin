// Tipos y utilidades del blog que también usa el navegador
export type Post = {
  id: string
  created_at: string
  updated_at: string
  slug: string
  title: string
  title_en?: string | null
  excerpt?: string | null
  excerpt_en?: string | null
  content: string
  content_en?: string | null
  cover?: string | null
  tags?: string[] | null
  published: boolean
  published_at?: string | null
}

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
}

/** Minutos de lectura aproximados */
export const readingMinutes = (text: string) => Math.max(1, Math.round(text.split(/\s+/).length / 200))

