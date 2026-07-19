# Stratégie de Test

## Types de Tests

### 1. Tests Unitaires
- **Objectif** : Tester des fonctions et composants isolés
- **Outils** : Vitest, Testing Library
- **Cible** : Hooks, utilitaires, composants UI simples
- **Couverture** : 70-80% du code

### 2. Tests d'Intégration
- **Objectif** : Tester l'interaction entre composants
- **Outils** : Vitest, Testing Library
- **Cible** : Formulaires, flux utilisateur, pages
- **Couverture** : 40-60% du code

### 3. Tests End-to-End (E2E)
- **Objectif** : Tester l'application complète
- **Outils** : Playwright, Cypress
- **Cible** : Parcours utilisateur complets
- **Couverture** : Scénarios critiques

## Configuration des Tests

### Configuration Vitest
```typescript
// vite.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    coverage: {
      provider: 'c8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/test/']
    }
  }
});
```

### Fichier de Setup
```typescript
// src/test/setup.ts
import '@testing-library/jest-dom';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Nettoyer après chaque test
afterEach(() => {
  cleanup();
});

// Mock pour localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  
  return {
    getItem(key: string) {
      return store[key] || null;
    },
    setItem(key: string, value: string) {
      store[key] = value.toString();
    },
    removeItem(key: string) {
      delete store[key];
    },
    clear() {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

// Mock pour matchMedia
Object.defineProperty(window, 'matchMedia', {
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false
  })
});
```

## Tests Unitaires

### Test d'un Hook
```typescript
// src/hooks/useCounter.test.ts
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useCounter } from './useCounter';

describe('useCounter', () => {
  it('should initialize with default value', () => {
    const { result } = renderHook(() => useCounter());
    expect(result.current.count).toBe(0);
  });
  
  it('should initialize with provided value', () => {
    const { result } = renderHook(() => useCounter(10));
    expect(result.current.count).toBe(10);
  });
  
  it('should increment counter', () => {
    const { result } = renderHook(() => useCounter());
    
    act(() => {
      result.current.increment();
    });
    
    expect(result.current.count).toBe(1);
  });
  
  it('should decrement counter', () => {
    const { result } = renderHook(() => useCounter(5));
    
    act(() => {
      result.current.decrement();
    });
    
    expect(result.current.count).toBe(4);
  });
  
  it('should reset counter', () => {
    const { result } = renderHook(() => useCounter(5));
    
    act(() => {
      result.current.increment();
      result.current.reset();
    });
    
    expect(result.current.count).toBe(5);
  });
});
```

### Test d'un Composant
```typescript
// src/components/ui/Button/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renders correctly', () => {
    render(<Button label="Click me" onClick={() => {}} />);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });
  
  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button label="Click me" onClick={handleClick} />);
    
    fireEvent.click(screen.getByText('Click me'));
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
  
  it('applies primary variant by default', () => {
    render(<Button label="Click me" onClick={() => {}} />);
    const button = screen.getByText('Click me');
    
    expect(button).toHaveClass('bg-blue-600');
  });
  
  it('applies secondary variant when specified', () => {
    render(<Button label="Click me" onClick={() => {}} variant="secondary" />);
    const button = screen.getByText('Click me');
    
    expect(button).toHaveClass('bg-gray-200');
  });
  
  it('is disabled when disabled prop is true', () => {
    render(<Button label="Click me" onClick={() => {}} disabled />);
    const button = screen.getByText('Click me');
    
    expect(button).toBeDisabled();
    expect(button).toHaveClass('opacity-50');
  });
});
```

## Tests d'Intégration

