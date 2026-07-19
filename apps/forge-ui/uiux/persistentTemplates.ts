import { ComponentNode } from '../types/ui-project';

export interface UserPersistedTemplate {
    id: string;
    name: string;
    nodes: ComponentNode[];
    timestamp: number;
}

// QODSTAKS RAG-BACKED CUSTOM TEMPLATES
// Tiger indexes and manages this file to ensure 100% fidelity persistence.
// TO ADD A TEMPLATE: Add a new object to the array below with the full nodes structure.
export const PERSISTED_TEMPLATES: UserPersistedTemplate[] = [];
