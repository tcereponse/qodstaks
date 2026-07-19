import React from 'react';
import { ComponentNode } from '../types/ui-project';

interface SectionsPanelProps {
  onInsert: (nodes: ComponentNode[]) => void;
}

const SECTIONS = [
  {
    label: 'Hero',
    nodes: [
      { id: Math.random().toString(36).slice(2), type: 'HeaderTypography', props: { text: 'Titre principal' }, children: [] },
      { id: Math.random().toString(36).slice(2), type: 'TextTypography', props: { text: 'Sous-titre accrocheur' }, children: [] },
      { id: Math.random().toString(36).slice(2), type: 'ButtonBasic', props: { text: 'Appel à l’action' }, children: [] },
    ],
  },
  {
    label: 'Pricing',
    nodes: [
      { id: Math.random().toString(36).slice(2), type: 'CardLayout', props: {}, children: [
        { id: Math.random().toString(36).slice(2), type: 'HeaderTypography', props: { text: 'Offre Pro' }, children: [] },
        { id: Math.random().toString(36).slice(2), type: 'TextTypography', props: { text: '49€/mois' }, children: [] },
        { id: Math.random().toString(36).slice(2), type: 'ButtonBasic', props: { text: 'Choisir' }, children: [] },
      ] },
    ],
  },
  {
    label: 'Footer',
    nodes: [
      { id: Math.random().toString(36).slice(2), type: 'TextTypography', props: { text: '© 2026 Tiger Intelligence. Tous droits réservés.' }, children: [] },
    ],
  },
];

export function SectionsPanel({ onInsert }: SectionsPanelProps) {
  return (
    <div style={{ marginTop: 24 }}>
      <h3>Sections prêtes à l’emploi</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {SECTIONS.map(sec => (
          <li key={sec.label} style={{ marginBottom: 8 }}>
            <button
              style={{ width: '100%', textAlign: 'left', padding: 6, borderRadius: 4, border: '1px solid #ddd', background: '#f6f6fa', cursor: 'pointer' }}
              onClick={() => onInsert(sec.nodes.map(n => ({ ...n, id: Math.random().toString(36).slice(2) })))}
            >
              {sec.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
