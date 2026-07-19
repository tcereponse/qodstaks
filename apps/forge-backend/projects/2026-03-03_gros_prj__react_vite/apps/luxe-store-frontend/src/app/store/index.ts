import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  imageUrl: string
}

export interface AppState {
  user: { id: string; email: string } | null
  cart: CartItem[]
  notifications: Array<{ id: string; message: string; type: 'info' | 'success' | 'error' }>
  setUser: (user: AppState['user']) => void
  addToCart: (item: CartItem) => void
  removeFromCart: (itemId: string) => void
  updateQuantity: (itemId: string, quantity: number) => void
  addNotification: (message: string, type?: 'info' | 'success' | 'error') => void
  clearNotifications: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      cart: [],
      notifications: [],
      setUser: (user) => set({ user }),
      addToCart: (item) =>
        set((state) => {
          const existing = state.cart.find((i) => i.id === item.id)
          if (existing) {
            return {
              cart: state.cart.map((i) =>
                i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
              )
            }
          }
          return { cart: [...state.cart, item] }
        }),
      removeFromCart: (itemId) =>
        set((state) => ({ cart: state.cart.filter((i) => i.id !== itemId) })),
      updateQuantity: (itemId, quantity) =>
        set((state) => ({
          cart: state.cart.map((i) => (i.id === itemId ? { ...i, quantity } : i))
        })),
      addNotification: (message, type = 'info') =>
        set((state) => ({
          notifications: [
            ...state.notifications,
            { id: Date.now().toString(), message, type }
          ]
        })),
      clearNotifications: () => set({ notifications: [] })
    }),
    {
      name: 'luxe-store-storage',
      partialize: (state) => ({ user: state.user, cart: state.cart })
    }
  )
)