import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

export interface AppState {
  user: any | null
  tenant: any | null
  canvasData: any[]
  setUser: (user: any) => void
  setTenant: (tenant: any) => void
  setCanvasData: (data: any[]) => void
}

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        tenant: null,
        canvasData: [],
        setUser: (user) => set({ user }),
        setTenant: (tenant) => set({ tenant }),
        setCanvasData: (canvasData) => set({ canvasData }),
      }),
      {
        name: 'app-storage',
      }
    )
  )
)