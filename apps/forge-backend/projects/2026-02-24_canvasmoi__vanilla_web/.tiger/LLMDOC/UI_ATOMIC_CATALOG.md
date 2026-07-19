# UI Atomic Catalog

## Design Tokens
```css
:root {
  --color-primary: #0f172a;
  --color-secondary: rgba(255, 255, 255, 0.1);
  --color-text: #e2e8f0;
  --glass-blur: blur(10px);
  --shadow-default: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

/* Glassmorphism Base */
.glass-effect {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), #0f172a);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
```

## Component Mapping
| Canvas Type | NextUI Component | Motion Props |
|-------------|------------------|--------------|
| Button      | `<Button>`       | whileHover, whileTap |
| Card        | `<Card>`         | layout, animate |
| Modal       | `<Modal>`        | initial, animate, exit |
| Input       | `<Input>`        | whileFocus |
| Select      | `<Select>`       | layoutId |

## Animation Presets
```typescript
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

const scaleIn = {
  initial: { scale: 0.9, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.9, opacity: 0 }
};
```