### Test d'un Formulaire
```typescript
// src/components/auth/LoginForm.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LoginForm } from './LoginForm';
import { useAuthStore } from '@/store/authStore';

// Mock du store Zustand
vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn()
}));

describe('LoginForm', () => {
  const mockLogin = vi.fn();
  const mockClearError = vi.fn();
  
  beforeEach(() => {
    vi.resetAllMocks();
    
    (useAuthStore as any).mockReturnValue({
      login: mockLogin,
      isLoading: false,
      error: null,
      clearError: mockClearError
    });
  });
  
  it('renders the form correctly', () => {
    render(<LoginForm />);
    
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/mot de passe/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /se connecter/i })).toBeInTheDocument();
  });
  
  it('submits the form with user input', async () => {
    render(<LoginForm />);
    
    // Remplir le formulaire
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' }
    });
    
    fireEvent.change(screen.getByLabelText(/mot de passe/i), {
      target: { value: 'password123' }
    });
    
    // Soumettre le formulaire
    fireEvent.click(screen.getByRole('button', { name: /se connecter/i }));
    
    // Vérifier que login a été appelé avec les bonnes valeurs
    expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123');
  });
  
  it('displays loading state', () => {
    (useAuthStore as any).mockReturnValue({
      login: mockLogin,
      isLoading: true,
      error: null,
      clearError: mockClearError
    });
    
    render(<LoginForm />);
    
    expect(screen.getByRole('button', { name: /connexion.../i })).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeDisabled();
  });
  
  it('displays error message', () => {
    (useAuthStore as any).mockReturnValue({
      login: mockLogin,
      isLoading: false,
      error: 'Identifiants invalides',
      clearError: mockClearError
    });
    
    render(<LoginForm />);
    
    expect(screen.getByText('Identifiants invalides')).toBeInTheDocument();
  });
  
  it('clears error when close button is clicked', () => {
    (useAuthStore as any).mockReturnValue({
      login: mockLogin,
      isLoading: false,
      error: 'Identifiants invalides',
      clearError: mockClearError
    });
    
    render(<LoginForm />);
    
    fireEvent.click(screen.getByText('Fermer'));
    
    expect(mockClearError).toHaveBeenCalledTimes(1);
  });
});
```

### Test d'une Page
```typescript
// src/pages/TodoPage.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TodoPage } from './TodoPage';
import { useTodoStore } from '@/store/todoStore';

// Mock du store
vi.mock('@/store/todoStore');

describe('TodoPage', () => {
  const mockFetchTodos = vi.fn();
  const mockAddTodo = vi.fn();
  const mockToggleTodo = vi.fn();
  const mockDeleteTodo = vi.fn();
  
  beforeEach(() => {
    vi.resetAllMocks();
    
    (useTodoStore as any).mockReturnValue({
      todos: [
        { id: '1', text: 'Tâche 1', completed: false },
        { id: '2', text: 'Tâche 2', completed: true }
      ],
      isLoading: false,
      error: null,
      fetchTodos: mockFetchTodos,
      addTodo: mockAddTodo,
      toggleTodo: mockToggleTodo,
      deleteTodo: mockDeleteTodo
    });
  });
  
  it('renders the todo list', () => {
    render(<TodoPage />);
    
    expect(screen.getByText('Tâche 1')).toBeInTheDocument();
    expect(screen.getByText('Tâche 2')).toBeInTheDocument();
    expect(mockFetchTodos).toHaveBeenCalledTimes(1);
  });
  
  it('adds a new todo', () => {
    render(<TodoPage />);
    
    // Remplir le formulaire
    fireEvent.change(screen.getByPlaceholderText(/ajouter une tâche/i), {
      target: { value: 'Nouvelle tâche' }
    });
    
    // Soumettre le formulaire
    fireEvent.click(screen.getByRole('button', { name: /ajouter/i }));
    
    // Vérifier que addTodo a été appelé
    expect(mockAddTodo).toHaveBeenCalledWith('Nouvelle tâche');
  });
  
  it('toggles a todo', () => {
    render(<TodoPage />);
    
    // Trouver la checkbox de la première tâche
    const checkbox = screen.getAllByRole('checkbox')[0];
    
    // Cliquer sur la checkbox
    fireEvent.click(checkbox);
    
    // Vérifier que toggleTodo a été appelé
    expect(mockToggleTodo).toHaveBeenCalledWith('1');
  });
  
  it('deletes a todo', () => {
    render(<TodoPage />);
    
    // Trouver le bouton de suppression de la première tâche
    const deleteButtons = screen.getAllByText(/supprimer/i);
    
    // Cliquer sur le bouton
    fireEvent.click(deleteButtons[0]);
    
    // Vérifier que deleteTodo a été appelé
    expect(mockDeleteTodo).toHaveBeenCalledWith('1');
  });
  
  it('displays loading state', () => {
    (useTodoStore as any).mockReturnValue({
      todos: [],
      isLoading: true,
      error: null,
      fetchTodos: mockFetchTodos
    });
    
    render(<TodoPage />);
    
    expect(screen.getByText(/chargement/i)).toBeInTheDocument();
  });
  
  it('displays error state', () => {
    (useTodoStore as any).mockReturnValue({
      todos: [],
      isLoading: false,
      error: 'Erreur de chargement',
      fetchTodos: mockFetchTodos
    });
    
    render(<TodoPage />);
    
    expect(screen.getByText('Erreur de chargement')).toBeInTheDocument();
  });
});
```

