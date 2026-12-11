import jsPDF from "jspdf"
import type { CompanyInfo } from "./types"

/**
 * Catálogo PDF con la misma identidad visual de la página web:
 * fondo crema, verde esmeralda, detalles dorados y las fuentes
 * Cormorant Garamond (títulos) y Montserrat (textos).
 */

type RGB = [number, number, number]
// Colores tomados de app/globals.css (convertidos de oklch a RGB)
const C = {
  background: [252, 252, 250] as RGB,
  cream: [248, 245, 238] as RGB,
  secondary: [245, 241, 234] as RGB,
  card: [255, 255, 255] as RGB,
  foreground: [29, 20, 13] as RGB,
  muted: [108, 97, 88] as RGB,
  border: [225, 221, 215] as RGB,
  emerald: [0, 102, 65] as RGB,
  emeraldLight: [49, 131, 93] as RGB,
  gold: [209, 168, 75] as RGB,
  goldDark: [177, 136, 39] as RGB,
}

const CATEGORY_ORDER = ["Anillos", "Collares", "Aretes", "Topos", "Pulseras", "Pendientes", "Cadenas"]

export interface CatalogItem {
  id: string
  code?: string
  name: string
  price: number
  description?: string
  image?: string
  category?: string
  material?: string
  availableMaterials?: string[]
  weight?: string
  collection?: string
}

// ---------- utilidades de carga ----------
async function toBase64(buf: ArrayBuffer) {
  let bin = ""
  const bytes = new Uint8Array(buf)
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}

async function loadFonts(doc: jsPDF) {
  const fonts: [string, string, string][] = [
    ["Cormorant-Medium.ttf", "Cormorant", "normal"],
    ["Cormorant-SemiBold.ttf", "Cormorant", "bold"],
    ["Cormorant-Italic.ttf", "Cormorant", "italic"],
    ["Montserrat-Regular.ttf", "Montserrat", "normal"],
    ["Montserrat-Medium.ttf", "Montserrat", "bold"],
  ]
  try {
    for (const [file, name, style] of fonts) {
      const res = await fetch(`/fonts/${file}`)
      if (!res.ok) throw new Error(file)
      doc.addFileToVFS(file, await toBase64(await res.arrayBuffer()))
      doc.addFont(file, name, style)
    }
    return { serif: "Cormorant", sans: "Montserrat" }
  } catch {
    return { serif: "times", sans: "helvetica" }
  }
}

/** Carga una imagen y la recorta al formato pedido (como object-cover en la web) */
async function loadImage(url: string, opts: { square?: boolean; png?: boolean; max?: number } = {}) {
  try {
    const blob = await (await fetch(url)).blob()
    const bmp = await createImageBitmap(blob)
    const max = opts.max ?? 900
    let sx = 0, sy = 0, sw = bmp.width, sh = bmp.height
    if (opts.square) {
      const side = Math.min(bmp.width, bmp.height)
      sx = (bmp.width - side) / 2
      sy = (bmp.height - side) / 2
      sw = sh = side
    }
    const scale = Math.min(1, max / Math.max(sw, sh))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(sw * scale)
    canvas.height = Math.round(sh * scale)
    const ctx = canvas.getContext("2d")!
    if (!opts.png) {
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
    ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
    bmp.close()
    return {
      data: opts.png ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.86),
      ratio: canvas.width / canvas.height,
    }
  } catch {
    return null
  }
}

const formatCOP = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n)

