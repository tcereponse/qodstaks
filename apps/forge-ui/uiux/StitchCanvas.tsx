import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ComponentNode } from '../types/ui-project';
import { Button } from '../src/components/atoms/Button';
import { Badge } from '../src/components/atoms/Badge';
import { Avatar } from '../src/components/atoms/Avatar';
import { Input } from '../src/components/atoms/Input';
import { Card } from '../src/components/molecules/Card';
import { Alert } from '../src/components/molecules/Alert';
import { ProgressBar } from '../src/components/molecules/ProgressBar';
import { Tabs } from '../src/components/molecules/Tabs';
import { Navbar } from '../src/components/organisms/Navbar';
import { DataTable } from '../src/components/organisms/DataTable';
import { PricingCard } from '../src/components/organisms/PricingCard';
import { ProductCard } from '../src/components/ecommerce/ProductCard';
import { CartDrawer } from '../src/components/ecommerce/CartDrawer';
import { StatsCard } from '../src/components/saas/StatsCard';
import { AuthForm } from '../src/components/saas/AuthForm';

interface CanvasProps {
    nodes: ComponentNode[];
    selectedId: string | null;
    onSelect: (id: string | null) => void;
    onUpdateNode: (nodeId: string, updates: Partial<ComponentNode>) => void;
}

const COMPONENT_MAP: Record<string, any> = {
    Button, Input, Badge, Avatar, Card, Alert, ProgressBar, Tabs,
    Navbar, DataTable, PricingCard, ProductCard, CartDrawer, StatsCard, AuthForm
};

