import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ComponentNode } from '../types/ui-project';
import { StitchTopBar } from './StitchTopBar';
import { StitchLeftSidebar } from './StitchLeftSidebar';
import { StitchCanvas } from './StitchCanvas';
import { StitchRightPanel } from './StitchRightPanel';
import { InteractionsModal } from './InteractionsModal';
import { AutonomyModal } from './AutonomyModal';
import { InspectorState } from './stitchTypes';
import { PERSISTED_TEMPLATES } from './persistentTemplates';

const defaultInspector: InspectorState = {
  section: 'hero-section',
  content: {
    text: '',
    label: '',
    placeholder: '',
    src: '',
  },
  typography: {
    fontFamily: 'Inter',
    weight: 'Bold',
    size: 16,
    lineHeight: 1.5,
    color: '#e2e8f0',
    lightColor: '#94a3b8',
  },
  layout: {
    padding: 16,
    margin: 0,
    alignment: 'Left',
    width: 'Auto',
    widthValue: 0,
    height: 'Auto',
    heightValue: 0,
    opacity: 100,
    zIndex: 1,
  },
  background: {
    type: 'solid',
    color1: '#1e293b',
    color2: '#0f172a',
    angle: 135,
  },
  effects: {
    shadow: 'None',
    glassmorphism: false,
    borderRadius: 8,
  },
};

