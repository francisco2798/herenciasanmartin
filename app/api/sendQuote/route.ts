import { NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { categoryLabels, materialLabels } from "@/lib/data"

export const runtime = "nodejs"

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

const BUDGETS: Record<string, string> = {
  "0-5": "Menos de $5.000.000",
  "5-10": "$5.000.000 - $10.000.000",
  "10-20": "$10.000.000 - $20.000.000",
  "20-50": "$20.000.000 - $50.000.000",
  "50+": "Más de $50.000.000",
}

// POST /api/sendQuote (público): guarda la cotización en el admin y avisa por correo
export async function POST(req: Request) {
  try {
    const b = await req.json()
    const clean = (v: any, n = 300) => String(v ?? "").trim().slice(0, n)
    const name = clean(b.name), email = clean(b.email), phone = clean(b.phone), message = clean(b.message, 3000)
    if (!name || !email || !phone || !message) {
      return NextResponse.json({ message: "Completa nombre, correo, teléfono y mensaje" }, { status: 400 })
    }

    const supabase = getSupabaseAdmin()
    let productName = ""
    const productId = clean(b.productId)
    if (productId === "custom") productName = "Diseño personalizado"
    else if (productId) {
      const { data: p } = await supabase.from("products").select("name, sku").eq("id", productId).maybeSingle()
      if (p) productName = `${p.name} (${p.sku})`
    }

    const quote = {
      name, email, phone,
      company: clean(b.company),
      product_id: productId || null,
      product_name: productName || null,
      category: categoryLabels[clean(b.category)] ?? (clean(b.category) || null),
      material: materialLabels[clean(b.material)] ?? (clean(b.material) || null),
      budget: BUDGETS[clean(b.budget)] ?? (clean(b.budget) || null),
      message,
    }

    const { error } = await supabase.from("quotes").insert(quote)
    if (error) throw error

    // El correo es un aviso extra: si falla, la cotización igual queda guardada en el admin
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS && process.env.EMAIL_TO) {
      try {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
        })
        await transporter.sendMail({
          from: `"Cotizaciones Web" <${process.env.EMAIL_USER}>`,
          to: process.env.EMAIL_TO,
          replyTo: email,
          subject: `Nueva solicitud de cotización - ${name}`,
          html: `
            <h2>Solicitud de Cotización</h2>
            <p><strong>Nombre:</strong> ${esc(name)}</p>
            <p><strong>Email:</strong> ${esc(email)}</p>
            <p><strong>Teléfono:</strong> ${esc(phone)}</p>
            <p><strong>Empresa:</strong> ${esc(quote.company || "No especificada")}</p>
            <p><strong>Producto:</strong> ${esc(quote.product_name || "No especificado")}</p>
            <p><strong>Tipo de joya:</strong> ${esc(quote.category || "No especificado")}</p>
            <p><strong>Material:</strong> ${esc(quote.material || "No especificado")}</p>
            <p><strong>Presupuesto:</strong> ${esc(quote.budget || "No especificado")}</p>
            <p><strong>Mensaje:</strong><br/>${esc(message).replace(/\n/g, "<br/>")}</p>
          `,
        })
      } catch (mailErr) {
        console.error("Cotización guardada, pero falló el correo:", mailErr)
      }
    }

    return NextResponse.json({ message: "Solicitud recibida" })
  } catch (error) {
    console.error("Error en cotización:", error)
    return NextResponse.json({ message: "Error al enviar la solicitud" }, { status: 500 })
  }
}
