"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { CartItem, Product } from "./types"
import { useStoreSettings } from "./use-store-settings"

interface CartContextType {
  items: CartItem[]
  addItem: (product: Product, quantity?: number, certificate?: boolean, extra?: { engraving?: string; ringSize?: string }) => void
  setCertificate: (productId: string, on: boolean) => void
  setItemOptions: (productId: string, patch: { engraving?: string; ringSize?: string }) => void
  certificatePrice: number
  engravingPrice: number
  /** ¿Se ofrece grabado para esta categoría? */
  canEngrave: (category: string) => boolean
  engravingMaxChars: number
  /** Precio de una línea: (precio + certificado si aplica) × cantidad */
  lineTotal: (item: CartItem) => number
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  totalItems: number
  totalPrice: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isHydrated, setIsHydrated] = useState(false)
  const settings = useStoreSettings()
  const certificatePrice = Number(settings.certificatePrice ?? 0) || 0
  const engravingPrice = Number(settings.engravingPrice ?? 0) || 0
  const engravingMaxChars = Number(settings.engravingMaxChars ?? 20) || 20
  const canEngrave = (category: string) => engravingPrice > 0 && (settings.engravingCategories ?? []).includes(category)

  useEffect(() => {
    const stored = localStorage.getItem("esmeralda-cart")
    if (stored) {
      setItems(JSON.parse(stored))
    }
    setIsHydrated(true)
  }, [])

  // Actualiza precio, oferta y stock de lo que está en el carrito con los datos actuales de la tienda
  useEffect(() => {
    if (!isHydrated) return
    fetch("/api/products")
      .then((r) => r.json())
      .then((j) => {
        const fresh: Product[] = j.products ?? []
        if (!fresh.length) return
        setItems((prev) =>
          prev
            .map((it) => {
              const p = fresh.find((f) => f.id === it.product.id)
              if (!p) return null
              const max = p.inStock ? Math.max(1, p.stockQuantity) : 0
              return max ? { ...it, product: p, quantity: Math.min(it.quantity, max) } : null
            })
            .filter(Boolean) as CartItem[],
        )
      })
      .catch(() => {})
  }, [isHydrated])

  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem("esmeralda-cart", JSON.stringify(items))
    }
  }, [items, isHydrated])

  const addItem = (product: Product, quantity = 1, certificate = false, extra: { engraving?: string; ringSize?: string } = {}) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: item.quantity + quantity,
                certificate: item.certificate || certificate,
                engraving: extra.engraving ?? item.engraving,
                ringSize: extra.ringSize ?? item.ringSize,
              }
            : item,
        )
      }
      return [...prev, { product, quantity, certificate, ...extra }]
    })
  }

  const setItemOptions = (productId: string, patch: { engraving?: string; ringSize?: string }) =>
    setItems((prev) => prev.map((item) => (item.product.id === productId ? { ...item, ...patch } : item)))

  const setCertificate = (productId: string, on: boolean) =>
    setItems((prev) => prev.map((item) => (item.product.id === productId ? { ...item, certificate: on } : item)))

  const unitPrice = (item: CartItem) =>
    item.product.price +
    (item.certificate ? certificatePrice : 0) +
    (item.engraving?.trim() && canEngrave(item.product.category) ? engravingPrice : 0)
  const lineTotal = (item: CartItem) => unitPrice(item) * item.quantity

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId))
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId)
      return
    }
    setItems((prev) => prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item)))
  }

  const clearCart = () => setItems([])

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce((sum, item) => sum + lineTotal(item), 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        setCertificate,
        setItemOptions,
        certificatePrice,
        engravingPrice,
        canEngrave,
        engravingMaxChars,
        lineTotal,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within CartProvider")
  }
  return context
}