// ---------- generador ----------
export async function generateCatalogPDF(companyInfo: CompanyInfo, products: CatalogItem[]): Promise<void> {
  const doc = new jsPDF({ unit: "mm", format: "a4" })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const M = 16
  const F = await loadFonts(doc)

  const fill = (c: RGB) => doc.setFillColor(c[0], c[1], c[2])
  const stroke = (c: RGB) => doc.setDrawColor(c[0], c[1], c[2])
  const ink = (c: RGB) => doc.setTextColor(c[0], c[1], c[2])
  const font = (family: string, style: string, size: number) => {
    doc.setFont(family, style)
    doc.setFontSize(size)
  }
  /** Texto con espaciado entre letras, bien centrado (jsPDF no centra bien con charSpace) */
  const spaced = (text: string, x: number, y: number, space: number, align: "center" | "left" = "center") => {
    const w = doc.getTextWidth(text) + space * (text.length - 1)
    doc.text(text, align === "center" ? x - w / 2 : x, y, { charSpace: space })
    return w
  }
  const diamond = (x: number, y: number, r: number, c: RGB) => {
    fill(c)
    doc.triangle(x, y - r, x - r * 0.75, y, x + r * 0.75, y, "F")
    doc.triangle(x, y + r, x - r * 0.75, y, x + r * 0.75, y, "F")
  }
  const divider = (y: number, half = 22) => {
    stroke(C.gold)
    doc.setLineWidth(0.35)
    doc.line(W / 2 - half, y, W / 2 - 4, y)
    doc.line(W / 2 + 4, y, W / 2 + half, y)
    diamond(W / 2, y, 1.8, C.emerald)
  }

  const brandName = companyInfo.name?.trim() || "Herencia San Martín"
  const logo = await loadImage(companyInfo.logo || "/logo.png", { png: true, max: 600 })

  // ================= PORTADA =================
  fill(C.cream)
  doc.rect(0, 0, W, H, "F")
  stroke(C.gold)
  doc.setLineWidth(0.4)
  doc.rect(10, 10, W - 20, H - 20)
  doc.setLineWidth(0.15)
  doc.rect(12.5, 12.5, W - 25, H - 25)

  let y = 52
  if (logo) {
    const h = 42
    const w = Math.min(h * logo.ratio, 90)
    doc.addImage(logo.data, "PNG", W / 2 - w / 2, y, w, w / logo.ratio)
    y += w / logo.ratio + 18
  } else {
    y += 30
  }

  font(F.sans, "normal", 8.5)
  ink(C.emerald)
  spaced("NUESTRA COLECCIÓN", W / 2, y, 1.6)

  y += 14
  font(F.serif, "bold", 34)
  ink(C.foreground)
  const nameLines = doc.splitTextToSize(brandName, W - 60)
  doc.text(nameLines, W / 2, y, { align: "center", lineHeightFactor: 1.05 })
  y += nameLines.length * 12 + 2

  divider(y)
  y += 13

  font(F.serif, "italic", 20)
  ink(C.emerald)
  doc.text(companyInfo.catalogTitle || "Catálogo Exclusivo", W / 2, y, { align: "center" })

  if (companyInfo.slogan) {
    y += 10
    font(F.sans, "normal", 9.5)
    ink(C.muted)
    doc.text(doc.splitTextToSize(companyInfo.slogan, W - 70), W / 2, y, { align: "center" })
  }

  // Banda inferior verde con el contacto
  const bandH = 34
  fill(C.emerald)
  doc.rect(12.5, H - 12.5 - bandH, W - 25, bandH, "F")
  font(F.sans, "normal", 8.5)
  ink(C.cream)
  const contact = [companyInfo.phone, companyInfo.email].filter(Boolean).join("   ·   ")
  let cy = H - 12.5 - bandH + 13
  if (contact) {
    doc.text(contact, W / 2, cy, { align: "center" })
    cy += 6
  }
  if (companyInfo.address) doc.text(companyInfo.address, W / 2, cy, { align: "center" })
  if (companyInfo.website) {
    cy += 6
    ink(C.gold)
    doc.text(companyInfo.website, W / 2, cy, { align: "center" })
  }

  // ================= PÁGINAS INTERIORES =================
  const header = () => {
    fill(C.background)
    doc.rect(0, 0, W, H, "F")
    font(F.serif, "bold", 13)
    ink(C.emerald)
    spaced("ESMERALDAS", M, 15, 0.8, "left")
    font(F.sans, "normal", 7)
    ink(C.muted)
    spaced(brandName.toUpperCase(), M, 20, 0.5, "left")
    font(F.serif, "italic", 11)
    ink(C.muted)
    doc.text(companyInfo.catalogTitle || "Catálogo", W - M, 17, { align: "right" })
    stroke(C.border)
    doc.setLineWidth(0.3)
    doc.line(M, 25, W - M, 25)
  }

  // Agrupar por categoría, respetando el orden de la web
  const groups = new Map<string, CatalogItem[]>()
  for (const p of products) {
    const cat = p.category || "Otras piezas"
    groups.set(cat, [...(groups.get(cat) ?? []), p])
  }
  const cats = [...groups.keys()].sort((a, b) => {
    const ia = CATEGORY_ORDER.indexOf(a), ib = CATEGORY_ORDER.indexOf(b)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)
  })

  // Rejilla de 3 columnas, como la tarjeta de producto de la tienda
  const cols = 3
  const gap = 7
  const cardW = (W - M * 2 - gap * (cols - 1)) / cols
  const imgH = cardW
  const textH = 32
  const cardH = imgH + textH
  const top = 34
  const bottom = H - 22

  doc.addPage()
  header()
  y = top

  const sectionTitle = (cat: string, count: number) => {
    if (y + 26 + cardH > bottom) {
      doc.addPage()
      header()
      y = top
    }
    font(F.sans, "normal", 7.5)
    ink(C.emerald)
    spaced("SELECCIÓN EXCLUSIVA", W / 2, y + 2, 1.4)
    font(F.serif, "bold", 24)
    ink(C.foreground)
    doc.text(cat, W / 2, y + 12, { align: "center" })
    font(F.sans, "normal", 7.5)
    ink(C.muted)
    doc.text(`${count} ${count === 1 ? "pieza" : "piezas"}`, W / 2, y + 18, { align: "center" })
    y += 26
  }

  for (const cat of cats) {
    const items = groups.get(cat)!
    sectionTitle(cat, items.length)

    for (let i = 0; i < items.length; i++) {
      const col = i % cols
      if (col === 0 && i > 0) y += cardH + gap
      if (col === 0 && y + cardH > bottom) {
        doc.addPage()
        header()
        y = top
      }
      const p = items[i]
      const x = M + col * (cardW + gap)

      // Tarjeta
      fill(C.card)
      stroke(C.border)
      doc.setLineWidth(0.25)
      doc.roundedRect(x, y, cardW, cardH, 1.5, 1.5, "FD")

      // Imagen
      const img = p.image ? await loadImage(p.image, { square: true, max: 700 }) : null
      if (img) {
        doc.addImage(img.data, "JPEG", x + 0.3, y + 0.3, cardW - 0.6, imgH - 0.6)
      } else {
        fill(C.secondary)
        doc.rect(x + 0.3, y + 0.3, cardW - 0.6, imgH - 0.6, "F")
        diamond(x + cardW / 2, y + imgH / 2 - 3, 5, C.border)
        font(F.sans, "normal", 7)
        ink(C.muted)
        doc.text("Imagen no disponible", x + cardW / 2, y + imgH / 2 + 8, { align: "center" })
      }

      // Textos (mismo orden que la tarjeta de la tienda)
      let ty = y + imgH + 7
      font(F.serif, "bold", 12)
      ink(C.foreground)
      const title = doc.splitTextToSize(p.name, cardW - 8).slice(0, 2)
      doc.text(title, x + 4, ty, { lineHeightFactor: 1.05 })
      ty += title.length * 4.6

      font(F.sans, "normal", 7.5)
      ink(C.muted)
      const meta = [p.material, p.weight].filter(Boolean).join(" · ")
      if (meta) {
        doc.text(doc.splitTextToSize(meta, cardW - 8)[0], x + 4, ty)
        ty += 4.2
      }
      if (p.collection) {
        ink(C.emeraldLight)
        doc.text(doc.splitTextToSize(`Colección ${p.collection}`, cardW - 8)[0], x + 4, ty)
        ty += 4.2
      }

      // Precio y referencia al pie de la tarjeta
      const baseY = y + cardH - 5
      font(F.sans, "bold", 10.5)
      ink(C.emerald)
      doc.text(formatCOP(p.price), x + 4, baseY)
      if (p.code) {
        font(F.sans, "normal", 6.5)
        ink(C.muted)
        doc.text(`REF ${p.code}`, x + cardW - 4, baseY, { align: "right" })
      }
    }
    y += cardH + gap + 6
  }

  // ================= CONTRAPORTADA =================
  doc.addPage()
  fill(C.emerald)
  doc.rect(0, 0, W, H, "F")
  stroke(C.gold)
  doc.setLineWidth(0.4)
  doc.rect(10, 10, W - 20, H - 20)

  y = 70
  if (logo) {
    const h = 30
    const w = Math.min(h * logo.ratio, 70)
    fill(C.cream)
    doc.circle(W / 2, y + w / logo.ratio / 2, Math.max(w, w / logo.ratio) / 2 + 8, "F")
    doc.addImage(logo.data, "PNG", W / 2 - w / 2, y, w, w / logo.ratio)
    y += w / logo.ratio + 26
  }
  font(F.sans, "normal", 8.5)
  ink(C.gold)
  spaced("EXPERIENCIA PREMIUM", W / 2, y, 1.6)
  y += 13
  font(F.serif, "bold", 30)
  ink(C.cream)
  doc.text("Contáctanos", W / 2, y, { align: "center" })
  y += 9
  stroke(C.gold)
  doc.setLineWidth(0.35)
  doc.line(W / 2 - 22, y, W / 2 + 22, y)
  y += 13
  font(F.sans, "normal", 10)
  ink(C.cream)
  for (const line of [companyInfo.phone, companyInfo.email, companyInfo.address, companyInfo.website].filter(Boolean) as string[]) {
    doc.text(line, W / 2, y, { align: "center" })
    y += 8
  }
  y += 10
  font(F.serif, "italic", 14)
  ink(C.gold)
  doc.text("Joyería fina con esmeraldas colombianas", W / 2, y, { align: "center" })
  font(F.sans, "normal", 7)
  ink(C.cream)
  doc.text("Precios sujetos a cambio sin previo aviso · Precios sin certificado de autenticidad (se adquiere aparte)", W / 2, H - 22, { align: "center" })

  // ================= PIE Y NUMERACIÓN =================
  const total = doc.getNumberOfPages()
  for (let i = 2; i < total; i++) {
    doc.setPage(i)
    stroke(C.border)
    doc.setLineWidth(0.3)
    doc.line(M, H - 15, W - M, H - 15)
    font(F.sans, "normal", 7)
    ink(C.muted)
    doc.text([companyInfo.phone, companyInfo.email].filter(Boolean).join("  ·  "), M, H - 10)
    ink(C.emerald)
    doc.text(`${i - 1} / ${total - 2}`, W - M, H - 10, { align: "right" })
  }

  const fileName = `${(companyInfo.catalogTitle || "catalogo").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "-").toLowerCase()}.pdf`
  doc.save(fileName)
}
