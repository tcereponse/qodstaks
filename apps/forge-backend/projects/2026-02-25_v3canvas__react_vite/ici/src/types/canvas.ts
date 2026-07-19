export interface CanvasComponent {
  type: string;
  props: Record<string, any>;
  styles: Record<string, any>;
  interactions?: Array<{
    trigger: string;
    binding: string;
    target: string;
    payload?: any;
  }>;
}
