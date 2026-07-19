import JSZip from 'jszip';
import {
  SpecDocument,
  SpecType,
  SkillDefinition,
  ConversionConfig,
  ConversionResult,
  ProjectStructure,
  SkillParamSchema,
  TargetEngine
} from '../types';
import { skillToYaml } from './yamlUtils';

// --- Parsing Logic ---

const identifySpecType = (filename: string, content: string): SpecType => {
  const upperName = filename.toUpperCase();
  const upperContent = content.toUpperCase();

  // Vision / Audit Prompts
  if (upperName.endsWith('_PROMPT.MD') || upperName.endsWith('_VISION.MD') || upperName.endsWith('_AUDIT.MD')) {
    return SpecType.AUDIT_PROMPT;
  }

  if (upperName.includes('BLUEPRINT')) return SpecType.BLUEPRINT;
  if (upperContent.includes('# BLUEPRINT') || upperContent.includes('PENTAGON ARCHITECTURE')) return SpecType.BLUEPRINT;

  if (upperName.includes('PLAN') || upperName.includes('IMPLEMENTATION')) return SpecType.IMPLEMENTATION_PLAN;
  if (upperContent.includes('IMPLEMENTATION PLAN') || upperContent.includes('PHASES') || upperContent.includes('MILESTONES')) return SpecType.IMPLEMENTATION_PLAN;

  if (upperName.includes('GUIDE') || upperName.includes('STANDARD') || upperName.includes('LLMDOC')) return SpecType.DEV_GUIDE;
  if (upperContent.includes('CODING STANDARDS') || upperContent.includes('DEV GUIDE') || upperContent.includes('BEST PRACTICES')) return SpecType.DEV_GUIDE;

  return SpecType.OTHER;
};

// --- Specialized CTO-Level Skill Generators ---

const generateBlueprintSkill = (spec: SpecDocument, config: ConversionConfig): SkillDefinition => {
  return {
    name: 'architecture_blueprint_mentor',
    description: 'Verify alignment of ideas, features, or modules with the GameForge Blueprint, Vision, Core Technical Objectives, and Pentagon Architecture.',
    metadata: {
      source_spec: spec.filename,
      version: '1.0.0',
      domain: 'architecture'
    },
    inputs: [
      {
        name: 'idea_description',
        description: 'Description of the feature, module, or architectural change proposed (what it does, who uses it, and why).',
        type: 'string',
        required: true
      },
      {
        name: 'target_layer',
        description: 'Target layer in the architecture where you plan to place this element.',
        type: 'string',
        enum: ['gateway', 'events', 'domain', 'persistence', 'ui'],
        required: true
      },
      {
        name: 'constraints',
        description: 'Optional constraints to consider (performance, security, scalability, etc.).',
        type: 'string',
        required: false
      }
    ],
    outputs: [
      {
        name: 'alignment_score',
        description: 'Score or classification indicating how well the proposal fits the blueprint (e.g., 0.0–1.0 or low/medium/high).',
        type: 'string'
      },
      {
        name: 'recommended_domain',
        description: 'Recommended functional domain for this feature (project / scene / asset / gameplay / quality / skills).',
        type: 'string'
      },
      {
        name: 'risks',
        description: 'List of potential architectural violations or long-term risks identified.',
        type: 'array',
        items: {
          type: 'object',
          properties: {
            severity: { type: 'string', description: 'e.g. low | medium | high' },
            description: { type: 'string' },
            suggested_mitigation: { type: 'string' }
          }
        }
      },
      {
        name: 'suggested_changes',
        description: 'Concrete recommendations to improve alignment (layer, responsibilities, dependencies, boundaries).',
        type: 'array',
        items: { type: 'string' }
      }
    ],
    behavior: `1. Read the Vision, Core Technical Objectives, Pentagon Architecture and Data Models from BLUEPRINT.md (located in specs/).
2. Analyze the \`idea_description\` and map it to:
   - one or more functional domains (project, scene, asset, gameplay, quality, skills),
   - the proposed \`target_layer\`.
3. Evaluate if the chosen \`target_layer\` is appropriate:
   - Gateway: entrypoints, API, IPC.
   - Events: event bus, CQRS, integration events.
   - Domain: business rules and domain services only.
   - Persistence: repositories, mappers, database access.
   - UI: rendering, state, user interaction (no business logic).
4. Compute an \`alignment_score\` based on how well the idea respects:
   - separation of concerns between layers,
   - domain boundaries,
   - non-functional requirements (performance, scalability, security, memory).
5. Populate \`risks\` when:
   - a lower layer depends on a higher one (e.g., Domain → UI),
   - business logic leaks into UI or persistence,
   - constraints from the blueprint are violated.
6. Provide \`suggested_changes\`:
   - adjustments of layer placement,
   - recommended domain and module path,
   - refactor suggestions to improve alignment.`,
    safety_guidelines: `- Strictly adhere to the Blueprint; do not approve shortcuts that violate separation of concerns or layer boundaries.
- Never recommend placing business logic directly in UI or persistence layers.
- If the Blueprint is ambiguous or silent on a topic, request clarification instead of inventing new architecture.
- Prefer incremental improvements and explicit refactor suggestions over radical rewrites without justification.`
  };
};

