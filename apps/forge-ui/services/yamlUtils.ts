import { SkillDefinition, SkillParamSchema } from '../types';

const serializeSchema = (schema: SkillParamSchema, indentLevel: number = 0, isListItem: boolean = false): string => {
  const indent = '  '.repeat(indentLevel);
  const prefix = isListItem ? '- ' : '';
  const contentIndent = isListItem ? '  '.repeat(indentLevel + 1) : indent; // Indent for properties after the dash

  let yaml = '';
  
  if (schema.name) {
    yaml += `${indent}${prefix}name: ${schema.name}\n`;
    if (schema.description) {
      // Escape quotes and handle multiline descriptions if necessary
      const desc = schema.description.replace(/"/g, '\\"');
      yaml += `${contentIndent}description: >\n${contentIndent}  ${desc}\n`;
    }
  } else if (isListItem && schema.type === 'object') {
     // Array of objects without names
     yaml += `${indent}${prefix}type: object\n`;
  }

  if (schema.type) yaml += `${contentIndent}type: ${schema.type}\n`;
  if (schema.required !== undefined) yaml += `${contentIndent}required: ${schema.required}\n`;
  if (schema.default !== undefined) yaml += `${contentIndent}default: ${schema.default}\n`;
  
  if (schema.enum && schema.enum.length > 0) {
    yaml += `${contentIndent}enum:\n`;
    schema.enum.forEach(val => {
      yaml += `${contentIndent}  - ${val}\n`;
    });
  }

  if (schema.properties) {
    yaml += `${contentIndent}properties:\n`;
    Object.entries(schema.properties).forEach(([key, prop]) => {
      // Properties are children, so +1 indent. They are objects, but not list items here.
      yaml += `${contentIndent}  ${key}:\n`;
      // Pass the prop definition, but treat it as the content of the key
      yaml += serializeSchema(prop, indentLevel + 2, false); 
    });
  }

  if (schema.items) {
    yaml += `${contentIndent}items:\n`;
    // If items is an object definition
    yaml += serializeSchema(schema.items, indentLevel + 2, false);
  }

  return yaml;
};

export const skillToYaml = (skill: SkillDefinition): string => {
  // Metadata handling
  let metadataBlock = '';
  if (skill.metadata.source_specs) {
    metadataBlock += `  source_specs:\n${skill.metadata.source_specs.map(s => `    - ${s}`).join('\n')}\n`;
  } else if (skill.metadata.source_spec) {
    metadataBlock += `  source_spec: "${skill.metadata.source_spec}"\n`;
  }
  
  if (skill.metadata.version) metadataBlock += `  version: ${skill.metadata.version}\n`;
  if (skill.metadata.domain) metadataBlock += `  domain: ${skill.metadata.domain}\n`;
  
  if (skill.metadata.engines_supported) {
    metadataBlock += `  engines_supported:\n${skill.metadata.engines_supported.map(e => `    - ${e}`).join('\n')}\n`;
  } else if (skill.metadata.engine) {
    metadataBlock += `  engine: "${skill.metadata.engine}"\n`;
  }
  metadataBlock += `  created_at: "${new Date().toISOString()}"`;

  // Inputs handling
  const inputsYaml = skill.inputs.length > 0 
    ? skill.inputs.map(input => serializeSchema(input, 1, true)).join('\n')
    : '  []';

  // Outputs handling
  const outputsYaml = skill.outputs.length > 0
    ? skill.outputs.map(output => serializeSchema(output, 1, true)).join('\n')
    : '  []';

  // Indent behavior and safety correctly for YAML block scalars
  const behaviorBlock = skill.behavior.split('\n').map(l => `  ${l}`).join('\n');
  const safetyBlock = skill.safety_guidelines.split('\n').map(l => `  ${l}`).join('\n');

  const descriptionClean = skill.description.replace(/"/g, '\\"');

  return `name: ${skill.name}
description: >
  ${descriptionClean}
metadata:
${metadataBlock}
inputs:
${inputsYaml}
outputs:
${outputsYaml}
behavior: |
${behaviorBlock}
safety_guidelines: |
${safetyBlock}
`;
};