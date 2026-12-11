// Next.js 16: "proxy.ts" reemplaza a "middleware.ts".
import { NextResponse, type NextRequest } from "next/server"
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth"

// Rutas API que solo puede usar el administrador
const ADMIN_API = ["/api/upload", "/api/delete-image", "/api/check-file", "/api/quotes", "/api/likes/stats", "/api/subscribers", "/api/backup"]

// Modo mantenimiento: se lee de Configuración y se guarda 20 segundos en memoria
let maintCache: { on: boolean; at: number } | null = null
async function maintenanceOn() {
  if (maintCache && Date.now() - maintCache.at < 20_000) return maintCache.on
  let on = false
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (url && key) {
      const r = await fetch(`${url}/rest/v1/settings?id=eq.1&select=data`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        cache: "no-store",
      })
      const rows = await r.json()
      on = Boolean(rows?.[0]?.data?.maintenanceMode)
    }
  } catch {
    on = maintCache?.on ?? false
  }
  maintCache = { on, at: Date.now() }
  return on
}

// Páginas que siguen abiertas aunque la tienda esté en mantenimiento
const OPEN_WHEN_CLOSED = ["/mantenimiento", "/login", "/admin", "/api", "/verificar"]

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const ok = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value)

  // Tienda cerrada: los visitantes ven /mantenimiento (el administrador con sesión sigue viendo todo)
  if (!ok && !OPEN_WHEN_CLOSED.some((p) => pathname === p || pathname.startsWith(`${p}/`)) && (await maintenanceOn())) {
    const url = req.nextUrl.clone()
    url.pathname = "/mantenimiento"
    url.search = ""
    return NextResponse.rewrite(url)
  }
  if (pathname === "/mantenimiento" && !(await maintenanceOn())) {
    return NextResponse.redirect(new URL("/", req.url))
  }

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
  // Todas las rutas menos archivos estáticos (imágenes, fuentes, íconos…)
  matcher: ["/((?!_next/static|_next/image|favicon|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|woff2?|txt|xml|webmanifest)$).*)"],
}
