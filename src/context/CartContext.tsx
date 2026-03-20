'use client'

import { createContext, useContext, useEffect, useState, useRef, ReactNode } from 'react'

export type CartItem = {
  product_id: string
  name: string
  price: number
  image_url: string
}

type CartContextType = {
  cart: CartItem[]
  addToCart: (item: CartItem) => void
  removeFromCart: (productId: string) => void
  clearCart: () => void
  totalPrice: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const isLoaded = useRef(false)

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('ludex_cart')
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart)
        Promise.resolve().then(() => setCart(parsed))
      } catch (e) {
        console.error('Failed to parse cart', e)
      }
    }
    isLoaded.current = true
  }, [])

  // Save cart to localStorage
  useEffect(() => {
    if (isLoaded.current) {
      localStorage.setItem('ludex_cart', JSON.stringify(cart))
    }
  }, [cart])

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      // For digital goods, maybe we only need one of each
      if (prev.find(i => i.product_id === item.product_id)) {
        return prev // already in cart
      }
      return [...prev, item]
    })
  }

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter(item => item.product_id !== productId))
  }

  const clearCart = () => {
    setCart([])
  }

  const totalPrice = cart.reduce((sum, item) => sum + Number(item.price), 0)

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, totalPrice }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