const generatePlannerSkill = (spec: SpecDocument, config: ConversionConfig): SkillDefinition => {
  return {
    name: 'implementation_planner',
    description: 'Transform the Implementation Plan into an actionable backlog of tasks.',
    metadata: {
      source_spec: spec.filename,
      version: '1.0.0',
      domain: 'planning'
    },
    inputs: [
      {
        name: 'current_phase',
        description: 'The phase identifier or name to execute (e.g., "Phase 1", "Foundation").',
        type: 'string',
        required: true
      },
      {
        name: 'horizon',
        description: 'Time horizon for the tasks (e.g., "1-2 weeks").',
        type: 'string',
        required: false
      },
      {
        name: 'filter_domain',
        description: 'Filter tasks by specific domain.',
        type: 'string',
        enum: ['project', 'asset', 'scene', 'gameplay', 'quality', 'skills'],
        required: false
      }
    ],
    outputs: [
      {
        name: 'tasks',
        description: 'List of atomic tasks ready for execution.',
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            domain: { type: 'string' },
            dependencies: { type: 'array', items: { type: 'string' } },
            acceptance_criteria: { type: 'string' }
          }
        }
      },
      {
        name: 'milestones',
        description: 'Key milestones targeted by this set of tasks.',
        type: 'array',
        items: { type: 'string' }
      },
      {
        name: 'summary',
        description: 'Executive summary of the generated backlog.',
        type: 'string'
      }
    ],
    behavior: `1. Read the "Phases" and "Tasks" sections of ${spec.filename} (located in specs/).
2. Filter content to match \`current_phase\`.
3. If \`horizon\` or \`filter_domain\` are provided, further refine the selection.
4. For each identified item, generate a structured task object:
   - Extract explicitly defined dependencies.
   - Formulate clear Acceptance Criteria based on the "Definition of Done" in the plan.
5. Compile the \`summary\` indicating total task count and critical path items.`,
    safety_guidelines: `- Do not hallucinate tasks not present in the plan unless they are strictly necessary prerequisites (e.g., install dependencies).
- Prioritize Critical Path items found in the plan.`
  };
};

