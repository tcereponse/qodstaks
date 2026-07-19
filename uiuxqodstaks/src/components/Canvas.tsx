// Canvas.tsx
import React, { useState, useRef, useCallback } from 'react';

interface CanvasProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

interface FeatureCard {
  icon: React.ReactNode;
  title: string;
  desc: string;
}

const featureCards: FeatureCard[] = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <rect x="2" y="4" width="24" height="20" rx="3" stroke="#7c9eff" strokeWidth="1.5"/>
        <line x1="2" y1="10" x2="26" y2="10" stroke="#7c9eff" strokeWidth="1.2"/>
        <line x1="8" y1="4" x2="8" y2="10" stroke="#7c9eff" strokeWidth="1.2"/>
        <rect x="5" y="14" width="7" height="6" rx="1" fill="rgba(124,158,255,0.3)"/>
        <rect x="15" y="14" width="9" height="2.5" rx="0.8" fill="rgba(124,158,255,0.3)"/>
        <rect x="15" y="18" width="6" height="2.5" rx="0.8" fill="rgba(124,158,255,0.3)"/>
        <path d="M2 6C1 6 1 7 2 7" stroke="#7c9eff" strokeWidth="0.8"/>
        <circle cx="22" cy="7" r="1.5" fill="#4f6ef7"/>
        <path d="M21.5 6.5L22 7L23 6" stroke="white" strokeWidth="0.8" strokeLinecap="round"/>
      </svg>
    ),
    title: 'AI-Driven Layouts',
    desc: 'Craft stunning, responsive web experiences efficiently using Qodstaks AI Forge.',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <rect x="2" y="2" width="11" height="11" rx="2" stroke="#7c9eff" strokeWidth="1.3"/>
        <rect x="15" y="2" width="11" height="11" rx="2" stroke="#7c9eff" strokeWidth="1.3"/>
        <rect x="2" y="15" width="11" height="11" rx="2" stroke="#7c9eff" strokeWidth="1.3"/>
        <rect x="15" y="15" width="11" height="11" rx="2" stroke="#7c9eff" strokeWidth="1.3"/>
        <circle cx="7.5" cy="7.5" r="2" fill="rgba(124,158,255,0.4)"/>
        <circle cx="20.5" cy="7.5" r="2" fill="rgba(124,158,255,0.4)"/>
        <circle cx="7.5" cy="20.5" r="2" fill="rgba(124,158,255,0.4)"/>
        <rect x="17" y="17" width="7" height="1.5" rx="0.8" fill="rgba(124,158,255,0.4)"/>
        <rect x="17" y="21" width="5" height="1.5" rx="0.8" fill="rgba(124,158,255,0.4)"/>
      </svg>
    ),
    title: 'Smart Component Library',
    desc: 'Craft stunning, responsive web experiences efficiently using Qodstaks AI Forge. Start building today.',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="10" r="5" stroke="#7c9eff" strokeWidth="1.3"/>
        <circle cx="7" cy="20" r="4" stroke="#7c9eff" strokeWidth="1.3"/>
        <circle cx="21" cy="20" r="4" stroke="#7c9eff" strokeWidth="1.3"/>
        <line x1="11" y1="13" x2="8" y2="17" stroke="#7c9eff" strokeWidth="1.2"/>
        <line x1="17" y1="13" x2="20" y2="17" stroke="#7c9eff" strokeWidth="1.2"/>
        <circle cx="14" cy="10" r="2" fill="rgba(79,110,247,0.5)"/>
        <path d="M12 19.5L13.5 21L16 18" stroke="#7c9eff" strokeWidth="1" strokeLinecap="round"/>
      </svg>
    ),
    title: 'Real-time Collaboration',
    desc: 'Craft stunning, responsive web experiences efficiently using Qodstaks AI Forge.',
  },
];

