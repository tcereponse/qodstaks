/**
 * Schéma Base Master - Multi-tenant
 * Database : Supabase Master
 * 
 * Cette base gère :
 * - Authentification des utilisateurs
 * - Gestion des tenants (artisans)
 * - Permissions et rôles par tenant
 */

-- ============================================================================
-- EXTENSIONS
-- ============================================================================

-- UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- TABLES
-- ============================================================================

-- Table users : Utilisateurs de l'application
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table tenants : Artisans (tenants)
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  company_name TEXT,
  siret TEXT,
  ape_code TEXT,
  address TEXT,
  phone TEXT,
  email TEXT,
  
  -- Abonnement
  subscription_plan TEXT DEFAULT 'free' CHECK (subscription_plan IN ('free', 'starter', 'pro', 'enterprise')),
  subscription_status TEXT DEFAULT 'active' CHECK (subscription_status IN ('active', 'inactive', 'suspended', 'trial')),
  trial_ends_at TIMESTAMPTZ,
  
  -- Connexion à la base Artisan dédiée
  artisan_db_url TEXT NOT NULL,
  artisan_db_key TEXT NOT NULL,
  
  -- Paramètres JSON
  settings JSONB DEFAULT '{
    "ragConfig": {
      "temperature": 0.7,
      "maxChunks": 5,
      "embeddingModel": "text-embedding-004"
    },
    "defaultMargin": 20,
    "language": "fr",
    "currency": "EUR"
  }'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table user_tenant_roles : Association utilisateurs <-> tenants avec rôles
CREATE TABLE IF NOT EXISTS public.user_tenant_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE NOT NULL,
  role TEXT DEFAULT 'user' CHECK (role IN ('owner', 'admin', 'user', 'viewer')) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, tenant_id)
);

-- ============================================================================
-- INDEX
-- ============================================================================

-- Index pour optimiser les recherches
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_tenants_ape_code ON public.tenants(ape_code);
CREATE INDEX IF NOT EXISTS idx_tenants_subscription ON public.tenants(subscription_plan, subscription_status);
CREATE INDEX IF NOT EXISTS idx_user_tenant_roles_user ON public.user_tenant_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_tenant_roles_tenant ON public.user_tenant_roles(tenant_id);

-- ============================================================================
-- FONCTIONS RPC
-- ============================================================================

-- Fonction pour récupérer les permissions d'un utilisateur
CREATE OR REPLACE FUNCTION public.get_user_permissions(p_user_id UUID)
RETURNS TABLE(
  tenant_id UUID,
  tenant_name TEXT,
  role TEXT,
  subscription_plan TEXT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    t.id,
    t.name,
    utr.role,
    t.subscription_plan
  FROM public.tenants t
  INNER JOIN public.user_tenant_roles utr ON t.id = utr.tenant_id
  WHERE utr.user_id = p_user_id
  ORDER BY t.name;
END;
$$;

-- Fonction pour vérifier si un utilisateur a accès à un tenant
CREATE OR REPLACE FUNCTION public.check_user_tenant_access(
  p_user_id UUID,
  p_tenant_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  has_access BOOLEAN;
BEGIN
  SELECT EXISTS(
    SELECT 1 
    FROM public.user_tenant_roles
    WHERE user_id = p_user_id 
      AND tenant_id = p_tenant_id
  ) INTO has_access;
  
  RETURN has_access;
END;
$$;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Trigger pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tenants_updated_at
  BEFORE UPDATE ON public.tenants
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_tenant_roles_updated_at
  BEFORE UPDATE ON public.user_tenant_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Activer RLS sur toutes les tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_tenant_roles ENABLE ROW LEVEL SECURITY;

-- Politique : Les utilisateurs peuvent voir leurs propres données
CREATE POLICY users_select_own ON public.users
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY users_update_own ON public.users
  FOR UPDATE
  USING (auth.uid() = id);

-- Politique : Les utilisateurs peuvent voir les tenants auxquels ils ont accès
CREATE POLICY tenants_select_member ON public.tenants
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_tenant_roles utr
      WHERE utr.tenant_id = id
        AND utr.user_id = auth.uid()
    )
  );

-- Politique : Les rôles sont visibles pour les membres du tenant
CREATE POLICY user_tenant_roles_select_member ON public.user_tenant_roles
  FOR SELECT
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.user_tenant_roles utr2
      WHERE utr2.tenant_id = tenant_id
        AND utr2.user_id = auth.uid()
        AND utr2.role IN ('owner', 'admin')
    )
  );

-- ============================================================================
-- DONNÉES DE TEST (OPTIONNEL - à supprimer en production)
-- ============================================================================

-- Créer un utilisateur de test
INSERT INTO public.users (id, email, name)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'test@artisan.com', 'Artisan Test')
ON CONFLICT (email) DO NOTHING;

-- Créer un tenant de test
INSERT INTO public.tenants (id, name, company_name, siret, ape_code, artisan_db_url, artisan_db_key)
VALUES 
  (
    '10000000-0000-0000-0000-000000000001',
    'Artisan Test',
    'Test SARL',
    '12345678901234',
    '4120A',
    'https://your-artisan-project.supabase.co',
    'your-artisan-service-role-key'
  )
ON CONFLICT (id) DO NOTHING;

-- Associer l'utilisateur au tenant avec rôle owner
INSERT INTO public.user_tenant_roles (user_id, tenant_id, role)
VALUES 
  ('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'owner')
ON CONFLICT (user_id, tenant_id) DO NOTHING;

-- ============================================================================
-- COMMENTAIRES
-- ============================================================================

COMMENT ON TABLE public.users IS 'Utilisateurs de l''application';
COMMENT ON TABLE public.tenants IS 'Artisans (tenants multi-tenant)';
COMMENT ON TABLE public.user_tenant_roles IS 'Association utilisateurs-tenants avec rôles';

COMMENT ON COLUMN public.tenants.artisan_db_url IS 'URL de la base Supabase Artisan dédiée';
COMMENT ON COLUMN public.tenants.artisan_db_key IS 'Clé service role pour la base Artisan';
COMMENT ON COLUMN public.tenants.settings IS 'Configuration JSON du tenant (RAG, marges, langue)';
