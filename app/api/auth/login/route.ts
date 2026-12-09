import { NextResponse } from "next/server"
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth"

export const runtime = "nodejs"

// Freno simple contra fuerza bruta (por instancia del servidor)
const attempts = new Map<string, { count: number; until: number }>()

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local"
  const now = Date.now()
  const a = attempts.get(ip)
  if (a && a.until > now) {
    return NextResponse.json({ error: "Demasiados intentos. Espera unos minutos." }, { status: 429 })
  }

  const { password } = await req.json().catch(() => ({ password: "" }))
  // En desarrollo la clave por defecto es "1234". En producción ADMIN_PASSWORD es obligatoria.
  const expected = process.env.ADMIN_PASSWORD || (process.env.NODE_ENV !== "production" ? "1234" : "")
  if (!expected || !process.env.ADMIN_SESSION_SECRET && process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "El administrador no está configurado: faltan ADMIN_PASSWORD / ADMIN_SESSION_SECRET en Vercel" },
      { status: 500 },
    )
  }

  if (password !== expected) {
    const count = (a?.count ?? 0) + 1
    attempts.set(ip, { count, until: count >= 5 ? now + 10 * 60 * 1000 : 0 })
    return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 })
  }

  attempts.delete(ip)
  let token: string
  try {
    token = await createSessionToken()
  } catch {
    return NextResponse.json(
      { error: "ADMIN_SESSION_SECRET debe tener al menos 16 caracteres. Corrígelo en Vercel y vuelve a publicar." },
      { status: 500 },
    )
  }
  const res = NextResponse.json({ success: true })
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  })
  return res
}