const LandingPagePreview: React.FC<{ selectedId: string | null; onSelect: (id: string) => void }> = ({
  selectedId, onSelect,
}) => {
  const selStyle = (id: string): React.CSSProperties => ({
    outline: selectedId === id ? '2px solid #4f6ef7' : '2px solid transparent',
    outlineOffset: '2px', borderRadius: '4px', cursor: 'pointer',
    transition: 'outline 0.1s',
  });

  return (
    <div style={{
      background: '#0f172a', borderRadius: '10px', overflow: 'hidden',
      boxShadow: '0 20px 60px rgba(0,0,0,0.5)', minWidth: '600px', maxWidth: '760px', width: '100%',
    }}>
      {/* Navbar */}
      <div
        onClick={() => onSelect('header')}
        style={{
          ...selStyle('header'),
          background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(10px)',
          padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '20px', height: '20px', background: 'linear-gradient(135deg, #4f6ef7, #7c9eff)', borderRadius: '5px' }} />
          <span style={{ fontSize: '12px', fontWeight: '700', color: '#e2e8f0' }}>Qodstaks</span>
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          {['Home', 'Components', 'Pricing'].map(item => (
            <span key={item} style={{ fontSize: '10px', color: '#94a3b8', cursor: 'pointer' }}>{item}</span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '10px', color: '#94a3b8', cursor: 'pointer' }}>Login</span>
          <button style={{
            fontSize: '9px', fontWeight: '600', color: '#fff',
            background: 'linear-gradient(135deg, #3b5bdb, #4c6ef5)',
            border: 'none', borderRadius: '5px', padding: '5px 11px', cursor: 'pointer',
          }}>Sign up</button>
        </div>
      </div>

      {/* Hero */}
      <div
        onClick={() => onSelect('hero-section')}
        style={{
          ...selStyle('hero-section'),
          display: 'flex', gap: '20px', padding: '32px 24px 24px',
          background: 'linear-gradient(135deg, #0f172a 0%, #1a1f3a 50%, #0f172a 100%)',
          alignItems: 'center',
        }}
      >
        <div style={{ flex: '0 0 55%' }}>
          <h1 style={{
            fontSize: '22px', fontWeight: '800', lineHeight: '1.2',
            color: '#e2e8f0', marginBottom: '12px', letterSpacing: '-0.5px',
          }}>
            Elevate Your Digital<br />
            Presence with AI-<br />
            <span style={{ color: '#7c9eff' }}>Powered Design</span>
          </h1>
          <p style={{ fontSize: '9.5px', color: '#64748b', lineHeight: '1.6', marginBottom: '16px' }}>
            Craft stunning, responsive web experiences efficiently<br />
            using Qodstaks AI Forge. Start building today.
          </p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button style={{
              fontSize: '9.5px', fontWeight: '600', color: '#fff',
              background: 'linear-gradient(135deg, #3b5bdb, #4c6ef5)',
              border: 'none', borderRadius: '5px', padding: '7px 14px', cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(79,110,247,0.4)',
            }}>Get Started</button>
            <button style={{
              fontSize: '9.5px', fontWeight: '500', color: '#94a3b8',
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '5px', padding: '7px 14px', cursor: 'pointer',
            }}>Learn More</button>
          </div>
        </div>
        {/* Hero image */}
        <div style={{
          flex: '0 0 42%', height: '160px', borderRadius: '10px', overflow: 'hidden',
          background: 'linear-gradient(135deg, #1a2540, #2d3a6b)',
          display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
          position: 'relative', boxShadow: '0 8px 24px rgba(79,110,247,0.2)',
        }}>
          <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
            {/* Stylized city skyline */}
            {[
              { x: 5, w: 14, h: 110, c: '#1e2d5a' }, { x: 22, w: 10, h: 90, c: '#1a2850' },
              { x: 35, w: 18, h: 130, c: '#223265' }, { x: 56, w: 12, h: 100, c: '#1e2d5a' },
              { x: 71, w: 20, h: 120, c: '#28397a' }, { x: 94, w: 14, h: 95, c: '#1e2d5a' },
              { x: 110, w: 10, h: 80, c: '#1a2850' }, { x: 123, w: 22, h: 140, c: '#2d3f8a' },
              { x: 148, w: 12, h: 105, c: '#1e2d5a' }, { x: 163, w: 16, h: 115, c: '#223265' },
              { x: 182, w: 8, h: 75, c: '#1a2850' },
            ].map((b, i) => (
              <div key={i} style={{
                position: 'absolute', bottom: 0, left: b.x, width: b.w, height: b.h,
                background: b.c, borderTop: '1px solid rgba(79,110,247,0.2)',
              }}>
                {Array.from({ length: Math.floor(b.h / 18) }).map((_, j) => (
                  <div key={j} style={{
                    position: 'absolute', top: j * 18 + 4, left: 2, right: 2, height: 6,
                    display: 'flex', gap: '2px',
                  }}>
                    {Array.from({ length: Math.floor(b.w / 6) }).map((_, k) => (
                      <div key={k} style={{
                        flex: 1, height: '100%', borderRadius: '1px',
                        background: Math.random() > 0.4 ? 'rgba(124,158,255,0.6)' : 'rgba(79,110,247,0.15)',
                      }} />
                    ))}
                  </div>
                ))}
              </div>
            ))}
            {/* Glow */}
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0, height: '50px',
              background: 'linear-gradient(to top, rgba(79,110,247,0.15), transparent)',
            }} />
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(135deg, rgba(59,91,219,0.08) 0%, rgba(124,158,255,0.05) 100%)',
            }} />
          </div>
        </div>
      </div>

      {/* Features */}
      <div
        onClick={() => onSelect('features-1')}
        style={{
          ...selStyle('features-1'),
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px',
          padding: '16px 24px 20px',
          background: '#0f172a',
          borderTop: '1px solid rgba(255,255,255,0.04)',
        }}
      >
        {featureCards.map((card, i) => (
          <div key={i} style={{
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '8px', padding: '14px',
            display: 'flex', flexDirection: 'column', gap: '8px',
          }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '10px',
              background: 'rgba(79,110,247,0.12)', border: '1px solid rgba(79,110,247,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {card.icon}
            </div>
            <p style={{ fontSize: '9.5px', fontWeight: '600', color: '#e2e8f0' }}>{card.title}</p>
            <p style={{ fontSize: '8px', color: '#64748b', lineHeight: '1.6' }}>{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const Canvas: React.FC<CanvasProps> = ({ selectedId, onSelect }) => {
  const [zoom, setZoom] = useState(100);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isPanning, setIsPanning] = useState(false);
  const [spaceDown, setSpaceDown] = useState(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -10 : 10;
      setZoom(z => Math.max(30, Math.min(200, z + delta)));
    }
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && spaceDown)) {
      setIsPanning(true);
      lastMouse.current = { x: e.clientX, y: e.clientY };
      e.preventDefault();
    }
  }, [spaceDown]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      setPanX(p => p + dx);
      setPanY(p => p + dy);
      lastMouse.current = { x: e.clientX, y: e.clientY };
    }
  }, [isPanning]);

  const handleMouseUp = () => setIsPanning(false);

  return (
    <div style={{
      flex: 1, background: '#141924', position: 'relative', overflow: 'hidden',
      cursor: isPanning ? 'grabbing' : spaceDown ? 'grab' : 'default',
    }}
      ref={canvasRef}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      tabIndex={0}
      onKeyDown={e => e.code === 'Space' && setSpaceDown(true)}
      onKeyUp={e => e.code === 'Space' && setSpaceDown(false)}
    >
      {/* Grid background */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle, rgba(79,110,247,0.12) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
        backgroundPosition: `${panX}px ${panY}px`,
        pointerEvents: 'none',
      }} />

      {/* Project label */}
      <div style={{
        position: 'absolute', top: '12px', left: '50%', transform: 'translateX(-50%)',
        fontSize: '11px', color: '#4b5563', fontWeight: '500', pointerEvents: 'none',
        letterSpacing: '0.3px',
      }}>
        New Project – Landing Page
      </div>

      {/* Zoom controls */}
      <div style={{
        position: 'absolute', bottom: '16px', right: '16px',
        display: 'flex', alignItems: 'center', gap: '6px',
        background: '#1e2533', borderRadius: '8px', padding: '4px 8px',
        border: '1px solid #2d3748', zIndex: 10,
      }}>
        <button
          onClick={() => setZoom(z => Math.max(30, z - 10))}
          style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '16px', padding: '0 4px', lineHeight: 1 }}
        >−</button>
        <span style={{ fontSize: '11px', color: '#9ca3af', minWidth: '38px', textAlign: 'center' }}>{zoom}%</span>
        <button
          onClick={() => setZoom(z => Math.min(200, z + 10))}
          style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '16px', padding: '0 4px', lineHeight: 1 }}
        >+</button>
        <div style={{ width: '1px', height: '16px', background: '#2d3748', margin: '0 2px' }} />
        <button
          onClick={() => { setZoom(100); setPanX(0); setPanY(0); }}
          style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '10px', padding: '2px 4px' }}
        >Fit</button>
      </div>

      {/* Canvas content */}
      <div style={{
        position: 'absolute',
        transform: `translate(calc(-50% + ${panX}px), calc(-50% + ${panY}px)) scale(${zoom / 100})`,
        top: '50%', left: '50%',
        transformOrigin: 'center center',
        transition: isPanning ? 'none' : 'transform 0.05s',
      }}>
        <LandingPagePreview selectedId={selectedId} onSelect={onSelect} />
      </div>
    </div>
  );
};

export default Canvas;
