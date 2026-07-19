# 📘 Guide d'Installation des Bases de Données Supabase

Ce guide vous explique comment configurer les deux bases de données Supabase nécessaires pour le système RAG.

## 🎯 Vue d'ensemble

Le système nécessite **2 projets Supabase** :

1. **Base Master** : Gestion multi-tenant (users, tenants, roles)
2. **Base Artisan** : Données métier + Index vectoriel RAG (une par tenant en production, partagée en dev)

---

## 📋 Prérequis

- Compte Supabase (gratuit : https://supabase.com)
- 2 projets Supabase créés
- Accès au SQL Editor de Supabase

---

## 🚀 Installation Base Master

### Étape 1 : Créer le projet Supabase Master

1. Connectez-vous à https://app.supabase.com
2. Créez un nouveau projet :
   - **Name** : `RAG-Master` (ou votre choix)
   - **Database Password** : (notez-le bien !)
   - **Region** : Europe (Paris) ou proche de vous
   - **Plan** : Free tier suffit pour MVP

### Étape 2 : Récupérer les identifiants

1. Dans votre projet, allez dans **Settings** > **API**
2. Notez :
   - **URL** : `https://xxxxx.supabase.co`
   - **service_role key** : `eyJhbGc...` (secret, ne pas partager)

### Étape 3 : Exécuter le schéma SQL

1. Allez dans **SQL Editor** (icône de gauche)
2. Cliquez sur **New Query**
3. Copiez-collez le contenu de `01_master_schema.sql`
4. Cliquez sur **Run** (ou F5)
5. Vérifiez qu'il n'y a pas d'erreurs

### Étape 4 : Vérifier l'installation

Exécutez cette requête pour vérifier :

```sql
SELECT 
  'users' as table_name, COUNT(*) as count FROM public.users
UNION ALL
SELECT 'tenants', COUNT(*) FROM public.tenants
UNION ALL
SELECT 'user_tenant_roles', COUNT(*) FROM public.user_tenant_roles;
```

Vous devriez voir :
- users : 1 (utilisateur test)
- tenants : 1 (tenant test)
- user_tenant_roles : 1

---

## 🏗️ Installation Base Artisan

### Étape 1 : Créer le projet Supabase Artisan

1. Créez un **nouveau projet** Supabase :
   - **Name** : `RAG-Artisan` (ou votre choix)
   - **Database Password** : (notez-le bien !)
   - **Region** : **Même région que Master**
   - **Plan** : Free tier suffit pour MVP

### Étape 2 : Activer pgvector (CRITIQUE)

⚠️ **Cette étape est OBLIGATOIRE pour le RAG**

1. Allez dans **SQL Editor**
2. Exécutez :

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

3. Vérifiez l'activation :

```sql
SELECT * FROM pg_available_extensions WHERE name = 'vector';
```

### Étape 3 : Exécuter le schéma SQL

1. Nouvelle query dans **SQL Editor**
2. Copiez-collez le contenu de `02_artisan_schema.sql`
3. **Run**
4. Vérifiez les messages (peut prendre 10-15 secondes)

### Étape 4 : Charger les données de test

1. Nouvelle query
2. **IMPORTANT** : Modifier le `tenant_id` dans `03_seed_data.sql` :
   - Remplacez `10000000-0000-0000-0000-000000000001`
   - Par le `tenant_id` réel de votre tenant test (voir Base Master)
3. Copiez-collez le contenu modifié de `03_seed_data.sql`
4. **Run**

### Étape 5 : Vérifier pgvector

Exécutez pour confirmer que l'index vectoriel est prêt :

```sql
SELECT 
  tablename, 
  indexname, 
  indexdef 
FROM pg_indexes 
WHERE tablename = 'rag_chunks';
```

Vous devriez voir `idx_rag_embedding_hnsw` avec type `hnsw`.

### Étape 6 : Récupérer les identifiants Artisan

1. **Settings** > **API**
2. Notez :
   - **URL** : `https://yyyyy.supabase.co`
   - **service_role key** : `eyJhbGc...`

---

## 🔗 Lier Master et Artisan

### Mettre à jour le tenant test dans Master

1. Retournez sur le projet **Master**
2. Allez dans **Table Editor** > `tenants`
3. Trouvez la ligne du tenant test
4. Modifiez :
   - `artisan_db_url` : URL de votre projet Artisan
   - `artisan_db_key` : service_role key de votre projet Artisan
5. Sauvegardez

OU exécutez ce SQL dans Master :

```sql
UPDATE public.tenants
SET 
  artisan_db_url = 'https://yyyyy.supabase.co',
  artisan_db_key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
WHERE id = '10000000-0000-0000-0000-000000000001';
```

---

## ⚙️ Configuration Backend

### Fichier `.env`

Créez le fichier `backend/.env` avec vos identifiants :

```bash
# Master Supabase
MASTER_SUPABASE_URL=https://xxxxx.supabase.co
MASTER_SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cC...

# Gemini AI (à obtenir sur https://aistudio.google.com)
GEMINI_API_KEY=AIzaSy...

# JWT
JWT_SECRET=votre-secret-jwt-minimum-32-caracteres-aleatoires
JWT_EXPIRE=7d

# Server
PORT=3000
NODE_ENV=development

# Logging
LOG_LEVEL=info

# CORS
CORS_ORIGIN=http://localhost:8081
```

### Obtenir la clé Gemini AI

1. Allez sur https://aistudio.google.com
2. Connectez-vous avec votre compte Google
3. Cliquez sur **Get API Key**
4. Créez une clé pour votre projet
5. Copiez la clé dans `.env`

---

## ✅ Tests de Validation

### Test 1 : Backend démarre sans erreur

```bash
cd backend
npm run dev
```

Vous devriez voir :
```
🚀 Server started on port 3000
📦 Environment: development
🔗 Health check: http://localhost:3000/health
```

### Test 2 : Health check

Ouvrez http://localhost:3000/health dans votre navigateur.

Résultat attendu :
```json
{
  "status": "ok",
  "timestamp": "2026-01-09T...",
  "uptime": 1.234,
  "environment": "development"
}
```

### Test 3 : Connexion Supabase

Dans le backend, testez avec ce script temporaire :

**Créer** `backend/test-db.js` :

```javascript
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const master = createClient(
  process.env.MASTER_SUPABASE_URL,
  process.env.MASTER_SUPABASE_SERVICE_KEY
);

async function test() {
  const { data, error } = await master.from('tenants').select('*');
  
  if (error) {
    console.error('❌ Erreur:', error);
  } else {
    console.log('✅ Connexion Master OK');
    console.log('Tenants:', data);
  }
}

test();
```

**Exécuter** :
```bash
node test-db.js
```

---

## 🎓 Structure des Données

### Base Master

```
users (utilisateurs)
  ├── id (UUID)
  ├── email
  └── name

tenants (artisans)
  ├── id (UUID)
  ├── name
  ├── artisan_db_url (lien vers Base Artisan)
  ├── artisan_db_key
  └── settings (JSON)

user_tenant_roles (permissions)
  ├── user_id → users
  ├── tenant_id → tenants
  └── role (owner, admin, user, viewer)
```

### Base Artisan

```
articles (catalogue prix)
  ├── id (UUID)
  ├── tenant_id
  ├── code, label, description
  ├── unit_price, unit
  ├── family, tags
  └── is_indexed (RAG)

quotes (devis générés)
  ├── id (UUID)
  ├── tenant_id
  ├── quote_number (auto)
  ├── title, description
  ├── totals (HT, TVA, TTC)
  └── metadata (tokens, IA)

quote_items (lignes devis)
  ├── quote_id → quotes
  ├── article_id → articles
  ├── quantity, unit_price
  └── total_ht (calculé)

rag_chunks (index vectoriel) ⭐
  ├── id (UUID)
  ├── tenant_id
  ├── source_type, source_id
  ├── text
  ├── embedding (vector 768d)
  └── metadata (JSON)
```

---

## 🔒 Sécurité RLS

Les **Row Level Security (RLS)** sont activées sur toutes les tables.

- **Master** : Les utilisateurs voient uniquement leurs tenants
- **Artisan** : Isolation stricte par `tenant_id` via `app.tenant_id`

Le backend configure automatiquement le contexte RLS avant chaque requête.

---

## 📊 Monitoring Supabase

### Tableau de bord Supabase

1. **Database** > **Table Editor** : Visualiser les données
2. **Database** > **SQL Editor** : Requêtes SQL
3. **Database** > **Reports** : Performance, storage
4. **Settings** > **Database** : Voir les stats (taille, connexions)

### Requêtes utiles

**Nombre de chunks indexés** :
```sql
SELECT COUNT(*) FROM public.rag_chunks;
```

**Articles par famille** :
```sql
SELECT family, COUNT(*) 
FROM public.articles 
GROUP BY family 
ORDER BY COUNT(*) DESC;
```

**Derniers devis générés** :
```sql
SELECT quote_number, title, total_ttc, created_at
FROM public.quotes
ORDER BY created_at DESC
LIMIT 10;
```

---

## 🆘 Problèmes Courants

### pgvector n'est pas disponible

**Erreur** : `extension "vector" is not available`

**Solution** : pgvector n'est disponible que sur Supabase avec un projet récent. Vérifiez :
```sql
SELECT * FROM pg_available_extensions WHERE name = 'vector';
```

Si absent, contactez le support Supabase ou créez un nouveau projet.

### RLS bloque mes requêtes

**Symptôme** : Les SELECT retournent 0 résultats alors que les données existent.

**Cause** : Le contexte `app.tenant_id` n'est pas configuré.

**Solution** : Le backend doit appeler `set_tenant_context()` avant chaque query.

### Données de test non insérées

**Erreur** : `violates row-level security policy`

**Solution** : Désactiver temporairement RLS pour l'insertion :
```sql
ALTER TABLE public.articles DISABLE ROW LEVEL SECURITY;
-- Insérer vos données
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
```

---

## 📚 Prochaines Étapes

1. ✅ Bases de données configurées
2. ✅ Backend connecté
3. ⏭️ **Suite** : Pipeline d'ingestion RAG (Sprint 2)
   - Import bibliothèque JSON
   - Génération embeddings Gemini
   - Indexation pgvector

---

**Besoin d'aide ?** Consultez la documentation Supabase : https://supabase.com/docs
