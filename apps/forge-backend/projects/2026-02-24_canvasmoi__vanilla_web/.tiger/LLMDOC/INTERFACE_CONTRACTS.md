# Interface Contracts

## Canvas Component Interface
```typescript
interface CanvasComponent {
  type: string;
  props: Record<string, any>;
  styles: Record<string, string | number>;
  interactions: Array<{
    trigger: 'onClick' | 'onMount' | 'onHover' | 'onSubmit';
    binding: 'navigate' | 'openUrl' | 'updateStore' | 'showNotification' | 'openModal';
    target: string;
  }>;
}
```

## API Response Contract
```typescript
interface APIResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
  requestId: string;
}
```

## Event System Contract
```typescript
interface CanvasEvent {
  type: string;
  componentId: string;
  payload: any;
  timestamp: number;
}
```

## Pentagon Layer Contract
```typescript
interface PentagonModule {
  layer: 'Central' | 'Transmission' | 'Substation' | 'Microgrid' | 'EndUser';
  name: string;
  version: string;
  dependencies: string[];
}
```