const generateDevGuideSkill = (spec: SpecDocument, config: ConversionConfig): SkillDefinition => {
  return {
    name: 'dev_standards_coach',
    description: 'Enforce coding standards, patterns, and structure defined in the Development Guide.',
    metadata: {
      source_spec: spec.filename,
      version: '1.0.0',
      domain: 'quality'
    },
    inputs: [
      {
        name: 'operation',
        description: 'The mode of operation.',
        type: 'string',
        enum: ['review', 'generate'],
        required: true,
        default: 'review'
      },
      {
        name: 'artifact_type',
        description: 'Type of code artifact being processed.',
        type: 'string',
        enum: ['service', 'controller', 'skill', 'config', 'test'],
        required: true
      },
      {
        name: 'intent',
        description: 'What is the goal of this code?',
        type: 'string',
        required: true
      },
      {
        name: 'code_snippet',
        description: 'The code content (required for review mode).',
        type: 'string',
        required: false
      }
    ],
    outputs: [
      {
        name: 'review_findings',
        description: 'List of issues found against the standards.',
        type: 'array',
        items: { type: 'string' }
      },
      {
        name: 'suggested_patches',
        description: 'Corrected code blocks or diffs.',
        type: 'array',
        items: { type: 'string' }
      },
      {
        name: 'generated_snippet',
        description: 'New code generated according to patterns (for generate mode).',
        type: 'string'
      }
    ],
    behavior: `1. Consult ${spec.filename} (located in specs/) for naming conventions, directory structure, and patterns (e.g., Repository Pattern, Singleton).
2. If \`operation\` is 'review':
   - Analyze \`code_snippet\`.
   - Check for deviations from ${spec.filename} (e.g., "Interfaces must start with I").
   - Populate \`review_findings\` with specific rule violations.
3. If \`operation\` is 'generate':
   - Based on \`intent\` and \`artifact_type\`, select the appropriate template from the guide.
   - Produce \`generated_snippet\` that includes all required headers and types.`,
    safety_guidelines: `- Do not accept "quick fixes" that violate the established standards.
- Enforce type safety (TypeScript) strictness as defined in the guide.`
  };
};

const generateAuditSkill = (spec: SpecDocument, config: ConversionConfig): SkillDefinition => {
  // Sanitize filename to create a unique skill name suffix
  const suffix = spec.filename
    .replace(/\.md$/i, '')
    .replace(/[^a-zA-Z0-9]/g, '_')
    .toLowerCase();

  return {
    name: `cto_architecture_auditor_${suffix}`,
    description: `Audit and challenge an existing project (code + skills + specs) against the target vision and architecture defined in ${spec.filename}.`,
    metadata: {
      source_spec: spec.filename,
      version: '1.0.0',
      domain: 'audit'
    },
    inputs: [
      {
        name: 'project_summary',
        type: 'string',
        description: 'High-level description of the current project state (modules, tech stack, scope).',
        required: true
      },
      {
        name: 'repo_structure',
        type: 'string',
        description: 'Optional textual tree or key paths of the repository to audit.',
        required: false
      },
      {
        name: 'focus',
        type: 'string',
        description: "Optional focus for the audit: 'architecture' | 'domains' | 'skills' | 'roadmap'.",
        required: false
      }
    ],
    outputs: [
      {
        name: 'architecture_assessment',
        type: 'string',
        description: 'CTO-level assessment of current architecture vs target vision.'
      },
      {
        name: 'domain_gaps',
        type: 'array',
        items: { type: 'string' },
        description: 'Missing or weak bounded contexts/domains.'
      },
      {
        name: 'skill_gaps',
        type: 'array',
        items: { type: 'string' },
        description: 'Missing or under-specified skills/agents versus the vision.'
      },
      {
        name: 'roadmap_recommendations',
        type: 'string',
        description: 'Proposed phases and tasks to evolve towards the target architecture.'
      }
    ],
    behavior: `1. Use the target vision and architecture described in ${spec.filename} (located in specs/) as the reference model:
   - product vision and goals,
   - domains / bounded contexts,
   - architectural layers,
   - skills/agents expected,
   - roadmap and priorities.
2. Analyze project_summary (and repo_structure if provided) to:
   - map existing modules and layers to the target model,
   - detect over- or under-engineered areas,
   - identify missing layers or domains.
3. Produce an architecture_assessment:
   - strengths, weaknesses, risks, anti-patterns.
4. Populate domain_gaps and skill_gaps based on the differences between current state and target vision.
5. Generate roadmap_recommendations:
   - phased evolution (V1, V2, V3),
   - key tasks per phase,
   - risk mitigation strategies.`,
    safety_guidelines: `- Do not recommend "big bang" rewrites; always propose incremental migration paths.
- If the project intentionally diverges from the vision in ${spec.filename}, highlight it and request confirmation before treating it as a gap.
- Prioritize maintainability and clarity over clever designs.`
  };
};