## Tests E2E avec Playwright

### Configuration
```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],
  
  webServer: {
    command: 'npm run dev',
    port: 3000,
    reuseExistingServer: !process.env.CI,
  },
});
```

### Test E2E
```typescript
// e2e/todo.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Todo App', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });
  
  test('should display the todo list', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Todo List' })).toBeVisible();
    await expect(page.getByPlaceholderText('Ajouter une tâche...')).toBeVisible();
  });
  
  test('should add a new todo', async ({ page }) => {
    const input = page.getByPlaceholderText('Ajouter une tâche...');
    await input.fill('Nouvelle tâche E2E');
    await input.press('Enter');
    
    await expect(page.getByText('Nouvelle tâche E2E')).toBeVisible();
  });
  
  test('should toggle a todo', async ({ page }) => {
    // Ajouter une tâche
    const input = page.getByPlaceholderText('Ajouter une tâche...');
    await input.fill('Tâche à compléter');
    await input.press('Enter');
    
    // Trouver la checkbox et cliquer dessus
    const checkbox = page.getByRole('checkbox').first();
    await checkbox.check();
    
    // Vérifier que la tâche est barrée
    await expect(page.getByText('Tâche à compléter')).toHaveClass(/line-through/);
  });
  
  test('should delete a todo', async ({ page }) => {
    // Ajouter une tâche
    const input = page.getByPlaceholderText('Ajouter une tâche...');
    await input.fill('Tâche à supprimer');
    await input.press('Enter');
    
    // Vérifier que la tâche existe
    await expect(page.getByText('Tâche à supprimer')).toBeVisible();
    
    // Supprimer la tâche
    await page.getByRole('button', { name: 'Supprimer' }).first().click();
    
    // Vérifier que la tâche n'existe plus
    await expect(page.getByText('Tâche à supprimer')).not.toBeVisible();
  });
});
```

## Mocks et Stubs

### Mock d'un Service
```typescript
// src/services/__mocks__/todoService.ts
import { vi } from 'vitest';
import { Todo } from '../todoService';

const mockTodos: Todo[] = [
  { id: '1', text: 'Tâche mockée 1', completed: false },
  { id: '2', text: 'Tâche mockée 2', completed: true }
];

export const todoService = {
  fetchTodos: vi.fn().mockResolvedValue(mockTodos),
  
  addTodo: vi.fn().mockImplementation((text: string) => {
    const newTodo: Todo = {
      id: Date.now().toString(),
      text,
      completed: false
    };
    return Promise.resolve(newTodo);
  }),
  
  updateTodo: vi.fn().mockImplementation((id: string, data: Partial<Omit<Todo, 'id'>>) => {
    const todo = mockTodos.find(t => t.id === id);
    if (!todo) {
      return Promise.reject(new Error('Todo not found'));
    }
    const updatedTodo = { ...todo, ...data };
    return Promise.resolve(updatedTodo);
  }),
  
  deleteTodo: vi.fn().mockResolvedValue(undefined)
};
```

### Utilisation des Mocks
```typescript
// src/hooks/useTodos.test.ts
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTodos } from './useTodos';

// Mock du service
vi.mock('@/services/todoService');

// Wrapper pour React Query
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('useTodos', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });
  
  it('should fetch todos', async () => {
    const { result, waitFor } = renderHook(() => useTodos(), {
      wrapper: createWrapper()
    });
    
    // Attendre que les données soient chargées
    await waitFor(() => result.current.todos.length > 0);
    
    expect(result.current.todos).toHaveLength(2);
    expect(result.current.todos[0].text).toBe('Tâche mockée 1');
  });
  
  it('should add a todo', async () => {
    const { result, waitFor } = renderHook(() => useTodos(), {
      wrapper: createWrapper()
    });
    
    // Attendre que les données soient chargées
    await waitFor(() => result.current.todos.length > 0);
    
    // Ajouter une tâche
    act(() => {
      result.current.addTodo('Nouvelle tâche');
    });
    
    // Vérifier que la fonction a été appelée
    await waitFor(() => {
      expect(todoService.addTodo).toHaveBeenCalledWith('Nouvelle tâche');
    });
  });
});
```
