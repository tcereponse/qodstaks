import React from 'react';
import { ComponentNode } from '../types/ui-project';

interface InspectorProps {
  node: ComponentNode | null;
  onChange: (node: ComponentNode) => void;
}

const STYLE_FIELDS = [
  { key: 'color', label: 'Couleur', type: 'color' },
  { key: 'backgroundColor', label: 'Fond', type: 'color' },
  { key: 'borderColor', label: 'Couleur du cadre', type: 'color' },
  { key: 'fontSize', label: 'Taille police', type: 'number' },
  { key: 'fontFamily', label: 'Police', type: 'text' },
  { key: 'borderRadius', label: 'Rayon bordure', type: 'number' },
];

export function Inspector({ node, onChange }: InspectorProps) {
  if (!node) return <em>Sélectionnez un composant…</em>;

  // Palette de couleurs (exemple, à adapter selon le projet)
  const PALETTE = {
    primary: '#3182ce',
    secondary: '#e53e3e',
    bg: '#f8fafc',
    card: '#fff',
    dark: '#222',
    success: '#38a169',
    warning: '#f6e05e',
    info: '#63b3ed',
  };

  // Edition simple des props text, label, etc.
  const handlePropChange = (key: string, value: any) => {
    onChange({ ...node, props: { ...node.props, [key]: value } });
  };
  const handleStyleChange = (key: string, value: any) => {
    // Si la valeur est une clé palette, stocke la clé, sinon le code hex
    let val = value;
    if (typeof value === 'string' && value.startsWith('#')) {
      // Si c'est un code hex, stocke le code hex
      val = value;
    } else if (PALETTE[value]) {
      // Si c'est une clé palette, stocke la clé
      val = value;
    }
    const next = { ...node.styles, [key]: val };
    onChange({ ...node, styles: next });
  };

  return (
    <div>
      <h4>{node.type}</h4>
      <div style={{ marginBottom: 12 }}>
        <strong>Props</strong>
        {Object.keys(node.props).map(key => (
          <div key={key} style={{ marginBottom: 8 }}>
            <label style={{ fontWeight: 500 }}>{key} : </label>
            <input
              type="text"
              value={node.props[key] ?? ''}
              onChange={e => handlePropChange(key, e.target.value)}
              style={{ marginLeft: 8, padding: 4, borderRadius: 4, border: '1px solid #ccc' }}
            />
          </div>
        ))}
      </div>
      <div style={{ marginBottom: 12 }}>
        <strong>Styles</strong>
        {STYLE_FIELDS.map(f => (
          <div key={f.key} style={{ marginBottom: 8 }}>
            <label style={{ fontWeight: 500 }}>{f.label} : </label>
            {f.type === 'color' ? (
              <span style={{ marginLeft: 8 }}>
                {/* Palette visuelle */}
                {Object.entries(PALETTE).map(([key, val]) => (
                  <button
                    key={key}
                    title={key}
                    style={{
                      background: val,
                      border: node.styles?.[f.key] === key ? '2px solid #3182ce' : '1px solid #ccc',
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      marginRight: 6,
                      cursor: 'pointer',
                    }}
                    onClick={() => handleStyleChange(f.key, key)}
                  />
                ))}
                {/* Color picker direct */}
                <input
                  type="color"
                  value={node.styles?.[f.key]?.startsWith('#') ? node.styles?.[f.key] : PALETTE[node.styles?.[f.key]] || '#222'}
                  onChange={e => handleStyleChange(f.key, e.target.value)}
                  style={{ marginLeft: 8, verticalAlign: 'middle', width: 28, height: 28, border: 'none', background: 'none' }}
                />
              </span>
            ) : (
              <input
                type={f.type}
                value={node.styles?.[f.key] ?? ''}
                onChange={e => handleStyleChange(f.key, f.type === 'number' ? Number(e.target.value) : e.target.value)}
                style={{ marginLeft: 8, padding: 4, borderRadius: 4, border: '1px solid #ccc' }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