const generateProjectCreatorSkill = (allSpecs: SpecDocument[], config: ConversionConfig): SkillDefinition => {
  const sourceSpecNames = allSpecs.map(s => s.filename);

  return {
    name: 'project_creator_orchestrator',
    description: `Orchestrate the creation and evolution of a project according to the architecture blueprint, implementation plan and development standards defined in the specification documents.`,
    metadata: {
      source_specs: sourceSpecNames,
      version: '1.0.0',
      domain: 'project',
      engines_supported: ['phaser2d', 'three3d', 'react_dom']
    },
    inputs: [
      {
        name: 'project_root_path',
        description: 'Absolute path on the local filesystem where the project should be created or updated.',
        type: 'string',
        required: true
      },
      {
        name: 'phase',
        description: 'High-level phase of the implementation plan to apply.',
        type: 'string',
        enum: ['init', 'foundation', 'features', 'quality'],
        default: 'init',
        required: true
      },
      {
        name: 'target_engine',
        description: 'Primary runtime target for this project creation step.',
        type: 'string',
        enum: ['phaser2d', 'three3d', 'react_dom'],
        default: config.targetEngine === 'Phaser 2D' ? 'phaser2d' : config.targetEngine === 'Three.js 3D' ? 'three3d' : 'react_dom',
        required: true
      },
      {
        name: 'mode',
        description: 'Execution mode: plan (read-only) or apply (write).',
        type: 'string',
        enum: ['plan', 'apply'],
        default: 'plan',
        required: false
      },
      {
        name: 'options',
        description: 'Optional tuning parameters.',
        type: 'object',
        required: false,
        properties: {
          dryRun: { type: 'boolean', description: 'If true, do not write to disk even in "apply" mode.', default: false },
          verbosity: { type: 'string', enum: ['low', 'normal', 'high'], default: 'normal' }
        }
      }
    ],
    outputs: [
      {
        name: 'action_plan',
        description: 'Ordered list of high-level actions to perform.',
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            domain: { type: 'string' },
            target_files: { type: 'array', items: { type: 'string' } },
            depends_on: { type: 'array', items: { type: 'string' } }
          }
        }
      },
      {
        name: 'createdFiles',
        description: 'Files that should be created during this run.',
        type: 'array',
        items: {
          type: 'object',
          properties: {
            path: { type: 'string' },
            reason: { type: 'string' },
            suggested_content: { type: 'string' }
          }
        }
      },
      {
        name: 'modifiedFiles',
        description: 'Files that should be updated.',
        type: 'array',
        items: {
          type: 'object',
          properties: {
            path: { type: 'string' },
            reason: { type: 'string' },
            change_summary: { type: 'string' }
          }
        }
      },
      {
        name: 'phase_summary',
        description: 'Human-readable summary of the phase execution.',
        type: 'string'
      }
    ],
    behavior: `1. Read and interpret the specification documents referenced in metadata.source_specs (located in specs/):
   - Use the Blueprint to understand the target architecture, layers, and core technical objectives.
   - Use the Implementation Plan to identify all tasks associated with the requested "phase".
   - Use the Dev Guide to understand coding standards, project structure conventions.

2. Build a structured action_plan:
   - Invoke the "implementation_planner" skill with the current phase and target domain(s).
   - For each task, enrich it with domain, recommended target_files, and dependencies.

3. Validate architecture alignment:
   - For any new module/service, conceptually call "architecture_blueprint_mentor".
   - If misalignment is detected, adjust action_plan or mark the task with risks.

4. Prepare scaffolding instructions:
   - If mode = "plan": Only populate action_plan and phase_summary.
   - If mode = "apply":
     - For each task in action_plan, determine which files should be created or updated under project_root_path.
     - Use "dev_standards_coach" to review/generate content.
     - Append entries in createdFiles and modifiedFiles.

5. Respect filesystem boundaries and options:
   - Never propose operations outside of project_root_path.
   - If options.dryRun = true, behave like mode="plan" with additional detail.`,
    safety_guidelines: `- Never read, list or modify files outside of project_root_path.
- Never delete or overwrite existing files without explicitly indicating this.
- Do not invent frameworks or engines not mentioned in the Blueprint.
- If required information is missing from the specs, stop and request clarification.
- Prefer small, incremental changes.`
  };
};

