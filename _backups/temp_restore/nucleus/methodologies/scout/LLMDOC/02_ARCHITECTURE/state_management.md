# Gestion d'État

## Stratégie de Gestion d'État

### Niveaux d'État

1. **État Local** : `useState`, `useReducer`
2. **État Partagé** : Zustand stores
3. **État Server** : React Query / SWR
4. **État URL** : React Router params/search

## État Local (useState)

### Utilisation
- État spécifique à un composant
- Formulaires simples
- État UI temporaire

```typescript
const [isOpen, setIsOpen] = useState(false);
const [inputValue, setInputValue] = useState('');
const [errors, setErrors] = useState<ValidationErrors>({});
```

## État Global (Zustand)

### Configuration du Store
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  // État
  user: User | null;
  theme: 'light' | 'dark';
  
  // Actions
  setUser: (user: User | null) => void;
  toggleTheme: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // État initial
      user: null,
      theme: 'light',
      
      // Actions
      setUser: (user) => set({ user }),
      toggleTheme: () => set((state) => ({ 
        theme: state.theme === 'light' ? 'dark' : 'light' 
      })),
    }),
    {
      name: 'app-storage', // Nom pour localStorage
      partialize: (state) => ({ theme: state.theme }), // Persist seulement le theme
    }
  )
);
```

### Utilisation dans les Composants
```typescript
export const Header: React.FC = () => {
  const { user, theme, setUser, toggleTheme } = useAppStore();
  
  return (
    <header className={`header ${theme}`}>
      {user ? (
        <UserMenu user={user} onLogout={() => setUser(null)} />
      ) : (
        <LoginButton />
      )}
      <ThemeToggle theme={theme} onToggle={toggleTheme} />
    </header>
  );
};
```

## Hooks Personnalisés pour l'État

### Hook de Formulaire
```typescript
export const useForm = <T extends Record<string, any>>(
  initialValues: T,
  validationSchema?: ValidationSchema<T>
) => {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleChange = (name: keyof T, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }));
    // Effacer l'erreur lors de la modification
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };
  
  const validate = () => {
    if (!validationSchema) return true;
    
    const validationErrors = validationSchema.validate(values);
    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };
  
  const handleSubmit = async (onSubmit: (values: T) => Promise<void>) => {
    if (!validate()) return;
    
    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return {
    values,
    errors,
    isSubmitting,
    handleChange,
    handleSubmit,
    validate
  };
};
```

### Hook de Données API
```typescript
export const useApiData = <T>(
  url: string,
  options?: RequestOptions
) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    let cancelled = false;
    
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(url, options);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Une erreur est survenue');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    
    fetchData();
    
    return () => {
      cancelled = true;
    };
  }, [url]);
  
  return { data, loading, error };
};
```
