# Qodstaks Monorepo Architecture

Ce document définit les règles architecturales non-négociables pour le projet Qodstaks. Tout manquement à ces règles entraînera le rejet des PRs ou des échecs de build en CI.

## 1. Structure du Repository

Le projet est un monorepo géré avec `pnpm`. Tous les dossiers racines doivent appartenir à l'une de ces trois catégories :

- **`apps/`** : Applications concrètes et déployables (Ex: frontend web, backend API, app mobile).
- **`packages/`** : Librairies internes partagées (Ex: composants UI, schémas de base de données, configurations ESLint/TS).
- **`tools/`** : Scripts globaux, outils CLI internes, utilitaires de build.

*Toute tentative de créer des dossiers top-level comme `services/`, `scripts/`, ou `shared/` est interdite.*

## 2. Règle de Dépendances "Zero-Bloat" (Root)

Le fichier `package.json` situé à la racine du projet est **strictement réservé à l'orchestration du workspace**.
Il ne doit contenir AUCUNE dépendance fonctionnelle liée au code métier (pas de React, pas d'Express, pas d'ORM).

### Dépendances autorisées au root (`devDependencies` uniquement) :
- Orchestrateur (`turbo`, etc.)
- Outils de formatage/linting partagés (`eslint`, `prettier`, `typescript`)
- Test runner global si centralisé (`vitest`)

### Règle d'installation :
- Ne **jamais** utiliser `npm install` ou `yarn`.
- Le seul workflow autorisé est : `pnpm install`.
- En CI, utiliser impérativement : `pnpm install --frozen-lockfile`.
- Le fichier `pnpm-lock.yaml` est sacré et doit toujours être commit.

## 3. Convention de Nommage Interne

Tous les packages internes situés dans `packages/` et `tools/` doivent être préfixés par le scope officiel : **`@qodstaks/*`**.
- *Exemples* : `@qodstaks/ui`, `@qodstaks/database`, `@qodstaks/config`, `@qodstaks/nucleus`.

## 4. Règle de Liaison Inter-Packages

Lorsqu'une application (ex: `apps/web`) a besoin d'un package interne (ex: `@qodstaks/database`), la version dans le `package.json` doit TOUJOURS utiliser le protocole `workspace:*`.

```json
// apps/web/package.json
{
  "dependencies": {
    "@qodstaks/database": "workspace:*"
  }
}
```
Cela garantit que l'application utilise toujours la dernière version locale du code, sans mauvaise résolution du registre npm.

## 5. Scripts Standardisés

Tous les développeurs doivent utiliser les scripts du root `package.json` pour garantir une expérience déterministe. Aucun script "bricolé" en local n'est toléré.

```json
{
  "scripts": {
    "dev": "pnpm -r dev",
    "build": "pnpm -r build",
    "lint": "pnpm -r lint",
    "clean": "pnpm -r exec rm -rf node_modules && pnpm store prune"
  }
}
```

## 6. La "Stack Minimale" (Qodstaks Guidelines)

Pour toute nouvelle application ou package, les technos suivantes constituent le standard par défaut. Toute introduction d'une nouvelle librairie doit être justifiée.
Si une mécanique triviale peut s'écrire en 20 lignes de code, ne PAS ajouter de dépendance.

- **Cadre Fullstack** : Framework opinionated (Ex: SvelteKit ou NextJS)
- **Design/UI** : Vanilla CSS / Tailwind (Éviter la sur-dépendance de bibliothèques tierces ; composants maison ou Shadcn-like légers).
- **API/Data** : tRPC (ou APIs standards du framework).
- **Validation** : Zod.
- **Base de données** : Prisma ORM (vers PostgreSQL via le package `@qodstaks/database`).

## Configurer sa machine (Windows)
Pour éviter la corruption du cache (Error `ENOENT`), assurez-vous de configurer le store global sur Windows :
```powershell
pnpm config set store-dir "$env:USERPROFILE/AppData/Local/pnpm/store"
```
