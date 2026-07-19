export interface CanvasNode {
  id: string;
  type: 'button' | 'text' | 'container' | 'image';
  content: string;
  style: React.CSSProperties;
  className?: string;
  children?: CanvasNode[];
  interactions?: {
    onClick?: {
      action: 'openUrl' | 'navigate' | 'showNotification';
      payload: string;
    };
    onMount?: { action: 'animate'; payload: string };
  };
}

export const initialCanvasData: CanvasNode[] = [
  {
    id: 'root-container',
    type: 'container',
    content: '',