// App.tsx
import React, { useState, useCallback } from 'react';
import TopBar from './components/TopBar';
import LeftSidebar from './components/LeftSidebar';
import Canvas from './components/Canvas';
import RightPanel from './components/RightPanel';
import { InspectorState } from './types';

const defaultInspector: InspectorState = {
  section: 'hero-section',
  typography: {
    fontFamily: 'Inter',
    weight: 'Bold',
    size: 48,
    lineHeight: 1.2,
    color: '#e2e8f0',
    lightColor: '#94a3b8',
  },
  layout: {
    padding: 64,
    margin: 24,
    alignment: 'Center',
    width: 'Full',
  },
  background: {
    type: 'gradient',
    color1: '#0f172a',
    color2: '#1a2540',
  },
  effects: {
    shadow: 'Large',
    glassmorphism: true,
  },
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('tiger');
  const [selectedId, setSelectedId] = useState<string | null>('hero-section');
  const [inspector, setInspector] = useState<InspectorState>(defaultInspector);

  const handleInspectorChange = useCallback((key: string, subKey: string, value: any) => {
    setInspector(prev => ({
      ...prev,
      [key]: { ...(prev as any)[key], [subKey]: value },
    }));
  }, []);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      width: '100vw', height: '100vh',
      background: '#0a0d12', overflow: 'hidden',
      fontFamily: 'Inter, sans-serif',
    }}>
      <TopBar activeTab={activeTab} onTabChange={setActiveTab} />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <LeftSidebar selectedId={selectedId} onSelect={setSelectedId} />
        <Canvas selectedId={selectedId} onSelect={setSelectedId} />
        <RightPanel inspector={inspector} onInspectorChange={handleInspectorChange} />
      </div>
    </div>
  );
};

export default App;
