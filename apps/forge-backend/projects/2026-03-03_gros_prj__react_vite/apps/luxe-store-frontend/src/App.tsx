import { BrowserRouter } from 'react-router-dom'
import { HeroUIProvider } from '@heroui/react'
import { WebSocketProvider } from './app/providers/WebSocketProvider.tsx'
import { InteractionProvider } from './engine/bindings/InteractionProvider.tsx'
import AppRouter from './app/router.tsx'

export default function App() {
  return (
    <BrowserRouter>
      <HeroUIProvider>
        <WebSocketProvider>
          <InteractionProvider>
            <AppRouter />
          </InteractionProvider>
        </WebSocketProvider>
      </HeroUIProvider>
    </BrowserRouter>
  )
}