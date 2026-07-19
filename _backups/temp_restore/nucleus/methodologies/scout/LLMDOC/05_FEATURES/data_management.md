# Gestion des Données

## Stratégies de Gestion des Données

### 1. Local State
- **Cas d'usage** : État UI, formulaires simples, données temporaires
- **Outils** : useState, useReducer
- **Avantages** : Simple, performant pour les données locales
- **Inconvénients** : Limité à un composant, partage difficile

### 2. Global State
- **Cas d'usage** : État partagé entre composants, thème, authentification
- **Outils** : Zustand, Context API
- **Avantages** : Partage facile, API simple
- **Inconvénients** : Peut causer des re-rendus inutiles si mal configuré

### 3. Server State
- **Cas d'usage** : Données provenant d'API, CRUD, données en temps réel
- **Outils** : React Query, SWR
- **Avantages** : Mise en cache, revalidation, gestion des erreurs
- **Inconvénients** : Courbe d'apprentissage, configuration initiale

### 4. Form State
- **Cas d'usage** : Formulaires complexes, validation
- **Outils** : React Hook Form, Formik
- **Avantages** : Validation, gestion des erreurs, performance
- **Inconvénients** : Abstraction supplémentaire

## Implémentation avec Zustand

### Store de Données
```typescript
// src/store/dataStore.ts
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

interface TodoState {
  todos: Todo[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchTodos: () => Promise<void>;
  addTodo: (text: string) => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
}

export const useTodoStore = create<TodoState>()(
  devtools(
    (set, get) => ({
      todos: [],
      isLoading: false,
      error: null,
      
      fetchTodos: async () => {
        try {
          set({ isLoading: true, error: null });
          
          // Simuler un appel API
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Données fictives
          const todos = [
            { id: '1', text: 'Apprendre React', completed: true },
            { id: '2', text: 'Apprendre TypeScript', completed: false },
            { id: '3', text: 'Maîtriser Zustand', completed: false }
          ];
          
          set({ todos, isLoading: false });
        } catch (error) {
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : 'Erreur de chargement'
          });
        }
      },
      
      addTodo: async (text) => {
        try {
          set({ isLoading: true, error: null });
          
          // Simuler un appel API
          await new Promise(resolve => setTimeout(resolve, 500));
          
          const newTodo: Todo = {
            id: Date.now().toString(),
            text,
            completed: false
          };
          
          set(state => ({
            todos: [...state.todos, newTodo],
            isLoading: false
          }));
        } catch (error) {
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : 'Erreur d'ajout'
          });
        }
      },
      
      toggleTodo: async (id) => {
        try {
          // Optimistic update
          set(state => ({
            todos: state.todos.map(todo =>
              todo.id === id ? { ...todo, completed: !todo.completed } : todo
            )
          }));
          
          // Simuler un appel API
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // En cas d'erreur, on pourrait revenir à l'état précédent
        } catch (error) {
          // Rollback en cas d'erreur
          set({
            error: error instanceof Error ? error.message : 'Erreur de mise à jour'
          });
        }
      },
      
      deleteTodo: async (id) => {
        try {
          // Optimistic update
          const previousTodos = get().todos;
          
          set(state => ({
            todos: state.todos.filter(todo => todo.id !== id)
          }));
          
          // Simuler un appel API
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // En cas d'erreur, on revient à l'état précédent
        } catch (error) {
          // Rollback
          set({
            todos: get().todos,
            error: error instanceof Error ? error.message : 'Erreur de suppression'
          });
        }
      }
    })
  )
);
```

## Implémentation avec React Query

### Configuration
```typescript
// src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import App from './App';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 30, // 30 minutes
      refetchOnWindowFocus: false,
      retry: 1
    }
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </React.StrictMode>
);
```

### Service API
```typescript
// src/services/api.ts
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercepteur pour ajouter le token d'authentification
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Gérer les erreurs 401 (non authentifié)
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### Service de Todos
```typescript
// src/services/todoService.ts
import { api } from './api';

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export const todoService = {
  async fetchTodos(): Promise<Todo[]> {
    const response = await api.get('/todos');
    return response.data;
  },
  
  async addTodo(text: string): Promise<Todo> {
    const response = await api.post('/todos', { text, completed: false });
    return response.data;
  },
  
  async updateTodo(id: string, data: Partial<Omit<Todo, 'id'>>): Promise<Todo> {
    const response = await api.patch(`/todos/${id}`, data);
    return response.data;
  },
  
  async deleteTodo(id: string): Promise<void> {
    await api.delete(`/todos/${id}`);
  }
};
```

### Hooks React Query
```typescript
// src/hooks/useTodos.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { todoService, Todo } from '@/services/todoService';

