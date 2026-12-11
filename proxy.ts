// Next.js 16: "proxy.ts" reemplaza a "middleware.ts".
import { NextResponse, type NextRequest } from "next/server"
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth"

// Rutas API que solo puede usar el administrador
const ADMIN_API = ["/api/upload", "/api/delete-image", "/api/check-file", "/api/quotes", "/api/likes/stats", "/api/subscribers", "/api/backup"]

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const ok = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value)

  // Panel admin -> pide login
  if (pathname.startsWith("/admin") && !ok) {
    const url = req.nextUrl.clone()
    url.pathname = "/login"
    url.searchParams.set("next", pathname)
    return NextResponse.redirect(url)
  }

  // APIs: lectura pública de productos/configuración, escritura solo admin
  const isAdminApi = ADMIN_API.some((p) => pathname.startsWith(p))
  const isWrite = req.method !== "GET"
  // Pedidos: el público solo puede CREAR (POST desde el checkout); ver/editar/borrar es del admin
  const isOrdersAdmin = pathname.startsWith("/api/orders") && req.method !== "POST"
  // Citas: el público puede agendar (POST) y ver horarios libres; ver/editar/borrar es del admin
  const isApptAdmin =
    pathname.startsWith("/api/appointments") && !pathname.startsWith("/api/appointments/availability") && req.method !== "POST"
  // Avisos de stock, carritos y reseñas: el público solo crea (POST); el resto es del admin
  const isPublicPostOnly =
    (pathname.startsWith("/api/stock-alerts") || pathname.startsWith("/api/carts")) && req.method !== "POST"
  const isReviewsAdmin = pathname.startsWith("/api/reviews") && (req.method === "PUT" || req.method === "DELETE")
  // Blog y campañas: lectura pública, cambios solo admin
  const isContentWrite = (pathname.startsWith("/api/posts") || pathname.startsWith("/api/campaigns")) && isWrite
  // Carrusel: lectura pública, cambios solo admin
  const isBannersWrite = pathname.startsWith("/api/banners") && isWrite
  const isProtectedWrite = (pathname.startsWith("/api/products") || pathname.startsWith("/api/settings") || pathname.startsWith("/api/collections")) && isWrite
  if ((isAdminApi || isProtectedWrite || isOrdersAdmin || isBannersWrite || isApptAdmin || isPublicPostOnly || isReviewsAdmin || isContentWrite) && !ok) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/api/products/:path*", "/api/settings/:path*", "/api/collections/:path*", "/api/upload/:path*", "/api/delete-image/:path*", "/api/check-file/:path*", "/api/orders/:path*", "/api/quotes/:path*", "/api/banners/:path*", "/api/likes/:path*", "/api/subscribers/:path*", "/api/appointments/:path*", "/api/stock-alerts/:path*", "/api/carts/:path*", "/api/reviews/:path*", "/api/backup/:path*", "/api/posts/:path*", "/api/campaigns/:path*"],
}
