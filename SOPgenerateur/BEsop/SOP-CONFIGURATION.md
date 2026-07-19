# SOP Unblocker - Configuration Guide

## 🚀 Configuration Initiale

### 1. Installation des Dépendances

Les dépendances principales sont déjà installées:

```bash
# Core
next@16.1.1
react@19.0.0
prisma@6.11.1
z-ai-web-dev-sdk@0.0.15

# UI
@radix-ui/* (shadcn/ui)
tailwindcss@4
```

### 2. Configuration de la Base de Données

La base de données SQLite est configurée par défaut dans `db/custom.db`.

Pour synchroniser le schéma:

```bash
# Appliquer le schéma Prisma
bun run db:push

# Générer le client Prisma
bun run db:generate
```

Le schéma inclut:
- `Project` - Métadonnées des projets
- `Run` - Exécutions du pipeline
- `Issue` - Erreurs détectées
- `Sop` - Documents SOP
- `FixPlan` - Plans de réparation
- `Repair` - Actions de réparation

### 3. Variables d'Environnement

Créez un fichier `.env` à la racine du projet:

```bash
# Base de données (SQLite par défaut)
DATABASE_URL="file:./db/custom.db"

# Supabase (optionnel, pour RAG cloud)
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_KEY="your-service-role-key"

# Google Gemini (via z-ai-web-dev-sdk)
# Le SDK utilise automatiquement les variables d'environnement
AI_MODEL="gemini-2.0-flash-exp"
```

## 🤖 Configuration Google Gemini

### Installation

Le système utilise `z-ai-web-dev-sdk` pour l'intégration avec Google Gemini.

Le SDK est déjà configuré dans le projet. Vérifiez qu'il fonctionne:

```typescript
// src/lib/ai-client.ts
import { LLM } from 'z-ai-web-dev-sdk';

const response = await LLM.chat.completions.create({
  model: 'gemini-2.0-flash-exp',
  messages: [
    { role: 'user', content: 'Test message' }
  ],
});
```

### Modèles Disponibles

- `gemini-2.0-flash-exp` - Rapide, pour génération de FixPlans
- `gemini-2.5-pro` - Plus puissant, pour analyses complexes

### Personnalisation du Prompt

Le prompt système peut être personnalisé dans `src/lib/ai-client.ts`:

```typescript
private getSystemPrompt(): string {
  return `You are an expert debugging assistant...

  Customize rules here...
  `;
}
```

## ☁️ Configuration Supabase (Optionnel)

### 1. Créer un Projet Supabase

1. Allez sur https://supabase.com
2. Créez un nouveau projet
3. Attendez le provisionnement

### 2. Activer pgvector

Dans le SQL Editor de Supabase:

```sql
-- Activer l'extension pgvector
CREATE EXTENSION IF NOT EXISTS vector;

-- Créer la table sops
CREATE TABLE sops (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  run_id TEXT,
  summary TEXT NOT NULL,
  root_cause TEXT,
  steps JSONB NOT NULL,
  ai_model TEXT,
  embedding vector(384),
  version INTEGER DEFAULT 1,
  is_draft BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Créer un index pour la recherche de similarité
CREATE INDEX sops_embedding_idx ON sops
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
```

### 3. Obtenir les Clés

1. Dans votre projet Supabase:
   - Go to Settings → API
   - Copiez `Project URL` → `SUPABASE_URL`
   - Copiez `service_role` key → `SUPABASE_SERVICE_KEY`

2. Ajoutez-les à `.env`:

```bash
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_KEY="eyJ..."
```

### 4. Synchronisation

Le système synchronisera automatiquement les SOPs avec Supabase si les variables sont configurées.

## 🔍 Personnalisation du Scanner de Projets

### Changer les Répertoires de Scan

Par défaut, le scanner utilise `process.cwd()`. Pour spécifier d'autres racines:

```typescript
// src/lib/project-scanner.ts
private getDefaultRoots(): string[] {
  return [
    '/Users/yourname/Projects',
    '/Users/yourname/Dev',
    process.cwd(),
  ];
}
```

### Ajouter de Nouveaux Types de Projets

Dans `src/lib/project-scanner.ts`, modifiez `determineProjectType()`:

```typescript
private determineProjectType(
  packageJson: any,
  hasExpoConfig: boolean,
  hasTsConfig: boolean
): ProjectType {
  // Vérifier votre nouveau type
  if (this.hasDependency(packageJson, 'vue')) {
    return 'vue'; // Ajouter au type ProjectType
  }

  // ... logique existante
}
```

## 🎨 Personnalisation de l'Interface

### Changer le Thème

Le système utilise `next-themes` pour le support dark mode. Le thème peut être personnalisé dans `tailwind.config.ts`:

```typescript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        // ...
      },
    },
  },
}
```

### Ajouter de Nouveaux Composants

Les composants shadcn/ui sont disponibles dans `src/components/ui/`.

Pour en ajouter d'autres:

```bash
# Par exemple, ajouter un dialog
npx shadcn@latest add dialog
```

## 📊 Monitoring et Logs

### Logs du Serveur de Développement

```bash
# Les logs sont écrits dans dev.log
tail -f dev.log

# Voir les 50 dernières lignes
tail -n 50 dev.log
```

### Logs Prisma

Les requêtes Prisma sont visibles dans `dev.log` pendant le développement:

```
prisma:query SELECT `main`.`Project`.* FROM `main`.`Project` ...
```

## 🚀 Déploiement

### Développement Local

```bash
# Démarrer le serveur de développement
bun run dev

# L'application sera disponible sur http://localhost:3000
```

### Production

```bash
# Builder pour la production
bun run build

# Démarrer le serveur de production
bun run start
```

### Environment Variables en Production

Assurez-vous de définir toutes les variables d'environnement en production:

```bash
DATABASE_URL="file:./db/custom.db"
SUPABASE_URL="https://..."
SUPABASE_SERVICE_KEY="..."
AI_MODEL="gemini-2.0-flash-exp"
```

## 🔧 Dépannage

### Problème: La base de données ne se synchronise pas

```bash
# Régénérer le client Prisma
bun run db:generate

# Pousser le schéma à nouveau
bun run db:push
```

### Problème: L'IA ne génère pas de réponses

Vérifiez que `z-ai-web-dev-sdk` est installé:

```bash
bun install z-ai-web-dev-sdk
```

Assurez-vous que le modèle est correct:

```bash
AI_MODEL="gemini-2.0-flash-exp"
```

### Problème: Le scanner ne trouve pas de projets

Vérifiez que les répertoires contiennent des fichiers `package.json`.

Pour déboguer, ajoutez des logs dans `src/lib/project-scanner.ts`:

```typescript
console.log('Scanning directory:', dirPath);
```

### Problème: Les routes API retournent 404

Assurez-vous que les fichiers de routes sont dans le bon dossier:

```
src/app/api/
├── projects/route.ts
├── unblock/route.ts
└── sops/route.ts
```

## 📚 Ressources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)
- [z-ai-web-dev-sdk Documentation](./skills/LLM/SKILL.md)
- [Google Gemini API](https://ai.google.dev/gemini-api/docs)

## 🤝 Support

Pour toute question ou problème:

1. Consultez le README principal: `SOP-UNBLOCKER-README.md`
2. Vérifiez les logs dans `dev.log`
3. Testez les endpoints API individuellement
4. Consultez la documentation des modules concernés

---

**Version**: 1.0.0
**Dernière mise à jour**: 2025-01-12
