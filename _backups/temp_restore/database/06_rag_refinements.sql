-- 06_rag_refinements.sql
-- Aligning schema with Technical Design Document

-- 1. Projects Table Refinements
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS client_name TEXT,
ADD COLUMN IF NOT EXISTS app_type TEXT DEFAULT 'expo-mobile',
ADD COLUMN IF NOT EXISTS stack JSONB DEFAULT '{"frontend": "expo", "router": "expo-router", "ui": "nativewind"}'::jsonb;

-- 2. Artifacts Table Refinements
ALTER TABLE artifacts
ADD COLUMN IF NOT EXISTS text_content TEXT,
ADD COLUMN IF NOT EXISTS meta JSONB,
ADD COLUMN IF NOT EXISTS llm_model TEXT DEFAULT 'gemini-2.0-flash-exp'; 
-- Note: Spec says 'gemini-2.5-flash-preview', but we stick to available/configured model 'gemini-2.0-flash-exp' or update config later.

-- Ensure artifacts status default to 'pending' if not already
ALTER TABLE artifacts ALTER COLUMN status SET DEFAULT 'pending';

ALTER TABLE artifacts 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 3. Project Embeddings Refinements
-- Check if 'kind' exists, if not add it (it was in previous schema but verifying)
-- ALTER TABLE project_embeddings ADD COLUMN IF NOT EXISTS kind TEXT; 

-- Indexes (If disjoint from previous migration)
CREATE INDEX IF NOT EXISTS idx_artifacts_polling ON artifacts(project_id, status);
