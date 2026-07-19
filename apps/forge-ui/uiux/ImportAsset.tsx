import React, { useRef } from 'react';
import { UiAsset } from '../types/ui-project';

interface ImportAssetProps {
  onImport: (asset: UiAsset) => void;
}

export function ImportAsset({ onImport }: ImportAssetProps) {
  const fileInput = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(file => {
      const url = URL.createObjectURL(file);
      const asset: UiAsset = {
        id: Math.random().toString(36).slice(2),
        type: 'image',
        name: file.name,
        url,
        meta: { size: file.size, mime: file.type },
      };
      onImport(asset);
    });
  };

  return (
    <div style={{ marginTop: 16 }}>
      <button onClick={() => fileInput.current?.click()}>Importer des images</button>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </div>
  );
}
