// LeftSidebar.tsx
import React, { useState } from 'react';
import { ComponentNode } from '../types';
import { componentTree } from '../data';

interface TreeItemProps {
  node: ComponentNode;
  depth: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
  expandedIds: Set<string>;
}

const getNodeIcon = (type: string, name: string) => {
  if (name === 'Logo') return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <rect x="1" y="1" width="10" height="10" rx="2" stroke="#8892a4" strokeWidth="1.2"/>
      <circle cx="6" cy="6" r="2.5" fill="#8892a4"/>
    </svg>
  );
  if (type === 'page') return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <rect x="1" y="1" width="10" height="10" rx="2" stroke="#4f6ef7" strokeWidth="1.2"/>
      <line x1="3" y1="4" x2="9" y2="4" stroke="#4f6ef7" strokeWidth="1"/>
      <line x1="3" y1="6.5" x2="9" y2="6.5" stroke="#4f6ef7" strokeWidth="1"/>
      <line x1="3" y1="9" x2="6" y2="9" stroke="#4f6ef7" strokeWidth="1"/>
    </svg>
  );
  if (type === 'section') return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <rect x="1" y="1" width="10" height="10" rx="2" stroke="#e86a1a" strokeWidth="1.2"/>
      <line x1="1" y1="4" x2="11" y2="4" stroke="#e86a1a" strokeWidth="0.8"/>
    </svg>
  );
  if (type === 'group') return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <rect x="1" y="3" width="4" height="4" rx="1" stroke="#6b7280" strokeWidth="1"/>
      <rect x="7" y="3" width="4" height="4" rx="1" stroke="#6b7280" strokeWidth="1"/>
    </svg>
  );
  if (type === 'text') return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <text x="1" y="10" fontFamily="serif" fontSize="11" fill="#8892a4" fontWeight="bold">T</text>
    </svg>
  );
  if (type === 'image') return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <rect x="1" y="2" width="10" height="8" rx="1.5" stroke="#8892a4" strokeWidth="1"/>
      <circle cx="4" cy="5" r="1.2" fill="#8892a4"/>
      <path d="M1 9L4 6L6 8L8 6L11 9" stroke="#8892a4" strokeWidth="0.8"/>
    </svg>
  );
  if (type === 'nav') return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <line x1="1" y1="3" x2="11" y2="3" stroke="#8892a4" strokeWidth="1.2"/>
      <line x1="1" y1="6" x2="8" y2="6" stroke="#8892a4" strokeWidth="1.2"/>
      <line x1="1" y1="9" x2="6" y2="9" stroke="#8892a4" strokeWidth="1.2"/>
    </svg>
  );
  return <span style={{ width: 12, height: 12 }} />;
};

const ChevronIcon: React.FC<{ expanded: boolean }> = ({ expanded }) => (
  <svg
    width="10" height="10" viewBox="0 0 10 10" fill="none"
    style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s ease', flexShrink: 0 }}
  >
    <path d="M3.5 2L6.5 5L3.5 8" stroke="#6b7280" strokeWidth="1.3" strokeLinecap="round"/>
  </svg>
);