export const StitchCanvas: React.FC<CanvasProps> = ({ nodes, selectedId, onSelect, onUpdateNode }) => {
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
        } else if (e.target === canvasRef.current) {
            onSelect(null);
        }
    }, [spaceDown, onSelect]);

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

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') setSpaceDown(true);

            if (selectedId && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
                const node = nodes.find(n => n.id === selectedId);
                if (node) {
                    const GRID = 20;
                    const styles = { ...node.styles };
                    const currentLeft = parseInt(styles.left as string) || 0;
                    const currentTop = parseInt(styles.top as string) || 0;

                    if (e.key === 'ArrowUp') styles.top = `${currentTop - GRID}px`;
                    if (e.key === 'ArrowDown') styles.top = `${currentTop + GRID}px`;
                    if (e.key === 'ArrowLeft') styles.left = `${currentLeft - GRID}px`;
                    if (e.key === 'ArrowRight') styles.left = `${currentLeft + GRID}px`;

                    styles.position = 'absolute';
                    onUpdateNode(selectedId, { styles });
                }
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') setSpaceDown(false);
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [selectedId, nodes, onUpdateNode]);

    const renderNode = (node: ComponentNode) => {
        const isSelected = selectedId === node.id;
        const Comp = COMPONENT_MAP[node.type];

        let children = node.props.children;
        if (node.children && node.children.length > 0) {
            children = node.children.map(child => renderNode(child));
        }

        const {
            position, top, left, right, bottom, zIndex,
            ...visualStyles
        } = node.styles || {};

        const mappedProps = { ...node.props, children };
        let content;

        if (Comp) {
            content = (
                <div style={{ ...visualStyles, width: '100%', height: '100%' }}>
                    <Comp {...mappedProps} />
                </div>
            );
        } else if (node.type === 'Text' || node.type === 'TextTypography') {
            const Tag = (node.props.as as any) || 'p';
            content = <Tag style={{ ...visualStyles }}>{node.props.text || node.props.children}</Tag>;
        } else if (node.type === 'Container' || node.type === 'ContainerLayout') {
            content = <div style={{ minHeight: 50, border: '1px dashed #334155', padding: 16, ...visualStyles }}>{children}</div>;
        } else if (node.type === 'Header' || node.type === 'HeaderTypography') {
            content = <header style={{ minHeight: 60, background: '#1e293b', padding: 16, ...visualStyles }}>{node.props.text || children}</header>;
        } else if (node.type === 'Image' || node.type === 'ImageBlock') {
            content = (
                <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 100, background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed #475569', overflow: 'hidden', ...visualStyles }}>
                    {node.props.src ? (
                        <img src={node.props.src} alt={node.props.alt || ''} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'cover' }} />
                    ) : (
                        <span style={{ color: '#64748b' }}>📷 Image (Double clic pour uploader)</span>
                    )}
                </div>
            );
        } else {
            content = (
                <div style={{ padding: 16, background: '#1e293b', border: '1px dashed #475569', color: '#94a3b8', borderRadius: 4 }}>
                    Unknown component: {node.type}
                </div>
            );
        }

        return (
            <div
                key={node.id}
                onClick={(e) => {
                    e.stopPropagation();
                    onSelect(node.id);
                }}
                onPointerDown={(e) => {
                    e.stopPropagation();
                    onSelect(node.id);
                    // Init node dragging
                    const target = e.currentTarget as HTMLDivElement;
                    const styles = window.getComputedStyle(target);
                    // Ensure it is absolute for free dragging
                    if (styles.position !== 'absolute') {
                        onUpdateNode(node.id, { styles: { ...node.styles, position: 'absolute', top: target.offsetTop, left: target.offsetLeft } });
                    }

                    const startX = e.clientX;
                    const startY = e.clientY;
                    const initialLeft = parseInt(styles.left) || target.offsetLeft;
                    const initialTop = parseInt(styles.top) || target.offsetTop;

                    const handlePointerMove = (moveEvent: PointerEvent) => {
                        const dx = (moveEvent.clientX - startX) / (zoom / 100);
                        const dy = (moveEvent.clientY - startY) / (zoom / 100);

                        // SNAP TO GRID (20px)
                        const GRID_SIZE = 20;
                        const newLeft = Math.round((initialLeft + dx) / GRID_SIZE) * GRID_SIZE;
                        const newTop = Math.round((initialTop + dy) / GRID_SIZE) * GRID_SIZE;

                        onUpdateNode(node.id, { styles: { ...node.styles, left: `${newLeft}px`, top: `${newTop}px` } });
                    };

                    const handlePointerUp = () => {
                        document.removeEventListener('pointermove', handlePointerMove);
                        document.removeEventListener('pointerup', handlePointerUp);
                    };

                    document.addEventListener('pointermove', handlePointerMove);
                    document.addEventListener('pointerup', handlePointerUp);
                }}
                style={{
                    position: node.styles?.position === 'absolute' ? 'absolute' : 'relative',
                    left: node.styles?.left,
                    top: node.styles?.top,
                    right: node.styles?.right,
                    bottom: node.styles?.bottom,
                    width: node.styles?.width, // Wrapper MUST have the width/height of the node
                    height: node.styles?.height,
                    outline: isSelected ? '2px solid #4f6ef7' : '1px dashed transparent',
                    outlineOffset: '2px',
                    transition: 'outline 0.1s',
                    cursor: isSelected ? 'grab' : 'pointer',
                    zIndex: isSelected ? 1000 : (node.styles?.zIndex || 1),
                    pointerEvents: 'auto',
                }}
                onDoubleClick={(e) => {
                    e.stopPropagation();
                    if (node.type === 'Image') {
                        // ... existing image code ...
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = 'image/*';
                        input.onchange = (e: any) => {
                            const file = e.target.files[0];
                            if (file) {
                                const reader = new FileReader();
                                reader.onload = (readerEvent) => {
                                    onUpdateNode(node.id, { props: { ...node.props, src: readerEvent.target?.result } });
                                };
                                reader.readAsDataURL(file);
                            }
                        };
                        input.click();
                    }
                }}
                onMouseOver={(e) => {
                    if (!isSelected) {
                        e.currentTarget.style.outline = '1px dashed rgba(79, 110, 247, 0.5)';
                    }
                    e.stopPropagation();
                }}
                onMouseOut={(e) => {
                    if (!isSelected) {
                        e.currentTarget.style.outline = '1px dashed transparent';
                    }
                }}
            >
                <div style={{ pointerEvents: 'none', width: '100%', display: 'flex' }}>
                    {content}
                </div>
            </div>
        );
    };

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

            {/* Canvas controls */}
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

            {/* Render Area */}
            <div style={{
                position: 'absolute',
                transform: `translate(calc(-50% + ${panX}px), calc(-50% + ${panY}px)) scale(${zoom / 100})`,
                top: '50%', left: '50%',
                transformOrigin: 'center center',
                transition: isPanning ? 'none' : 'transform 0.05s',
            }}>
                {/* 
                  The root container has standard flow, but allows absolute positioned children.
                  We use relative to constrain absolute children within this 1200x800 box.
                 */}
                <div style={{
                    width: '1200px', minHeight: '800px', background: '#ffffff', borderRadius: '8px',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.5)', overflow: 'hidden',
                    position: 'relative',
                    display: 'flex', flexDirection: 'column', padding: '20px', gap: '20px',
                    backgroundImage: `
                        linear-gradient(to right, rgba(0,0,0,0.03) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(0,0,0,0.03) 1px, transparent 1px)
                    `,
                    backgroundSize: '20px 20px',
                }}>
                    {nodes.length === 0 ? (
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '14px', border: '2px dashed #e2e8f0', borderRadius: '12px', margin: '20px' }}>
                            Canvas vide. Glissez ou demandez à l'assistant AI de créer un composant.
                        </div>
                    ) : (
                        nodes.map(node => renderNode(node))
                    )}
                </div>
            </div>
        </div>
    );
};
