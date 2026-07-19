# Prérequis

## Environnement de Développement

### Obligatoire
- **Node.js** : Version 16 ou supérieure
- **npm** : Version 7 ou supérieure (ou yarn/pnpm)
- **Navigateur moderne** : Chrome, Firefox, Safari, Edge

### Recommandé
- **VS Code** : Éditeur recommandé avec extensions TypeScript
- **Git** : Pour le contrôle de version
- **Chrome DevTools** : Pour le debugging

## Extensions VS Code Recommandées

```json
{
  "recommendations": [
    "bradlc.vscode-tailwindcss",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-typescript-next",
    "ms-vscode.vscode-eslint",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense"
  ]
}
```

## Configuration du Système

### Variables d'Environnement
```bash
# Optionnel : Configuration du port de développement
VITE_PORT=3000

# Optionnel : URL de l'API backend
VITE_API_URL=http://localhost:8000/api
```

### Performance
- **RAM** : Minimum 4GB (8GB recommandé)
- **Espace disque** : 500MB minimum pour node_modules
- **Processeur** : Pas de restriction particulière
