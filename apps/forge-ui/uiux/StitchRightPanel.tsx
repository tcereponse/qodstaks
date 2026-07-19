import React, { useState } from 'react';
import { InspectorState } from './stitchTypes';
import { templates } from './stitchData';

import { ComponentNode, ComponentInteraction, Trigger, LogicBindingType } from '../types/ui-project';
import { CAPABILITIES_BY_COMPONENT, ComponentType } from './capabilities';

interface RightPanelProps {
    inspector: InspectorState;
    onInspectorChange: (key: string, subKey: string, value: any) => void;
    selectedNodeName?: string;
    selectedNode?: ComponentNode | null;
    onUpdateNode?: (id: string, partial: Partial<ComponentNode>) => void;
    onAddTemplate?: (templateId: string) => void;
    userTemplates?: any[];
    activeTab?: string;
    onDeleteTemplate?: (id: string) => void;
    onOpenInteractions?: () => void;
}

// ─── Reusable sub-components ──────────────────────────────────────────────────

const SectionHeader: React.FC<{ title: string; onCollapse?: () => void; collapsed?: boolean }> = ({
    title, onCollapse, collapsed,
}) => (
    <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 12px 6px', cursor: onCollapse ? 'pointer' : 'default',
    }} onClick={onCollapse}>
        <span style={{ fontSize: '11px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.7px' }}>
            {title}
        </span>
        {onCollapse && (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
                style={{ transform: collapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.15s' }}>
                <path d="M2 4L5 7L8 4" stroke="#6b7280" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
        )}
    </div>
);

const TextField: React.FC<{
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    style?: React.CSSProperties;
    as?: 'input' | 'textarea';
}> = ({ value, onChange, placeholder, style, as = 'input' }) => {
    const Tag = as;
    return (
        <Tag
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
            style={{
                background: '#1e2533', border: '1px solid #2d3748', borderRadius: '6px',
                color: '#c9d1d9', fontSize: '11px', padding: '5px 8px',
                outline: 'none', width: '100%', resize: 'none', fontFamily: 'Inter, sans-serif',
                ...style,
            }}
        />
    );
};

const SelectField: React.FC<{
    value: string;
    options: string[];
    onChange: (v: string) => void;
    style?: React.CSSProperties;
}> = ({ value, options, onChange, style }) => (
    <select
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
            background: '#1e2533', border: '1px solid #2d3748', borderRadius: '6px',
            color: '#c9d1d9', fontSize: '11px', padding: '5px 8px',
            cursor: 'pointer', outline: 'none', width: '100%',
            ...style,
        }}
    >
        {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
);

const NumberField: React.FC<{
    value: number;
    onChange: (v: number) => void;
    suffix?: string;
    style?: React.CSSProperties;
}> = ({ value, onChange, suffix, style }) => (
    <div style={{
        display: 'flex', alignItems: 'center',
        background: '#1e2533', border: '1px solid #2d3748', borderRadius: '6px',
        overflow: 'hidden', ...style,
    }}>
        <input
            type="number" value={value}
            onChange={e => onChange(Number(e.target.value))}
            style={{
                flex: 1, background: 'none', border: 'none', outline: 'none',
                color: '#c9d1d9', fontSize: '11px', padding: '5px 8px', minWidth: 0,
            }}
        />
        {suffix && <span style={{ fontSize: '10px', color: '#6b7280', padding: '0 8px 0 2px' }}>{suffix}</span>}
    </div>
);

