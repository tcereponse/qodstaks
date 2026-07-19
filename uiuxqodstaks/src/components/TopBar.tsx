// TopBar.tsx
import React from 'react';

interface TopBarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const QodstaksLogo: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="13" stroke="#4f6ef7" strokeWidth="2"/>
    <circle cx="14" cy="14" r="8" fill="#1a2340"/>
    <path d="M10 14 L14 10 L18 14 L14 18 Z" fill="#4f6ef7"/>
    <circle cx="14" cy="14" r="2.5" fill="#7c9eff"/>
  </svg>
);

const SparkleIcon: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <path d="M8 1L9.5 6.5L15 8L9.5 9.5L8 15L6.5 9.5L1 8L6.5 6.5L8 1Z" fill={color}/>
  </svg>
);

const TopBar: React.FC<TopBarProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'tiger', label: 'Tiger AI', icon: '🐯', gradient: 'linear-gradient(135deg, #e86a1a, #c44a00)' },
    { id: 'tinger', label: 'Tinger AI', icon: null, hasSparkle: true },
    { id: 'generate', label: 'Generate', icon: null, hasSparkle: true, isAccent: true },
    { id: 'templates', label: 'Templates', icon: null, isTemplates: true },
  ];

  return (
    <div style={{
      height: '52px',
      background: '#0d1117',
      borderBottom: '1px solid #1e2533',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px',
      flexShrink: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '160px' }}>
        <QodstaksLogo />
        <span style={{ fontSize: '14px', fontWeight: '600', color: '#e2e8f0', letterSpacing: '0.3px' }}>
          Qodstaks AI Forge
        </span>
      </div>

      {/* Center Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {tabs.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '8px',
                border: isActive && tab.id === 'tiger' ? '1px solid rgba(232,106,26,0.5)' :
                        isActive && tab.id === 'generate' ? 'none' :
                        isActive ? '1px solid #2d3748' : '1px solid transparent',
                background: tab.id === 'tiger' && isActive
                  ? 'linear-gradient(135deg, rgba(232,106,26,0.2), rgba(196,74,0,0.15))'
                  : tab.id === 'generate'
                  ? 'linear-gradient(135deg, #3b5bdb, #4c6ef5)'
                  : isActive ? '#161b22' : 'transparent',
                cursor: 'pointer',
                color: tab.id === 'generate' ? '#fff' : '#c9d1d9',
                fontSize: '13px',
                fontWeight: '500',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => {
                if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = '#161b22';
              }}
              onMouseLeave={e => {
                if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
              }}
            >
              {tab.icon && <span>{tab.icon}</span>}
              {tab.hasSparkle && tab.id !== 'generate' && (
                <span style={{ color: '#7c9eff' }}>
                  <SparkleIcon size={14} color="#7c9eff" />
                </span>
              )}
              {tab.id === 'generate' && (
                <span style={{ color: 'rgba(255,255,255,0.9)' }}>
                  <SparkleIcon size={14} color="rgba(255,255,255,0.9)" />
                </span>
              )}
              {tab.isTemplates && (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ marginRight: '2px' }}>
                  <rect x="1" y="1" width="5" height="5" rx="1" fill="#8892a4"/>
                  <rect x="8" y="1" width="5" height="5" rx="1" fill="#8892a4"/>
                  <rect x="1" y="8" width="5" height="5" rx="1" fill="#8892a4"/>
                  <rect x="8" y="8" width="5" height="5" rx="1" fill="#8892a4"/>
                </svg>
              )}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '160px', justifyContent: 'flex-end' }}>
        <button
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '6px 14px', borderRadius: '8px',
            border: '1px solid #2d3748', background: '#161b22',
            color: '#c9d1d9', fontSize: '13px', fontWeight: '500',
            cursor: 'pointer',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 10V12H5L11.5 5.5L8.5 2.5L2 10Z" fill="none" stroke="#8892a4" strokeWidth="1.2"/>
            <path d="M9.5 1.5L12.5 4.5" stroke="#8892a4" strokeWidth="1.2"/>
          </svg>
          Export
        </button>
        <button
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '6px 14px', borderRadius: '8px',
            border: '1px solid #2d3748', background: '#161b22',
            color: '#c9d1d9', fontSize: '13px', fontWeight: '500',
            cursor: 'pointer',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="7" r="5.5" stroke="#8892a4" strokeWidth="1.2"/>
            <path d="M5.5 5C5.5 4.17 6.17 3.5 7 3.5C7.83 3.5 8.5 4.17 8.5 5C8.5 5.83 7.83 6.5 7 6.5V8" stroke="#8892a4" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
          Preview
        </button>
      </div>
    </div>
  );
};

export default TopBar;
