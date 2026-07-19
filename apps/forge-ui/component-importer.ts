import { RawLayoutJSON, ComponentNode, ImportScreenOptions, ImportScreenResult, RegisterCompositeComponentOptions } from './types/component-builder';

// 1) abstraction du moteur image -> layout brut
export async function analyzeScreenshot(file: File): Promise<RawLayoutJSON> {
  // À remplacer par un appel API ou moteur ML plus tard
  // Ici, retourne un mock pour l'exemple
  return {
    type: 'container',
    children: [
      { type: 'card', children: [
        { type: 'header', text: 'Sign in' },
        { type: 'input', label: 'Email' },
        { type: 'input', label: 'Password' },
        { type: 'button', text: 'Login' }
      ]}
    ]
  };
}

// 2) mapping layout brut -> ComponentNode[]
export function mapRawLayoutToComponentTree(raw: RawLayoutJSON): ComponentNode[] {
  // Mapping simple pour l'exemple
  function mapNode(node: any): ComponentNode {
    const id = Math.random().toString(36).slice(2);
    const typeMap: Record<string, string> = {
      container: 'ContainerLayout',
      card: 'CardLayout',
      header: 'HeaderTypography',
      input: 'InputForm',
      button: 'ButtonBasic',
      text: 'TextTypography',
      image: 'ImageBlock',
    };
    return {
      id,
      type: typeMap[node.type] || node.type,
      props: { ...node },
      children: node.children ? node.children.map(mapNode) : undefined,
    };
  }
  return Array.isArray(raw.children) ? raw.children.map(mapNode) : [mapNode(raw)];
}

// 3) enregistrement dans le builder
export async function importScreenFromImage(options: ImportScreenOptions): Promise<ImportScreenResult> {
  const raw = await analyzeScreenshot(options.file);
  const rootNodes = mapRawLayoutToComponentTree(raw);
  const screenId = Math.random().toString(36).slice(2);
  // Ici, on pourrait enregistrer la screen dans un store global
  return { screenId, rootNodes };
}

const COMPOSITE_COMPONENT_REGISTRY: Record<string, { name: string; nodes: ComponentNode[] }> = {};

export function registerCompositeComponent(options: RegisterCompositeComponentOptions): string {
  const id = Math.random().toString(36).slice(2);
  COMPOSITE_COMPONENT_REGISTRY[id] = { name: options.name, nodes: options.nodes };
  return id;
}

export { COMPOSITE_COMPONENT_REGISTRY };