const TreeItem: React.FC<TreeItemProps> = ({ node, depth, selectedId, onSelect, onToggle, expandedIds }) => {
  const isExpanded = expandedIds.has(node.id);
  const isSelected = selectedId === node.id;
  const hasChildren = node.children && node.children.length > 0;
  const indent = depth * 14;

  return (
    <div>
      <div
        onClick={() => {
          onSelect(node.id);
          if (hasChildren) onToggle(node.id);
        }}
        style={{
          display: 'flex', alignItems: 'center', gap: '4px',
          padding: `4px 8px 4px ${8 + indent}px`,
          cursor: 'pointer',
          background: isSelected ? 'rgba(79,110,247,0.15)' : 'transparent',
          borderLeft: isSelected ? '2px solid #4f6ef7' : '2px solid transparent',
          borderRadius: '0 4px 4px 0',
          userSelect: 'none',
          transition: 'background 0.1s',
        }}
        onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.04)'; }}
        onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
      >
        <span style={{ width: 14, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {hasChildren ? <ChevronIcon expanded={isExpanded} /> : <span style={{ width: 10 }} />}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          {getNodeIcon(node.type, node.name)}
        </span>
        <span style={{
          fontSize: '12px', color: isSelected ? '#a0b4ff' : '#9ca3af',
          fontWeight: isSelected ? '500' : '400',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          marginLeft: '4px',
        }}>
          {node.name}
        </span>
      </div>
      {hasChildren && isExpanded && (
        <div>
          {node.children!.map(child => (
            <TreeItem
              key={child.id} node={child} depth={depth + 1}
              selectedId={selectedId} onSelect={onSelect}
              onToggle={onToggle} expandedIds={expandedIds}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface LeftSidebarProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const LeftSidebar: React.FC<LeftSidebarProps> = ({ selectedId, onSelect }) => {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    new Set(['landing-page', 'hero-section', 'features-1', 'features-2'])
  );
  const [search, setSearch] = useState('');
  const [activeIconTab, setActiveIconTab] = useState(0);

  const handleToggle = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const iconTabs = [
    { icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.3"/>
        <line x1="2" y1="6" x2="14" y2="6" stroke="currentColor" strokeWidth="1"/>
        <line x1="6" y1="6" x2="6" y2="14" stroke="currentColor" strokeWidth="1"/>
      </svg>
    )},
    { icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="3" y="3" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.2"/>
        <rect x="9" y="3" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.2"/>
        <rect x="3" y="9" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.2"/>
        <rect x="9" y="9" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.2"/>
      </svg>
    )},
    { icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.3"/>
        <circle cx="8" cy="8" r="2" fill="currentColor"/>
      </svg>
    )},
    { icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 2L10 6H14L11 9L12 13L8 11L4 13L5 9L2 6H6Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
      </svg>
    )},
    { icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="2" y="4" width="12" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
        <line x1="5" y1="2" x2="5" y2="5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        <line x1="11" y1="2" x2="11" y2="5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        <line x1="2" y1="8" x2="14" y2="8" stroke="currentColor" strokeWidth="1"/>
      </svg>
    )},
  ];

  return (
    <div style={{
      width: '200px', background: '#0d1117', borderRight: '1px solid #1e2533',
      display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden',
    }}>
      {/* Icon vertical tabs on far left */}
      <div style={{ display: 'flex', height: '100%' }}>
        <div style={{
          width: '36px', background: '#0a0d12', borderRight: '1px solid #1e2533',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', paddingTop: '8px',
        }}>
          {iconTabs.map((tab, i) => (
            <button
              key={i}
              onClick={() => setActiveIconTab(i)}
              style={{
                width: '30px', height: '30px', borderRadius: '6px',
                border: 'none',
                background: activeIconTab === i ? 'rgba(79,110,247,0.15)' : 'transparent',
                color: activeIconTab === i ? '#4f6ef7' : '#6b7280',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.1s',
              }}
            >
              {tab.icon}
            </button>
          ))}
        </div>

        {/* Main panel */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Search */}
          <div style={{ padding: '8px 8px 6px', borderBottom: '1px solid #1e2533' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              background: '#161b22', borderRadius: '6px', padding: '5px 8px',
              border: '1px solid #2d3748',
            }}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ flexShrink: 0 }}>
                <circle cx="5" cy="5" r="3.5" stroke="#6b7280" strokeWidth="1.2"/>
                <path d="M8 8L10.5 10.5" stroke="#6b7280" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
              <input
                type="text" placeholder="Search components..." value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  background: 'none', border: 'none', outline: 'none',
                  color: '#9ca3af', fontSize: '11px', width: '100%',
                }}
              />
            </div>
          </div>

          {/* Tree */}
          <div style={{ flex: 1, overflowY: 'auto', paddingTop: '4px' }}>
            {componentTree.map(node => (
              <TreeItem
                key={node.id} node={node} depth={0}
                selectedId={selectedId} onSelect={onSelect}
                onToggle={handleToggle} expandedIds={expandedIds}
              />
            ))}
          </div>

          {/* Assets Panel */}
          <div style={{ borderTop: '1px solid #1e2533' }}>
            <div style={{
              padding: '8px 10px 6px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                Assets
              </span>
              <button style={{
                background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: '18px', lineHeight: 1,
              }}>+</button>
            </div>
            {/* Image row */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', padding: '0 8px 6px' }}>
              {[
                { bg: 'linear-gradient(135deg, #1a2540, #2d3a6b)', label: 'city' },
                { bg: 'linear-gradient(135deg, #1e1e2e, #3a2a5a)', label: 'team' },
                { bg: 'linear-gradient(135deg, #2a1a3a, #5a2a8a)', label: 'purple' },
                { bg: 'linear-gradient(135deg, #0a1520, #1a3050)', label: 'tech' },
              ].map((item, i) => (
                <div key={i} style={{
                  width: '48px', height: '36px', borderRadius: '5px',
                  background: item.bg, border: '1px solid #2d3748',
                  cursor: 'pointer', overflow: 'hidden',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {i === 0 && (
                    <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
                      <rect x="2" y="10" width="4" height="8" fill="#4f6ef7" opacity="0.7"/>
                      <rect x="8" y="6" width="4" height="12" fill="#4f6ef7" opacity="0.8"/>
                      <rect x="14" y="8" width="4" height="10" fill="#4f6ef7" opacity="0.6"/>
                      <rect x="20" y="12" width="3" height="6" fill="#4f6ef7" opacity="0.5"/>
                    </svg>
                  )}
                  {i === 1 && (
                    <svg width="28" height="20" viewBox="0 0 28 20" fill="none">
                      <circle cx="8" cy="7" r="3" fill="#6b7280"/>
                      <circle cx="14" cy="7" r="3" fill="#6b7280"/>
                      <circle cx="20" cy="7" r="3" fill="#6b7280"/>
                      <rect x="3" y="12" width="22" height="6" rx="2" fill="#4b5563"/>
                    </svg>
                  )}
                </div>
              ))}
            </div>
            {/* Icon row */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', padding: '0 8px 8px' }}>
              {[
                { color: '#3b82f6', shape: 'shield' },
                { color: '#10b981', shape: 'v' },
                { color: '#6366f1', shape: 'swirl' },
                { color: '#f59e0b', shape: 'box' },
                { color: '#3b82f6', shape: 'globe' },
                { color: '#10b981', shape: 'node' },
                { color: '#8b5cf6', shape: 'pencil' },
                { color: '#06b6d4', shape: 'cursor' },
              ].map((item, i) => (
                <div key={i} style={{
                  width: '36px', height: '36px', borderRadius: '8px',
                  background: `${item.color}22`, border: `1.5px solid ${item.color}55`,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'transform 0.1s',
                }}
                  onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.08)'}
                  onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)'}
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    {item.shape === 'shield' && <path d="M9 2L3 5V9C3 12.3 5.7 15.4 9 16C12.3 15.4 15 12.3 15 9V5L9 2Z" stroke={item.color} strokeWidth="1.3"/>}
                    {item.shape === 'v' && <path d="M3 4L9 14L15 4" stroke={item.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>}
                    {item.shape === 'swirl' && <path d="M9 3C6 3 4 5 4 8C4 11 6 13 9 13C12 13 14 11 14 8" stroke={item.color} strokeWidth="1.5" strokeLinecap="round"/>}
                    {item.shape === 'box' && <rect x="3" y="3" width="12" height="12" rx="2" stroke={item.color} strokeWidth="1.3"/>}
                    {item.shape === 'globe' && <><circle cx="9" cy="9" r="6" stroke={item.color} strokeWidth="1.3"/><ellipse cx="9" cy="9" rx="3" ry="6" stroke={item.color} strokeWidth="1"/><line x1="3" y1="9" x2="15" y2="9" stroke={item.color} strokeWidth="1"/></>}
                    {item.shape === 'node' && <><circle cx="9" cy="9" r="2.5" fill={item.color}/><circle cx="3" cy="5" r="1.5" stroke={item.color} strokeWidth="1.2"/><circle cx="15" cy="5" r="1.5" stroke={item.color} strokeWidth="1.2"/><circle cx="9" cy="15" r="1.5" stroke={item.color} strokeWidth="1.2"/><line x1="3" y1="5" x2="9" y2="9" stroke={item.color} strokeWidth="1"/><line x1="15" y1="5" x2="9" y2="9" stroke={item.color} strokeWidth="1"/><line x1="9" y1="15" x2="9" y2="9" stroke={item.color} strokeWidth="1"/></>}
                    {item.shape === 'pencil' && <path d="M3 13L4.5 9L12 2L16 6L8.5 13.5L4.5 15Z M4.5 9L9 13.5" stroke={item.color} strokeWidth="1.3" strokeLinejoin="round"/>}
                    {item.shape === 'cursor' && <path d="M4 3L4 13L7 10L9.5 15L11 14.5L8.5 9.5L12 8Z" stroke={item.color} strokeWidth="1.3" strokeLinejoin="round"/>}
                  </svg>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeftSidebar;
