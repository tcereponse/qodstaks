import { CanvasRenderer } from '../engine/canvas/CanvasRenderer.tsx';
import { initialCanvasData } from '../data/canvas.data.ts';

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 text-foreground">
      <CanvasRenderer canvasData={initialCanvasData} />
    </div>
  );
}