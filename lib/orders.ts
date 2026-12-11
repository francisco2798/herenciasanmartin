export const ORDER_STATUSES = [
  { value: "nuevo", label: "Nuevo", color: "bg-blue-100 text-blue-800" },
  { value: "confirmado", label: "Confirmado", color: "bg-amber-100 text-amber-800" },
  { value: "pagado", label: "Pagado", color: "bg-emerald-100 text-emerald-800" },
  { value: "enviado", label: "Enviado", color: "bg-violet-100 text-violet-800" },
  { value: "entregado", label: "Entregado", color: "bg-green-200 text-green-900" },
  { value: "cancelado", label: "Cancelado", color: "bg-red-100 text-red-800" },
] as const

export const QUOTE_STATUSES = [
  { value: "nuevo", label: "Nueva", color: "bg-blue-100 text-blue-800" },
  { value: "contactado", label: "Contactado", color: "bg-amber-100 text-amber-800" },
  { value: "cotizado", label: "Cotizado", color: "bg-violet-100 text-violet-800" },
  { value: "cerrado", label: "Venta cerrada", color: "bg-emerald-100 text-emerald-800" },
  { value: "descartado", label: "Descartado", color: "bg-gray-200 text-gray-700" },
] as const

export const PAYMENT_METHODS: Record<string, string> = {
  transfer: "Transferencia bancaria",
  whatsapp: "Acordar pago por WhatsApp",
  cash: "Pago contra entrega / en tienda",
}

export function calcShipping(subtotal: number, shippingCost: number, freeShippingMin: number) {
  if (subtotal <= 0) return 0
  return freeShippingMin > 0 && subtotal >= freeShippingMin ? 0 : shippingCost
}

export interface OrderItem {
  productId: string
  name: string
  sku: string
  price: number
  quantity: number
  image?: string
  /** Lleva certificado de autenticidad: price ya incluye certificatePrice */
  certificate?: boolean
  certificatePrice?: number
  engraving?: string
  engravingPrice?: number
  ringSize?: string
}

export interface Order {
  id: string
  created_at: string
  order_number: string
  customer: {
    firstName: string
    lastName: string
    email: string
    phone: string
    address: string
    city: string
    state: string
    zip?: string
    notes?: string
  }
  items: OrderItem[]
  subtotal: number
  shipping: number
  total: number
  payment_method: string
  status: string
  admin_notes?: string | null
}

export interface Quote {
  id: string
  created_at: string
  name: string
  email: string
  phone: string
  company?: string
  product_id?: string
  product_name?: string
  category?: string
  material?: string
  budget?: string
  message: string
  status: string
  admin_notes?: string | null
}

export interface Banner {
  id: string
  image: string
  file_path?: string | null
  title?: string | null
  subtitle?: string | null
  button_text?: string | null
  link?: string | null
  position: number
  active: boolean
  starts_at?: string | null
  ends_at?: string | null
}
