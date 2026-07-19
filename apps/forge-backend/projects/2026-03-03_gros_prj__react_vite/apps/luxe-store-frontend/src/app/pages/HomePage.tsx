import { useEffect } from 'react'
import CanvasRenderer from '../../engine/canvas/CanvasRenderer.tsx'
import { initialCanvasData } from '../data/canvas.data.ts'
import { useAppStore } from '../store/index.ts'

export default function HomePage() {
  const addNotification = useAppStore((state) => state.addNotification)

  useEffect(() => {
    addNotification('Welcome to LUXE Store', 'success')
  }, [addNotification])

  return (
    <div className="canvas-container">
      <CanvasRenderer components={initialCanvasData} />
    </div>
  )
}