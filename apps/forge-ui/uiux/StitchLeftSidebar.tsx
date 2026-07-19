import React, { useState } from 'react';
import { ComponentNode } from '../types/ui-project';
import { ComponentPalette } from './ComponentPalette';

interface TreeItemProps {
    node: ComponentNode;
    depth: number;
    selectedId: string | null;
    onSelect: (id: string | null) => void;
    onToggle: (id: string) => void;
    expandedIds: Set<string>;
    onDeleteNode?: (id: string) => void;
    onUpdateNode?: (id: string, updates: Partial<ComponentNode>) => void;
    onDuplicateNode?: (id: string) => void;
}

const getNodeIcon = (type: string) => {
    if (['Button', 'Input', 'Badge', 'Avatar'].includes(type)) return (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <rect x="1" y="3" width="10" height="6" rx="2" stroke="#4f6ef7" strokeWidth="1.2" />
        </svg>
    );
    if (['Card', 'Alert', 'ProgressBar', 'Tabs'].includes(type)) return (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <rect x="1" y="1" width="10" height="10" rx="2" stroke="#e86a1a" strokeWidth="1.2" />
            <line x1="1" y1="4" x2="11" y2="4" stroke="#e86a1a" strokeWidth="0.8" />
        </svg>
    );
    if (['Navbar', 'DataTable', 'ProductCard', 'CartDrawer', 'PricingCard'].includes(type)) return (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <rect x="1" y="1" width="10" height="10" rx="2" stroke="#10b981" strokeWidth="1.2" />
            <line x1="1" y1="4" x2="11" y2="4" stroke="#10b981" strokeWidth="0.8" />
            <line x1="1" y1="8" x2="11" y2="8" stroke="#10b981" strokeWidth="0.8" />
        </svg>
    );
    return <span style={{ width: 12, height: 12 }} />;
};

const ChevronIcon: React.FC<{ expanded: boolean }> = ({ expanded }) => (
    <svg
        width="10" height="10" viewBox="0 0 10 10" fill="none"
        style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s ease', flexShrink: 0 }}
    >
        <path d="M3.5 2L6.5 5L3.5 8" stroke="#6b7280" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
);

