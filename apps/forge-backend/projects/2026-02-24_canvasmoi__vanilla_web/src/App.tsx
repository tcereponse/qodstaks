import { useEffect } from 'react';
import { CanvasRenderer } from './EndUser/CanvasRenderer';
import { EventBus } from './TransmissionNetwork/EventBus';
import { StateManager } from './Microgrid/StateManager';
import { CanvasParser } from './Substation/CanvasParser';
import { AppRouter } from './CentralController/AppRouter';

export default function App() {
  useEffect(() => {
    // Initialize Pentagon Architecture layers
    EventBus.getInstance().initialize();
    StateManager.getInstance().initialize();
    
    // Load initial canvas configuration
    const parser = CanvasParser.getInstance();
    parser.loadCanvasConfig();
  }, []);

  return (
    <div className="min-h-screen bg-primary text-text">
      <AppRouter />
      <CanvasRenderer />
    </div>
  );
}