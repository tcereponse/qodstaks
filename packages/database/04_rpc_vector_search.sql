/**
 * Fonction RPC Supabase pour recherche vectorielle
 * 
 * À exécuter dans Supabase SQL Editor (Base Artisan)
 * après avoir créé le schéma 02_artisan_schema.sql
 */

-- Fonction de recherche vectorielle avec similitude cosinus
CREATE OR REPLACE FUNCTION match_rag_chunks(
  query_embedding vector(768),
  match_threshold float DEFAULT 0.5,
  match_count int DEFAULT 20,
  p_tenant_id uuid DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  text text,
  similarity float,
  source_type text,
  source_id uuid,
  source_name text,
  metadata jsonb
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    rc.id,
    rc.text,
    1 - (rc.embedding <=> query_embedding) AS similarity,
    rc.source_type,
    rc.source_id,
    CASE
      WHEN rc.source_type = 'article' THEN (
        SELECT a.label FROM public.articles a WHERE a.id = rc.source_id LIMIT 1
      )
      WHEN rc.source_type = 'template' THEN (
        SELECT qt.name FROM public.quote_templates qt WHERE qt.id = rc.source_id LIMIT 1
      )
      WHEN rc.source_type = 'document' THEN (
        SELECT d.name FROM public.documents d WHERE d.id = rc.source_id LIMIT 1
      )
      ELSE 'Unknown'
    END AS source_name,
    rc.metadata
  FROM public.rag_chunks rc
  WHERE
    (p_tenant_id IS NULL OR rc.tenant_id = p_tenant_id)
    AND 1 - (rc.embedding <=> query_embedding) > match_threshold
  ORDER BY rc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Créer un index pour optimiser la recherche si pas déjà fait
CREATE INDEX IF NOT EXISTS idx_rag_embedding_cosine ON public.rag_chunks 
  USING hnsw (embedding vector_cosine_ops);