const TreeItem: React.FC<TreeItemProps> = ({ node, depth, selectedId, onSelect, onToggle, expandedIds, onDeleteNode, onUpdateNode, onDuplicateNode }) => {
    const isExpanded = expandedIds.has(node.id);
    const isSelected = selectedId === node.id;
    const hasChildren = node.children && node.children.length > 0;
    const indent = depth * 14;

    const [hovered, setHovered] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(node.name || node.type);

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
                    background: isSelected ? 'rgba(79,110,247,0.15)' : (hovered ? 'rgba(255,255,255,0.04)' : 'transparent'),
                    borderLeft: isSelected ? '2px solid #4f6ef7' : '2px solid transparent',
                    borderRadius: '0 4px 4px 0',
                    userSelect: 'none',
                    transition: 'background 0.1s',
                    position: 'relative',
                }}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
            >
                <span style={{ width: 14, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {hasChildren ? <ChevronIcon expanded={isExpanded} /> : <span style={{ width: 10 }} />}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                    {getNodeIcon(node.type)}
                </span>
                <span
                    onDoubleClick={(e) => {
                        e.stopPropagation();
                        setIsEditing(true);
                        setEditValue(node.name || node.type);
                    }}
                    style={{
                        fontSize: '12px', color: isSelected ? '#a0b4ff' : '#9ca3af',
                        fontWeight: isSelected ? '500' : '400',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        marginLeft: '4px',
                        flex: 1,
                    }}>
                    {isEditing ? (
                        <input
                            autoFocus
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={() => {
                                setIsEditing(false);
                                if (onUpdateNode && editValue !== (node.name || node.type)) {
                                    onUpdateNode(node.id, { name: editValue });
                                }
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    setIsEditing(false);
                                    if (onUpdateNode && editValue !== (node.name || node.type)) {
                                        onUpdateNode(node.id, { name: editValue });
                                    }
                                }
                            }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                background: '#1e2533', border: '1px solid #4f6ef7', color: '#fff',
                                fontSize: '11px', outline: 'none', width: '100%', padding: '2px 4px', borderRadius: '4px'
                            }}
                        />
                    ) : (
                        node.name || node.type
                    )}
                </span>

                {hovered && (
                    <div style={{ display: 'flex', gap: '2px' }}>
                        {onDuplicateNode && (
                            <button
                                onClick={(e) => { e.stopPropagation(); onDuplicateNode(node.id); }}
                                style={{
                                    background: 'transparent', border: 'none', color: '#10b981',
                                    cursor: 'pointer', display: 'flex', alignItems: 'center',
                                    padding: '2px', borderRadius: '4px'
                                }}
                                title="Dupliquer"
                            >
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                            </button>
                        )}
                        {onDeleteNode && (
                            <button
                                onClick={(e) => { e.stopPropagation(); onDeleteNode(node.id); }}
                                style={{
                                    background: 'transparent', border: 'none', color: '#ef4444',
                                    cursor: 'pointer', display: 'flex', alignItems: 'center',
                                    padding: '2px', borderRadius: '4px'
                                }}
                                title="Supprimer"
                            >
                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                    <path d="M3 3L9 9M9 3L3 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                </svg>
                            </button>
                        )}
                    </div>
                )}
            </div>
            {hasChildren && isExpanded && (
                <div>
                    {node.children!.map(child => (
                        <TreeItem
                            key={child.id} node={child} depth={depth + 1}
                            selectedId={selectedId} onSelect={onSelect}
                            onToggle={onToggle} expandedIds={expandedIds}
                            onDeleteNode={onDeleteNode}
                            onUpdateNode={onUpdateNode}
                            onDuplicateNode={onDuplicateNode}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

interface LeftSidebarProps {
    nodes: ComponentNode[];
    selectedId: string | null;
    onSelect: (id: string | null) => void;
    onAddNode: (node: ComponentNode) => void;
    onDeleteNode: (id: string) => void;
    onUpdateNode: (id: string, updates: Partial<ComponentNode>) => void;
    onDuplicateNode: (id: string) => void;
}

export const StitchLeftSidebar: React.FC<LeftSidebarProps> = ({ nodes, selectedId, onSelect, onAddNode, onDeleteNode, onUpdateNode, onDuplicateNode }) => {
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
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
        {
            label: 'Composants', icon: (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
                    <line x1="2" y1="6" x2="14" y2="6" stroke="currentColor" strokeWidth="1" />
                    <line x1="6" y1="6" x2="6" y2="14" stroke="currentColor" strokeWidth="1" />
                </svg>
            )
        },
        {
            label: 'Layers', icon: (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <rect x="3" y="3" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.2" />
                    <rect x="9" y="3" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.2" />
                    <rect x="3" y="9" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.2" />
                    <rect x="9" y="9" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.2" />
                </svg>
            )
        },
        {
            label: 'Assets', icon: (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.3" />
                    <circle cx="8" cy="8" r="2" fill="currentColor" />
                </svg>
            )
        },
    ];

    return (
        <div style={{
            width: '260px', background: '#0d1117', borderRight: '1px solid #1e2533',
            display: 'flex', flexShrink: 0, overflow: 'hidden',
        }}>
            {/* Icon vertical tabs on far left */}
            <div style={{
                width: '36px', background: '#0a0d12', borderRight: '1px solid #1e2533',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', paddingTop: '8px',
            }}>
                {iconTabs.map((tab, i) => (
                    <button
                        key={i}
                        onClick={() => setActiveIconTab(i)}
                        title={tab.label}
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

                <div style={{ padding: '12px', borderBottom: '1px solid #1e2533', background: '#10151c' }}>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0', letterSpacing: '0.4px' }}>
                        {iconTabs[activeIconTab].label}
                    </span>
                </div>

                {activeIconTab === 0 && (
                    <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px 12px 8px' }}>
                        <ComponentPalette onAdd={onAddNode} />
                    </div>
                )}

                {activeIconTab === 1 && (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        {/* Search */}
                        <div style={{ padding: '8px', borderBottom: '1px solid #1e2533' }}>
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '6px',
                                background: '#161b22', borderRadius: '6px', padding: '5px 8px',
                                border: '1px solid #2d3748',
                            }}>
                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                    <circle cx="5" cy="5" r="3.5" stroke="#6b7280" strokeWidth="1.2" />
                                    <path d="M8 8L10.5 10.5" stroke="#6b7280" strokeWidth="1.2" strokeLinecap="round" />
                                </svg>
                                <input
                                    type="text" placeholder="Rechercher..." value={search}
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
                            {nodes.length === 0 ? (
                                <div style={{ padding: '16px', textAlign: 'center', color: '#64748b', fontSize: '12px' }}>
                                    Aucun composant.
                                </div>
                            ) : (
                                nodes.map(node => (
                                    <TreeItem
                                        key={node.id} node={node} depth={0}
                                        selectedId={selectedId} onSelect={onSelect}
                                        onToggle={handleToggle} expandedIds={expandedIds}
                                        onDeleteNode={onDeleteNode}
                                        onUpdateNode={onUpdateNode}
                                        onDuplicateNode={onDuplicateNode}
                                    />
                                ))
                            )}
                        </div>
                    </div>
                )}

                {activeIconTab === 2 && (
                    <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {[
                                { bg: 'linear-gradient(135deg, #1a2540, #2d3a6b)' },
                                { bg: 'linear-gradient(135deg, #1e1e2e, #3a2a5a)' },
                                { bg: 'linear-gradient(135deg, #2a1a3a, #5a2a8a)' },
                                { bg: 'linear-gradient(135deg, #0a1520, #1a3050)' },
                            ].map((item, i) => (
                                <div key={i} style={{
                                    width: '64px', height: '48px', borderRadius: '6px',
                                    background: item.bg, border: '1px solid #2d3748',
                                    cursor: 'pointer', overflow: 'hidden',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    <span style={{ color: '#94a3b8', fontSize: '10px' }}>Image {i + 1}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
