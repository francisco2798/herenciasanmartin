import { notFound } from "next/navigation"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { getApptSettings } from "@/lib/appointments-server"
import { formatPrice } from "@/lib/format"
import { ORDER_STATUSES, PAYMENT_METHODS, type Order } from "@/lib/orders"
import { PrintButton } from "../../certificado/[id]/print-button"

export const dynamic = "force-dynamic"

const font = "font-[family-name:var(--font-montserrat)]"

// Comprobante / factura imprimible de un pedido (se guarda en PDF con "Imprimir → Guardar como PDF")
export default async function ComprobantePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data } = await getSupabaseAdmin().from("orders").select("*").eq("id", id).maybeSingle()
  if (!data) notFound()
  const o = data as Order & { customer: Record<string, any> }
  const s = (await getApptSettings()) as any
  const c = o.customer

  const rate = Number(s.invoiceTaxRate) || 0
  const base = rate > 0 ? Math.round(o.total / (1 + rate / 100)) : o.total
  const tax = o.total - base
  const date = new Date(o.created_at)
  const status = ORDER_STATUSES.find((x) => x.value === o.status)?.label ?? o.status
  const paid = ["pagado", "enviado", "entregado"].includes(o.status)

  return (
    <div className="min-h-screen bg-secondary/40 py-8 print:bg-white print:py-0">
      <style>{`@page { size: letter; margin: 12mm } @media print { aside, nav, header, .no-print, body > div > div.lg\\:hidden { display: none !important } main { padding: 0 !important; margin: 0 !important } }`}</style>
      <div className="no-print mx-auto mb-6 flex max-w-3xl items-center justify-between gap-3 px-4">
        <p className={`text-sm text-muted-foreground ${font}`}>En la ventana de impresión elige “Guardar como PDF”.</p>
        <PrintButton />
      </div>

      <article className={`mx-auto max-w-3xl bg-white p-10 shadow-sm print:shadow-none text-[13px] text-[#1f2a24] ${font}`}>
        {/* Encabezado */}
        <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-primary pb-6">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" className="h-16 w-auto" />
            <div>
              <p className="font-serif text-lg font-semibold leading-tight">{s.legalName || s.storeName}</p>
              {s.taxId && <p>NIT / C.C.: {s.taxId}</p>}
              {s.taxRegime && <p className="text-muted-foreground">{s.taxRegime}</p>}
              <p className="text-muted-foreground">{s.address}</p>
              <p className="text-muted-foreground">{[s.phone, s.email].filter(Boolean).join(" · ")}</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="font-serif text-xl font-semibold text-primary">{s.invoiceTitle || "Comprobante de venta"}</p>
            <p className="mt-1 text-base font-semibold">N.º {o.order_number}</p>
            <p className="text-muted-foreground">Fecha: {date.toLocaleDateString("es-CO", { day: "2-digit", month: "long", year: "numeric" })}</p>
            <p className={`mt-2 inline-block rounded px-2 py-0.5 text-xs font-semibold ${paid ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
              {paid ? "PAGADO" : `Estado: ${status}`}
            </p>
          </div>
        </div>

        {/* Cliente */}
        <div className="grid grid-cols-2 gap-6 py-6">
          <div>
            <p className="text-xs tracking-widest text-muted-foreground mb-1">CLIENTE</p>
            <p className="font-semibold text-sm">{c.firstName} {c.lastName}</p>
            {c.document && <p>Documento: {c.document}</p>}
            <p>{c.email}</p>
            <p>{c.phone}</p>
          </div>
          <div>
            <p className="text-xs tracking-widest text-muted-foreground mb-1">ENVÍO</p>
            <p>{c.address}</p>
            <p>{[c.city, c.state, c.zip].filter(Boolean).join(", ")}</p>
            <p className="mt-2 text-muted-foreground">Forma de pago: {PAYMENT_METHODS[o.payment_method] ?? o.payment_method}</p>
          </div>
        </div>

        {/* Detalle */}
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-primary text-primary-foreground text-left">
              <th className="px-3 py-2 font-semibold">Descripción</th>
              <th className="px-3 py-2 font-semibold">Ref.</th>
              <th className="px-3 py-2 font-semibold text-center">Cant.</th>
              <th className="px-3 py-2 font-semibold text-right">Valor unitario</th>
              <th className="px-3 py-2 font-semibold text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {o.items.map((i, k) => (
              <tr key={k} className="border-b border-border align-top">
                <td className="px-3 py-2.5">
                  {i.name}
                  {(i as any).certificatePrice > 0 || (i as any).engravingPrice > 0 ? (
                    <span className="block text-[11px] text-muted-foreground">
                      Incluye
                      {(i as any).certificatePrice > 0 ? ` certificado (${formatPrice((i as any).certificatePrice)})` : ""}
                      {(i as any).certificatePrice > 0 && (i as any).engravingPrice > 0 ? " y" : ""}
                      {(i as any).engravingPrice > 0 ? ` grabado (${formatPrice((i as any).engravingPrice)})` : ""}
                    </span>
                  ) : null}
                </td>
                <td className="px-3 py-2.5 text-muted-foreground">{i.sku}</td>
                <td className="px-3 py-2.5 text-center">{i.quantity}</td>
                <td className="px-3 py-2.5 text-right">{formatPrice(i.price)}</td>
                <td className="px-3 py-2.5 text-right">{formatPrice(i.price * i.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totales */}
        <div className="flex justify-end mt-4">
          <table className="w-72">
            <tbody>
              <tr><td className="py-1 text-muted-foreground">Subtotal</td><td className="py-1 text-right">{formatPrice(o.subtotal)}</td></tr>
              <tr><td className="py-1 text-muted-foreground">Envío</td><td className="py-1 text-right">{o.shipping ? formatPrice(o.shipping) : "Gratis"}</td></tr>
              {rate > 0 && (
                <>
                  <tr><td className="py-1 text-muted-foreground">Base gravable</td><td className="py-1 text-right">{formatPrice(base)}</td></tr>
                  <tr><td className="py-1 text-muted-foreground">IVA ({rate}%) incluido</td><td className="py-1 text-right">{formatPrice(tax)}</td></tr>
                </>
              )}
              <tr className="border-t-2 border-primary">
                <td className="pt-2 text-base font-semibold">Total</td>
                <td className="pt-2 text-right text-base font-semibold">{formatPrice(o.total)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {c.notes && (
          <p className="mt-6 text-muted-foreground"><span className="font-semibold text-foreground">Notas del cliente:</span> {c.notes}</p>
        )}

        <div className="mt-10 border-t border-border pt-4 text-center text-xs text-muted-foreground space-y-1">
          {s.invoiceFooter && <p>{s.invoiceFooter}</p>}
          <p>Valores en pesos colombianos (COP).</p>
        </div>
      </article>
    </div>
  )
}