const SliderRow: React.FC<{
    label: string;
    value: number;
    min: number;
    max: number;
    onChange: (v: number) => void;
    suffix?: string;
}> = ({ label, value, min, max, onChange, suffix }) => (
    <div style={{ padding: '4px 12px 6px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: '#6b7280' }}>{label}</span>
            <span style={{ fontSize: '11px', color: '#9ca3af', background: '#1e2533', borderRadius: '4px', padding: '1px 6px' }}>
                {value}{suffix}
            </span>
        </div>
        <div style={{ position: 'relative', height: '4px' }}>
            <div style={{ position: 'absolute', inset: 0, background: '#2d3748', borderRadius: '2px' }} />
            <div style={{
                position: 'absolute', left: 0, top: 0, bottom: 0,
                width: `${((value - min) / (max - min)) * 100}%`,
                background: 'linear-gradient(90deg, #4f6ef7, #7c9eff)', borderRadius: '2px',
            }} />
            <input
                type="range" min={min} max={max} value={value}
                onChange={e => onChange(Number(e.target.value))}
                style={{
                    position: 'absolute', inset: 0, width: '100%', opacity: 0,
                    cursor: 'pointer', margin: 0, height: '4px',
                }}
            />
        </div>
    </div>
);

const ColorSwatch: React.FC<{ color: string; label: string; onChange: (v: string) => void }> = ({
    color, label, onChange,
}) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <span style={{ fontSize: '9px', color: '#6b7280' }}>{label}</span>
        <div style={{
            display: 'flex', alignItems: 'center', gap: '4px',
            background: '#1e2533', border: '1px solid #2d3748', borderRadius: '6px', padding: '4px 8px',
        }}>
            <input
                type="color" value={color} onChange={e => onChange(e.target.value)}
                style={{ width: '16px', height: '16px', border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
            />
            <span style={{ fontSize: '10px', color: '#9ca3af', textTransform: 'uppercase' }}>
                {color.replace('#', '')}
            </span>
        </div>
    </div>
);

const Toggle: React.FC<{ value: boolean; onChange: (v: boolean) => void }> = ({ value, onChange }) => (
    <div
        onClick={() => onChange(!value)}
        style={{
            width: '34px', height: '18px', borderRadius: '9px',
            background: value ? '#4f6ef7' : '#2d3748',
            position: 'relative', cursor: 'pointer', transition: 'background 0.2s', flexShrink: 0,
        }}
    >
        <div style={{
            position: 'absolute', top: '2px',
            left: value ? 'calc(100% - 20px)' : '2px',
            width: '14px', height: '14px', borderRadius: '50%',
            background: '#fff', transition: 'left 0.2s',
            boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
        }} />
    </div>
);

// ─── Template cards ────────────────────────────────────────────────────────────

const TemplateThumbnail: React.FC<{ type: string }> = ({ type }) => {
    const styles: Record<string, React.CSSProperties> = {
        minimalist: { background: 'linear-gradient(135deg, #f8fafc, #e2e8f0)' },
        ecommerce: { background: 'linear-gradient(135deg, #0f172a, #1e293b)' },
        portfolio: { background: 'linear-gradient(135deg, #1a1a2e, #16213e)' },
        saas: { background: 'linear-gradient(135deg, #0d1117, #1a2540)' },
    };
    return (
        <div style={{
            width: '100%', height: '68px', borderRadius: '6px 6px 0 0',
            ...styles[type],
            overflow: 'hidden', position: 'relative',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
            {type === 'minimalist' && (
                <div style={{ padding: '8px', width: '100%' }}>
                    <div style={{ height: '6px', background: '#cbd5e1', borderRadius: '3px', marginBottom: '4px', width: '60%' }} />
                    <div style={{ height: '3px', background: '#e2e8f0', borderRadius: '2px', marginBottom: '3px', width: '80%' }} />
                    <div style={{ height: '3px', background: '#e2e8f0', borderRadius: '2px', marginBottom: '3px', width: '70%' }} />
                    <div style={{ display: 'flex', gap: '4px', marginTop: '6px' }}>
                        {[40, 38, 42].map((h, i) => (
                            <div key={i} style={{ flex: 1, height: h, background: '#f1f5f9', borderRadius: '3px', border: '1px solid #e2e8f0' }} />
                        ))}
                    </div>
                </div>
            )}
            {type === 'ecommerce' && (
                <div style={{ padding: '6px', width: '100%' }}>
                    <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                        <div style={{ flex: 1, height: '10px', background: '#1e3a5f', borderRadius: '2px' }} />
                        <div style={{ width: '20px', height: '10px', background: '#3b5bdb', borderRadius: '2px' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '3px' }}>
                        {[0, 1, 2].map(i => (
                            <div key={i} style={{ background: '#1e293b', borderRadius: '3px', padding: '3px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <div style={{ height: '22px', background: '#2d3f6b', borderRadius: '2px', marginBottom: '2px' }} />
                                <div style={{ height: '3px', background: '#334155', borderRadius: '1px' }} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {type === 'portfolio' && (
                <div style={{ padding: '6px', width: '100%' }}>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '6px' }}>
                        <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }} />
                        <div>
                            <div style={{ height: '4px', width: '40px', background: '#c084fc', borderRadius: '2px', marginBottom: '2px' }} />
                            <div style={{ height: '3px', width: '28px', background: '#4b5563', borderRadius: '2px' }} />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px' }}>
                        {[0, 1, 2, 3].map(i => (
                            <div key={i} style={{ height: '20px', background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.1))', borderRadius: '3px', border: '1px solid rgba(139,92,246,0.2)' }} />
                        ))}
                    </div>
                </div>
            )}
            {type === 'saas' && (
                <div style={{ padding: '6px', width: '100%' }}>
                    <div style={{ display: 'flex', gap: '3px', marginBottom: '4px' }}>
                        {[
                            { h: 30, c: '#1e3a5f' }, { h: 20, c: '#1e2d5a' }, { h: 35, c: '#1e3a5f' }, { h: 18, c: '#1e2d5a' }
                        ].map((b, i) => (
                            <div key={i} style={{ flex: 1, height: b.h, background: b.c, borderRadius: '2px 2px 0 0', alignSelf: 'flex-end' }} />
                        ))}
                    </div>
                    <div style={{ height: '3px', background: 'rgba(79,110,247,0.3)', borderRadius: '1px', marginBottom: '4px' }} />
                    <div style={{ display: 'flex', gap: '3px' }}>
                        {['#3b5bdb', '#1e3a5f', '#1e2d5a'].map((c, i) => (
                            <div key={i} style={{ flex: 1, height: '8px', background: c, borderRadius: '2px' }} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// ─── Main RightPanel ───────────────────────────────────────────────────────────

export const StitchRightPanel: React.FC<RightPanelProps> = ({ inspector, onInspectorChange, selectedNodeName, selectedNode, onUpdateNode, onAddTemplate, userTemplates = [], activeTab, onDeleteTemplate, onOpenInteractions }) => {
    const [galleryCollapsed, setGalleryCollapsed] = useState(false);
    const [inspectorCollapsed, setInspectorCollapsed] = useState(false);
    const [typographyCollapsed, setTypographyCollapsed] = useState(false);
    const [layoutCollapsed, setLayoutCollapsed] = useState(false);
    const [bgCollapsed, setBgCollapsed] = useState(false);
    const [effectsCollapsed, setEffectsCollapsed] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

    // Auto-focus gallery if we click on Templates tab in topbar
    React.useEffect(() => {
        if (activeTab === 'templates') {
            setGalleryCollapsed(false);
            setInspectorCollapsed(true);
        }
    }, [activeTab]);

    const capabilities = selectedNode ? CAPABILITIES_BY_COMPONENT[selectedNode.type as ComponentType] : null;

    return (
        <div style={{
            width: '220px', background: '#0d1117', borderLeft: '1px solid #1e2533',
            display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto',
            overflowX: 'hidden',
        }}>
            {/* Inspector header */}
            <div style={{
                padding: '10px 12px 8px',
                borderBottom: '1px solid #1e2533',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{
                        width: '14px', height: '14px', borderRadius: '3px',
                        background: 'linear-gradient(135deg, #e86a1a, #c44a00)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                            <rect x="1" y="1" width="6" height="6" rx="1" stroke="white" strokeWidth="0.8" />
                            <line x1="1" y1="3.5" x2="7" y2="3.5" stroke="white" strokeWidth="0.6" />
                        </svg>
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {selectedNodeName || 'Settings'}
                    </span>
                </div>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280' }}>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M3 7H11M7 3L11 7L7 11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                    </svg>
                </button>
            </div>

            {/* Template Gallery */}
            <div style={{ borderBottom: '1px solid #1e2533' }}>
                <div
                    style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '8px 12px 6px', cursor: 'pointer',
                    }}
                    onClick={() => setGalleryCollapsed(!galleryCollapsed)}
                >
                    <span style={{ fontSize: '11px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.7px' }}>
                        Template Gallery
                    </span>
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
                        style={{ transform: galleryCollapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.15s' }}>
                        <path d="M2 4L5 7L8 4" stroke="#6b7280" strokeWidth="1.3" strokeLinecap="round" />
                    </svg>
                </div>
                {!galleryCollapsed && (
                    <div style={{ padding: '0 8px 10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {templates.map(t => (
                            <div
                                key={t.id}
                                onClick={() => {
                                    setSelectedTemplate(t.id);
                                    if (onAddTemplate) onAddTemplate(t.id);
                                }}
                                style={{
                                    borderRadius: '8px', overflow: 'hidden', cursor: 'pointer',
                                    border: selectedTemplate === t.id ? '1.5px solid #4f6ef7' : '1.5px solid #1e2533',
                                    transition: 'border-color 0.15s',
                                }}
                            >
                                <TemplateThumbnail type={t.thumbnail} />
                                <div style={{
                                    padding: '6px 8px', background: '#161b22',
                                    borderTop: '1px solid #1e2533',
                                }}>
                                    <span style={{ fontSize: '10px', fontWeight: '500', color: '#c9d1d9' }}>{t.name}</span>
                                </div>
                            </div>
                        ))}

                        {/* Custom User Templates */}
                        {userTemplates.length > 0 && (
                            <>
                                <div style={{ padding: '8px 4px 4px', fontSize: '9px', fontWeight: 'bold', color: '#7c9eff', textTransform: 'uppercase', borderTop: '1px solid #1e2533', marginTop: '4px' }}>
                                    Mes Sauvegardes
                                </div>
                                {userTemplates.map(t => (
                                    <div
                                        key={t.id}
                                        onClick={() => {
                                            setSelectedTemplate(t.id);
                                            if (onAddTemplate) onAddTemplate(t.id);
                                        }}
                                        style={{
                                            borderRadius: '8px', overflow: 'hidden', cursor: 'pointer',
                                            border: selectedTemplate === t.id ? '1.5px solid #4f6ef7' : '1.5px solid #1e2533',
                                            transition: 'all 0.15s',
                                            background: '#0d1117'
                                        }}
                                    >
                                        <div style={{ padding: '16px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#161b22' }}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4f6ef7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                                        </div>
                                        <div style={{
                                            padding: '6px 8px', background: 'rgba(79, 110, 247, 0.1)',
                                            borderTop: '1px solid #1e2533',
                                            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                                        }}>
                                            <span style={{ fontSize: '10px', fontWeight: '600', color: '#e2e8f0' }}>{t.name}</span>
                                            {onDeleteTemplate && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onDeleteTemplate(t.id);
                                                    }}
                                                    style={{
                                                        background: 'none', border: 'none', cursor: 'pointer',
                                                        color: '#6b7280', padding: '2px', display: 'flex'
                                                    }}
                                                    onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = '#ef4444'}
                                                    onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = '#6b7280'}
                                                >
                                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Inspector toggle */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '8px 12px 6px', cursor: 'pointer', borderBottom: '1px solid #1e2533',
            }} onClick={() => setInspectorCollapsed(!inspectorCollapsed)}>
                <span style={{ fontSize: '11px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.7px' }}>
                    Inspector
                </span>
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
                    style={{ transform: inspectorCollapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.15s' }}>
                    <path d="M2 4L5 7L8 4" stroke="#6b7280" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
            </div>

            {!inspectorCollapsed && (
                <>
                    {/* ── Content (Specific Props) ── */}
                    {selectedNode && (
                        <div style={{ borderBottom: '1px solid #1e2533', paddingBottom: '12px' }}>
                            <div style={{ padding: '8px 12px 6px' }}>
                                <span style={{ fontSize: '11px', fontWeight: '600', color: '#7c9eff', textTransform: 'uppercase', letterSpacing: '0.7px' }}>
                                    Content
                                </span>
                            </div>
                            <div style={{ padding: '0 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {(selectedNode.type === 'Button' || selectedNode.type === 'Text' || selectedNode.type === 'Badge') && (
                                    <div>
                                        <span style={{ fontSize: '10px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Text / Label</span>
                                        <TextField
                                            as={selectedNode.type === 'Text' ? 'textarea' : 'input'}
                                            value={inspector.content.text}
                                            onChange={v => onInspectorChange('content', 'text', v)}
                                            style={selectedNode.type === 'Text' ? { minHeight: '60px' } : {}}
                                        />
                                    </div>
                                )}
                                {(selectedNode.type === 'Input' || selectedNode.type === 'DataTable') && (
                                    <div>
                                        <span style={{ fontSize: '10px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Placeholder / Label</span>
                                        <TextField
                                            value={inspector.content.label}
                                            onChange={v => onInspectorChange('content', 'label', v)}
                                        />
                                    </div>
                                )}
                                {(selectedNode.type === 'Image' || selectedNode.type === 'ImageBlock') && (
                                    <div>
                                        <span style={{ fontSize: '10px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Image URL</span>
                                        <TextField
                                            value={inspector.content.src}
                                            onChange={v => onInspectorChange('content', 'src', v)}
                                            placeholder="https://..."
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ── Typography ── */}
                    <div style={{ borderBottom: '1px solid #1e2533' }}>
                        <div
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 12px', cursor: 'pointer' }}
                            onClick={() => setTypographyCollapsed(!typographyCollapsed)}
                        >
                            <span style={{ fontSize: '11px', fontWeight: '600', color: '#e2e8f0' }}>Typography</span>
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
                                style={{ transform: typographyCollapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.15s' }}>
                                <path d="M2 4L5 7L8 4" stroke="#6b7280" strokeWidth="1.3" strokeLinecap="round" />
                            </svg>
                        </div>
                        {!typographyCollapsed && (
                            <div style={{ padding: '0 12px 10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {/* Font Family */}
                                <div>
                                    <span style={{ fontSize: '10px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Font Family</span>
                                    <SelectField
                                        value={inspector.typography.fontFamily}
                                        options={['Inter', 'Roboto', 'Poppins', 'Space Grotesk', 'DM Sans', 'Montserrat']}
                                        onChange={v => onInspectorChange('typography', 'fontFamily', v)}
                                    />
                                </div>
                                {/* Weight */}
                                <div>
                                    <span style={{ fontSize: '10px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Weight</span>
                                    <SelectField
                                        value={inspector.typography.weight}
                                        options={['Thin', 'Light', 'Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold', 'Black']}
                                        onChange={v => onInspectorChange('typography', 'weight', v)}
                                    />
                                </div>
                                {/* Size + Line height */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    <div>
                                        <span style={{ fontSize: '10px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Size</span>
                                        <NumberField
                                            value={inspector.typography.size}
                                            onChange={v => onInspectorChange('typography', 'size', v)}
                                            suffix="px"
                                        />
                                    </div>
                                    <div>
                                        <span style={{ fontSize: '10px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Line Height</span>
                                        <NumberField
                                            value={inspector.typography.lineHeight}
                                            onChange={v => onInspectorChange('typography', 'lineHeight', v)}
                                        />
                                    </div>
                                </div>
                                {/* Colors */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    <ColorSwatch
                                        color={inspector.typography.color}
                                        label="Color"
                                        onChange={v => onInspectorChange('typography', 'color', v)}
                                    />
                                    <ColorSwatch
                                        color={inspector.typography.lightColor}
                                        label="Light Color"
                                        onChange={v => onInspectorChange('typography', 'lightColor', v)}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Layout ── */}
                    <div style={{ borderBottom: '1px solid #1e2533' }}>
                        <div
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 12px', cursor: 'pointer' }}
                            onClick={() => setLayoutCollapsed(!layoutCollapsed)}
                        >
                            <span style={{ fontSize: '11px', fontWeight: '600', color: '#e2e8f0' }}>Layout</span>
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
                                style={{ transform: layoutCollapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.15s' }}>
                                <path d="M2 4L5 7L8 4" stroke="#6b7280" strokeWidth="1.3" strokeLinecap="round" />
                            </svg>
                        </div>
                        {!layoutCollapsed && (
                            <div style={{ paddingBottom: '10px' }}>
                                <SliderRow
                                    label="Padding" value={inspector.layout.padding} min={0} max={128}
                                    onChange={v => onInspectorChange('layout', 'padding', v)} suffix="px"
                                />
                                <SliderRow
                                    label="Margin" value={inspector.layout.margin} min={0} max={64}
                                    onChange={v => onInspectorChange('layout', 'margin', v)} suffix="px"
                                />
                                <div style={{ padding: '4px 12px 4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <span style={{ fontSize: '10px', color: '#6b7280' }}>Alignment</span>
                                    <SelectField
                                        value={inspector.layout.alignment}
                                        options={['Left', 'Center', 'Right', 'Justify']}
                                        onChange={v => onInspectorChange('layout', 'alignment', v)}
                                    />
                                </div>
                                <div style={{ padding: '4px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        <span style={{ fontSize: '10px', color: '#6b7280' }}>Width</span>
                                        <div style={{ display: 'flex', gap: '6px' }}>
                                            <SelectField
                                                value={inspector.layout.width}
                                                options={['Auto', 'Full', 'Custom']}
                                                onChange={v => onInspectorChange('layout', 'width', v)}
                                                style={{ flex: 2 }}
                                            />
                                            {inspector.layout.width === 'Custom' && (
                                                <NumberField
                                                    value={inspector.layout.widthValue}
                                                    onChange={v => onInspectorChange('layout', 'widthValue', v)}
                                                    suffix="px"
                                                    style={{ flex: 3 }}
                                                />
                                            )}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        <span style={{ fontSize: '10px', color: '#6b7280' }}>Height</span>
                                        <div style={{ display: 'flex', gap: '6px' }}>
                                            <SelectField
                                                value={inspector.layout.height}
                                                options={['Auto', 'Full', 'Custom']}
                                                onChange={v => onInspectorChange('layout', 'height', v)}
                                                style={{ flex: 2 }}
                                            />
                                            {inspector.layout.height === 'Custom' && (
                                                <NumberField
                                                    value={inspector.layout.heightValue}
                                                    onChange={v => onInspectorChange('layout', 'heightValue', v)}
                                                    suffix="px"
                                                    style={{ flex: 3 }}
                                                />
                                            )}
                                        </div>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                        <div>
                                            <span style={{ fontSize: '10px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Z-Index</span>
                                            <NumberField
                                                value={inspector.layout.zIndex}
                                                onChange={v => onInspectorChange('layout', 'zIndex', v)}
                                            />
                                        </div>
                                        <div>
                                            <span style={{ fontSize: '10px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Opacity %</span>
                                            <NumberField
                                                value={inspector.layout.opacity}
                                                onChange={v => onInspectorChange('layout', 'opacity', v)}
                                                suffix="%"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Background ── */}
                    <div style={{ borderBottom: '1px solid #1e2533' }}>
                        <div
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 12px', cursor: 'pointer' }}
                            onClick={() => setBgCollapsed(!bgCollapsed)}
                        >
                            <span style={{ fontSize: '11px', fontWeight: '600', color: '#e2e8f0' }}>Background</span>
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
                                style={{ transform: bgCollapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.15s' }}>
                                <path d="M2 4L5 7L8 4" stroke="#6b7280" strokeWidth="1.3" strokeLinecap="round" />
                            </svg>
                        </div>
                        {!bgCollapsed && (
                            <div style={{ padding: '0 12px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                                    <span style={{ fontSize: '10px', color: '#6b7280' }}>Type</span>
                                    <div style={{ display: 'flex', background: '#1e2533', borderRadius: '6px', padding: '2px' }}>
                                        <button
                                            onClick={() => onInspectorChange('background', 'type', 'solid')}
                                            style={{ padding: '3px 8px', fontSize: '10px', borderRadius: '4px', border: 'none', background: inspector.background.type === 'solid' ? '#4f6ef7' : 'transparent', color: '#fff', cursor: 'pointer' }}
                                        >Solid</button>
                                        <button
                                            onClick={() => onInspectorChange('background', 'type', 'gradient')}
                                            style={{ padding: '3px 8px', fontSize: '10px', borderRadius: '4px', border: 'none', background: inspector.background.type === 'gradient' ? '#4f6ef7' : 'transparent', color: '#fff', cursor: 'pointer' }}
                                        >Gradient</button>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {/* Gradient preview */}
                                    <div style={{
                                        width: '64px', height: '64px', borderRadius: '8px', flexShrink: 0,
                                        background: inspector.background.type === 'solid'
                                            ? inspector.background.color1
                                            : `linear-gradient(${inspector.background.angle || 135}deg, ${inspector.background.color1}, ${inspector.background.color2})`,
                                        border: '1px solid #2d3748', cursor: 'pointer',
                                        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.05)',
                                    }} />
                                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        <ColorSwatch
                                            color={inspector.background.color1}
                                            label={inspector.background.type === 'solid' ? "Fill Color" : "Color 1"}
                                            onChange={v => onInspectorChange('background', 'color1', v)}
                                        />
                                        {inspector.background.type === 'gradient' && (
                                            <ColorSwatch
                                                color={inspector.background.color2}
                                                label="Color 2"
                                                onChange={v => onInspectorChange('background', 'color2', v)}
                                            />
                                        )}
                                    </div>
                                </div>
                                {inspector.background.type === 'gradient' && (
                                    <SliderRow
                                        label="Angle" value={inspector.background.angle || 135} min={0} max={360}
                                        onChange={v => onInspectorChange('background', 'angle', v)} suffix="°"
                                    />
                                )}
                                {/* Upload button */}
                                <button style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                    background: '#1e2533', border: '1.5px dashed #2d3748', borderRadius: '8px',
                                    padding: '8px', color: '#6b7280', fontSize: '11px', cursor: 'pointer',
                                    transition: 'border-color 0.15s, color 0.15s',
                                }}
                                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#4f6ef7'; (e.currentTarget as HTMLButtonElement).style.color = '#7c9eff'; }}
                                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#2d3748'; (e.currentTarget as HTMLButtonElement).style.color = '#6b7280'; }}
                                >
                                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                        <path d="M6 1V9M2 5L6 1L10 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                        <path d="M1 11H11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                                    </svg>
                                    Upload
                                </button>
                            </div>
                        )}
                    </div>

                    {/* ── Effects ── */}
                    <div>
                        <div
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 12px', cursor: 'pointer' }}
                            onClick={() => setEffectsCollapsed(!effectsCollapsed)}
                        >
                            <span style={{ fontSize: '11px', fontWeight: '600', color: '#e2e8f0' }}>Effects</span>
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
                                style={{ transform: effectsCollapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.15s' }}>
                                <path d="M2 4L5 7L8 4" stroke="#6b7280" strokeWidth="1.3" strokeLinecap="round" />
                            </svg>
                        </div>
                        {!effectsCollapsed && (
                            <div style={{ padding: '0 12px 12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {/* Shadow */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                    <span style={{ fontSize: '11px', color: '#9ca3af' }}>Shadow</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <div style={{
                                            flex: 1, height: '4px', borderRadius: '2px', minWidth: '60px',
                                            background: 'linear-gradient(90deg, #2d3748, #4f6ef7)',
                                        }}>
                                            <div style={{
                                                width: '70%', height: '100%', borderRadius: '2px',
                                                background: 'linear-gradient(90deg, #4f6ef7, #7c9eff)',
                                            }} />
                                        </div>
                                        <SelectField
                                            value={inspector.effects.shadow}
                                            options={['None', 'Small', 'Medium', 'Large', 'XL']}
                                            onChange={v => onInspectorChange('effects', 'shadow', v)}
                                            style={{ width: '68px', fontSize: '10px', padding: '4px 6px' }}
                                        />
                                    </div>
                                </div>
                                {/* Glassmorphism */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: '11px', color: '#9ca3af' }}>Glassmorphism</span>
                                    <Toggle
                                        value={inspector.effects.glassmorphism}
                                        onChange={v => onInspectorChange('effects', 'glassmorphism', v)}
                                    />
                                </div>
                                {/* Border Radius */}
                                <div>
                                    <span style={{ fontSize: '10px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Corner Radius</span>
                                    <SliderRow
                                        label="" value={inspector.effects.borderRadius} min={0} max={100}
                                        onChange={v => onInspectorChange('effects', 'borderRadius', v)} suffix="px"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                    {/* ── Interactions (Modal Launcher) ── */}
                    {capabilities && selectedNode && onOpenInteractions && (
                        <div style={{ padding: '0 12px 14px' }}>
                            <button
                                onClick={onOpenInteractions}
                                style={{
                                    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                    padding: '10px', background: 'linear-gradient(135deg, rgba(79, 110, 247, 0.1), rgba(124, 158, 255, 0.05))',
                                    border: '1px solid rgba(79, 110, 247, 0.3)', borderRadius: '8px', color: '#7c9eff',
                                    fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 14px rgba(0,0,0,0.1)'
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(79, 110, 247, 0.2), rgba(124, 158, 255, 0.1))'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(79, 110, 247, 0.1), rgba(124, 158, 255, 0.05))'; }}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                                Editer la Logique Automatisée
                                {(selectedNode.interactions && selectedNode.interactions.length > 0) && (
                                    <span style={{ background: '#4f6ef7', color: '#fff', fontSize: '9px', padding: '1px 5px', borderRadius: '10px', marginLeft: 'auto' }}>
                                        {selectedNode.interactions.length}
                                    </span>
                                )}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};
