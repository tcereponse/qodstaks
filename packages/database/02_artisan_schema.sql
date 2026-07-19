/**
 * Schéma Base Artisan - Données métier + RAG
 * Database : Supabase Artisan (une instance par tenant)
 * 
 * Cette base gère :
 * - Catalogue articles (bibliothèque de prix)
 * - Modèles de devis
 * - Devis générés
 * - Documents et index vectoriel (RAG)
 * - Logs d'ingestion et d'usage
 */

-- ============================================================================
-- EXTENSIONS
-- ============================================================================

-- UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- pgvector pour les embeddings (CRITIQUE pour RAG)
CREATE EXTENSION IF NOT EXISTS vector;

-- ============================================================================
-- TABLES CATALOGUE
-- ============================================================================

-- Table articles : Catalogue produits/services
CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  -- Informations article
  code TEXT NOT NULL,
  label TEXT NOT NULL,
  description TEXT,
  unit TEXT NOT NULL, -- m2, ml, U, h, kg, etc.
  unit_price NUMERIC(10,2) NOT NULL,
  
  -- Classification
  family TEXT, -- "Revêtements sols", "Plomberie", "Électricité"
  tags TEXT[], -- ["carrelage", "grès", "intérieur"]
  
  -- Fournisseur
  supplier TEXT,
  supplier_ref TEXT,
  stock_quantity INTEGER DEFAULT 0,
  
  -- Statut RAG
  is_indexed BOOLEAN DEFAULT FALSE,
  last_indexed_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(tenant_id, code)
);

-- ============================================================================
-- TABLES DEVIS
-- ============================================================================

-- Table quote_templates : Modèles de devis
CREATE TABLE IF NOT EXISTS public.quote_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  name TEXT NOT NULL,
  description TEXT,
  header TEXT, -- Texte introduction
  footer TEXT, -- CGV, conditions paiement
  sections JSONB DEFAULT '[]'::jsonb, -- [{name, order, defaultText}]
  
  is_default BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table quote_sections : Sections de templates
CREATE TABLE IF NOT EXISTS public.quote_sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  template_id UUID REFERENCES public.quote_templates(id) ON DELETE CASCADE,
  
  name TEXT NOT NULL,
  content TEXT,
  order_index INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table quote_text_blocks : Blocs de texte réutilisables
CREATE TABLE IF NOT EXISTS public.quote_text_blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  name TEXT NOT NULL,
  category TEXT, -- "intro", "cgv", "garantie", "paiement"
  content TEXT NOT NULL,
  tags TEXT[],
  
  is_indexed BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table quotes : Devis générés
CREATE TABLE IF NOT EXISTS public.quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  -- Numérotation automatique
  quote_number TEXT,
  
  -- Informations devis
  title TEXT NOT NULL,
  description TEXT,
  
  -- Client
  client_name TEXT,
  client_email TEXT,
  client_phone TEXT,
  client_address TEXT,
  
  -- Statut
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'viewed', 'accepted', 'rejected', 'expired')) NOT NULL,
  
  -- Template utilisé
  template_id UUID REFERENCES public.quote_templates(id),
  
  -- Textes
  header_text TEXT,
  footer_text TEXT,
  
  -- Totaux
  total_ht NUMERIC(10,2) DEFAULT 0,
  total_tva NUMERIC(10,2) DEFAULT 0,
  total_ttc NUMERIC(10,2) DEFAULT 0,
  margin_percent NUMERIC(5,2) DEFAULT 0,
  
  -- Métadonnées génération IA
  metadata JSONB DEFAULT '{}'::jsonb, -- {generatedBy, description, tokensUsed, articlesUsed}
  
  -- Dates
  valid_until TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table quote_items : Lignes de devis