export const useTodos = () => {
  const queryClient = useQueryClient();
  
  // Récupérer tous les todos
  const { data: todos = [], isLoading, error } = useQuery({
    queryKey: ['todos'],
    queryFn: todoService.fetchTodos
  });
  
  // Ajouter un todo
  const addMutation = useMutation({
    mutationFn: todoService.addTodo,
    onSuccess: (newTodo) => {
      queryClient.setQueryData(['todos'], (old: Todo[] = []) => [...old, newTodo]);
    }
  });
  
  // Mettre à jour un todo
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Omit<Todo, 'id'>> }) => 
      todoService.updateTodo(id, data),
    onSuccess: (updatedTodo) => {
      queryClient.setQueryData(['todos'], (old: Todo[] = []) => 
        old.map(todo => todo.id === updatedTodo.id ? updatedTodo : todo)
      );
    }
  });
  
  // Supprimer un todo
  const deleteMutation = useMutation({
    mutationFn: todoService.deleteTodo,
    onSuccess: (_, id) => {
      queryClient.setQueryData(['todos'], (old: Todo[] = []) => 
        old.filter(todo => todo.id !== id)
      );
    }
  });
  
  // Toggle todo completed
  const toggleTodo = (id: string) => {
    const todo = todos.find(t => t.id === id);
    if (todo) {
      updateMutation.mutate({
        id,
        data: { completed: !todo.completed }
      });
    }
  };
  
  return {
    todos,
    isLoading,
    error,
    addTodo: (text: string) => addMutation.mutate(text),
    toggleTodo,
    deleteTodo: (id: string) => deleteMutation.mutate(id),
    isAdding: addMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending
  };
};
```

## Utilisation dans les Composants

### Avec Zustand
```tsx
// src/components/TodoList.tsx
import React, { useEffect } from 'react';
import { useTodoStore } from '@/store/todoStore';

export const TodoList: React.FC = () => {
  const { todos, isLoading, error, fetchTodos, addTodo, toggleTodo, deleteTodo } = useTodoStore();
  
  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);
  
  const [newTodo, setNewTodo] = React.useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTodo.trim()) {
      addTodo(newTodo.trim());
      setNewTodo('');
    }
  };
  
  if (isLoading && todos.length === 0) {
    return <div className="text-center py-4">Chargement...</div>;
  }
  
  if (error) {
    return <div className="text-red-500 py-4">{error}</div>;
  }
  
  return (
    <div className="max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="flex mb-4">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="Ajouter une tâche..."
          className="flex-1 px-4 py-2 border rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700"
        >
          Ajouter
        </button>
      </form>
      
      <ul className="space-y-2">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="flex items-center justify-between p-3 bg-white rounded-md shadow"
          >
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id)}
                className="mr-3 h-5 w-5 text-blue-600"
              />
              <span className={todo.completed ? 'line-through text-gray-400' : ''}>
                {todo.text}
              </span>
            </div>
            <button
              onClick={() => deleteTodo(todo.id)}
              className="text-red-500 hover:text-red-700"
            >
              Supprimer
            </button>
          </li>
        ))}
      </ul>
      
      {todos.length === 0 && (
        <p className="text-center text-gray-500 py-4">Aucune tâche pour le moment.</p>
      )}
    </div>
  );
};
```

### Avec React Query
```tsx
// src/components/TodoList.tsx
import React from 'react';
import { useTodos } from '@/hooks/useTodos';

export const TodoList: React.FC = () => {
  const {
    todos,
    isLoading,
    error,
    addTodo,
    toggleTodo,
    deleteTodo,
    isAdding
  } = useTodos();
  
  const [newTodo, setNewTodo] = React.useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTodo.trim()) {
      addTodo(newTodo.trim());
      setNewTodo('');
    }
  };
  
  if (isLoading && todos.length === 0) {
    return <div className="text-center py-4">Chargement...</div>;
  }
  
  if (error) {
    return <div className="text-red-500 py-4">{(error as Error).message}</div>;
  }
  
  return (
    <div className="max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="flex mb-4">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="Ajouter une tâche..."
          className="flex-1 px-4 py-2 border rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={isAdding}
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700 disabled:opacity-50"
          disabled={isAdding}
        >
          {isAdding ? 'Ajout...' : 'Ajouter'}
        </button>
      </form>
      
      <ul className="space-y-2">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="flex items-center justify-between p-3 bg-white rounded-md shadow"
          >
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id)}
                className="mr-3 h-5 w-5 text-blue-600"
              />
              <span className={todo.completed ? 'line-through text-gray-400' : ''}>
                {todo.text}
              </span>
            </div>
            <button
              onClick={() => deleteTodo(todo.id)}
              className="text-red-500 hover:text-red-700"
            >
              Supprimer
            </button>
          </li>
        ))}
      </ul>
      
      {todos.length === 0 && (
        <p className="text-center text-gray-500 py-4">Aucune tâche pour le moment.</p>
      )}
    </div>
  );
};
```
