import CanvasRenderer from '../components/canvas/CanvasRenderer'
import { initialCanvasData } from '../app/data/canvas.data'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <CanvasRenderer canvasData={initialCanvasData} />
    </div>
  )
}