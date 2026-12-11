import nodemailer from "nodemailer"
import { getApptSettings } from "./appointments-server"
import { formatPrice } from "./format"

// Correos automáticos de la tienda.
// Usan la misma cuenta de Gmail que las cotizaciones: variables EMAIL_USER y EMAIL_PASS
// (EMAIL_PASS es una "contraseña de aplicación" de Google). EMAIL_TO = a dónde te llegan los avisos.
// Si no están configuradas, la tienda funciona igual y simplemente no envía correos.

export const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

export const money = (n: number) => formatPrice(Number(n) || 0)

export function mailConfigured() {
  return Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS)
}

/** Dirección pública de la página (para los enlaces de los correos) */
export function siteUrl() {
  const u =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    "https://herenciasanmartin.vercel.app"
  return u.replace(/\/$/, "")
}

/** Correo del administrador: EMAIL_TO o el correo de Configuración → Contacto */
export async function adminEmail() {
  if (process.env.EMAIL_TO) return process.env.EMAIL_TO
  const s = await getApptSettings()
  return s.email || process.env.EMAIL_USER || ""
}

type Attachment = { filename: string; content: string | Buffer; contentType?: string }

export async function sendMail(opts: { to: string; subject: string; html: string; replyTo?: string; attachments?: Attachment[] }) {
  if (!mailConfigured() || !opts.to) return false
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    })
    await transporter.sendMail({
      from: `"Herencia San Martín Esmeraldas" <${process.env.EMAIL_USER}>`,
      to: opts.to,
      replyTo: opts.replyTo,
      subject: opts.subject,
      html: opts.html,
      attachments: opts.attachments,
    })
    return true
  } catch (err) {
    console.error("No se pudo enviar el correo:", err)
    return false
  }
}

/** Plantilla con los colores de la página */
export function layout(title: string, body: string, lang: "es" | "en" = "es") {
  const footer =
    lang === "en"
      ? "Herencia San Martín Esmeraldas · Fine jewelry with Colombian emeralds"
      : "Herencia San Martín Esmeraldas · Joyería fina con esmeraldas colombianas"
  return `<!doctype html><html><body style="margin:0;background:#f6f3ee;font-family:Arial,Helvetica,sans-serif;color:#1f2a24">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f6f3ee;padding:24px 0"><tr><td align="center">
  <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #e5ddd0">
    <tr><td style="background:#1f6a4c;padding:22px 28px;text-align:center">
      <div style="font-family:Georgia,serif;font-size:22px;letter-spacing:3px;color:#ffffff">HERENCIA SAN MARTÍN</div>
      <div style="font-size:11px;letter-spacing:4px;color:#d8b45a;margin-top:4px">ESMERALDAS</div>
    </td></tr>
    <tr><td style="padding:28px">
      <h1 style="font-family:Georgia,serif;font-weight:normal;font-size:24px;margin:0 0 16px;color:#1f6a4c">${esc(title)}</h1>
      ${body}
    </td></tr>
    <tr><td style="background:#faf7f2;padding:16px 28px;text-align:center;font-size:12px;color:#7a7a7a">
      ${footer}<br/><a href="${siteUrl()}" style="color:#1f6a4c">${siteUrl().replace(/^https?:\/\//, "")}</a>
    </td></tr>
  </table></td></tr></table></body></html>`
}

export function button(href: string, label: string) {
  return `<p style="margin:24px 0"><a href="${esc(href)}" style="background:#1f6a4c;color:#ffffff;text-decoration:none;padding:12px 22px;display:inline-block;font-size:14px;letter-spacing:1px">${esc(label)}</a></p>`
}

export type MailItem = { name: string; quantity: number; price: number; image?: string }

export function itemsTable(items: MailItem[], lang: "es" | "en" = "es") {
  const rows = items
    .map(
      (i) => `<tr>
      <td style="padding:8px 0;border-bottom:1px solid #eee">${i.image ? `<img src="${esc(i.image)}" width="56" height="56" style="object-fit:cover;vertical-align:middle;margin-right:10px"/>` : ""}${esc(i.name)}</td>
      <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:center">${i.quantity}</td>
      <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">${money(i.price * i.quantity)}</td></tr>`,
    )
    .join("")
  const h = lang === "en" ? ["Piece", "Qty", "Total"] : ["Pieza", "Cant.", "Total"]
  return `<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;margin:12px 0">
    <tr style="color:#7a7a7a;font-size:12px"><td>${h[0]}</td><td style="text-align:center">${h[1]}</td><td style="text-align:right">${h[2]}</td></tr>${rows}</table>`
}
