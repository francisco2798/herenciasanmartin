import { adminEmail, button, esc, itemsTable, layout, money, sendMail, siteUrl } from "./mailer"
import { PAYMENT_METHODS, type OrderItem } from "./orders"
import { getApptSettings } from "./appointments-server"

type OrderLike = {
  order_number: string
  customer: Record<string, any>
  items: OrderItem[]
  subtotal: number
  shipping: number
  total: number
  payment_method: string
  status?: string
}

const PAY_EN: Record<string, string> = {
  transfer: "Bank transfer",
  whatsapp: "Arrange payment by WhatsApp",
  cash: "Cash on delivery / in store",
}

function totals(o: OrderLike, en: boolean) {
  const row = (l: string, v: string, bold = false) =>
    `<tr><td style="padding:3px 0;${bold ? "font-weight:bold;font-size:16px" : "color:#555"}">${l}</td><td style="text-align:right;${bold ? "font-weight:bold;font-size:16px" : ""}">${v}</td></tr>`
  return `<table width="100%" style="font-size:14px;border-top:1px solid #ddd;margin-top:4px;padding-top:6px">
    ${row("Subtotal", money(o.subtotal))}
    ${row(en ? "Shipping" : "Envío", o.shipping ? money(o.shipping) : en ? "Free" : "Gratis")}
    ${row("Total", money(o.total), true)}</table>`
}

/** Pedido nuevo: confirmación al cliente + aviso al administrador */
export async function sendNewOrderEmails(o: OrderLike) {
  const c = o.customer
  const en = c.lang === "en"
  const s = await getApptSettings()
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hola, mi pedido es ${o.order_number}`)}` : ""
  const pay = en ? PAY_EN[o.payment_method] : PAYMENT_METHODS[o.payment_method]

  const customerBody = `
    <p style="font-size:15px">${en ? `Hi ${esc(c.firstName)}, thank you for your order!` : `Hola ${esc(c.firstName)}, ¡gracias por tu pedido!`}</p>
    <p style="font-size:14px;color:#555">${en ? "Order number" : "Número de pedido"}: <strong style="color:#1f2a24">${esc(o.order_number)}</strong><br/>
    ${en ? "Payment method" : "Forma de pago"}: ${esc(pay ?? o.payment_method)}</p>
    ${itemsTable(o.items, en ? "en" : "es")}
    ${totals(o, en)}
    <p style="font-size:14px;line-height:1.6;margin-top:20px">${
      en
        ? "We will contact you shortly to confirm availability, payment and shipping details."
        : "En breve te contactaremos para confirmar la disponibilidad, el pago y los detalles del envío."
    }</p>
    <p style="font-size:13px;color:#555">${en ? "Ship to" : "Envío a"}: ${esc([c.address, c.city, c.state].filter(Boolean).join(", "))}</p>
    ${wa ? button(wa, en ? "Write to us on WhatsApp" : "Escríbenos por WhatsApp") : ""}`

  const adminBody = `
    <p style="font-size:15px"><strong>${esc(c.firstName)} ${esc(c.lastName)}</strong> hizo un pedido por <strong>${money(o.total)}</strong>.</p>
    <p style="font-size:14px;line-height:1.7">
      Pedido: <strong>${esc(o.order_number)}</strong><br/>
      Teléfono: ${esc(c.phone)}<br/>Correo: ${esc(c.email)}<br/>
      Dirección: ${esc([c.address, c.city, c.state].filter(Boolean).join(", "))}<br/>
      Pago: ${esc(PAYMENT_METHODS[o.payment_method] ?? o.payment_method)}
      ${c.notes ? `<br/>Notas: ${esc(c.notes)}` : ""}</p>
    ${itemsTable(o.items)}
    ${totals(o, false)}
    ${button(`${siteUrl()}/admin/pedidos`, "Ver en el administrador")}`

  await Promise.all([
    sendMail({
      to: c.email,
      subject: en ? `Order received ${o.order_number} · Herencia San Martín` : `Recibimos tu pedido ${o.order_number} · Herencia San Martín`,
      html: layout(en ? "Order received" : "Pedido recibido", customerBody, en ? "en" : "es"),
    }),
    sendMail({
      to: await adminEmail(),
      replyTo: c.email,
      subject: `🛍️ Nuevo pedido ${o.order_number} · ${money(o.total)}`,
      html: layout("Nuevo pedido", adminBody),
    }),
  ])
}

const STATUS_MSG: Record<string, { es: [string, string]; en: [string, string] }> = {
  confirmado: {
    es: ["Pedido confirmado", "Confirmamos tu pedido. Pronto te enviaremos la información de pago si aún no la tienes."],
    en: ["Order confirmed", "Your order is confirmed. We will send you payment details shortly if you don't have them yet."],
  },
  pagado: {
    es: ["Pago recibido", "Recibimos tu pago. Estamos preparando tu joya con todo el cuidado."],
    en: ["Payment received", "We received your payment. We are carefully preparing your jewelry."],
  },
  enviado: {
    es: ["Tu pedido va en camino", "Tu joya ya fue enviada. Te contactaremos con los datos de seguimiento."],
    en: ["Your order is on its way", "Your jewelry has been shipped. We will contact you with the tracking details."],
  },
  entregado: {
    es: ["Pedido entregado", "Tu pedido fue entregado. ¡Esperamos que lo disfrutes! Nos encantaría conocer tu opinión."],
    en: ["Order delivered", "Your order was delivered. We hope you love it! We would love to hear your opinion."],
  },
  cancelado: {
    es: ["Pedido cancelado", "Tu pedido fue cancelado. Si tienes dudas, escríbenos y con gusto te ayudamos."],
    en: ["Order cancelled", "Your order was cancelled. If you have questions, write to us and we will gladly help."],
  },
}

/** Cambio de estado: aviso al cliente */
export async function sendStatusEmail(o: OrderLike, status: string) {
  const msg = STATUS_MSG[status]
  if (!msg || !o.customer?.email) return false
  const en = o.customer.lang === "en"
  const [title, text] = en ? msg.en : msg.es
  const reviewLink =
    status === "entregado" && o.items[0]
      ? button(`${siteUrl()}/producto/${o.items[0].productId}#resenas`, en ? "Leave a review" : "Dejar mi reseña")
      : ""
  const body = `
    <p style="font-size:15px">${en ? "Hi" : "Hola"} ${esc(o.customer.firstName)},</p>
    <p style="font-size:15px;line-height:1.6">${text}</p>
    <p style="font-size:14px;color:#555">${en ? "Order" : "Pedido"}: <strong style="color:#1f2a24">${esc(o.order_number)}</strong> · ${money(o.total)}</p>
    ${itemsTable(o.items, en ? "en" : "es")}
    ${reviewLink}`
  return sendMail({
    to: o.customer.email,
    subject: `${title} · ${o.order_number}`,
    html: layout(title, body, en ? "en" : "es"),
  })
}
