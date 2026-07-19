import React from 'react';

interface TopBarProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
    onExport?: () => void;
    // Interactions
    isInteractionsOpen?: boolean;
    onToggleInteractions?: () => void;
    // Tiger
    isTigerOpen?: boolean;
    onToggleTiger?: () => void;
    // Tinger
    isTingerOpen?: boolean;
    onToggleTinger?: () => void;
    onSaveTemplate?: () => void;
    // Autonomy Phase 3
    onToggleAutonomy?: () => void;
    // Phase 4
    onPatch?: () => void;
}

const QodstaksLogo: React.FC = () => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="14" r="13" stroke="#4f6ef7" strokeWidth="2" />
        <circle cx="14" cy="14" r="8" fill="#1a2340" />
        <path d="M10 14 L14 10 L18 14 L14 18 Z" fill="#4f6ef7" />
        <circle cx="14" cy="14" r="2.5" fill="#7c9eff" />
    </svg>
);

const SparkleIcon: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
        <path d="M8 1L9.5 6.5L15 8L9.5 9.5L8 15L6.5 9.5L1 8L6.5 6.5L8 1Z" fill={color} />
    </svg>
);

export const StitchTopBar: React.FC<TopBarProps> = ({
    activeTab, onTabChange,
    onExport,
    isInteractionsOpen, onToggleInteractions,
    isTigerOpen, onToggleTiger,
    isTingerOpen, onToggleTinger,
    onSaveTemplate,
    onToggleAutonomy,
    onPatch,
}) => {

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
                {/* SCANNER / PHASE 3 */}
                {onToggleAutonomy && (
                    <button
                        onClick={onToggleAutonomy}
                        title="Lancer l'industrialisation Phase 3 sur un projet existant"
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '6px 14px', borderRadius: '8px',
                            border: '1px solid rgba(34,197,94,0.4)',
                            background: 'linear-gradient(135deg, rgba(34,197,94,0.12), rgba(16,185,129,0.08))',
                            cursor: 'pointer', color: '#22c55e',
                            fontSize: '13px', fontWeight: 'bold', transition: 'all 0.15s ease',
                            whiteSpace: 'nowrap',
                        }}
                        onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = 'rgba(34,197,94,0.2)'}
                        onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = 'linear-gradient(135deg, rgba(34,197,94,0.12), rgba(16,185,129,0.08))'}
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="2" /><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14" />
                        </svg>
                        Scanner
                    </button>
                )}
                {/*  BOUTON NOUVEAU LOGIQUE  */}
                {onToggleInteractions && (
                    <button
                        onClick={onToggleInteractions}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '6px 14px', borderRadius: '8px',
                            border: isInteractionsOpen ? '1px solid rgba(79, 110, 247, 0.8)' : '1px solid rgba(79, 110, 247, 0.4)',
                            background: isInteractionsOpen ? 'linear-gradient(135deg, rgba(79, 110, 247, 0.2), rgba(124, 158, 255, 0.15))' : 'linear-gradient(135deg, rgba(79, 110, 247, 0.1), rgba(124, 158, 255, 0.05))',
                            cursor: 'pointer', color: '#7c9eff',
                            fontSize: '13px', fontWeight: 'bold', transition: 'all 0.15s ease',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '2px' }}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                        Logique Automatisée
                    </button>
                )}

                {/* CANVAS ASSISTANT (TIGER) */}
                {onToggleTiger && (
                    <button
                        onClick={onToggleTiger}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '6px 14px', borderRadius: '8px',
                            border: isTigerOpen ? '1px solid rgba(232,106,26,0.5)' : '1px solid transparent',
                            background: isTigerOpen ? 'linear-gradient(135deg, rgba(232,106,26,0.2), rgba(196,74,0,0.15))' : 'transparent',
                            cursor: 'pointer', color: '#c9d1d9',
                            fontSize: '13px', fontWeight: '500', transition: 'all 0.15s ease',
                            whiteSpace: 'nowrap',
                        }}
                        onMouseEnter={e => { if (!isTigerOpen) (e.currentTarget as HTMLButtonElement).style.background = '#161b22' }}
                        onMouseLeave={e => { if (!isTigerOpen) (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
                    >
                        <span>👨‍🎨</span>
                        Canvas Assistant
                    </button>
                )}

                {/* TINGER AI */}
                {onToggleTinger && (
                    <button
                        onClick={onToggleTinger}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '6px 14px', borderRadius: '8px',
                            border: isTingerOpen ? '1px solid #2d3748' : '1px solid transparent',
                            background: isTingerOpen ? '#161b22' : 'transparent',
                            cursor: 'pointer', color: '#c9d1d9',
                            fontSize: '13px', fontWeight: '500', transition: 'all 0.15s ease',
                            whiteSpace: 'nowrap',
                        }}
                        onMouseEnter={e => { if (!isTingerOpen) (e.currentTarget as HTMLButtonElement).style.background = '#161b22' }}
                        onMouseLeave={e => { if (!isTingerOpen) (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
                    >
                        <span style={{ color: '#7c9eff' }}><SparkleIcon size={14} color="#7c9eff" /></span>
                        Tinger AI
                    </button>
                )}
                {/* SAVE TEMPLATE */}
                {onSaveTemplate && (
                    <button
                        onClick={onSaveTemplate}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '6px 14px', borderRadius: '8px',
                            border: '1px solid rgba(124, 158, 255, 0.2)',
                            background: 'transparent',
                            cursor: 'pointer', color: '#7c9eff',
                            fontSize: '13px', fontWeight: '500', transition: 'all 0.15s ease',
                            whiteSpace: 'nowrap',
                        }}
                        onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124, 158, 255, 0.05)'}
                        onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = 'transparent'}
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '2px' }}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                        Save
                    </button>
                )}

                {/* TEMPLATES */}
                <button
                    onClick={() => onTabChange('templates')}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '6px',
                        padding: '6px 14px', borderRadius: '8px',
                        border: activeTab === 'templates' ? '1px solid #2d3748' : '1px solid transparent',
                        background: activeTab === 'templates' ? '#161b22' : 'transparent',
                        cursor: 'pointer', color: '#c9d1d9',
                        fontSize: '13px', fontWeight: '500', transition: 'all 0.15s ease',
                        whiteSpace: 'nowrap',
                    }}
                    onMouseEnter={e => { if (activeTab !== 'templates') (e.currentTarget as HTMLButtonElement).style.background = '#161b22' }}
                    onMouseLeave={e => { if (activeTab !== 'templates') (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
                >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ marginRight: '2px' }}>
                        <rect x="1" y="1" width="5" height="5" rx="1" fill="#8892a4" />
                        <rect x="8" y="1" width="5" height="5" rx="1" fill="#8892a4" />
                        <rect x="1" y="8" width="5" height="5" rx="1" fill="#8892a4" />
                        <rect x="8" y="8" width="5" height="5" rx="1" fill="#8892a4" />
                    </svg>
                    Templates
                </button>

                {/* PATCH UI/UX (Phase 4) */}
                {onPatch && (
                    <button
                        onClick={onPatch}
                        title="Mettre à jour uniquement le design du projet live sans rebuild"
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '6px 14px', borderRadius: '8px',
                            border: '1px solid rgba(139, 92, 246, 0.4)',
                            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(79, 70, 229, 0.15))',
                            cursor: 'pointer', color: '#a78bfa',
                            fontSize: '13px', fontWeight: 'bold', transition: 'all 0.15s ease',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '2px' }}>
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" />
                        </svg>
                        Patch UI/UX
                    </button>
                )}

                {/* GENERATE */}
                <button
                    onClick={onExport}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '6px',
                        padding: '6px 14px', borderRadius: '8px',
                        border: 'none',
                        background: 'linear-gradient(135deg, #3b5bdb, #4c6ef5)',
                        cursor: 'pointer', color: '#fff',
                        fontSize: '13px', fontWeight: '500', transition: 'all 0.15s ease',
                        whiteSpace: 'nowrap',
                    }}
                >
                    <span style={{ color: 'rgba(255,255,255,0.9)' }}><SparkleIcon size={14} color="rgba(255,255,255,0.9)" /></span>
                    Generate
                </button>
            </div>

            {/* Right Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '160px', justifyContent: 'flex-end' }}>
                <button
                    onClick={onExport}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '6px',
                        padding: '6px 14px', borderRadius: '8px',
                        border: '1px solid #2d3748', background: '#161b22',
                        color: '#c9d1d9', fontSize: '13px', fontWeight: '500',
                        cursor: 'pointer',
                    }}
                >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M2 10V12H5L11.5 5.5L8.5 2.5L2 10Z" fill="none" stroke="#8892a4" strokeWidth="1.2" />
                        <path d="M9.5 1.5L12.5 4.5" stroke="#8892a4" strokeWidth="1.2" />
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
                        <circle cx="7" cy="7" r="5.5" stroke="#8892a4" strokeWidth="1.2" />
                        <path d="M5.5 5C5.5 4.17 6.17 3.5 7 3.5C7.83 3.5 8.5 4.17 8.5 5C8.5 5.83 7.83 6.5 7 6.5V8" stroke="#8892a4" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                    Preview
                </button>
            </div>
        </div>
    );
};
