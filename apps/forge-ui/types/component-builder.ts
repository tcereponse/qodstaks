// types/component-builder.ts

export type RawLayoutJSON = any; // À spécialiser selon le moteur utilisé

export interface ComponentNode {
  id: string;
  type: string; // ex: 'ContainerLayout', 'ButtonBasic', etc.
  props: Record<string, any>;
  children?: ComponentNode[];
}

export interface ImportScreenOptions {
  file: File;
  screenName: string;
}

export interface ImportScreenResult {
  screenId: string;
  rootNodes: ComponentNode[];
}

export interface RegisterCompositeComponentOptions {
  name: string;
  nodes: ComponentNode[];
}
