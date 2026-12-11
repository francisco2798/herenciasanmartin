import type { Metadata } from "next"

export const metadata: Metadata = { title: "Volvemos pronto | Herencia San Martín Esmeraldas", robots: { index: false } }

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