export function UiUxWorkspace({ activeProjectPath }: { activeProjectPath?: string }) {
  const [activeTab, setActiveTab] = useState('templates');
  const [nodes, setNodes] = useState<ComponentNode[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inspector, setInspector] = useState<InspectorState>(defaultInspector);

  // Modals state
  const [interactionsModalOpen, setInteractionsModalOpen] = useState(false);
  const [isTigerOpen, setIsTigerOpen] = useState(false);
  const [isTingerOpen, setIsTingerOpen] = useState(false);
  const [isAutonomyOpen, setIsAutonomyOpen] = useState(false);
  const [userTemplates, setUserTemplates] = useState<any[]>([]);

  // Load user templates on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('qodstaks-user-templates');
      const local = saved ? JSON.parse(saved) : [];

      // Combine local storage with persistent project-level templates (RAG)
      const combined = [...PERSISTED_TEMPLATES];

      // Add local ones if they don't already exist in combined (by ID)
      local.forEach((lt: any) => {
        if (!combined.find(c => c.id === lt.id)) {
          combined.push(lt);
        }
      });

      setUserTemplates(combined);
    } catch (e) { console.error('Error loading templates', e); }
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    const node = nodes.find(n => n.id === selectedId);
    if (!node) return;

    // Map node to inspector state
    const s = node.styles || {};
    const p = node.props || {};

    setInspector(prev => ({
      ...prev,
      content: {
        text: p.text || p.children || '',
        label: p.label || '',
        placeholder: p.placeholder || '',
        src: p.src || '',
      },
      typography: {
        fontFamily: s.fontFamily || 'Inter',
        weight: s.fontWeight ? (s.fontWeight.charAt(0).toUpperCase() + s.fontWeight.slice(1)) : 'Regular',
        size: parseInt(s.fontSize) || 16,
        lineHeight: parseFloat(s.lineHeight) || 1.5,
        color: s.color || '#e2e8f0',
        lightColor: prev.typography.lightColor, // not always traceable back
      },
      layout: {
        padding: parseInt(s.padding) || 0,
        margin: parseInt(s.margin) || 0,
        alignment: s.textAlign ? (s.textAlign.charAt(0).toUpperCase() + s.textAlign.slice(1)) : 'Left',
        width: s.width === '100%' ? 'Full' : (s.width && s.width !== 'auto') ? 'Custom' : 'Auto',
        widthValue: (s.width && s.width.includes('px')) ? parseInt(s.width) : 0,
        height: s.height === '100%' ? 'Full' : (s.height && s.height !== 'auto') ? 'Custom' : 'Auto',
        heightValue: (s.height && s.height.includes('px')) ? parseInt(s.height) : 0,
        opacity: s.opacity ? parseFloat(s.opacity) * 100 : 100,
        zIndex: s.zIndex || 1,
      },
      background: {
        type: s.background?.includes('gradient') ? 'gradient' : 'solid',
        color1: s.backgroundColor || (s.background?.match(/#[a-fA-F0-0]{3,6}/)?.[0]) || prev.background.color1,
        color2: prev.background.color2,
        angle: 135,
      },
      effects: {
        shadow: s.boxShadow && s.boxShadow !== 'none' ? 'Medium' : 'None',
        glassmorphism: !!s.backdropFilter,
        borderRadius: parseInt(s.borderRadius) || 0,
      }
    }));
  }, [selectedId, nodes]);

  // --- AUTOMATED CANVAS ASSISTANT (Auto-Wiring via AI) ---
  useEffect(() => {
    if (nodes.length === 0) return;

    const timer = setTimeout(async () => {
      try {
        const nodesWithoutInteractions: any[] = [];
        const extractNodes = (list: ComponentNode[]) => {
          for (const n of list) {
            // Uniquement les composants sans logique définie
            if (!n.interactions || n.interactions.length === 0) {
              nodesWithoutInteractions.push({ id: n.id, type: n.type, name: n.name, content: n.props.text || n.props.children });
            }
            if (n.children) extractNodes(n.children);
          }
        };
        extractNodes(nodes);

        // Rien à analyser
        if (nodesWithoutInteractions.length === 0) return;

        console.log(`[Canvas Assistant] Polling auto-wiring for ${nodesWithoutInteractions.length} new nodes...`);
        const res = await fetch('/api/canvas-assist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nodes: nodesWithoutInteractions })
        });

        if (!res.ok) return;
        const data = await res.json();
        const patches = data.patches || [];

        if (patches.length > 0) {
          console.log(`[Canvas Assistant] Auto-wired ${patches.length} nodes from AI suggestion!`);
          setNodes(prev => {
            const applyPatches = (list: ComponentNode[]): ComponentNode[] => {
              return list.map(n => {
                const patch = patches.find((p: any) => p.id === n.id);
                // On applique le patch uniquement si le noeud est toujours vierge d'interaction
                const updatedNode = (patch && (!n.interactions || n.interactions.length === 0))
                  ? { ...n, interactions: patch.interactions }
                  : { ...n };

                if (updatedNode.children) {
                  updatedNode.children = applyPatches(updatedNode.children);
                }
                return updatedNode;
              });
            };
            return applyPatches(prev);
          });
        }
      } catch (err) {
        console.error('[AutoWiring] Fetch Error:', err);
      }
    }, 2000); // Debounce de 2 secondes

    return () => clearTimeout(timer);
  }, [nodes]);


  const handlePatchProject = async () => {
    if (!activeProjectPath) {
      alert("Aucun projet actif à patcher. Générez ou ouvrez un projet d'abord.");
      return;
    }

    try {
      const cleanNodes = nodes.map(n => ({
        id: n.id,
        type: n.type,
        data: n.data,
        props: n.props,
        styles: n.styles,
        interactions: n.interactions,
        dimensions: n.dimensions,
        children: n.children
      }));

      const response = await fetch('/api/patch-canvas-spec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectPath: activeProjectPath,
          canvasSpec: {
            projectName: activeProjectPath.split(/[\\/]/).pop(),
            targetEngine: 'react-vite',
            generatedAt: new Date().toISOString(),
            nodes: cleanNodes
          }
        })
      });

      const data = await response.json();
      if (data.success) {
        alert(`✅ Phase 4 : Design patché avec succès ! (${data.patchCount} app(s) mises à jour)`);
      } else {
        throw new Error(data.error || 'Erreur lors du patch');
      }
    } catch (err) {
      console.error('Patch error:', err);
      alert(`❌ Échec du patch : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    }
  };

  // Load user templates on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('qodstaks-user-templates');
      const local = saved ? JSON.parse(saved) : [];

      // Combine local storage with persistent project-level templates (RAG)
      const combined = [...PERSISTED_TEMPLATES];

      // Add local ones if they don't already exist in combined (by ID)
      local.forEach((lt: any) => {
        if (!combined.find(c => c.id === lt.id)) {
          combined.push(lt);
        }
      });

      setUserTemplates(combined);
    } catch (e) { console.error('Error loading templates', e); }
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    const node = nodes.find(n => n.id === selectedId);
    if (!node) return;

    // Map node to inspector state
    const s = node.styles || {};
    const p = node.props || {};

    setInspector(prev => ({
      ...prev,
      content: {
        text: p.text || p.children || '',
        label: p.label || '',
        placeholder: p.placeholder || '',
        src: p.src || '',
      },
      typography: {
        fontFamily: s.fontFamily || 'Inter',
        weight: s.fontWeight ? (s.fontWeight.charAt(0).toUpperCase() + s.fontWeight.slice(1)) : 'Regular',
        size: parseInt(s.fontSize) || 16,
        lineHeight: parseFloat(s.lineHeight) || 1.5,
        color: s.color || '#e2e8f0',
        lightColor: prev.typography.lightColor, // not always traceable back
      },
      layout: {
        padding: parseInt(s.padding) || 0,
        margin: parseInt(s.margin) || 0,
        alignment: s.textAlign ? (s.textAlign.charAt(0).toUpperCase() + s.textAlign.slice(1)) : 'Left',
        width: s.width === '100%' ? 'Full' : (s.width && s.width !== 'auto') ? 'Custom' : 'Auto',
        widthValue: (s.width && s.width.includes('px')) ? parseInt(s.width) : 0,
        height: s.height === '100%' ? 'Full' : (s.height && s.height !== 'auto') ? 'Custom' : 'Auto',
        heightValue: (s.height && s.height.includes('px')) ? parseInt(s.height) : 0,
        opacity: s.opacity ? parseFloat(s.opacity) * 100 : 100,
        zIndex: s.zIndex || 1,
      },
      background: {
        type: s.background?.includes('gradient') ? 'gradient' : 'solid',
        color1: s.backgroundColor || (s.background?.match(/#[a-fA-F0-0]{3,6}/)?.[0]) || prev.background.color1,
        color2: prev.background.color2,
        angle: 135,
      },
      effects: {
        shadow: s.boxShadow && s.boxShadow !== 'none' ? 'Medium' : 'None',
        glassmorphism: !!s.backdropFilter,
        borderRadius: parseInt(s.borderRadius) || 0,
      }
    }));
  }, [selectedId, nodes]);

  // --- AUTOMATED CANVAS ASSISTANT (Auto-Wiring via AI) ---
  useEffect(() => {
    if (nodes.length === 0) return;

    const timer = setTimeout(async () => {
      try {
        const nodesWithoutInteractions: any[] = [];
        const extractNodes = (list: ComponentNode[]) => {
          for (const n of list) {
            // Uniquement les composants sans logique définie
            if (!n.interactions || n.interactions.length === 0) {
              nodesWithoutInteractions.push({ id: n.id, type: n.type, name: n.name, content: n.props.text || n.props.children });
            }
            if (n.children) extractNodes(n.children);
          }
        };
        extractNodes(nodes);

        // Rien à analyser
        if (nodesWithoutInteractions.length === 0) return;

        console.log(`[Canvas Assistant] Polling auto-wiring for ${nodesWithoutInteractions.length} new nodes...`);
        const res = await fetch('/api/canvas-assist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nodes: nodesWithoutInteractions })
        });

        if (!res.ok) return;
        const data = await res.json();
        const patches = data.patches || [];

        if (patches.length > 0) {
          console.log(`[Canvas Assistant] Auto-wired ${patches.length} nodes from AI suggestion!`);
          setNodes(prev => {
            const applyPatches = (list: ComponentNode[]): ComponentNode[] => {
              return list.map(n => {
                const patch = patches.find((p: any) => p.id === n.id);
                // On applique le patch uniquement si le noeud est toujours vierge d'interaction
                const updatedNode = (patch && (!n.interactions || n.interactions.length === 0))
                  ? { ...n, interactions: patch.interactions }
                  : { ...n };

                if (updatedNode.children) {
                  updatedNode.children = applyPatches(updatedNode.children);
                }
                return updatedNode;
              });
            };
            return applyPatches(prev);
          });
        }
      } catch (err) {
        console.error('[AutoWiring] Fetch Error:', err);
      }
    }, 2000); // Debounce de 2 secondes

    return () => clearTimeout(timer);
  }, [nodes]);
  const handleSaveUserTemplate = useCallback(() => {
    if (nodes.length === 0) return;
    console.log('[QODSTAKS] Current Node State for Save:', JSON.stringify(nodes));
    const name = window.prompt('Entrez un nom pour votre template :', `Template ${userTemplates.length + 1}`);
    if (!name) return;

    const newTemplate = {
      id: `user-${Math.random().toString(36).slice(2)}`,
      name,
      nodes: JSON.parse(JSON.stringify(nodes)), // Deep copy current state
      timestamp: Date.now()
    };

    const nextTemplates = [...userTemplates, newTemplate];
    setUserTemplates(nextTemplates);
    localStorage.setItem('qodstaks-user-templates', JSON.stringify(nextTemplates));
  }, [nodes, userTemplates]);

  const handleDeleteUserTemplate = useCallback((id: string) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce template ?')) return;
    const nextTemplates = userTemplates.filter(t => t.id !== id);
    setUserTemplates(nextTemplates);
    localStorage.setItem('qodstaks-user-templates', JSON.stringify(nextTemplates));
  }, [userTemplates]);

  // ------------------------------------------------

  const handleAddNode = useCallback((node: ComponentNode) => {
    setNodes(prev => [...prev, node]);
    setSelectedId(node.id); // Auto-select on add
  }, []);

  const handleAddTemplate = useCallback((templateId: string) => {
    // Check if it's a user template first
    const userTpl = userTemplates.find(t => t.id === templateId);
    if (userTpl) {
      const offset = 40;
      const parsePos = (v: any) => {
        const p = parseInt(v);
        return isNaN(p) ? 0 : p;
      };

      const cloneWithNewIds = (nodeList: ComponentNode[], isRoot: boolean): ComponentNode[] => {
        return nodeList.map(n => ({
          ...n,
          id: Math.random().toString(36).slice(2),
          styles: {
            ...n.styles,
            top: (isRoot && n.styles?.top !== undefined) ? `${parsePos(n.styles.top) + offset}px` : n.styles?.top,
            left: (isRoot && n.styles?.left !== undefined) ? `${parsePos(n.styles.left) + offset}px` : n.styles?.left,
          },
          children: n.children ? cloneWithNewIds(n.children, false) : undefined
        }));
      };

      const clonedNodes = cloneWithNewIds(userTpl.nodes, true);
      setNodes(prev => [...prev, ...clonedNodes]);
      return;
    }

    let newNodes: ComponentNode[] = [];
    const genId = () => Math.random().toString(36).slice(2);

    if (templateId === 'saas-dashboard' || templateId === 'saas') {
      newNodes = [
        // Navbar
        { id: genId(), type: 'Navbar', props: { logo: 'Staks SaaS', items: [{ label: 'Dashboard', href: '#' }, { label: 'Reports', href: '#' }, { label: 'Settings', href: '#' }] }, styles: { position: 'absolute', top: '0px', left: '0px', width: '100%', zIndex: 10 }, children: [] },
        // Sidebar
        { id: genId(), type: 'Card', props: { children: 'Menu' }, styles: { position: 'absolute', top: '60px', left: '20px', width: '200px', height: '700px', background: '#1e293b', border: 'none' }, children: [] },
        // Stats Cards Grid
        { id: genId(), type: 'StatsCard', props: { title: 'Revenue', value: '$45,231' }, styles: { position: 'absolute', top: '100px', left: '240px', width: '280px' }, children: [] },
        { id: genId(), type: 'StatsCard', props: { title: 'Active Users', value: '2,845' }, styles: { position: 'absolute', top: '100px', left: '540px', width: '280px' }, children: [] },
        { id: genId(), type: 'StatsCard', props: { title: 'Conversion', value: '12.5%' }, styles: { position: 'absolute', top: '100px', left: '840px', width: '280px' }, children: [] },
        // Main Table
        {
          id: genId(), type: 'DataTable', props: {
            columns: [{ key: 'user', header: 'Customer' }, { key: 'status', header: 'Status' }, { key: 'amount', header: 'Amount' }],
            data: [
              { user: 'Alex Rivera', status: 'Completed', amount: '$120.00' },
              { user: 'Sarah Chen', status: 'Pending', amount: '$450.00' },
              { user: 'Marc Dubois', status: 'Refunded', amount: '$89.00' }
            ]
          }, styles: { position: 'absolute', top: '240px', left: '240px', width: '880px', height: '400px' }, children: []
        },
      ];
    } else if (templateId === 'ecommerce-storefront' || templateId === 'ecommerce') {
      newNodes = [
        { id: genId(), type: 'Navbar', props: { logo: 'LUXE Store', items: [{ label: 'Men', href: '#' }, { label: 'Women', href: '#' }, { label: 'Accessories', href: '#' }] }, styles: { position: 'absolute', top: '0px', left: '0px', width: '100%', borderBottom: '1px solid #e2e8f0' }, children: [] },
        // Hero
        { id: genId(), type: 'Card', props: { children: 'New Collection 2024' }, styles: { position: 'absolute', top: '80px', left: '40px', width: '1120px', height: '300px', background: 'linear-gradient(135deg, #4f6ef7, #2d3748)', color: '#fff', fontSize: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }, children: [] },
        // Products
        { id: genId(), type: 'ProductCard', props: { name: 'AirMax Pro', price: 180, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff' }, styles: { position: 'absolute', top: '400px', left: '40px', width: '260px' }, children: [] },
        { id: genId(), type: 'ProductCard', props: { name: 'Urban Runner', price: 145, image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a' }, styles: { position: 'absolute', top: '400px', left: '320px', width: '260px' }, children: [] },
        { id: genId(), type: 'ProductCard', props: { name: 'Sport Elite', price: 210, image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2' }, styles: { position: 'absolute', top: '400px', left: '600px', width: '260px' }, children: [] },
        { id: genId(), type: 'ProductCard', props: { name: 'Cloud Walk', price: 95, image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772' }, styles: { position: 'absolute', top: '400px', left: '880px', width: '260px' }, children: [] },
      ];
    } else if (templateId === 'portfolio-showcase' || templateId === 'portfolio') {
      newNodes = [
        { id: genId(), type: 'Navbar', props: { logo: 'JD Design', items: [{ label: 'Work', href: '#' }, { label: 'Process', href: '#' }, { label: 'Contact', href: '#' }] }, styles: { position: 'absolute', top: '0px', left: '0px', width: '100%' }, children: [] },
        { id: genId(), type: 'Text', props: { as: 'h1', children: 'Creative UI Designer Based in Paris' }, styles: { position: 'absolute', top: '140px', left: '100px', width: '600px', fontSize: '48px', fontWeight: '800', lineHeight: '1.1' }, children: [] },
        { id: genId(), type: 'Text', props: { as: 'p', children: 'Helping startups build premium digital experiences with modern web technologies and pixel perfect design.' }, styles: { position: 'absolute', top: '280px', left: '100px', width: '500px', fontSize: '18px', color: '#64748b' }, children: [] },
        { id: genId(), type: 'Button', props: { children: 'View Projects' }, styles: { position: 'absolute', top: '360px', left: '100px', padding: '16px 32px', background: '#000' }, children: [] },
        // Project Image
        { id: genId(), type: 'Card', props: { children: 'Project Preview' }, styles: { position: 'absolute', top: '120px', left: '720px', width: '400px', height: '500px', background: '#f1f5f9', borderRadius: '24px', border: 'none' }, children: [] },
      ];
    } else if (templateId === 'minimalist-blog') {
      newNodes = [
        { id: genId(), type: 'Navbar', props: { logo: 'JOURNAL', items: [{ label: 'Essays', href: '#' }, { label: 'About', href: '#' }] }, styles: { position: 'absolute', top: '0px', left: '0px', width: '100%', background: 'transparent' }, children: [] },
        { id: genId(), type: 'Text', props: { as: 'h2', children: 'The Future of Interface Design' }, styles: { position: 'absolute', top: '160px', left: '50%', transform: 'translateX(-50%)', width: '800px', textAlign: 'center', fontSize: '42px', fontWeight: '700' }, children: [] },
        { id: genId(), type: 'Text', props: { as: 'p', children: 'Published on Feb 24, 2024 • 8 min read' }, styles: { position: 'absolute', top: '230px', left: '50%', transform: 'translateX(-50%)', width: '800px', textAlign: 'center', color: '#94a3b8' }, children: [] },
        // Blog Cards
        { id: genId(), type: 'Card', props: { children: 'Designing with AI Systems' }, styles: { position: 'absolute', top: '340px', left: '200px', width: '380px', height: '240px', padding: '30px' }, children: [] },
        { id: genId(), type: 'Card', props: { children: 'Why Typography Matters' }, styles: { position: 'absolute', top: '340px', left: '620px', width: '380px', height: '240px', padding: '30px' }, children: [] },
        { id: genId(), type: 'Card', props: { children: 'The Rise of Micro-interactions' }, styles: { position: 'absolute', top: '600px', left: '200px', width: '380px', height: '240px', padding: '30px' }, children: [] },
        { id: genId(), type: 'Card', props: { children: 'Minimalism in 2024' }, styles: { position: 'absolute', top: '600px', left: '620px', width: '380px', height: '240px', padding: '30px' }, children: [] },
      ];
    } else {
      // fallback hero
      newNodes = [
        { id: genId(), type: 'Card', props: { children: 'Minimalist Hero', padding: 'xl' }, styles: { position: 'absolute', top: '100px', left: '100px', width: '1000px', height: '400px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }, children: [] },
        { id: genId(), type: 'Button', props: { children: 'Get Started' }, styles: { position: 'absolute', top: '320px', left: '50%', transform: 'translateX(-50%)' }, children: [] },
      ];
    }

    setNodes(prev => [...prev, ...newNodes]);
    if (newNodes.length > 0) setSelectedId(newNodes[0].id);
  }, [userTemplates]);

  const handleDeleteNode = useCallback((id: string) => {
    setNodes(prev => {
      // Simple recursive removal
      const removeNode = (list: ComponentNode[]): ComponentNode[] => {
        return list.filter(n => n.id !== id).map(n => ({
          ...n,
          children: n.children ? removeNode(n.children) : undefined
        }));
      };
      return removeNode(prev);
    });
    if (selectedId === id) setSelectedId(null);
  }, [selectedId]);

  const handleUpdateNode = useCallback((id: string, updates: Partial<ComponentNode>) => {
    setNodes(prev => {
      const updateNode = (list: ComponentNode[]): ComponentNode[] => {
        return list.map(n => {
          if (n.id === id) {
            // DEEP MERGE styles and props to avoid losing properties
            return {
              ...n,
              ...updates,
              styles: { ...n.styles, ...updates.styles },
              props: { ...n.props, ...updates.props },
              // Special case: if interactions are being updated, replace them
              interactions: updates.interactions !== undefined ? updates.interactions : n.interactions,
            };
          }
          if (n.children) {
            return { ...n, children: updateNode(n.children) };
          }
          return n;
        });
      };
      return updateNode(prev);
    });
  }, []);

  const handleDuplicateNode = useCallback((id: string) => {
    setNodes(prev => {
      let duplicatedId = '';

      const deepCloneNode = (node: ComponentNode): ComponentNode => {
        const newId = Math.random().toString(36).slice(2);
        return {
          ...node,
          id: newId,
          name: node.name ? `${node.name} (Copie)` : `${node.type} (Copie)`,
          children: node.children ? node.children.map(deepCloneNode) : undefined,
          interactions: node.interactions ? JSON.parse(JSON.stringify(node.interactions)) : undefined, // Deep copy interactions
        };
      };

      const duplicateInList = (list: ComponentNode[]): ComponentNode[] => {
        const result: ComponentNode[] = [];
        for (const n of list) {
          result.push(n);
          if (n.id === id) {
            const clone = deepCloneNode(n);
            duplicatedId = clone.id;
            result.push(clone);
          } else if (n.children) {
            result[result.length - 1] = { ...n, children: duplicateInList(n.children) };
          }
        }
        return result;
      };

      const newNodes = duplicateInList(prev);
      if (duplicatedId) setTimeout(() => setSelectedId(duplicatedId), 0);
      return newNodes;
    });
  }, []);

  const handleInspectorChange = useCallback((key: string, subKey: string, value: any) => {
    setInspector(prev => {
      const next = {
        ...prev,
        [key]: { ...(prev as any)[key], [subKey]: value },
      };

      if (selectedId) {
        const node = nodes.find(n => n.id === selectedId);
        const existingStyles = node?.styles || {};

        const newStyles: any = {
          ...existingStyles, // PERSIST POSITION AND SIZE
          fontFamily: next.typography.fontFamily,
          fontWeight: next.typography.weight.toLowerCase(),
          fontSize: `${next.typography.size}px`,
          lineHeight: next.typography.lineHeight,
          color: next.typography.color,
          padding: `${next.layout.padding}px`,
          margin: `${next.layout.margin}px`,
          textAlign: next.layout.alignment.toLowerCase(),
          opacity: next.layout.opacity / 100,
          zIndex: next.layout.zIndex,
          borderRadius: `${next.effects.borderRadius}px`,
        };

        if (next.layout.width === 'Full') newStyles.width = '100%';
        else if (next.layout.width === 'Auto') newStyles.width = 'auto';
        else if (next.layout.width === 'Custom') newStyles.width = `${next.layout.widthValue}px`;

        if (next.layout.height === 'Full') newStyles.height = '100%';
        else if (next.layout.height === 'Auto') newStyles.height = 'auto';
        else if (next.layout.height === 'Custom') newStyles.height = `${next.layout.heightValue}px`;

        if (next.background.type === 'solid') {
          newStyles.backgroundColor = next.background.color1;
          newStyles.background = 'none';
        } else {
          newStyles.background = `linear-gradient(${next.background.angle || 135}deg, ${next.background.color1}, ${next.background.color2})`;
          newStyles.backgroundColor = 'transparent';
        }

        if (next.effects.shadow === 'None') newStyles.boxShadow = 'none';
        else if (next.effects.shadow === 'Small') newStyles.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
        else if (next.effects.shadow === 'Medium') newStyles.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        else if (next.effects.shadow === 'Large') newStyles.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
        else if (next.effects.shadow === 'XL') newStyles.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1)';

        if (next.effects.glassmorphism) {
          newStyles.backdropFilter = 'blur(10px)';
          newStyles.backgroundColor = 'rgba(255, 255, 255, 0.1)';
        } else {
          newStyles.backdropFilter = 'none';
        }

        // Props handling (Text, src, etc)
        const newProps: any = { ...node?.props };
        if (next.content.text !== undefined) {
          if (node?.type === 'Button') newProps.children = next.content.text;
          else if (node?.type === 'Text' || node?.type === 'TextTypography') newProps.text = next.content.text;
          else newProps.children = next.content.text;
        }
        if (next.content.src) newProps.src = next.content.src;
        if (next.content.label) newProps.label = next.content.label;

        handleUpdateNode(selectedId, { styles: newStyles, props: newProps });
      }

      return next;
    });
  }, [selectedId, nodes, handleUpdateNode]);

  const handleExportToForge = useCallback(async () => {
    if (nodes.length === 0) {
      alert('Votre canvas est vide. Ajoutez des composants avant de générer.');
      return;
    }

    const projectName = window.prompt('Entrez un nom pour ce projet Forge :', 'mon-projet-uiux');
    if (!projectName) return;

    let targetEngine = window.prompt('Stack technologique (vanilla-web, react-vite, nextjs) :', 'react-vite');
    if (!targetEngine) return;

    targetEngine = targetEngine.trim().toLowerCase();

    // Auto-fix common typos and aliases
    if (targetEngine.includes('html') || targetEngine.includes('css') || targetEngine.includes('vanilla')) {
      targetEngine = 'vanilla-web';
    } else if (targetEngine.includes('next')) {
      targetEngine = 'nextjs';
    } else if (targetEngine.includes('react') || targetEngine.includes('vite')) {
      targetEngine = 'react-vite';
    }

    // We only take essential node info to prevent huge prompt overhead
    const cleanNodes = (list: ComponentNode[]): any[] => {
      return list.map(n => {
        let cleanProps = { ...n.props };
        // Prevent 100k+ token exhaustion by stripping heavy base64 images
        if (typeof cleanProps.src === 'string' && cleanProps.src.startsWith('data:image')) {
          cleanProps.src = '[USER_UPLOADED_IMAGE]';
        }

        // Only keep essential styles that define the visual intent
        const cleanStyles: any = {};
        const importantKeys = [
          'backgroundColor', 'color', 'fontSize', 'fontWeight', 'textAlign',
          'padding', 'margin', 'borderRadius', 'border', 'width', 'height',
          'display', 'flexDirection', 'gap', 'justifyContent', 'alignItems',
          'position', 'top', 'left', 'right', 'bottom', 'zIndex', 'opacity',
          'boxShadow', 'backdropFilter', 'background'
        ];

        if (n.styles) {
          importantKeys.forEach(key => {
            if (n.styles![key] !== undefined && n.styles![key] !== '' && n.styles![key] !== 'initial') {
              cleanStyles[key] = n.styles![key];
            }
          });
        }

        return {
          type: n.type,
          props: cleanProps,
          styles: Object.keys(cleanStyles).length > 0 ? cleanStyles : undefined,
          interactions: n.interactions && n.interactions.length > 0 ? n.interactions : undefined,
          children: n.children && n.children.length > 0 ? cleanNodes(n.children) : undefined
        };
      });
    };

    const frameworkChoice = window.prompt(
      'Choisissez le Framework UI/UX à utiliser :\n1: NextUI/HeroUI (Défaut - B2C/Moderne)\n2: Shadcn/UI + Tailwind (Standard SaaS)\n3: Mantine (Composants complexes/Admin)\n4: Tremor + Tailwind (Spécial Dashboards/Data)\n5: Chakra UI (Simple/Accessible)',
      '1'
    ) || '1';

    let frameworkPrompt = '';
    switch (frameworkChoice.trim()) {
      case '2':
        frameworkPrompt = `
1. LIBRARY PRINCIPALE : Tu DOIS utiliser "shadcn/ui" et "Tailwind CSS" pour l'intégralité du design.
   - Implémente tous les composants via les structures Radix/shadcn (ex: Card, Button, Input).
   - Utilise "clsx" et "tailwind-merge" pour les utilitaires de classes.
   - Ne crée pas de composants basiques from scratch, agis comme si les composants shadcn étaient déjà installés dans @/components/ui/`;
        break;
      case '3':
        frameworkPrompt = `
1. LIBRARY PRINCIPALE : Tu DOIS utiliser "Mantine" (@mantine/core, @mantine/hooks) pour l'intégralité du design.
   - Englobe l'application dans un <MantineProvider>.
   - Utilise les composants très riches de Mantine (Cards, Buttons, Inputs, Tables) avec leurs props natives.
   - Soigne particulièrement l'aspect professionnel et dense, parfait pour un backoffice.`;
        break;
      case '4':
        frameworkPrompt = `
1. LIBRARY PRINCIPALE : Tu DOIS utiliser "Tremor" (@tremor/react) combiné à "Tailwind CSS" pour l'intégralité du design.
   - Si tu vois des éléments de statistiques, de tableaux ou de KPI, utilise impérativement les composants natifs Tremor (Card, Metric, Text, Flex, Grid, AreaChart, BarChart).
   - Cible une interface orientée "Data-Viz" d'entreprise.`;
        break;
      case '5':
        frameworkPrompt = `
1. LIBRARY PRINCIPALE : Tu DOIS utiliser "Chakra UI" pour l'intégralité du design.
   - Englobe le projet dans le ChakraProvider.
   - Utilise le système de style basé sur les props de Chakra (ex: <Box bg="gray.800" p={4}>) pour une architecture ultra-moderne et themer facilement.`;
        break;
      case '1':
      default:
        frameworkPrompt = `
1. LIBRARY PRINCIPALE : Tu DOIS utiliser "NextUI" (@nextui-org/react ou @heroui/react) et "framer-motion" pour l'intégralité du design. 
   - Toutes les cartes doivent être des <Card> de NextUI.
   - Tous les boutons doivent être des <Button> de NextUI avec leurs magnifiques effets ("ripple", variantes "shadow" ou "ghost" selon le contexte).
   - Les inputs, tabs, et navbars doivent provenir de NextUI.
2. INITIALISATION : Tu dois englober l'application entière (ex: main.jsx ou App.tsx) avec le <NextUIProvider>.
3. DESIGN SYSTEM PREMIUM : Ajoute un thème sombre ultra-stylisé de base (bg-background text-foreground), utilise les fonctionnalités de glassmorphism natives de NextUI (isBlurred).`;
        break;
    }

    const layoutDesc = JSON.stringify(cleanNodes(nodes));

    // ─── CANVAS SPEC SAVE (Pipeline fix) ─────────────────────────────────────
    // Sauvegarde automatique de la spec dans specs/CANVAS_SPEC.json du projet.
    // Cela permet à Tiger Build et Phase 3 de connaître le design visuel exact.
    const forgeProjectsBase = 'E:\\Qodstaks\\apps\\forge-backend\\projects';
    const safeProjectName = projectName.replace(/\s+/g, '-').toLowerCase();
    const today = new Date().toISOString().split('T')[0];
    const expectedProjectDir = `${forgeProjectsBase}\\${today}_${safeProjectName}__${targetEngine || 'react-vite'}`;

    try {
      await fetch('/api/save-canvas-spec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectPath: expectedProjectDir,
          canvasSpec: {
            projectName,
            targetEngine: targetEngine || 'react-vite',
            generatedAt: new Date().toISOString(),
            nodes: cleanNodes(nodes),
            rawNodes: nodes.slice(0, 50), // Nodes complets (max 50 pour éviter overflow)
          }
        })
      });
      console.log(`🎨 [CANVAS-SPEC] Pre-saved spec for project: ${safeProjectName} → ${expectedProjectDir}`);
    } catch (e) {
      console.warn('[CANVAS-SPEC] Pre-save failed (non-bloquant):', e);
    }
    // ─────────────────────────────────────────────────────────────────────────

    const promptText = `
Tu es un architecte frontend d'élite.
Crée un projet web complet basé EXACTEMENT et FIDÈLEMENT sur cette arborescence de composants UI définie dans mon Canvas :

${layoutDesc}

RÈGLES D'INTÉGRATION STRICTES ET ARCHITECTURE :
${frameworkPrompt}
- FIDÉLITÉ VISUELLE ABSOLUE : Ce que je vois dans mon Canvas DOIT dicter la structure. Respecte les couleurs, les marges et les agencements. Si un élément est censé être en plein milieu, centre-le !
- COMPOSANTS COMPLEXES : Si tu dois créer un "Calendrier", un "Graphique", un "Dashboard", ou une "DataTable", utilise les éléments avancés de la librairie choisie et structure ton code proprement dans le dossier src/components/.
- **INTERACTIONS & LOGIQUE (STYLE BUBBLE)** : Tu remarqueras que de nombreux composants contiennent un dictionnaire 'interactions' avec des "triggers" (ex: onClick, onMount) et des "bindings" (ex: navigate, updateStore, showNotification, openModal). Tu DOIS ABSOLUMENT implémenter la logique sous-jacente décrite pour rendre l'interface pleinement fonctionnelle, ce n'est pas qu'une simple maquette ! (Ex: Si un bouton a {trigger:'onClick', binding:'navigate', target:'/about'}, génère le code React Router correspondant ! Pense aux formulaires gérés par \`useState\` ou hook form si il y a des submits !)
- ICÔNES : Utilise "lucide-react" pour l'iconographie.

Ne génère absolument pas un simple prototype abstrait. Je veux le code final de production, propulsé par cette stack, magnifique, et prêt à être déployé.`;

    // Redirection vers l'onglet "Forge" avec les champs pré-remplis
    window.dispatchEvent(new CustomEvent('qodstaks-uiux-transfer', {
      detail: {
        promptText: promptText + "\n\n=== DIRECTIVES SUPPLÉMENTAIRES (Nuclear Directives) ===\n",
        projectName: projectName.replace(/\s+/g, '-').toLowerCase(),
        targetEngine: targetEngine || 'react-vite'
      }
    }));
  }, [nodes]);


  const handleTabChange = useCallback((tabId: string) => {
    if (tabId === 'generate') {
      handleExportToForge();
    } else if (tabId === 'templates') {
      setActiveTab(tabId);
    }
  }, [handleExportToForge]);

  const selectedNode = nodes.find(n => n.id === selectedId) || null;

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      width: '100%', height: '100%',
      background: '#0a0d12', overflow: 'hidden',
      fontFamily: 'Inter, sans-serif',
    }} className="selection:bg-indigo-500/30">
      {console.log('[DEBUG] UiUxWorkspace render, activeProjectPath:', activeProjectPath)}
      <StitchTopBar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onExport={handleExportToForge}
        onPatch={handlePatchProject}
        isInteractionsOpen={interactionsModalOpen}
        onToggleInteractions={() => setInteractionsModalOpen(!interactionsModalOpen)}
        isTigerOpen={isTigerOpen}
        onToggleTiger={() => setIsTigerOpen(!isTigerOpen)}
        onToggleTinger={() => setIsTingerOpen(!isTingerOpen)}
        onSaveTemplate={handleSaveUserTemplate}
        onToggleAutonomy={() => setIsAutonomyOpen(true)}
      />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' }}>
        <StitchLeftSidebar
          nodes={nodes}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onAddNode={handleAddNode}
          onDeleteNode={handleDeleteNode}
          onUpdateNode={handleUpdateNode}
          onDuplicateNode={handleDuplicateNode}
        />
        <StitchCanvas
          nodes={nodes}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onUpdateNode={handleUpdateNode}
        />
        <StitchRightPanel
          inspector={inspector}
          onInspectorChange={handleInspectorChange}
          selectedNodeName={selectedNode ? selectedNode.type : 'Settings'}
          selectedNode={selectedNode}
          onUpdateNode={handleUpdateNode}
          onAddTemplate={handleAddTemplate}
          userTemplates={userTemplates}
          activeTab={activeTab}
          onDeleteTemplate={handleDeleteUserTemplate}
          onOpenInteractions={() => setInteractionsModalOpen(true)}
        />

        {isTigerOpen && (
          <TigerPanel
            onClose={() => setIsTigerOpen(false)}
            onAddNode={handleAddNode}
            nodes={nodes}
            selectedId={selectedId}
            onDeleteNode={handleDeleteNode}
            onUpdateNode={handleUpdateNode}
            onAddTemplate={handleAddTemplate}
          />
        )}

        {isTingerOpen && (
          <TingerPanel onClose={() => setIsTingerOpen(false)} nodes={nodes} />
        )}
      </div>

      <InteractionsModal
        isOpen={interactionsModalOpen}
        onClose={() => setInteractionsModalOpen(false)}
        node={selectedNode}
        onUpdateNode={handleUpdateNode}
      />
      <AutonomyModal
        isOpen={isAutonomyOpen}
        onClose={() => setIsAutonomyOpen(false)}
      />
    </div>
  );
}