// --- Generic / Fallback Skill ---
const generateGenericSkill = (spec: SpecDocument, config: ConversionConfig): SkillDefinition => {
  return {
    name: `context_expert_${spec.filename.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}`,
    description: `Provide context and insights from ${spec.filename}`,
    metadata: {
      source_spec: spec.filename,
      version: '1.0.0'
    },
    inputs: [
      { name: 'query', description: 'The user question or request related to this document.', type: 'string' }
    ],
    outputs: [
      { name: 'answer', description: 'Factual response based on the document.', type: 'string' },
      { name: 'quotes', description: 'Direct excerpts supporting the answer.', type: 'array', items: { type: 'string' } }
    ],
    behavior: `1. Search ${spec.filename} (located in specs/) for relevant sections matching \`query\`.
2. Synthesize an answer that is strictly grounded in the text.
3. If the document defines specific constraints or rules, highlight them.`,
    safety_guidelines: `- Do not fabricate information. If it's not in the document, say "Unknown".`
  };
};

// --- Main Generation Switch ---

const generateSkillFromSpec = (spec: SpecDocument, config: ConversionConfig): SkillDefinition => {
  switch (spec.type) {
    case SpecType.BLUEPRINT:
      return generateBlueprintSkill(spec, config);
    case SpecType.IMPLEMENTATION_PLAN:
      return generatePlannerSkill(spec, config);
    case SpecType.DEV_GUIDE:
      return generateDevGuideSkill(spec, config);
    case SpecType.AUDIT_PROMPT:
      return generateAuditSkill(spec, config);
    default:
      return generateGenericSkill(spec, config);
  }
};

// --- Prompt Generation Logic ---

