import type React from "react"
import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import { Analytics } from "@vercel/analytics/next"
import { CartProvider } from "@/lib/cart-context"
import { PreferencesProvider } from "@/lib/preferences"
import { ShortlistsProvider } from "@/lib/shortlists"
import { CompareBar } from "@/components/compare-bar"
import { SeasonalDecor } from "@/components/seasonal-decor"
import "./globals.css"

// Fuentes incluidas en el proyecto (app/fonts) para no depender de Google Fonts al publicar
const cormorant = localFont({
  src: [
    { path: "./fonts/CormorantGaramond-var.woff2", weight: "300 700", style: "normal" },
    { path: "./fonts/CormorantGaramond-Italic-var.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
})

const montserrat = localFont({
  src: [{ path: "./fonts/Montserrat-var.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-montserrat",
  display: "swap",
})

// Dirección pública de la página (para que los enlaces compartidos muestren la vista previa)
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Herencia san Martin esmeraldas",
  description:
    "Descubre nuestra exclusiva colección de joyería de lujo con esmeraldas colombianas y metales preciosos. Piezas únicas diseñadas para quienes aprecian la excelencia.",
  keywords: [
    "joyería de lujo",
    "esmeraldas colombianas",
    "oro 18k",
    "platino",
    "anillos de compromiso",
    "collares de esmeraldas",
  ],
  authors: [{ name: "Esmeralda Herencia san Martin esmeraldas" }],
  openGraph: {
    title: "Herencia san Martin esmeraldas",
    description: "Exclusiva colección de joyería con esmeraldas colombianas",
    type: "website",
    images: ["/logo.png"],
  },
    generator: 'Francisco Gaviria Jimenez'
}

export const viewport: Viewport = {
  themeColor: "#1a5f4a",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className={`${cormorant.variable} ${montserrat.variable} font-serif antialiased`}>
        <PreferencesProvider>
          <ShortlistsProvider>
            <CartProvider>
              {children}
              <CompareBar />
              <SeasonalDecor />
            </CartProvider>
          </ShortlistsProvider>
          </PreferencesProvider>
        <Analytics />
      </body>
    </html>
  )
}
