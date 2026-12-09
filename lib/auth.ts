// Firma de sesión con HMAC-SHA256 (Web Crypto: funciona en el proxy y en rutas Node).
export const SESSION_COOKIE = "admin-session"
export const SESSION_MAX_AGE = 60 * 60 * 8 // 8 horas

const enc = new TextEncoder()

async function hmac(value: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value))
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("")
}

function getSecret() {
  const s = process.env.ADMIN_SESSION_SECRET
  // Secreto temporal mientras se configura ADMIN_SESSION_SECRET en .env.local
  return s && s.length >= 16 ? s : "esmeraldas-secreto-temporal-cambiar"
}

export async function createSessionToken() {
  const expires = Date.now() + SESSION_MAX_AGE * 1000
  const payload = `admin.${expires}`
  return `${payload}.${await hmac(payload, getSecret())}`
}

export async function verifySessionToken(token?: string | null) {
  try {
    if (!token) return false
    const [role, expires, sig] = token.split(".")
    if (role !== "admin" || !expires || !sig) return false
    if (Number(expires) < Date.now()) return false
    const expected = await hmac(`${role}.${expires}`, getSecret())
    if (expected.length !== sig.length) return false
    let diff = 0
    for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i)
    return diff === 0
  } catch {
    return false
  }
}
