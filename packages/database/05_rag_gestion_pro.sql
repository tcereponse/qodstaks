-- 1. Activer l'extension vectorielle pour le RAG
create extension if not exists vector;

-- 2. Table des Projets (Entité Maître)
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  client_name text,
  description text,
  app_type text default 'expo-mobile', -- ex: expo-mobile, react-web
  config jsonb default '{"framework": "expo", "router": "expo-router"}'::jsonb,
  stack jsonb default '{"frontend": "expo", "router": "expo-router"}'::jsonb, -- Alias pour config si besoin
  created_at timestamptz default now()
);

-- 3. Table de l'ADN Projet (Embeddings pour le RAG)
create table if not exists project_embeddings (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  kind text not null,         -- 'style', 'tone', 'domain', 'components', 'business'
  content text not null,      -- Description textuelle
  embedding vector(1536),     -- Vecteur de connaissance (ex: Gemini/OpenAI text-embedding-ada-002)
  metadata jsonb,             -- Metadonnées additionnelles
  created_at timestamptz default now()
);

-- 4. Table des Artefacts (Écrans générés / Filesystem virtuel)
create table if not exists artifacts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  type text not null,         -- 'welcome_screen', 'login_form', 'readme', 'component'
  label text,                 -- Nom lisible de l'artefact
  status text default 'pending', -- 'pending', 'generating', 'ready', 'synced', 'error'
  prompt_used text,           -- Le prompt final utilisé
  code_tsx text,              -- Le code source généré
  file_path text,             -- Chemin cible ex: "app/index.tsx"
  meta jsonb,                 -- { "navigation": "root", "version": 1 }
  llm_model text,             -- Modèle utilisé (ex: gemini-2.0-flash)
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Index pour la recherche de similarité vectorielle
-- HNSW est généralement plus performant que IVFFlat pour les vecteurs
create index if not exists project_embeddings_embedding_idx on project_embeddings using hnsw (embedding vector_cosine_ops);

-- Index pour faciliter le polling de l'agent VS Code (filtrage par status et projet)
create index if not exists idx_artifacts_project_status on artifacts(project_id, status);

-- Index sur le slug projet pour les lookups rapides API
create index if not exists idx_projects_slug on projects(slug);

-- 5. Fonction RPC pour la recherche de similarité (RAG)
create or replace function match_project_embeddings (
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  filter_project_id uuid
)
returns table (
  id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    project_embeddings.id,
    project_embeddings.content,
    project_embeddings.metadata,
    1 - (project_embeddings.embedding <=> query_embedding) as similarity
  from project_embeddings
  where 1 - (project_embeddings.embedding <=> query_embedding) > match_threshold
  and project_id = filter_project_id
  order by project_embeddings.embedding <=> query_embedding
  limit match_count;
end;
$$;
