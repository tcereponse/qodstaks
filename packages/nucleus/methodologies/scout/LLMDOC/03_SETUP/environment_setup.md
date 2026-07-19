# Configuration de l'Environnement

## Initialisation du Projet

### 1. Création du Projet Vite
```bash
npm create vite@latest mon-projet -- --template react-ts
cd mon-projet
```

### 2. Installation des Dépendances de Base
```bash
npm install
```

### 3. Installation des Dépendances Additionnelles
```bash
# Routing
npm install react-router-dom
npm install -D @types/react-router-dom

# State Management
npm install zustand

# Styling
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Utilities
npm install clsx
npm install date-fns
```

### 4. Outils de Développement
```bash
# Testing
npm install -D vitest @testing-library/react @testing-library/jest-dom
npm install -D @testing-library/user-event

# Linting et Formatting
npm install -D eslint-config-prettier
npm install -D @typescript-eslint/eslint-plugin
npm install -D @typescript-eslint/parser

# Icons (optionnel)
npm install lucide-react
```

## Configuration des Scripts

### package.json
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "lint": "eslint src --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint src --ext ts,tsx --fix",
    "format": "prettier --write src/**/*.{ts,tsx,css,md}"
  }
}
```

## Variables d'Environnement

### .env.local
```bash
# Port de développement
VITE_PORT=3000

# URL de l'API (si applicable)
VITE_API_URL=http://localhost:8000/api

# Mode de développement
VITE_MODE=development

# Clés API (exemple)
VITE_API_KEY=your-api-key-here
```

### .env.example
```bash
# Copie de .env.local pour la documentation
VITE_PORT=3000
VITE_API_URL=http://localhost:8000/api
VITE_MODE=development
VITE_API_KEY=your-api-key-here
```

## Gitignore

### .gitignore
```
# Dependencies
node_modules/

# Build output
dist/
build/

# Environment variables
.env.local
.env.development.local
.env.test.local
.env.production.local

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Testing
coverage/

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
```
