export enum SpecType {
  BLUEPRINT = 'BLUEPRINT',
  IMPLEMENTATION_PLAN = 'IMPLEMENTATION_PLAN',
  DEV_GUIDE = 'DEV_GUIDE',
  AUDIT_PROMPT = 'AUDIT_PROMPT',
  OTHER = 'OTHER'
}

export interface SpecDocument {
  id: string;
  filename: string;
  type: SpecType;
  content: string;
}

export enum TargetRuntime {
  GEMINI = 'Gemini',
  CLAUDE = 'Claude',
  OPENAI = 'OpenAI'
}

export interface StackDefinition {
  id: string;
  label: string;
  icon: string;
  desc: string;
  category: string;
  simpleArch?: string;
  complexArch?: string;
}

export enum TargetEngine {
  PHASER_2D = 'Phaser 2D',
  THREE_3D = 'Three.js 3D',
  REACT_DOM = 'React DOM',
  DYNAMIC = 'Dynamic' // Pour supporter les stacks du JSON
}

// Enhanced Schema for Inputs/Outputs to support JSON-Schema like definitions
export interface SkillParamSchema {
  name?: string; // Optional because items/properties might not have names in the list context
  description?: string;
  type?: string; // string, number, boolean, object, array, etc.
  default?: any;
  required?: boolean;
  enum?: string[];
  properties?: Record<string, SkillParamSchema>; // For type: object
  items?: SkillParamSchema; // For type: array
}

export interface SkillDefinition {
  name: string;
  description: string;
  metadata: {
    source_spec?: string;
    source_specs?: string[]; // Support for orchestrators using multiple specs
    version?: string;
    domain?: string;
    engine?: TargetEngine | string;
    engines_supported?: string[];
  };
  inputs: SkillParamSchema[];
  outputs: SkillParamSchema[];
  behavior: string;
  safety_guidelines: string;
}

export interface ConversionConfig {
  projectName: string;
  targetEngine: string;
  isComplex: boolean;
  mode?: 'forge' | 'factory' | 'retrofit';
}

export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: FileNode[];
  size?: number;
}

export interface ProjectStructure {
  name: string;
  files: Record<string, string>; // path -> content
}

export interface ConversionResult {
  zipBlob?: Blob;
  structure: ProjectStructure;
  agentPrompt: string;
  projectPath?: string;
}

export interface LogEntry {
  text: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
}