// -- Sub-components --

function TigerPanel({
  onClose, onAddNode, nodes, selectedId, onDeleteNode, onUpdateNode, onAddTemplate
}: {
  onClose: () => void,
  onAddNode: (node: ComponentNode) => void,
  nodes: ComponentNode[],
  selectedId: string | null,
  onDeleteNode: (id: string) => void,
  onUpdateNode: (id: string, updates: Partial<ComponentNode>) => void,
  onAddTemplate: (id: string) => void
}) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'ai' | 'user', content: string }[]>([
    { role: 'ai', content: 'Bonjour ! Je suis Tiger AI. Je peux générer des templates (SaaS, Landing, E-commerce), ajouter des composants (Bouton, Carte, Navbar), ou modifier ta sélection (Supprimer, Agrandir, Couleur) ! Que désires-tu ?' }
  ]);

  // Dragging logic
  const [position, setPosition] = useState({ x: 240, y: 16 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPosition({
        x: dragRef.current.initialX + dx,
        y: dragRef.current.initialY + dy
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMessage = input;
    setMessages(prev => [...prev, { role: 'user', content: input }]);
    setInput('');

    setTimeout(() => {
      const lowerReq = userMessage.toLowerCase();

      // 1. INTENT: TEMPLATES (PREMIUM)
      if (lowerReq.includes('saas') || lowerReq.includes('dashboard') || lowerReq.includes('admin')) {
        onAddTemplate('saas-dashboard');
        setMessages(prev => [...prev, { role: 'ai', content: 'C\'est parti ! J\'ai injecté un Dashboard SaaS Premium avec Sidebar, Stats Cards et Data Table alignés sur la grille.' }]);
        return;
      }
      if (lowerReq.includes('blog') || lowerReq.includes('minimalist') || lowerReq.includes('article') || lowerReq.includes('journal')) {
        onAddTemplate('minimalist-blog');
        setMessages(prev => [...prev, { role: 'ai', content: 'J\'ai généré un Blog Minimaliste avec une typographie soignée et une grille d\'articles propre.' }]);
        return;
      }
      if (lowerReq.includes('ecommerce') || lowerReq.includes('boutique') || lowerReq.includes('shop') || lowerReq.includes('store')) {
        onAddTemplate('ecommerce-storefront');
        setMessages(prev => [...prev, { role: 'ai', content: 'Le template E-commerce Premium a été ajouté avec Hero Banner et catalogue de produits.' }]);
        return;
      }
      if (lowerReq.includes('portfolio') || lowerReq.includes('vitrine') || lowerReq.includes('showcase')) {
        onAddTemplate('portfolio-showcase');
        setMessages(prev => [...prev, { role: 'ai', content: 'Ton Portfolio Showcase est prêt ! J\'ai configuré une section Hero impactante et des emplacements pour tes projets.' }]);
        return;
      }
      if (lowerReq.includes('hero') || lowerReq.includes('landing')) {
        onAddTemplate('minimalist'); // fallback to hero card
        setMessages(prev => [...prev, { role: 'ai', content: 'J\'ai ajouté une section Hero Landing Page épurée.' }]);
        return;
      }

      // 2. EXTRACT STYLES 
      const parsedStyles: any = {};

      // Taille
      if (lowerReq.includes('agrandir')) { parsedStyles.padding = '32px'; parsedStyles.fontSize = '24px'; }
      if (lowerReq.includes('réduire')) { parsedStyles.padding = '8px'; parsedStyles.fontSize = '12px'; }

      // Couleurs
      if (lowerReq.includes('rouge') || lowerReq.includes('red')) parsedStyles.backgroundColor = '#ef4444';
      if (lowerReq.includes('vert') || lowerReq.includes('green')) parsedStyles.backgroundColor = '#10b981';
      if (lowerReq.includes('bleu') || lowerReq.includes('blue')) parsedStyles.backgroundColor = '#3b82f6';
      if (lowerReq.includes('jaune') || lowerReq.includes('yellow')) parsedStyles.backgroundColor = '#eab308';
      if (lowerReq.includes('noir') || lowerReq.includes('black')) parsedStyles.backgroundColor = '#0f172a';
      if (lowerReq.includes('blanc') || lowerReq.includes('white')) parsedStyles.backgroundColor = '#f8fafc';

      // Positionnement & Alignement
      if (lowerReq.includes('centre')) parsedStyles.textAlign = 'center';

      if (lowerReq.includes('milieu')) {
        parsedStyles.margin = '0 auto'; parsedStyles.display = 'block';
      }

      const GRID_STEP = 20;

      // Relative movements (Grid aware)
      const SMALL_ADJUST = lowerReq.includes('un peu') || lowerReq.includes('legerement') || lowerReq.includes('légèrement') || lowerReq.includes('un poil') || lowerReq.includes('un chouia');
      const MOVE_STEP = SMALL_ADJUST ? GRID_STEP : GRID_STEP * 2;

      if (lowerReq.includes('descendre') || lowerReq.includes('plus bas') || lowerReq.includes('bas') || lowerReq.includes('descend')) {
        parsedStyles.topDelta = MOVE_STEP;
      }
      if (lowerReq.includes('monter') || lowerReq.includes('plus haut') || (lowerReq.includes('haut') && !lowerReq.includes('en haut')) || lowerReq.includes('monte')) {
        parsedStyles.topDelta = -MOVE_STEP;
      }
      if ((lowerReq.includes('gauche') || lowerReq.includes('recule')) && !lowerReq.includes('en haut') && !lowerReq.includes('en bas')) {
        parsedStyles.leftDelta = -MOVE_STEP;
      }
      if ((lowerReq.includes('droite') || lowerReq.includes('avance')) && !lowerReq.includes('en haut') && !lowerReq.includes('en bas')) {
        parsedStyles.leftDelta = MOVE_STEP;
      }

      // Positions absolues (Aligned with 20px grid)
      if (lowerReq.includes('en haut a droite') || lowerReq.includes('en haut à droite')) {
        parsedStyles.position = 'absolute'; parsedStyles.top = '20px'; parsedStyles.right = '20px'; delete parsedStyles.left;
      } else if (lowerReq.includes('en bas a droite') || lowerReq.includes('en bas à droite')) {
        parsedStyles.position = 'absolute'; parsedStyles.bottom = '20px'; parsedStyles.right = '20px'; delete parsedStyles.left;
      } else if (lowerReq.includes('en haut a gauche') || lowerReq.includes('en haut à gauche')) {
        parsedStyles.position = 'absolute'; parsedStyles.top = '20px'; parsedStyles.left = '20px'; delete parsedStyles.right;
      } else if (lowerReq.includes('en bas a gauche') || lowerReq.includes('en bas à gauche')) {
        parsedStyles.position = 'absolute'; parsedStyles.bottom = '20px'; parsedStyles.left = '20px'; delete parsedStyles.right;
      }

      // 3. EXTRACT INTERACTIONS
      const parsedInteractions: any[] = [];
      if (lowerReq.includes('cable') || lowerReq.includes('câble') || lowerReq.includes('navigu') || lowerReq.includes('ouvr') || lowerReq.includes('page') || lowerReq.includes('lien') || lowerReq.includes('vers')) {
        let target = '';
        if (lowerReq.includes('contact')) target = '/contact';
        else if (lowerReq.includes('login') || lowerReq.includes('connexion')) target = '/login';
        else if (lowerReq.includes('home') || lowerReq.includes('accueil')) target = '/';

        const match = lowerReq.match(/page\s+([a-zA-Z0-9_-]+)/);
        if (!target && match && match[1]) target = '/' + match[1];

        if (target) {
          parsedInteractions.push({ trigger: 'onClick', binding: 'navigate', target });
        }
      }

      // 4. DETECT MAIN VERBS
      // On capture : crée, creer, cree, cré, cre, ajout, ajoute, met, inser, fait
      const isCreateVerb =
        lowerReq.match(/\b(cree?r?|crée?r?|ajout|met|inser|fait)\b/i) !== null ||
        lowerReq.includes('creer') ||
        lowerReq.includes('ajout');

      const isModifyVerb = lowerReq.includes('modifi') || lowerReq.includes('change') || lowerReq.includes('taille');
      const isDeleteVerb = lowerReq.includes('supprime') || lowerReq.includes('enlever') || lowerReq.includes('efface');

      // Delete Action
      if (isDeleteVerb) {
        if (selectedId) {
          onDeleteNode(selectedId);
          setMessages(prev => [...prev, { role: 'ai', content: 'Le composant sélectionné a bien été supprimé.' }]);
        } else {
          setMessages(prev => [...prev, { role: 'ai', content: 'Tu veux que je supprime un élément ? Clique d\'abord sur le composant dans le Canvas pour le sélectionner.' }]);
        }
        return;
      }

      // Component Dictionary
      const componentTypes = [
        { match: ['bouton', 'button'], type: 'Button', props: { children: 'Bouton' }, baseStyles: { padding: '12px 24px', background: '#4f6ef7', color: '#fff', borderRadius: '8px' } },
        { match: ['navbar', 'navigation', 'menu'], type: 'Navbar', props: { logo: 'MonSite', items: [{ label: 'Home', href: '#' }] }, baseStyles: {} },
        { match: ['champ texte', 'input', 'saisie'], type: 'Input', props: { placeholder: 'Saisissez...' }, baseStyles: { padding: '10px', borderRadius: '6px', border: '1px solid #334155', width: '100%' } },
        { match: ['badge'], type: 'Badge', props: { children: 'Badge', variant: 'success' }, baseStyles: {} },
        { match: ['avatar', 'profil'], type: 'Avatar', props: { src: 'https://i.pravatar.cc/150', alt: 'Avatar', size: 'md' }, baseStyles: {} },
        { match: ['alerte', 'avertissement'], type: 'Alert', props: { title: 'Alerte', children: 'Texte alerte' }, baseStyles: {} },
        { match: ['onglets', 'tabs'], type: 'Tabs', props: { tabs: [{ id: '1', label: 'Onglet 1', content: 'Contenu 1' }] }, baseStyles: {} },
        { match: ['tableau', 'datatable'], type: 'DataTable', props: { columns: [{ key: 'id', label: 'ID' }], data: [{ id: 1 }] }, baseStyles: {} },
        { match: ['carte de prix', 'pricing'], type: 'PricingCard', props: { title: 'Pro', price: '29$', buttonText: 'Souscrire' }, baseStyles: {} },
        { match: ['carte produit', 'produit'], type: 'ProductCard', props: { name: 'Produit', price: 99.99 }, baseStyles: {} },
        { match: ['panier', 'drawer'], type: 'CartDrawer', props: { isOpen: true, items: [] }, baseStyles: {} },
        { match: ['stats', 'statistiques'], type: 'StatsCard', props: { title: 'Vue', value: '42' }, baseStyles: {} },
        { match: ['auth form', 'inscription'], type: 'AuthForm', props: { type: 'register' }, baseStyles: {} },
        { match: ['carte', 'card'], type: 'Card', props: { padding: 'md' }, baseStyles: { padding: '20px', background: '#1e293b', borderRadius: '8px' } },
        { match: ['container', 'conteneur'], type: 'Container', props: {}, baseStyles: { minHeight: '100px', border: '1px dashed #334155', padding: '16px' } },
        { match: ['header', 'entête'], type: 'Header', props: {}, baseStyles: { height: '60px', background: '#1e293b', padding: '16px' } },
        { match: ['texte', 'text', 'paragraphe', 'titre'], type: 'Text', props: { as: lowerReq.includes('titre') ? 'h2' : 'p', children: 'Nouveau texte' }, baseStyles: { color: '#f8fafc', fontSize: lowerReq.includes('titre') ? '24px' : '16px' } },
        { match: ['image', 'photo'], type: 'Image', props: {}, baseStyles: { width: '300px', height: '200px' } }
      ];

      const matchedComp = componentTypes.find(c => c.match.some(w => lowerReq.includes(w)));

      // Determine if we are creating rather than just modifying an existing node
      const explicitCreateIntent = isCreateVerb && matchedComp;
      const isCanvasEmpty = nodes.length === 0;
      const noSelection = !selectedId;

      // Force creation if:
      // 1. Explicitly asked to create AND found a component type, OR
      // 2. We found a component type AND (the canvas is empty OR nothing is selected AND no modify verb is used)
      const isActuallyCreate = explicitCreateIntent || (matchedComp && (isCanvasEmpty || (noSelection && !isModifyVerb)));

      // 5. CREATE ACTION
      if (isActuallyCreate && matchedComp) {
        let finalProps = { ...matchedComp.props };

        // Contextual Text overrides
        if (matchedComp.type === 'Button') {
          if (lowerReq.includes('contact')) finalProps.children = 'Contact';
          else if (lowerReq.includes('login') || lowerReq.includes('connexion')) finalProps.children = 'Connexion';
          else if (lowerReq.includes('paiement')) finalProps.children = 'Paiement';
        }

        const finalStyles = { ...matchedComp.baseStyles, ...parsedStyles };

        onAddNode({
          id: Math.random().toString(36).slice(2),
          type: matchedComp.type,
          props: finalProps,
          styles: finalStyles,
          children: [],
          interactions: parsedInteractions.length > 0 ? parsedInteractions : undefined
        });

        const styleStr = Object.keys(parsedStyles).length > 0 ? " stylé" : "";
        const interactStr = parsedInteractions.length > 0 ? " et câblé" : "";
        setMessages(prev => [...prev, { role: 'ai', content: `Un ${matchedComp.type}${styleStr} a été créé${interactStr} selon tes consignes !` }]);
        return;
      }

      // 6. MODIFY EXACT ID EXPLICITLY OR FALLBACK
      // If the intent is not to create, but we parsed styles/interactions (or modify verb exists)
      if (Object.keys(parsedStyles).length > 0 || parsedInteractions.length > 0 || isModifyVerb) {
        if (!selectedId) {
          setMessages(prev => [...prev, { role: 'ai', content: 'Tu as demandé une modification (couleur, logique, taille...) mais aucun composant n\'est sélectionné ! 🖱️ Sélectionne d\'abord un composant sur le canvas.' }]);
          return;
        }

        const currentNode = nodes.find(n => n.id === selectedId);
        if (currentNode) {
          const updatesToPush: any = {};

          if (Object.keys(parsedStyles).length > 0) {
            const currentStyles = currentNode.styles || {};
            const newStyles = { ...currentStyles, ...parsedStyles };

            // Handle relative movements (Grid Deltas)
            if (parsedStyles.topDelta) {
              const currentTop = parseInt(currentStyles.top || '0');
              newStyles.top = `${currentTop + parsedStyles.topDelta}px`;
              newStyles.position = 'absolute';
              delete newStyles.topDelta;
            }
            if (parsedStyles.leftDelta) {
              const currentLeft = parseInt(currentStyles.left || '0');
              newStyles.left = `${currentLeft + parsedStyles.leftDelta}px`;
              newStyles.position = 'absolute';
              delete newStyles.leftDelta;
            }

            updatesToPush.styles = newStyles;
          }

          if (parsedInteractions.length > 0) {
            const currentInteractions = currentNode.interactions || [];
            updatesToPush.interactions = [...currentInteractions, ...parsedInteractions];
          }

          onUpdateNode(selectedId, updatesToPush);
          const interactStr = parsedInteractions.length > 0 ? " et sa logique" : "";
          setMessages(prev => [...prev, { role: 'ai', content: `C'est noté ! J'ai appliqué tes modifications de design${interactStr} au composant.` }]);
        }
        return;
      }

      // NO MATCH
      setMessages(prev => [...prev, { role: 'ai', content: 'Je ne suis pas sûr de comprendre. Essaye: "Crée un bouton rouge contact en haut à droite pour ouvrir la page contact" ou demande-moi un template ("Dashboard SaaS").' }]);

    }, 800);
  };

  return (
    <div style={{ position: 'absolute', top: position.y, left: position.x, width: 320, background: '#0f172a', border: '1px solid #1e2533', borderRadius: 8, boxShadow: '0 10px 25px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', zIndex: 50 }}>
      <div
        onMouseDown={handleMouseDown}
        style={{ padding: '12px 16px', borderBottom: '1px solid #1e2533', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        <div style={{ color: '#e2e8f0', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, userSelect: 'none' }}>
          <span>👨‍🎨</span> Canvas Assistant
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 }}>✖</button>
      </div>
      <div style={{ padding: 16, height: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', background: m.role === 'user' ? '#4f6ef7' : '#1e293b', padding: '10px 14px', borderRadius: 8, color: '#f1f5f9', fontSize: 13, maxWidth: '85%', lineHeight: 1.4 }}>
            {m.content}
          </div>
        ))}
      </div>
      <div style={{ padding: 12, borderTop: '1px solid #1e2533', display: 'flex', gap: 8 }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Demandez à Tiger..." style={{ flex: 1, background: '#1e293b', border: '1px solid #334155', color: '#f1f5f9', borderRadius: 6, padding: '8px 12px', outline: 'none', fontSize: 13 }} />
        <button onClick={handleSend} style={{ background: '#4f6ef7', border: 'none', borderRadius: 6, padding: '0 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 7h12M9 3l4 4-4 4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
    </div>
  );
}

function TingerPanel({ onClose, nodes }: { onClose: () => void, nodes: any[] }) {
  // Dragging logic
  const [position, setPosition] = useState({ x: 260, y: 16 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPosition({
        x: dragRef.current.initialX + dx,
        y: dragRef.current.initialY + dy
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div style={{ position: 'absolute', top: position.y, left: position.x, width: 340, background: '#0f172a', border: '1px solid #1e2533', borderRadius: 8, boxShadow: '0 10px 25px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', zIndex: 10 }}>
      <div
        onMouseDown={handleMouseDown}
        style={{ padding: '12px 16px', borderBottom: '1px solid #1e2533', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        <div style={{ color: '#e2e8f0', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <span style={{ color: '#3b82f6' }}>✨</span> Tinger AI Auditor
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 }}>✖</button>
      </div>
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ color: '#cbd5e1', fontSize: 13, lineHeight: 1.5 }}>
          Tinger a analysé ton canvas de conception. Voici quelques retours d'audit instantanés :
        </div>
        <div style={{ background: '#1e293b', padding: 12, borderRadius: 6, borderLeft: '3px solid #f59e0b' }}>
          <strong style={{ color: '#fcd34d', fontSize: 12, display: 'block', marginBottom: 4 }}>Contraste Web</strong>
          <span style={{ color: '#94a3b8', fontSize: 12, lineHeight: 1.4, display: 'block' }}>Si tu utilises le composant Text, vérifie le contraste. Les textes gris sur fond clair ne passent pas l'AA Accessibility pass.</span>
        </div>
        <div style={{ background: '#1e293b', padding: 12, borderRadius: 6, borderLeft: '3px solid #10b981' }}>
          <strong style={{ color: '#6ee7b7', fontSize: 12, display: 'block', marginBottom: 4 }}>Structure des Noeuds</strong>
          <span style={{ color: '#94a3b8', fontSize: 12, lineHeight: 1.4, display: 'block' }}>Il y a actuellement {nodes.length} composant(s) à la racine. Pense à bien tout grouper dans des balises "Section" ou "Container" !</span>
        </div>

        <button onClick={() => alert("Génération de rapport PDF IA en cours... Fonctionnalité à venir !")} style={{ marginTop: 8, padding: '8px 12px', background: '#1e293b', color: '#cbd5e1', border: '1px solid #334155', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>
          Télécharger le rapport complet
        </button>
      </div>
    </div>
  );
}