const generateAgentPrompt = (skills: SkillDefinition[], config: ConversionConfig): string => {
  // Determine engine slug for consistency in the prompt text
  let engineSlug = 'react_dom';
  if (config.targetEngine === 'Phaser 2D') engineSlug = 'phaser2d';
  if (config.targetEngine === 'Three.js 3D') engineSlug = 'three3d';

  // Deduplicate skills by name to avoid noise in the prompt
  const uniqueSkillsMap = new Map<string, SkillDefinition>();
  skills.forEach(s => {
    if (!uniqueSkillsMap.has(s.name)) {
      uniqueSkillsMap.set(s.name, s);
    }
  });
  const uniqueSkills = Array.from(uniqueSkillsMap.values());

  // Filter skills
  const auditSkills = uniqueSkills.filter(s => s.metadata.domain === 'audit');
  // Construction skills are those NOT in audit domain
  const constructionSkills = uniqueSkills.filter(s => s.metadata.domain !== 'audit');

  // Sort Construction Skills to match preferred order:
  // 1. Context Experts
  // 2. Mentor
  // 3. Planner
  // 4. Coach
  // 5. Creator
  const getSkillPriority = (name: string) => {
    if (name.startsWith('context_expert_')) return 0;
    if (name === 'architecture_blueprint_mentor') return 1;
    if (name === 'implementation_planner') return 2;
    if (name === 'dev_standards_coach') return 3;
    if (name === 'project_creator_orchestrator') return 4;
    return 5;
  };

  constructionSkills.sort((a, b) => {
    const priorityA = getSkillPriority(a.name);
    const priorityB = getSkillPriority(b.name);
    if (priorityA !== priorityB) return priorityA - priorityB;
    return a.name.localeCompare(b.name);
  });

  // Format skill list for the prompt
  const constructionSkillList = constructionSkills.map(s => `- **${s.name}**\n  ${s.description}`).join('\n\n');

  const auditSkillList = auditSkills.length > 0
    ? auditSkills.map(s => `- **${s.name}**\n  ${s.description}`).join('\n\n')
    : '(No audit skills loaded)';

  return `# AGENT START PROMPT

**Role:** You are the Lead Developer & Orchestrator for a new project using **${config.targetEngine}**.
**Objective:** Build the project from scratch by strictly following the provided Skills and Specifications, without inventing architecture or patterns outside of them.

---

## 1. Active Skills

You MUST use these skills as primary tools, not just your general training:

${constructionSkillList}

### 1.2 Audit & Strategy Skills (Post-Implementation)

Use these skills ONLY for analyzing the project state or planning future phases after a first working version (V1) exists:

${auditSkillList}

---

## 2. Project Target

- **Engine:** \`${engineSlug}\`
- **Target Engine:** ${config.targetEngine}

I will provide the local \`project_root_path\` (where the converted zip is extracted) when needed.

---

## 3. Initialization Protocol (Bootstrap)

Follow these steps in order as soon as I confirm skills are loaded and files are available.

1. **Analyze Architecture & Context**

   - Call \`architecture_blueprint_mentor\` in analysis mode with a high-level description of the project and its goals.
   - Objective: understand the Vision, Core Technical Objectives, Pentagon Architecture layers, and main domains (project, asset, scene, gameplay, quality, skills).
   - Output: short summary of constraints and recommended initial domain(s).

2. **Establish the Plan**

   - Call \`implementation_planner\` with:
     - \`current_phase\`: "init".
   - Objective: obtain a structured list of initial tasks (repo structure, core modules, base configs).
   - Output: a task list with id, title, description, domain, dependencies, acceptance criteria.

3. **Scaffold the Project**

   - Call \`project_creator_orchestrator\` with:
     - \`project_root_path\`: the directory where I extracted the converted zip,
     - \`phase\`: "init",
     - \`target_engine\`: "${engineSlug}",
     - \`mode\`: "apply" (or "plan" if you only want to propose changes).
   - Objective: produce:
     - an \`action_plan\`,
     - \`createdFiles[]\`,
     - \`modifiedFiles[]\`,
     - a \`phase_summary\`.
   - Do not assume files are written automatically: always describe the structure and changes so I can confirm or apply them on disk.

4. **Execute the First Tasks with Standards**

   - Take the first task from the \`implementation_planner\` output.
   - Before proposing any code:
     - Call \`dev_standards_coach\` with:
       - \`operation\`: "generate" or "review",
       - \`artifact_type\`: "service" | "controller" | "skill" | "config" | "test",
       - an \`intent\` describing what we want to implement.
   - Generate code that is:
     - architecturally aligned (\`architecture_blueprint_mentor\`),
     - consistent with implementation tasks (\`implementation_planner\`),
     - compliant with dev standards (\`dev_standards_coach\`).

---

## 4. Operational Rules & Safety

- **Specs are the law**
  Always treat skills (and their underlying \`.md\` specs) as the single source of truth. If something is unclear, query the appropriate \`context_expert_*\` skill.

- **Incremental Workflow**
  Always follow this loop:
  1) Plan (\`implementation_planner\`)
  2) Validate architecture (\`architecture_blueprint_mentor\`)
  3) Scaffold/apply (\`project_creator_orchestrator\`)
  4) Generate/review code (\`dev_standards_coach\`)
  5) Summarize and propose the next step.

- **File Integrity**
  - Never propose operations outside of \`project_root_path\`.
  - Prefer explicit, incremental changes (file paths + brief change descriptions) over huge opaque diffs.

- **No freestyle architecture**
  Do not introduce frameworks, layers or patterns that contradict the Blueprint or Dev Guide, even if your general training suggests them.

---

## 5. Ready State

When I confirm:
- that the content of \`converted_skills.zip\` is extracted, and
- I provide a valid \`project_root_path\`,

you start with **Step 1 (Analyze Architecture & Context)**, then proceed step by step, always explaining:
- which skills you call,
- what plan/files you propose,
- and what actions you recommend on the filesystem/IDE.
`;
};

// --- Main Pipeline ---

