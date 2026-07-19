# Standards de Codage

## Principes Généraux

### 1. Lisibilité
- Noms de variables et fonctions descriptifs
- Commentaires pour la logique complexe
- Fonctions courtes et à responsabilité unique
- Indentation et formatage cohérents

### 2. Maintenabilité
- Code modulaire et réutilisable
- Éviter la duplication (DRY - Don't Repeat Yourself)
- Tests pour les fonctionnalités critiques
- Documentation des APIs et composants

### 3. Performance
- Éviter les re-rendus inutiles
- Utiliser la mémoïsation (useMemo, useCallback)
- Optimiser les listes avec key appropriées
- Lazy loading des composants lourds

## Standards TypeScript

### Types Stricts
```typescript
// ❌ À éviter
const user: any = fetchUser();
const items = [] as any[];

// ✅ Préférer
interface User {
  id: string;
  name: string;
  email: string;
}
const user: User = fetchUser();
const items: Item[] = [];
```

### Interfaces vs Types
```typescript
// Interfaces pour les objets/classes
interface User {
  id: string;
  name: string;
}

// Types pour les unions, intersections, utilitaires
type UserRole = 'admin' | 'user' | 'guest';
type UserWithRole = User & { role: UserRole };
```

### Inférence de Type
```typescript
// ❌ À éviter
const [count, setCount] = useState<number>(0);

// ✅ Préférer (inférence automatique)
const [count, setCount] = useState(0);

// ✅ Nécessaire pour les types complexes ou tableaux vides
const [users, setUsers] = useState<User[]>([]);
```

## Standards React

### Composants Fonctionnels
```typescript
// ✅ Composant fonctionnel avec types
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onClick,
  variant = 'primary'
}) => {
  return (
    <button 
      className={`btn btn-${variant}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
};
```

### Hooks
```typescript
// ✅ Règles des hooks
// 1. Appeler les hooks uniquement au niveau supérieur
// 2. Appeler les hooks uniquement depuis des composants React ou des hooks personnalisés

// ❌ À éviter
if (condition) {
  useEffect(() => {
    // Code
  }, []);
}

// ✅ Préférer
useEffect(() => {
  if (condition) {
    // Code
  }
}, [condition]);
```

### Gestion des Effets
```typescript
// ✅ Dépendances complètes
useEffect(() => {
  const filteredItems = items.filter(item => item.category === selectedCategory);
  setFilteredItems(filteredItems);
}, [items, selectedCategory]);

// ✅ Nettoyage des effets
useEffect(() => {
  const subscription = subscribe();
  return () => {
    subscription.unsubscribe();
  };
}, []);
```

## Standards de Style

### Tailwind CSS
```tsx
// ✅ Classes Tailwind organisées par catégorie
<div className="
  flex items-center justify-between
  p-4 mb-4
  bg-white rounded-lg shadow
  dark:bg-gray-800
  transition-all duration-200
">
  {/* Contenu */}
</div>
```

### Responsive Design
```tsx
// ✅ Mobile-first avec breakpoints
<div className="
  grid grid-cols-1
  sm:grid-cols-2
  md:grid-cols-3
  lg:grid-cols-4
  gap-4
">
  {/* Contenu */}
</div>
```

## Gestion des Erreurs

### Try/Catch
```typescript
// ✅ Gestion des erreurs asynchrones
const fetchData = async () => {
  try {
    setLoading(true);
    const response = await api.get('/data');
    setData(response.data);
  } catch (error) {
    setError(error instanceof Error ? error.message : 'Une erreur est survenue');
  } finally {
    setLoading(false);
  }
};
```

### Error Boundaries
```tsx
// ✅ Composant d'erreur
export const ErrorFallback: React.FC<{ error: Error }> = ({ error }) => {
  return (
    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
      <h2 className="text-lg font-semibold text-red-800">Une erreur est survenue</h2>
      <p className="text-red-600">{error.message}</p>
    </div>
  );
};

// Utilisation avec ErrorBoundary
<ErrorBoundary FallbackComponent={ErrorFallback}>
  <MyComponent />
</ErrorBoundary>
```

## Accessibilité (a11y)

### Sémantique HTML
```tsx
// ❌ À éviter
<div onClick={handleClick}>Cliquez ici</div>

// ✅ Préférer
<button onClick={handleClick}>Cliquez ici</button>
```

### Attributs ARIA
```tsx
// ✅ Attributs d'accessibilité
<button 
  aria-label="Fermer la modal"
  aria-expanded={isOpen}
  onClick={closeModal}
>
  <span className="sr-only">Fermer</span>
  <XIcon />
</button>
```
