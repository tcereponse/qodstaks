# Data Schema

## Entity Relationship Diagram
```mermaid
erDiagram
    CANVAS_PROJECT ||--o{ CANVAS_COMPONENT : contains
    CANVAS_PROJECT {
        string id PK
        string name
        json configuration
        timestamp created_at
        timestamp updated_at
    }
    CANVAS_COMPONENT {
        string id PK
        string project_id FK
        string type
        json props
        json styles
        json interactions
        integer zIndex
    }
    USER_SESSION ||--o{ USER_INTERACTION : logs
    USER_SESSION {
        string session_id PK
        string user_id FK
        timestamp started_at
        timestamp last_active
    }
    USER_INTERACTION {
        string id PK
        string session_id FK
        string component_id
        string action_type
        json metadata
        timestamp occurred_at
    }
```

## TypeScript Interfaces
```typescript
interface CanvasProjectSchema {
  id: string;
  name: string;
  configuration: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

interface CanvasComponentSchema {
  id: string;
  project_id: string;
  type: string;
  props: Record<string, unknown>;
  styles: Record<string, unknown>;
  interactions: Record<string, unknown>;
  zIndex: number;
}
```