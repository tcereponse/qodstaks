// types.ts
export interface ComponentNode {
  id: string;
  name: string;
  type: 'page' | 'section' | 'group' | 'text' | 'image' | 'button' | 'nav';
  icon: string;
  children?: ComponentNode[];
  expanded?: boolean;
  selected?: boolean;
}

export interface Template {
  id: string;
  name: string;
  thumbnail: string;
  category: string;
}

export interface Asset {
  id: string;
  name: string;
  type: 'image' | 'icon' | 'component';
  preview: string;
}

export interface InspectorState {
  section: string;
  typography: {
    fontFamily: string;
    weight: string;
    size: number;
    lineHeight: number;
    color: string;
    lightColor: string;
  };
  layout: {
    padding: number;
    margin: number;
    alignment: string;
    width: string;
  };
  background: {
    type: 'solid' | 'gradient';
    color1: string;
    color2: string;
  };
  effects: {
    shadow: string;
    glassmorphism: boolean;
  };
}

export interface DragState {
  isDragging: boolean;
  componentId: string | null;
  x: number;
  y: number;
}