CREATE TABLE IF NOT EXISTS public.quote_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id UUID REFERENCES public.quotes(id) ON DELETE CASCADE NOT NULL,
  article_id UUID REFERENCES public.articles(id),
  
  -- Organisation
  section_name TEXT,
  order_index INTEGER DEFAULT 0,
  
  -- Détails ligne
  description TEXT NOT NULL,
  quantity NUMERIC(10,2) NOT NULL,
  unit TEXT NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL,
  total_ht NUMERIC(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  
  -- TVA
  tva_rate NUMERIC(5,2) DEFAULT 20, -- 10 ou 20
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- TABLES DOCUMENTS
-- ============================================================================

-- Table documents : Métadonnées des fichiers
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  name TEXT NOT NULL,
  storage_path TEXT NOT NULL, -- Path dans Supabase Storage
  mime_type TEXT NOT NULL,
  file_size BIGINT,
  
  -- Classification
  language TEXT DEFAULT 'fr',
  tags TEXT[],
  category TEXT, -- "technique", "juridique", "commercial"
  
  -- Source
  source_system TEXT DEFAULT 'upload', -- upload, import, scan
  version INTEGER DEFAULT 1,
  checksum TEXT, -- SHA256
  
  -- Statut ingestion RAG
  is_indexed BOOLEAN DEFAULT FALSE,
  ingestion_status TEXT DEFAULT 'pending' CHECK (ingestion_status IN ('pending', 'processing', 'completed', 'failed')),
  ingestion_error TEXT,
  last_indexed_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- TABLES RAG (CŒUR DU SYSTÈME)
-- ============================================================================

-- Table rag_chunks : Index vectoriel
CREATE TABLE IF NOT EXISTS public.rag_chunks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  -- Source du chunk
  source_type TEXT NOT NULL CHECK (source_type IN ('article', 'template', 'document', 'text_block')),
  source_id UUID NOT NULL,
  chunk_index INTEGER DEFAULT 0,
  
  -- Contenu
  text TEXT NOT NULL,
  embedding vector(768), -- Gemini text-embedding-004 = 768 dimensions
  
  -- Métadonnées JSON
  metadata JSONB DEFAULT '{}'::jsonb, -- {family, tags, page, section, confidence, unitPrice, unit}
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table ingestion_logs : Traçabilité des ingestions
CREATE TABLE IF NOT EXISTS public.ingestion_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  source_type TEXT NOT NULL,
  source_id UUID,
  
  status TEXT NOT NULL CHECK (status IN ('started', 'completed', 'failed')),
  chunks_created INTEGER DEFAULT 0,
  duration_ms INTEGER,
  
  errors JSONB DEFAULT '[]'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table usage_logs : Monitoring coûts et performances
CREATE TABLE IF NOT EXISTS public.usage_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  endpoint TEXT NOT NULL, -- '/api/chat/ask-rag', '/api/quotes/generate'
  
  -- Métriques RAG
  nb_chunks_raw INTEGER,
  nb_chunks_reranked INTEGER,
  
  -- Métriques tokens
  tokens_prompt INTEGER,
  tokens_completion INTEGER,
  cost_estimated NUMERIC(10,4), -- En euros
  
  -- Performance
  duration_ms INTEGER,
  
  -- Résultat
  success BOOLEAN DEFAULT TRUE,
  error_message TEXT,
  
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- INDEX
-- ============================================================================

-- Articles
CREATE INDEX IF NOT EXISTS idx_articles_tenant ON public.articles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_articles_family ON public.articles(tenant_id, family);
CREATE INDEX IF NOT EXISTS idx_articles_tags ON public.articles USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_articles_indexed ON public.articles(tenant_id, is_indexed);
CREATE INDEX IF NOT EXISTS idx_articles_code ON public.articles(tenant_id, code);

-- Devis
CREATE INDEX IF NOT EXISTS idx_quotes_tenant ON public.quotes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON public.quotes(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_quotes_created ON public.quotes(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quote_items_quote ON public.quote_items(quote_id);

-- Templates
CREATE INDEX IF NOT EXISTS idx_templates_tenant ON public.quote_templates(tenant_id);
CREATE INDEX IF NOT EXISTS idx_templates_default ON public.quote_templates(tenant_id, is_default);

-- Documents
CREATE INDEX IF NOT EXISTS idx_documents_tenant ON public.documents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_documents_indexed ON public.documents(tenant_id, is_indexed);
CREATE INDEX IF NOT EXISTS idx_documents_category ON public.documents(tenant_id, category);

-- RAG - INDEX VECTORIEL HNSW (performant jusqu'à 1M+ vecteurs)
CREATE INDEX IF NOT EXISTS idx_rag_embedding_hnsw ON public.rag_chunks 
  USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);

CREATE INDEX IF NOT EXISTS idx_rag_tenant ON public.rag_chunks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rag_source ON public.rag_chunks(tenant_id, source_type, source_id);

-- Logs
CREATE INDEX IF NOT EXISTS idx_ingestion_logs_tenant ON public.ingestion_logs(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_usage_logs_tenant ON public.usage_logs(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_usage_logs_endpoint ON public.usage_logs(endpoint, created_at DESC);

-- ============================================================================
-- FONCTIONS RPC
-- ============================================================================

-- Fonction pour générer un numéro de devis automatique
CREATE OR REPLACE FUNCTION public.generate_quote_number(p_tenant_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  year_month TEXT;
  seq_number INTEGER;
  quote_num TEXT;
BEGIN
  year_month := TO_CHAR(NOW(), 'YYYYMM');
  
  SELECT COUNT(*) + 1 INTO seq_number
  FROM public.quotes
  WHERE tenant_id = p_tenant_id
    AND TO_CHAR(created_at, 'YYYYMM') = year_month;
  
  quote_num := 'DEV-' || year_month || '-' || LPAD(seq_number::TEXT, 4, '0');
  
  RETURN quote_num;
END;
$$;

-- Fonction pour configurer le tenant_id (utilisé par RLS)
CREATE OR REPLACE FUNCTION public.set_tenant_context(p_tenant_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  PERFORM set_config('app.tenant_id', p_tenant_id::TEXT, false);
END;
$$;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Trigger updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_articles_updated_at BEFORE UPDATE ON public.articles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_quotes_updated_at BEFORE UPDATE ON public.quotes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_quote_templates_updated_at BEFORE UPDATE ON public.quote_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger pour générer quote_number automatiquement
CREATE OR REPLACE FUNCTION public.auto_generate_quote_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.quote_number IS NULL THEN
    NEW.quote_number := generate_quote_number(NEW.tenant_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_quote_number BEFORE INSERT ON public.quotes
  FOR EACH ROW EXECUTE FUNCTION public.auto_generate_quote_number();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Activer RLS sur toutes les tables
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_text_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rag_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ingestion_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_logs ENABLE ROW LEVEL SECURITY;

-- Politique : Isolation stricte par tenant_id
CREATE POLICY tenant_isolation_articles ON public.articles
  FOR ALL USING (tenant_id = current_setting('app.tenant_id', true)::UUID);

CREATE POLICY tenant_isolation_templates ON public.quote_templates
  FOR ALL USING (tenant_id = current_setting('app.tenant_id', true)::UUID);

CREATE POLICY tenant_isolation_sections ON public.quote_sections
  FOR ALL USING (tenant_id = current_setting('app.tenant_id', true)::UUID);

CREATE POLICY tenant_isolation_text_blocks ON public.quote_text_blocks
  FOR ALL USING (tenant_id = current_setting('app.tenant_id', true)::UUID);

CREATE POLICY tenant_isolation_quotes ON public.quotes
  FOR ALL USING (tenant_id = current_setting('app.tenant_id', true)::UUID);

CREATE POLICY tenant_isolation_documents ON public.documents
  FOR ALL USING (tenant_id = current_setting('app.tenant_id', true)::UUID);

CREATE POLICY tenant_isolation_rag ON public.rag_chunks
  FOR ALL USING (tenant_id = current_setting('app.tenant_id', true)::UUID);

CREATE POLICY tenant_isolation_ingestion_logs ON public.ingestion_logs
  FOR ALL USING (tenant_id = current_setting('app.tenant_id', true)::UUID);

CREATE POLICY tenant_isolation_usage_logs ON public.usage_logs
  FOR ALL USING (tenant_id = current_setting('app.tenant_id', true)::UUID);

-- ============================================================================
-- COMMENTAIRES
-- ============================================================================

COMMENT ON TABLE public.articles IS 'Catalogue produits/services avec prix unitaires';
COMMENT ON TABLE public.quote_templates IS 'Modèles de devis réutilisables';
COMMENT ON TABLE public.quotes IS 'Devis générés avec statut et totaux';
COMMENT ON TABLE public.quote_items IS 'Lignes détaillées des devis';
COMMENT ON TABLE public.rag_chunks IS 'Index vectoriel pgvector pour RAG (768d Gemini)';
COMMENT ON TABLE public.usage_logs IS 'Monitoring tokens LLM et coûts par requête';

COMMENT ON COLUMN public.rag_chunks.embedding IS 'Vecteur 768 dimensions (Gemini text-embedding-004)';
COMMENT ON COLUMN public.usage_logs.cost_estimated IS 'Coût estimé en EUR basé sur tarifs Gemini';
