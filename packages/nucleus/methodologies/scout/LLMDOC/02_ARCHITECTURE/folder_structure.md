# Structure des Dossiers

## Structure Complète du Projet

```
nom-application/
├── public/                # Fichiers statiques
│   ├── favicon.ico        # Favicon
│   ├── robots.txt         # Fichier robots.txt pour SEO
│   └── assets/            # Images et autres assets statiques
│
├── src/                   # Code source
│   ├── components/        # Composants React
│   │   ├── ui/            # Composants UI réutilisables
│   │   │   ├── Button/
│   │   │   ├── Input/
│   │   │   ├── Card/
│   │   │   └── ...
│   │   ├── layout/        # Composants de mise en page
│   │   │   ├── Header/
│   │   │   ├── Footer/
│   │   │   ├── Sidebar/
│   │   │   └── ...
│   │   └── feature/       # Composants spécifiques aux fonctionnalités
│   │       ├── Auth/
│   │       ├── Dashboard/
│   │       └── ...
│   │
│   ├── pages/             # Pages de l'application
│   │   ├── Home/
│   │   ├── About/
│   │   ├── Dashboard/
│   │   └── ...
│   │
│   ├── hooks/             # Hooks personnalisés
│   │   ├── useAuth.ts
│   │   ├── useForm.ts
│   │   ├── useApi.ts
│   │   └── ...
│   │
│   ├── services/          # Services et API
│   │   ├── api.ts         # Configuration de base de l'API
│   │   ├── authService.ts
│   │   └── ...
│   │
│   ├── store/             # État global (Zustand)
│   │   ├── authStore.ts
│   │   ├── uiStore.ts
│   │   └── ...
│   │
│   ├── utils/             # Fonctions utilitaires
│   │   ├── formatters.ts
│   │   ├── validators.ts
│   │   └── ...
│   │
│   ├── types/             # Types TypeScript
│   │   ├── models.ts      # Types de données
│   │   ├── api.ts         # Types d'API
│   │   └── ...
│   │
│   ├── styles/            # Styles globaux
│   │   ├── global.css
│   │   └── variables.css
│   │
│   ├── App.tsx            # Composant racine
│   ├── main.tsx           # Point d'entrée
│   └── index.css          # Styles principaux (Tailwind)
│
├── tests/                 # Tests
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .eslintrc.json         # Configuration ESLint
├── .prettierrc            # Configuration Prettier
├── postcss.config.js      # Configuration PostCSS
├── tailwind.config.js     # Configuration Tailwind
├── tsconfig.json          # Configuration TypeScript
├── vite.config.ts         # Configuration Vite
├── package.json           # Dépendances et scripts
└── README.md              # Documentation
```

## Conventions de Nommage

### Fichiers
- **Composants** : `PascalCase.tsx`
- **Hooks** : `useCamelCase.ts`
- **Utilitaires** : `camelCase.ts`
- **Types** : `camelCase.types.ts` ou `models.ts`
- **Tests** : `Component.test.tsx`

### Dossiers
- **Composants** : `PascalCase/` avec fichier index.ts
- **Fonctionnalités** : `camelCase/`
- **Pages** : `PascalCase/`

## Organisation des Imports

Ordre recommandé des imports :
1. Bibliothèques externes (React, etc.)
2. Composants
3. Hooks
4. Utilitaires
5. Types
6. Styles

```typescript
// 1. Bibliothèques externes
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// 2. Composants
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

// 3. Hooks
import { useAuth } from '@/hooks/useAuth';

// 4. Utilitaires
import { formatDate } from '@/utils/formatters';

// 5. Types
import { User } from '@/types/models';

// 6. Styles
import './Component.css';
```

## Structure de Composant Recommandée

```
Component/
├── index.ts           # Export principal
├── Component.tsx      # Code du composant
├── Component.test.tsx # Tests
├── Component.module.css (optionnel)
└── types.ts (optionnel)
```

### Exemple d'index.ts
```typescript
export { Component } from './Component';
export type { ComponentProps } from './types';
```
