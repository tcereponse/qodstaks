import React, { useState } from 'react';

interface ImportPromptProps {
  onImport: (prompt: string) => void;
}

export function ImportPrompt({ onImport }: ImportPromptProps) {
  const [value, setValue] = useState('');
  const [show, setShow] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onImport(value.trim());
      setValue('');
      setShow(false);
    }
  };

  return (
    <div style={{ marginTop: 16 }}>
      <button onClick={() => setShow(v => !v)}>Importer via prompt Stitch</button>
      {show && (
        <form onSubmit={handleSubmit} style={{ marginTop: 8 }}>
          <textarea
            value={value}
            onChange={e => setValue(e.target.value)}
            rows={5}
            style={{ width: '100%', fontFamily: 'monospace' }}
            placeholder="Collez ici le prompt ou la config Stitch..."
          />
          <button type="submit" style={{ marginTop: 8 }}>Analyser le prompt</button>
        </form>
      )}
    </div>
  );
}
