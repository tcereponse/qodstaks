export interface CanvasComponent {
  id: string;
  type: string;
  props: Record<string, unknown>;
  styles: Record<string, string | number>;
  interactions: Array<{
    trigger: 'onClick' | 'onMount' | 'onHover' | 'onSubmit';
    binding: 'navigate' | 'openUrl' | 'updateStore' | 'showNotification' | 'openModal';
    target: string;
  }>;
}

export interface CanvasProject {
  id: string;
  name: string;
  configuration: Record<string, unknown>;
  components: CanvasComponent[];
  createdAt: string;
  updatedAt: string;
}

export interface APIResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
  requestId: string;
}

export interface CanvasEvent {
  type: string;
  componentId: string;
  payload: unknown;
  timestamp: number;
}

export type PentagonLayer = 'Central' | 'Transmission' | 'Substation' | 'Microgrid' | 'EndUser';

export interface PentagonConfig {
  layer: PentagonLayer;
  enabled: boolean;
  modules: string[];
}