# Authentification Utilisateur

## Implémentation avec Zustand

### Store d'Authentification
```typescript
// src/store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      
      login: async (email, password) => {
        try {
          set({ isLoading: true, error: null });
          
          // Simuler un appel API
          // Dans un cas réel, remplacer par un fetch vers votre API
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Simuler une réponse
          if (email === 'user@example.com' && password === 'password') {
            const user = {
              id: '1',
              name: 'John Doe',
              email: 'user@example.com',
              role: 'user' as const
            };
            const token = 'fake-jwt-token';
            
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false
            });
          } else {
            throw new Error('Identifiants invalides');
          }
        } catch (error) {
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : 'Erreur de connexion'
          });
        }
      },
      
      register: async (name, email, password) => {
        try {
          set({ isLoading: true, error: null });
          
          // Simuler un appel API
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Simuler une réponse
          const user = {
            id: '2',
            name,
            email,
            role: 'user' as const
          };
          const token = 'fake-jwt-token';
          
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false
          });
        } catch (error) {
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : 'Erreur d'inscription'
          });
        }
      },
      
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false
        });
      },
      
      clearError: () => {
        set({ error: null });
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);
```

## Composants d'Authentification

### Formulaire de Connexion
```typescript
// src/components/auth/LoginForm.tsx
import React, { useState } from 'react';
import { useAuthStore } from '@/store/authStore';

export const LoginForm: React.FC = () => {
  const { login, isLoading, error, clearError } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email, password);
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>
      
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
          Mot de passe
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>
      
      {error && (
        <div className="bg-red-50 p-3 rounded text-red-600 text-sm">
          {error}
          <button 
            className="ml-2 text-red-800 underline"
            onClick={clearError}
          >
            Fermer
          </button>
        </div>
      )}
      
      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
      >
        {isLoading ? 'Connexion...' : 'Se connecter'}
      </button>
    </form>
  );
};
```

## Protection des Routes

### Route Protégée
```typescript
// src/components/auth/ProtectedRoute.tsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole
}) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();
  
  if (!isAuthenticated) {
    // Rediriger vers la page de connexion avec l'URL de retour
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  // Vérifier le rôle si nécessaire
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return <>{children}</>;
};
```

### Utilisation dans le Router
```typescript
// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { HomePage } from '@/pages/Home';
import { DashboardPage } from '@/pages/Dashboard';
import { LoginPage } from '@/pages/Login';
import { RegisterPage } from '@/pages/Register';
import { UnauthorizedPage } from '@/pages/Unauthorized';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        } />
        
        <Route path="/admin" element={
          <ProtectedRoute requiredRole="admin">
            <AdminPage />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
};
```

## Hook d'Authentification

### useAuth Hook
```typescript
// src/hooks/useAuth.ts
import { useAuthStore } from '@/store/authStore';
import { useNavigate, useLocation } from 'react-router-dom';

export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    clearError
  } = useAuthStore();
  
  const navigate = useNavigate();
  const location = useLocation();
  
  // Login avec redirection
  const loginWithRedirect = async (email: string, password: string) => {
    await login(email, password);
    
    // Si l'authentification a réussi, rediriger
    if (useAuthStore.getState().isAuthenticated) {
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  };
  
  // Logout avec redirection
  const logoutWithRedirect = () => {
    logout();
    navigate('/login');
  };
  
  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login: loginWithRedirect,
    register,
    logout: logoutWithRedirect,
    clearError
  };
};
```

## Intégration avec une API Réelle

### Service d'Authentification
```typescript
// src/services/authService.ts
import { API_URL } from '@/config';

interface LoginResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'user';
  };
  token: string;
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Erreur de connexion');
    }
    
    return response.json();
  },
  
  async register(name: string, email: string, password: string): Promise<LoginResponse> {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name, email, password })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Erreur d'inscription');
    }
    
    return response.json();
  },
  
  async getCurrentUser(token: string): Promise<LoginResponse['user']> {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Session expirée');
    }
    
    return response.json();
  }
};
```

### Mise à Jour du Store
```typescript
// Mise à jour du store avec l'API réelle
login: async (email, password) => {
  try {
    set({ isLoading: true, error: null });
    
    const { user, token } = await authService.login(email, password);
    
    set({
      user,
      token,
      isAuthenticated: true,
      isLoading: false
    });
  } catch (error) {
    set({
      isLoading: false,
      error: error instanceof Error ? error.message : 'Erreur de connexion'
    });
  }
}
```
