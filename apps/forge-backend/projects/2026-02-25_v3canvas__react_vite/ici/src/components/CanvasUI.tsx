import React from 'react';
import { CanvasButton } from '@/components/CanvasButton';

const canvasComponents = [
  {
    type: 'Button',
    props: { children: 'contact' },
    styles: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      color: '#e2e8f0',
      fontSize: '16px',
      fontWeight: 'regular',
      textAlign: 'center',
      padding: '128px',
      margin: '18px',
      borderRadius: '0px',
      width: 'auto',
      height: 'auto',
      position: 'absolute',
      top: '120px',
      left: '60px',
      zIndex: 10,
      opacity: 1,
      boxShadow: 'none',
      backdropFilter: 'blur(10px)',
      background: 'linear-gradient(221deg, rgba(255, 255, 255, 0.1), #0f172a)'
    }
  },
  {
    type: 'Button',
    props: { children: 'Action' },
    styles: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      color: '#e2e8f0',
      fontSize: '16px',
      fontWeight: 'regular',
      textAlign: 'left',
      padding: '0px',
      margin: '0px',
      borderRadius: '0px',
      width: '100%',
      height: 'auto',
      position: 'absolute',
      top: '80px',
      left: '80px',
      zIndex: 1,
      opacity: 1,
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      backdropFilter: 'blur(10px)',
      background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1), #0f172a)'
    },
    interactions: [
      {
        trigger: 'onClick',
        binding: 'openUrl',
        target: 'https://www.youtube.com/watch?v=5D4UA3yW7yA'
      }
    ]
  }
];

export const CanvasUI: React.FC = () => (
  <div style={{ position: 'relative', minHeight: 300 }}>
    {canvasComponents.map((comp, idx) => (
      <CanvasButton key={idx} styles={comp.styles} interactions={comp.interactions}>
        {comp.props.children}
      </CanvasButton>
    ))}
  </div>
);
