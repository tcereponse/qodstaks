# Architecture Système

## Vue d'Ensemble

L'architecture suit le pattern **Component-Based Architecture** avec une séparation claire des responsabilités.

## Diagramme de l'Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                     │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │    Pages    │  │ Components  │  │    Hooks    │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │  Services   │  │    Utils    │  │    Types    │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
├─────────────────────────────────────────────────────────┤
│                 State Management                        │
│              (Zustand / React State)                    │
└─────────────────────────────────────────────────────────┘
```

## Principes de Conception

### 1. Separation of Concerns
- **Présentation** : Composants UI purs
- **Logique** : Hooks personnalisés
- **État** : Gestionnaires d'état centralisés
- **Services** : Communication externe

### 2. Composition over Inheritance
- Composants réutilisables et composables
- Higher-Order Components évités
- Render props remplacés par hooks

### 3. Unidirectional Data Flow
- État descendant via props
- Événements remontants via callbacks
- État global géré centralement

## Patterns Architecturaux

### Container/Presentational Pattern
```typescript
// Container (logique)
export const TodoContainer: React.FC = () => {
  const { todos, addTodo, toggleTodo } = useTodos();
  
  return (
    <TodoList 
      todos={todos}
      onAdd={addTodo}
      onToggle={toggleTodo}
    />
  );
};

// Presentational (UI)
interface TodoListProps {
  todos: Todo[];
  onAdd: (todo: string) => void;
  onToggle: (id: string) => void;
}

export const TodoList: React.FC<TodoListProps> = ({ todos, onAdd, onToggle }) => {
  // Rendu UI pur
};
```

### Custom Hooks Pattern
```typescript
export const useTodos = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  
  const addTodo = useCallback((text: string) => {
    // Logique d'ajout
  }, []);
  
  const toggleTodo = useCallback((id: string) => {
    // Logique de toggle
  }, []);
  
  return { todos, addTodo, toggleTodo };
};
```
