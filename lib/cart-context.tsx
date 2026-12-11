"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { CartItem, Product } from "./types"

interface CartContextType {
  items: CartItem[]
  addItem: (product: Product, quantity?: number) => void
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
              return max ? { product: p, quantity: Math.min(it.quantity, max) } : null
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

  const addItem = (product: Product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
        )
      }
      return [...prev, { product, quantity }]
    })
  }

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
  const totalPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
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
