import { cookies } from "next/headers"
import { SESSION_COOKIE, verifySessionToken } from "./auth"

/** ¿La petición viene del administrador con sesión iniciada? (para usar dentro de rutas /api) */
export async function isAdminRequest() {
  const jar = await cookies()
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value)
}
