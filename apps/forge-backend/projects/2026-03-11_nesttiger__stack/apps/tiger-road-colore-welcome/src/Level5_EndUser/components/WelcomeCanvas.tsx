import { useEffect, useRef } from 'react';
import { useInteraction } from '../engine/bindings/InteractionProvider.tsx';

interface CanvasElement {
  id: string;
  type: 'rectangle' | 'circle' | 'path' | 'text';
  props: {
    x: number;
    y: number;
    width?: number;
    height?: number;
    radius?: number;
    fill: string;
    stroke?: string;
    [key: string]: any;
  };
  interaction?: {
    onHover?: () => void;
    onClick?: keyof ReturnType<typeof useInteraction>;
    onClickArgs?: any[];
  };
}

export default function WelcomeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const interaction = useInteraction();

  const elements: CanvasElement[] = [
    {
      id: 'bg-gradient',
      type: 'rectangle',
      props: {
        x: 0,
        y: 0,
        width: 800,
        height: 600,
        fill: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
      },
    },
    {
      id: 'tiger-circle',
      type: 'circle',
      props: {
        x: 400,
        y: 300,
        radius: 100,
        fill: 'radial-gradient(circle, #ff6b35 0%, #ff8e53 100%)',
        stroke: '#ffd166',
        strokeWidth: 4,
      },
      interaction: {
        onHover: () => console.log('Hovering tiger circle'),
        onClick: 'showNotification',
        onClickArgs: ['Tiger Circle', 'You clicked the tiger energy core!'],
      },
    },
    {
      id: 'road-path',
      type: 'path',
      props: {
        d: 'M 100 400 L 700 200',
        stroke: '#4cc9f0',
        strokeWidth: 8,
        strokeLinecap: 'round',
        fill: 'none',
      },
    },
    {
      id: 'title-text',
      type: 'text',
      props: {
        x: 400,
        y: 150,
        text: 'TIGER ROAD',
        fill: '#ffffff',
        font: 'bold 48px sans-serif',
        textAlign: 'center',
        textBaseline: 'middle',
      },
    },
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    const handleResize = () => {
      canvas.width = canvas.clientWidth * window.devicePixelRatio;
      canvas.height = canvas.clientHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const draw = () => {
      ctx.clearRect(0, 0, canvas