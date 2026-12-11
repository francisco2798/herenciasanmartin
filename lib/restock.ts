import { getSupabaseAdmin } from "./supabase-admin"
import { button, esc, layout, money, sendMail, siteUrl } from "./mailer"
import { rowToProduct } from "./product-mapper"

type Supa = ReturnType<typeof getSupabaseAdmin>

/**
 * Avisa por correo a quienes pidieron "Avísame cuando vuelva" para una pieza que ya tiene stock.
 * Cada persona recibe el aviso una sola vez (queda marcada con notified_at).
 */
export async function notifyRestock(supabase: Supa, productId: string) {
  try {
    const { data: row } = await supabase.from("products").select("*").eq("id", productId).maybeSingle()
    if (!row || !row.in_stock || Number(row.stock_quantity ?? 0) <= 0) return 0
    const p = rowToProduct(row)
    const { data: alerts } = await supabase
      .from("stock_alerts")
      .select("id, email, lang")
      .eq("product_id", String(productId))
      .is("notified_at", null)
    if (!alerts?.length) return 0

    let sent = 0
    for (const a of alerts) {
      const en = a.lang === "en"
      const name = en && p.nameEn ? p.nameEn : p.name
      const url = `${siteUrl()}/producto/${p.id}`
      const body = `
        ${p.images[0] ? `<img src="${esc(p.images[0])}" width="100%" style="max-width:540px;display:block;margin-bottom:16px"/>` : ""}
        <p style="font-size:15px;line-height:1.6">${
          en
            ? `Good news: <strong>${esc(name)}</strong> is available again (${money(p.price)}). Our pieces are unique and often sell quickly.`
            : `¡Buenas noticias! <strong>${esc(name)}</strong> volvió a estar disponible (${money(p.price)}). Nuestras piezas son únicas y suelen venderse rápido.`
        }</p>
        ${button(url, en ? "See the piece" : "Ver la joya")}
        <p style="font-size:12px;color:#7a7a7a">${
          en ? "You received this email because you asked to be notified about this piece." : "Recibes este correo porque pediste que te avisáramos de esta pieza."
        }</p>`
      const ok = await sendMail({
        to: a.email,
        subject: en ? `Available again: ${name}` : `Volvió a estar disponible: ${name}`,
        html: layout(en ? "It's back!" : "¡Ya está disponible!", body, en ? "en" : "es"),
      })
      if (ok) {
        await supabase.from("stock_alerts").update({ notified_at: new Date().toISOString() }).eq("id", a.id)
        sent++
      }
    }
    return sent
  } catch (err) {
    console.error("notifyRestock:", err)
    return 0
  }
}
