# DATA_SCHEMA.md - Source de Vérité des Données

## 1. Entités Core
### Project
```typescript
interface Project {
  id: string;
  name: string;
  status: 'active' | 'archived' | 'template';
  path: string;
  lastModified: Date;
}
```

### Skill
```typescript
interface Skill {
  id: string;
  name: string;
  description: string;
  type: 'mcp' | 'system' | 'web';
  config: any;
}
```

## 2. Stockage
- **Base de données** : SQLite via Prisma.
- **Cache** : Memory history (max 50 messages) dans `gateway`.
- **Persistance Mobile** : `AsyncStorage` + `Expo SecureStore` pour les secrets.