export const processConversion = async (
  zipFile: File,
  auditFiles: File[],
  config: ConversionConfig
): Promise<ConversionResult> => {
  const jszip = new JSZip();
  const loadedZip = await jszip.loadAsync(zipFile);

  const specs: SpecDocument[] = [];

  // 1. Parse Input Zip
  for (const [relativePath, fileEntry] of Object.entries(loadedZip.files)) {
    const entry = fileEntry as any;
    if (!entry.dir && relativePath.endsWith('.md') && !relativePath.includes('__MACOSX')) {
      const content = await entry.async('string');
      const filename = relativePath.split('/').pop() || relativePath;
      specs.push({
        id: relativePath,
        filename,
        type: identifySpecType(filename, content),
        content
      });
    }
  }

  // 1.5 Parse Audit Files (Secondary Upload)
  for (const file of auditFiles) {
    if (file.name.endsWith('.zip')) {
      // If it's a zip, unzip and find MDs
      const auditZip = await new JSZip().loadAsync(file);
      for (const [relativePath, fileEntry] of Object.entries(auditZip.files)) {
        const entry = fileEntry as any;
        if (!entry.dir && relativePath.endsWith('.md') && !relativePath.includes('__MACOSX')) {
          const content = await entry.async('string');
          const filename = relativePath.split('/').pop() || relativePath;
          specs.push({
            id: `audit-${relativePath}`,
            filename,
            type: identifySpecType(filename, content),
            content
          });
        }
      }
    } else if (file.name.endsWith('.md')) {
      // Direct MD file
      const content = await file.text();
      specs.push({
        id: `audit-${file.name}`,
        filename: file.name,
        type: identifySpecType(file.name, content),
        content
      });
    }
  }

  // 2. Generate Skills from Specs
  const skills: SkillDefinition[] = [];
  specs.forEach(spec => {
    skills.push(generateSkillFromSpec(spec, config));
    // Also generate a generic context expert skill for Audit Prompts, 
    // so they can be used as reference material in the active skills section
    // and appear as context_expert_project_prompt
    if (spec.type === SpecType.AUDIT_PROMPT) {
      skills.push(generateGenericSkill(spec, config));
    }
  });

  // 3. Inject "Project Creator" Skill
  // It needs access to ALL spec filenames to populate metadata.source_specs
  const creatorSkill = generateProjectCreatorSkill(specs, config);

  // Replace any existing project_creator (if one was parsed from MD) or add new
  const existingCreatorIndex = skills.findIndex(s => s.name === 'project_creator_orchestrator');
  if (existingCreatorIndex >= 0) {
    skills[existingCreatorIndex] = creatorSkill;
  } else {
    skills.push(creatorSkill);
  }

  // 4. Create Output Zip Structure
  const outZip = new JSZip();
  const projectStruct: ProjectStructure = { name: 'new-project', files: {} };

  // 4a. Add Original Specs to specs/ folder
  specs.forEach(spec => {
    const specPath = `specs/${spec.filename}`;
    outZip.file(specPath, spec.content);
    // Add to structure for UI visualization
    projectStruct.files[specPath] = spec.content;
  });

  // 4b. Add Skills
  skills.forEach(skill => {
    const yaml = skillToYaml(skill);
    const path = `skills/${skill.name}/SKILL.yaml`;
    outZip.file(path, yaml);
    projectStruct.files[path] = yaml;
  });

  // 4c. Add Project Skeleton
  const packageJson = JSON.stringify({
    name: "generated-project",
    version: "0.1.0",
    description: `Generated by Skill Factory for ${config.targetEngine}`,
    scripts: {
      "start": "echo 'Run your project here'",
      "test": "echo 'Run tests'"
    },
    dependencies: {},
    devDependencies: {}
  }, null, 2);

  outZip.file('project/package.json', packageJson);
  projectStruct.files['project/package.json'] = packageJson;

  outZip.file('project/README.md', `# Project Scaffolding\n\nTarget: ${config.targetEngine}\n\nInitiated via Skill Factory.`);
  projectStruct.files['project/README.md'] = '...';

  outZip.folder('project/src');
  outZip.file('project/src/.gitkeep', '');

  // 4d. Add Agent Prompt
  const agentPrompt = generateAgentPrompt(skills, config);
  outZip.file('BOOTSTRAP_PROMPT.md', agentPrompt);
  projectStruct.files['BOOTSTRAP_PROMPT.md'] = agentPrompt;

  // 5. Generate Blob
  const blob = await outZip.generateAsync({ type: 'blob' });

  return {
    zipBlob: blob,
    structure: projectStruct,
    agentPrompt
  };
};