# Approche de Styling

## Tailwind CSS

### Configuration de Base
```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
          950: '#082f49',
        },
        secondary: {
          // ...
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Poppins', 'sans-serif'],
      },
      spacing: {
        '128': '32rem',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
```

### Intégration dans index.css
```css
/* src/index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Styles de base */
@layer base {
  html {
    @apply text-gray-900 antialiased;
  }
  h1 {
    @apply text-3xl font-bold mb-4;
  }
  h2 {
    @apply text-2xl font-bold mb-3;
  }
  h3 {
    @apply text-xl font-semibold mb-2;
  }
}

/* Composants personnalisés */
@layer components {
  .btn {
    @apply px-4 py-2 rounded font-medium focus:outline-none focus:ring-2 focus:ring-offset-2;
  }
  .btn-primary {
    @apply bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500;
  }
  .btn-secondary {
    @apply bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-500;
  }
  .card {
    @apply bg-white rounded-lg shadow-md overflow-hidden;
  }
  .form-input {
    @apply w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
  }
}

/* Utilitaires personnalisés */
@layer utilities {
  .text-shadow {
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
}
```

## Stratégies de Styling

### 1. Approche Utilitaire Pure
```tsx
// Utilisation directe des classes Tailwind
export const Button: React.FC<ButtonProps> = ({ label, onClick, variant = 'primary' }) => {
  const variantClasses = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-500",
    danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
  };
  
  return (
    <button
      className={`px-4 py-2 rounded font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 ${variantClasses[variant]}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
};
```

### 2. Composants Abstraits avec @layer
```tsx
// Utilisation des classes personnalisées définies dans index.css
export const Button: React.FC<ButtonProps> = ({ label, onClick, variant = 'primary' }) => {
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

### 3. Composition avec clsx/classnames
```tsx
import clsx from 'clsx';

export const Button: React.FC<ButtonProps> = ({
  label,
  onClick,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  className = ''
}) => {
  return (
    <button
      className={clsx(
        // Base
        'rounded font-medium focus:outline-none focus:ring-2 focus:ring-offset-2',
        
        // Variant
        {
          'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500': variant === 'primary',
          'bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-500': variant === 'secondary',
          'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500': variant === 'danger'
        },
        
        // Size
        {
          'px-2 py-1 text-sm': size === 'sm',
          'px-4 py-2': size === 'md',
          'px-6 py-3 text-lg': size === 'lg'
        },
        
        // Full width
        {
          'w-full': fullWidth
        },
        
        // Disabled
        {
          'opacity-50 cursor-not-allowed': disabled
        },
        
        // Custom class
        className
      )}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  );
};
```

## Thèmes et Mode Sombre

### Configuration du Thème
```javascript
// tailwind.config.js
module.exports = {
  darkMode: 'class', // ou 'media' pour préférence du système
  // ...
}
```

### Hook de Thème
```typescript
// hooks/useTheme.ts
import { useState, useEffect } from 'react';

type Theme = 'light' | 'dark';

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>(() => {
    // Récupérer le thème du localStorage ou utiliser la préférence du système
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme) return savedTheme;
    
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  
  useEffect(() => {
    // Appliquer le thème au document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    // Sauvegarder dans localStorage
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };
  
  return { theme, toggleTheme };
};
```

### Utilisation du Thème
```tsx
// components/ThemeToggle.tsx
import { useTheme } from '@/hooks/useTheme';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full bg-gray-200 dark:bg-gray-700"
      aria-label={theme === 'light' ? 'Activer le mode sombre' : 'Activer le mode clair'}
    >
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  );
};

// Utilisation dans les composants
<div className="bg-white text-gray-900 dark:bg-gray-800 dark:text-white">
  Contenu qui s'adapte au thème
</div>
```

## Responsive Design

### Mobile-First
```tsx
<div className="
  grid grid-cols-1
  sm:grid-cols-2
  md:grid-cols-3
  lg:grid-cols-4
  xl:grid-cols-5
  gap-4
">
  {/* Contenu */}
</div>
```

### Breakpoints Personnalisés
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    screens: {
      'xs': '480px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
  },
}
```

### Composant Responsive
```tsx
export const ResponsiveCard: React.FC<CardProps> = ({ title, content }) => {
  return (
    <div className="
      p-4
      sm:p-6
      md:p-8
      bg-white
      dark:bg-gray-800
      rounded-lg
      shadow-md
      w-full
      sm:w-auto
    ">
      <h2 className="
        text-xl
        sm:text-2xl
        font-bold
        mb-2
        sm:mb-4
      ">
        {title}
      </h2>
      <p className="
        text-sm
        sm:text-base
        text-gray-600
        dark:text-gray-300
      ">
        {content}
      </p>
    </div>
  );
};
```
