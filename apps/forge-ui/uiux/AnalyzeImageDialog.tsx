import React, { useState } from 'react';
import { UiAsset, ComponentNode } from '../types/ui-project';
import { analyzeScreenshot, mapRawLayoutToComponentTree } from '../component-importer';

interface AnalyzeImageDialogProps {
  asset: UiAsset;
  onAnalyze: (nodes: ComponentNode[]) => void;
  onClose: () => void;
}

export function AnalyzeImageDialog({ asset, onAnalyze, onClose }: AnalyzeImageDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      // Simule un File à partir de l'URL (pour démo, sinon utiliser File natif)
      const response = await fetch(asset.url);
      const blob = await response.blob();
      const file = new File([blob], asset.name, { type: asset.meta?.mime || 'image/png' });
      const raw = await analyzeScreenshot(file);
      const nodes = mapRawLayoutToComponentTree(raw);
      onAnalyze(nodes);
    } catch (e: any) {
      setError(e.message || 'Erreur lors de l’analyse.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', top: 80, left: '50%', transform: 'translateX(-50%)', background: '#fff', border: '1px solid #ccc', borderRadius: 8, padding: 24, zIndex: 1000, minWidth: 320 }}>
      <h3>Analyser l’image</h3>
      <img src={asset.url} alt={asset.name} style={{ maxWidth: 240, maxHeight: 120, display: 'block', marginBottom: 16 }} />
      <button onClick={handleAnalyze} disabled={loading}>{loading ? 'Analyse en cours...' : 'Analyser l’image'}</button>
      <button onClick={onClose} style={{ marginLeft: 16 }}>Annuler</button>
      {error && <div style={{ color: 'red', marginTop: 12 }}>{error}</div>}
    </div>
  );
}
