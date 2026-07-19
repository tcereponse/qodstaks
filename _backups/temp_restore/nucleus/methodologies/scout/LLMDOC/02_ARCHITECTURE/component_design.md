# Conception des Composants

## Hiérarchie des Composants

### Niveaux de Composants

1. **Pages** : Composants de haut niveau (routes)
2. **Layouts** : Structure générale des pages
3. **Containers** : Composants avec logique métier
4. **Components** : Composants UI réutilisables
5. **Elements** : Composants atomiques

## Conventions de Nommage

### Fichiers et Dossiers
```
src/
├── components/
│   ├── ui/           # Composants atomiques
│   ├── forms/        # Composants de formulaires
│   ├── layout/       # Composants de mise en page
│   └── feature/      # Composants spécifiques aux fonctionnalités
├── pages/            # Composants de pages
├── hooks/            # Hooks personnalisés
└── types/            # Définitions TypeScript
```

### Nomenclature
- **PascalCase** pour les composants : `UserProfile`, `NavigationBar`
- **camelCase** pour les fonctions et variables : `handleSubmit`, `userData`
- **UPPER_CASE** pour les constantes : `API_ENDPOINTS`, `ERROR_MESSAGES`

## Structure Type d'un Composant

```typescript
import React from 'react';
import { ComponentProps } from './types';
import { useComponentLogic } from './hooks';
import styles from './Component.module.css';

/**
 * Documentation du composant
 * @param props - Description des props
 */
export const Component: React.FC<ComponentProps> = ({ prop1, prop2 }) => {
  // Hooks et logique locale
  const { state, handlers } = useComponentLogic(prop1);
  
  // Handlers d'événements
  const handleAction = () => {
    // Logique d'action
  };
  
  // Conditions de rendu
  if (condition) {
    return <AlternativeComponent />;
  }
  
  // Rendu principal
  return (
    <div className={styles.container}>
      <h2>{prop2}</h2>
      {/* Contenu du composant */}
    </div>
  );
};

// Export par défaut optionnel
export default Component;
```

## Props et Types

### Interface Props
```typescript
interface ComponentProps {
  // Props requises
  title: string;
  data: DataType[];
  
  // Props optionnelles
  className?: string;
  variant?: 'primary' | 'secondary';
  
  // Handlers
  onSubmit: (data: FormData) => void;
  onCancel?: () => void;
  
  // Children
  children?: React.ReactNode;
}
```

### PropTypes par Défaut
```typescript
const defaultProps: Partial<ComponentProps> = {
  variant: 'primary',
  className: ''
};

Component.defaultProps = defaultProps;
```
