// RetrofitTab.tsx - Qodstaks
// UI for Tiger AI advanced features (retrofit)
import React, { useState } from 'react';

// Appel API RAG (exemple)
async function fetchRagResults(query: string): Promise<any> {
  const res = await fetch('/api/rag/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error('Erreur API RAG');
  return res.json();
}

export default function RetrofitTab() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchRagResults(query);
      setResults(data.chunks || []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Tiger AI - Retrofit</h2>
      <p>Testez le pipeline RAG/embedding (Tiger AI).</p>
      <input
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Votre question..."
        style={{ width: 320, marginRight: 8 }}
      />
      <button onClick={handleSearch} disabled={loading || !query}>
        {loading ? 'Recherche...' : 'Lancer la recherche'}
      </button>
      {error && <div style={{ color: 'red', marginTop: 8 }}>{error}</div>}
      <div style={{ marginTop: 24 }}>
        {results.length > 0 && (
          <>
            <h4>Résultats RAG :</h4>
            <ul>
              {results.map((chunk, idx) => (
                <li key={idx}>
                  <strong>{chunk.similarity?.toFixed(2)}</strong> - {chunk.text}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
