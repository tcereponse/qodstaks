import { Routes, Route } from 'react-router-dom'
import { Toaster } from '@radix-ui/react-toast'
import { InteractionEngineProvider } from '@/engine/bindings/InteractionEngine'
import { CanvasRenderer } from '@/components/canvas/CanvasRenderer'
import { router } from '@/app/router'
import { useAppDispatch } from '@/app/store'
import { useEffect } from 'react'
import { initializeSocket } from '@/services/socket'

export default function App() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const cleanup = initializeSocket(dispatch)
    return cleanup
  }, [dispatch])

  return (
    <InteractionEngineProvider>
      <CanvasRenderer />
      <Routes>
        {router.map((route) => (
          <Route key={route.path} path={route.path} element={route.element} />
        ))}
      </Routes>
      <Toaster />
    </InteractionEngineProvider>
  )
}