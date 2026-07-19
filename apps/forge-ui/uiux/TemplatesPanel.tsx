import React from 'react';
import { ComponentNode } from '../types/ui-project';

interface TemplatesPanelProps {
  onInsert: (nodes: ComponentNode[]) => void;
}

const TEMPLATES = [
  {
    label: 'Landing Page',
    nodes: [
      { id: Math.random().toString(36).slice(2), type: 'HeaderTypography', props: { text: 'Bienvenue sur notre site !' }, children: [] },
      { id: Math.random().toString(36).slice(2), type: 'TextTypography', props: { text: 'Découvrez nos services.' }, children: [] },
      { id: Math.random().toString(36).slice(2), type: 'ButtonBasic', props: { text: 'Commencer' }, children: [] },
    ],
  },
  {
    label: 'Dashboard SaaS',
    nodes: [
      { id: Math.random().toString(36).slice(2), type: 'HeaderTypography', props: { text: 'Dashboard' }, children: [] },
      { id: Math.random().toString(36).slice(2), type: 'StatsWidget', props: {}, children: [] },
      { id: Math.random().toString(36).slice(2), type: 'TableData', props: {}, children: [] },
    ],
  },
  {
    label: 'Page Produit (E-commerce)',
    nodes: [
      { id: Math.random().toString(36).slice(2), type: 'ProductCard', props: {}, children: [] },
      { id: Math.random().toString(36).slice(2), type: 'ButtonBasic', props: { text: 'Ajouter au panier' }, children: [] },
    ],
  },
];

export function TemplatesPanel({ onInsert }: TemplatesPanelProps) {
  return (
    <div style={{ marginTop: 24 }}>
      <h3>Templates rapides</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {TEMPLATES.map(tpl => (
          <li key={tpl.label} style={{ marginBottom: 8 }}>
            <button
              style={{ width: '100%', textAlign: 'left', padding: 6, borderRadius: 4, border: '1px solid #ddd', background: '#f6f6fa', cursor: 'pointer' }}
              onClick={() => onInsert(tpl.nodes.map(n => ({ ...n, id: Math.random().toString(36).slice(2) })))}
            >
              {tpl.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
