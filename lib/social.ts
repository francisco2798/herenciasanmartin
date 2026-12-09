// Redes sociales configurables desde Admin → Configuración → Redes sociales
export const SOCIAL_NETWORKS = [
  { key: "instagram", label: "Instagram", base: "https://instagram.com/", placeholder: "https://instagram.com/tu_cuenta o @tu_cuenta" },
  { key: "facebook", label: "Facebook", base: "https://facebook.com/", placeholder: "https://facebook.com/tu_pagina" },
  { key: "tiktok", label: "TikTok", base: "https://tiktok.com/@", placeholder: "https://tiktok.com/@tu_cuenta o @tu_cuenta" },
  { key: "youtube", label: "YouTube", base: "https://youtube.com/@", placeholder: "https://youtube.com/@tu_canal" },
  { key: "x", label: "X (Twitter)", base: "https://x.com/", placeholder: "https://x.com/tu_cuenta" },
  { key: "pinterest", label: "Pinterest", base: "https://pinterest.com/", placeholder: "https://pinterest.com/tu_cuenta" },
  { key: "linkedin", label: "LinkedIn", base: "https://linkedin.com/company/", placeholder: "https://linkedin.com/company/tu_empresa" },
] as const

export type SocialKey = (typeof SOCIAL_NETWORKS)[number]["key"]

/** Acepta una URL completa, "instagram.com/cuenta" o "@cuenta" y devuelve una URL válida (o null) */
export function socialUrl(key: string, value?: string | null): string | null {
  const v = String(value ?? "").trim()
  if (!v) return null
  if (/^https?:\/\//i.test(v)) return v
  if (/^[\w.-]+\.[a-z]{2,}\//i.test(v)) return `https://${v}`
  const net = SOCIAL_NETWORKS.find((n) => n.key === key)
  if (!net) return null
  const handle = v.replace(/^@/, "").replace(/\s+/g, "")
  return handle ? `${net.base}${handle}` : null
}
