import React, { useState, useRef } from 'react';
import { ComponentNode, Trigger, LogicBindingType, ComponentInteraction } from '../types/ui-project';
import { CAPABILITIES_BY_COMPONENT, ComponentType } from './capabilities';

interface InteractionsModalProps {
    isOpen: boolean;
    onClose: () => void;
    node: ComponentNode | null;
    onUpdateNode: (id: string, updates: Partial<ComponentNode>) => void;
}

export const InteractionsModal: React.FC<InteractionsModalProps> = ({ isOpen, onClose, node, onUpdateNode }) => {
    if (!isOpen || !node) return null;

    const capabilities = CAPABILITIES_BY_COMPONENT[node.type as ComponentType];
    const interactions = node.interactions || [];

    // --- DRAG LOGIC ---
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStart = useRef({ x: 0, y: 0, px: 0, py: 0 });

    const handlePointerDown = (e: React.PointerEvent) => {
        // Ne pas initier le drag si on clique sur le bouton fermer
        if ((e.target as HTMLElement).closest('button')) return;

        setIsDragging(true);
        dragStart.current = {
            x: e.clientX,
            y: e.clientY,
            px: position.x,
            py: position.y
        };
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!isDragging) return;
        setPosition({
            x: dragStart.current.px + (e.clientX - dragStart.current.x),
            y: dragStart.current.py + (e.clientY - dragStart.current.y)
        });
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        if (!isDragging) return;
        setIsDragging(false);
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    };
    // ------------------

    const handleAddAction = () => {
        if (!capabilities) return;
        const newArr = [...interactions, { trigger: capabilities.triggers[0], binding: capabilities.bindings[0], target: '' }];
        onUpdateNode(node.id, { interactions: newArr });
    };

    const handleUpdateAction = (index: number, updates: Partial<ComponentInteraction>) => {
        const newArr = [...interactions];
        newArr[index] = { ...newArr[index], ...updates };
        onUpdateNode(node.id, { interactions: newArr });
    };

    const handleDeleteAction = (index: number) => {
        const newArr = [...interactions];
        newArr.splice(index, 1);
        onUpdateNode(node.id, { interactions: newArr });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ pointerEvents: 'none' }}>
            {/* Fenêtre Modale (draggable) */}
            <div
                className="bg-[#0f172a] border border-[#1e293b] rounded-xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh]"
                style={{
                    pointerEvents: 'auto',
                    transform: `translate(${position.x}px, ${position.y}px)`,
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                }}
            >
                {/* Header Draggable */}
                <div
                    className="flex items-center justify-between p-4 border-b border-[#1e293b] transition-colors"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    style={{
                        cursor: isDragging ? 'grabbing' : 'grab',
                        touchAction: 'none',
                        background: isDragging ? 'rgba(79, 110, 247, 0.05)' : 'transparent'
                    }}
                >
                    <div>
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <span className="text-[#4f6ef7]">⚡</span> Logic & Interactions
                        </h3>
                        <p className="text-xs text-[#94a3b8] mt-1">
                            Configure what happens when users interact with <span className="text-white font-mono bg-[#1e293b] px-1 py-0.5 rounded">{node.type}</span> ({node.id.slice(0, 6)})
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-[#1e293b] rounded-lg transition-colors text-[#94a3b8]">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1L13 13M1 13L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-4">
                    {!capabilities ? (
                        <div className="text-sm text-yellow-500 bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-lg">
                            Ce composant ne supporte pas d'interactions avancées.
                        </div>
                    ) : (
                        <>
                            {interactions.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 px-4 border-2 border-dashed border-[#1e293b] rounded-xl">
                                    <span className="text-4xl mb-4">🔌</span>
                                    <p className="text-[#e2e8f0] font-medium mb-1">Aucune interaction configurée</p>
                                    <p className="text-[#94a3b8] text-sm text-center max-w-sm mb-6">
                                        Connectez ce composant à votre logique métier, naviguez entre les pages ou accédez aux APIs.
                                    </p>
                                    <button onClick={handleAddAction} className="bg-[#4f6ef7] hover:bg-[#3b5bdb] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-[#4f6ef7]/20">
                                        + Nouvelle Action
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-4">
                                    {interactions.map((interaction, idx) => (
                                        <div key={idx} className="bg-[#131824] border border-[#1e293b] rounded-lg p-4 flex flex-col gap-4 relative group">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Action #{idx + 1}</span>
                                                <button onClick={() => handleDeleteAction(idx)} className="text-[#ef4444] hover:bg-[#ef4444]/10 p-1.5 rounded transition-colors" title="Delete Action">
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6" /></svg>
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[11px] text-[#9ca3af]">Quand cet événement se produit (Trigger)</label>
                                                    <select
                                                        value={interaction.trigger}
                                                        onChange={e => handleUpdateAction(idx, { trigger: e.target.value as Trigger })}
                                                        className="bg-[#0f172a] border border-[#1e293b] text-[#e2e8f0] text-sm rounded-lg focus:ring-[#4f6ef7] focus:border-[#4f6ef7] block w-full p-2.5 outline-none"
                                                    >
                                                        {capabilities.triggers.map(t => <option key={t} value={t}>{t}</option>)}
                                                    </select>
                                                </div>
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[11px] text-[#9ca3af]">Lancer cette logique (Binding)</label>
                                                    <select
                                                        value={interaction.binding}
                                                        onChange={e => handleUpdateAction(idx, { binding: e.target.value as LogicBindingType })}
                                                        className="bg-[#0f172a] border border-[#1e293b] text-[#e2e8f0] text-sm rounded-lg focus:ring-[#4f6ef7] focus:border-[#4f6ef7] block w-full p-2.5 outline-none"
                                                    >
                                                        {capabilities.bindings.map(b => <option key={b} value={b}>{b}</option>)}
                                                    </select>
                                                </div>
                                            </div>

                                            {['navigate', 'openUrl', 'openModal', 'openDrawer', 'callAction', 'showNotification', 'updateStore'].includes(interaction.binding) && (
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[11px] text-[#9ca3af]">
                                                        {interaction.binding === 'navigate' ? 'URL / Route (ex: /contact)' :
                                                            interaction.binding === 'callAction' ? 'Nom de la fonction / API' :
                                                                interaction.binding === 'showNotification' ? 'Message du Toast' : 'Paramètre / Valeur'}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={interaction.target || ''}
                                                        onChange={e => handleUpdateAction(idx, { target: e.target.value })}
                                                        placeholder="Saisissez la cible ou la valeur..."
                                                        className="bg-[#0f172a] border border-[#1e293b] text-[#e2e8f0] text-sm rounded-lg focus:ring-[#4f6ef7] focus:border-[#4f6ef7] block w-full p-2.5 outline-none"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    <button onClick={handleAddAction} className="mt-2 w-full py-3 border-2 border-dashed border-[#1e293b] hover:border-[#4f6ef7] hover:bg-[#4f6ef7]/10 text-[#7c9eff] rounded-lg text-sm font-medium transition-colors">
                                        + Ajouter une Action
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-[#1e293b] bg-[#1e293b]/30 flex justify-end">
                    <button onClick={onClose} className="bg-[#4f6ef7] hover:bg-[#3b5bdb] text-white px-6 py-2 rounded-lg text-sm font-bold shadow-lg shadow-[#4f6ef7]/20 transition-all">
                        Terminé
                    </button>
                </div>
            </div>
        </div>
    );
};
