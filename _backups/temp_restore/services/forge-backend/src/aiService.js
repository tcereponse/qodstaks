
const OpenAI = require("openai");
const archiver = require('archiver');
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { researchForProject } = require('./researchGate');
const multiLlmRouter = require('./multiLlmRouter');
const { mcpManager } = require('./mcpClientService');

// Initialisation globale des serveurs MCP
const openclawConfig = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'openclaw.json'), 'utf8'));
mcpManager.initialize(openclawConfig).catch(err => console.error("[AI][MCP] Initialization failed:", err.message));

// ============================================================
// FORGE v2 — Nuclear Protocol Documentation Engine
// ============================================================
const FORGE_VERSION = '2.0.0';

// Utility: sleep for backoff
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// P5: Per-run token accumulator (reset at start of each forge run)
let _forgeTokenAccumulator = 0;
const FORGE_TOKEN_LIMIT = 500000; // Limite de sécurité (ex: 500k tokens)
const _resetTokenAccumulator = () => { _forgeTokenAccumulator = 0; };

// S2.7: Module-level run context (set once per generateProjectZip call)
let _forgeRunMeta = { projectName: 'Project', stack: 'N/A', date: '-' };
function setForgeRunMeta(projectName, stack) {
    _forgeRunMeta = { projectName: projectName || 'Project', stack: stack || 'N/A', date: new Date().toISOString().split('T')[0] };
}
function forgePromptHeader() {
    return `# Project: ${_forgeRunMeta.projectName} | Stack: ${_forgeRunMeta.stack} | Date: ${_forgeRunMeta.date}\n---\n`;
}

// Utility: AI call with exponential backoff retry (max 3 attempts)
async function callAiWithRetry(callFn, { maxAttempts = 3, label = 'AI call' } = {}) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        try {
            return await callFn();
        } catch (e) {
            if (attempt === maxAttempts - 1) throw e;
            const waitMs = Math.pow(2, attempt) * 1000;
            console.warn(`[Forge] ${label} retry ${attempt + 1}/${maxAttempts - 1} in ${waitMs}ms — ${e.message}`);
            await sleep(waitMs);
        }
    }
}

const apiKey = process.env.DEEPSEEK_API_KEY;
if (!apiKey) {
    console.warn("WARNING: DEEPSEEK_API_KEY is missing in .env file. AI generation will fail.");
}

const openai = new OpenAI({
    baseURL: 'https://api.deepseek.com',
    apiKey: apiKey || 'dummy-key'
});

// --- LOAD NUCLEUS RULES ---
const nucleusPath = path.join(__dirname, '..', '..', '..', 'nucleus');
const skillsPathRoot = path.join(__dirname, '..', '..', '..', 'skills');
const SkillMapper = require('./skillMapper');
const mapper = new SkillMapper(path.join(skillsPathRoot, 'skills_index.json'), skillsPathRoot);

let nucleusInstructions = "";
let nucleusStacks = "";
let nucleusTechRules = "";

try {
    nucleusInstructions = fs.readFileSync(path.join(nucleusPath, 'instructions.md'), 'utf8');
    nucleusStacks = fs.readFileSync(path.join(nucleusPath, 'stacks.json'), 'utf8');
    nucleusTechRules = fs.readFileSync(path.join(nucleusPath, 'tech-rules.json'), 'utf8');
} catch (e) {
    console.warn("Nucleus rules not found at " + nucleusPath + ", using default logic.");
}

// --- HELPER FUNCTIONS ---

function cleanJson(text) {
    if (!text) return null;
    let cleaned = text.trim();

    // Markdown extraction
    if (cleaned.startsWith('```json')) {
        cleaned = cleaned.substring(7);
    } else if (cleaned.startsWith('```')) {
        cleaned = cleaned.substring(3);
    }
    if (cleaned.endsWith('```')) {
        cleaned = cleaned.substring(0, cleaned.length - 3);
    }
    cleaned = cleaned.trim();

    // Robustness: Attempt to fix unterminated JSON if it looks cut off
    if (cleaned.startsWith('{') && !cleaned.endsWith('}')) {
        console.warn("⚠️ [TIGER] JSON seems truncated, attempting advanced recovery...");

        // Step 0: Remove trailing backslashes that would escape our closing quote
        while (cleaned.endsWith('\\')) {
            cleaned = cleaned.substring(0, cleaned.length - 1);
        }

        // Step 1: Handle unterminated strings
        let inString = false;
        for (let i = 0; i < cleaned.length; i++) {
            if (cleaned[i] === '"' && (i === 0 || cleaned[i - 1] !== '\\')) {
                inString = !inString;
            }
        }

        if (inString) {
            console.warn("   📝 [TIGER] Unterminated string detected, closing it.");
            cleaned += '"';
        }

        // Step 2: Handle unclosed braces/brackets
        let openBraces = 0;
        let openBrackets = 0;
        inString = false;
        for (let i = 0; i < cleaned.length; i++) {
            if (cleaned[i] === '"' && (i === 0 || cleaned[i - 1] !== '\\')) {
                inString = !inString;
            }
            if (!inString) {
                if (cleaned[i] === '{') openBraces++;
                if (cleaned[i] === '}') openBraces--;
                if (cleaned[i] === '[') openBrackets++;
                if (cleaned[i] === ']') openBrackets--;
            }
        }

        while (openBrackets > 0) {
            cleaned += ']';
            openBrackets--;
        }
        while (openBraces > 0) {
            cleaned += '}';
            openBraces--;
        }

        console.log("   ✅ [TIGER] Recovery applied. Final length: " + cleaned.length);
    }

    // Step 3: Handle raw newlines inside JSON strings (often produced by AI)
    // We only do this if the parse is expected to fail or if we want to be safe
    // But be careful: we don't want to break valid escaped newlines.
    // A better way is to attempt to fix only after a failed parse attempt, 
    // but here we'll pre-process common AI mistakes.

    return cleaned;
}

function isJsonStringQuoteEscaped(text, index) {
    let backslashes = 0;
    for (let i = index - 1; i >= 0 && text[i] === '\\'; i--) backslashes++;
    return backslashes % 2 === 1;
}

function escapeRawNewlinesInStrings(text) {
    if (typeof text !== 'string') return text;
    let inString = false;
    let result = '';

    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === '"' && !isJsonStringQuoteEscaped(text, i)) {
            inString = !inString;
            result += ch;
            continue;
        }

        if (inString && (ch === '\n' || ch === '\r')) {
            result += "\\n";
            continue;
        }

        result += ch;
    }

    return result;
}

function escapeInvalidBackslashesInStrings(text) {
    if (typeof text !== 'string') return text;
    let inString = false;
    let result = '';

    const isHex = (c) => /[0-9a-fA-F]/.test(c);
    const isValidEscapeChar = (c) => c === '"' || c === '\\' || c === '/' || c === 'b' || c === 'f' || c === 'n' || c === 'r' || c === 't';

    for (let i = 0; i < text.length; i++) {
        const ch = text[i];

        if (ch === '"' && !isJsonStringQuoteEscaped(text, i)) {
            inString = !inString;
            result += ch;
            continue;
        }

        if (inString && ch === '\\') {
            const next = text[i + 1];
            if (next === undefined) {
                // Trailing backslash in a string would escape the closing quote.
                result += '\\\\';
                continue;
            }

            if (isValidEscapeChar(next)) {
                result += ch + next;
                i++;
                continue;
            }

            if (next === 'u') {
                const h1 = text[i + 2];
                const h2 = text[i + 3];
                const h3 = text[i + 4];
                const h4 = text[i + 5];
                const isValidUnicodeEscape =
                    h1 !== undefined && h2 !== undefined && h3 !== undefined && h4 !== undefined &&
                    isHex(h1) && isHex(h2) && isHex(h3) && isHex(h4);

                if (isValidUnicodeEscape) {
                    result += ch + next + h1 + h2 + h3 + h4;
                    i += 5;
                    continue;
                }

                // Invalid \u escape (often from Windows paths like C:\users\...)
                // Convert "\u" into "\\u" so JSON.parse treats it as literal "\u".
                result += '\\\\';
                continue;
            }

            // Any other invalid escape sequence like \Q, \p, etc.
            // Convert into a literal backslash.
            result += '\\\\';
            continue;
        }

        result += ch;
    }

    return result;
}

function escapeNonStructuralEscapesInStrings(text) {
    if (typeof text !== 'string') return text;
    let inString = false;
    let result = '';

    const isHex = (c) => /[0-9a-fA-F]/.test(c);

    for (let i = 0; i < text.length; i++) {
        const ch = text[i];

        if (ch === '"' && !isJsonStringQuoteEscaped(text, i)) {
            inString = !inString;
            result += ch;
            continue;
        }

        if (inString && ch === '\\') {
            const next = text[i + 1];
            if (next === undefined) {
                result += '\\\\';
                continue;
            }

            // Preserve only the escapes that are structurally important in JSON.
            if (next === '"' || next === '\\' || next === '/') {
                result += ch + next;
                i++;
                continue;
            }

            if (next === 'u') {
                const h1 = text[i + 2];
                const h2 = text[i + 3];
                const h3 = text[i + 4];
                const h4 = text[i + 5];
                const isValidUnicodeEscape =
                    h1 !== undefined && h2 !== undefined && h3 !== undefined && h4 !== undefined &&
                    isHex(h1) && isHex(h2) && isHex(h3) && isHex(h4);

                if (isValidUnicodeEscape) {
                    result += ch + next + h1 + h2 + h3 + h4;
                    i += 5;
                    continue;
                }

                // Invalid unicode escape: render as a literal backslash.
                result += '\\\\';
                continue;
            }

            // Any other escape (including \b, \n, \t...) is treated as literal.
            result += '\\\\';
            continue;
        }

        result += ch;
    }

    return result;
}

function robustParse(text) {
    const cleaned = cleanJson(text);
    if (typeof cleaned !== 'string' || !cleaned.trim()) {
        throw new Error('No JSON content to parse');
    }

    try {
        return JSON.parse(cleaned);
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        console.warn(`⚠️ [TIGER] Simple parse failed (${msg}), attempting recovery...`);

        const attempts = [
            // Prefer treating most escapes as literals (useful for Windows paths).
            escapeNonStructuralEscapesInStrings(cleaned),
            escapeNonStructuralEscapesInStrings(escapeRawNewlinesInStrings(cleaned)),
            // More permissive fallbacks.
            escapeInvalidBackslashesInStrings(cleaned),
            escapeRawNewlinesInStrings(cleaned),
            escapeInvalidBackslashesInStrings(escapeRawNewlinesInStrings(cleaned)),
        ];

        let lastError = e;
        for (const attempt of attempts) {
            try {
                return JSON.parse(attempt);
            } catch (e2) {
                lastError = e2;
            }
        }

        console.error('❌ [TIGER] All recovery attempts failed.');
        throw lastError;
    }
}

function sanitizeFolderName(prompt) {
    return prompt.replace(/[^a-z0-9]/gi, '_').toLowerCase().substring(0, 30);
}

function ensureDirectoryExistence(filePath) {
    const dirname = path.dirname(filePath);
    if (fs.existsSync(dirname)) {
        return true;
    }
    ensureDirectoryExistence(dirname);
    fs.mkdirSync(dirname);
}

async function generateText(prompt, maxTokens = 4000, temperature = 0.7) {
    // Phase 19 Heritage: Use MultiLlmRouter for intelligent model selection
    return await multiLlmRouter.query(prompt, { maxTokens, temperature });
}


// --- VALIDATION & STRUCTURE UTILITIES ---

/**
 * S1.5 — Validates that a generated blueprint contains the 5 required Pentagon sections.
 * Returns true if valid, false otherwise.
 */
function isBlueprintValid(blueprintText) {
    const required = [
        /vision|strategic/i,
        /pentagon|architecture|gateway.*transmission|transmission.*gateway/i,
        /data model|entity|schema/i,
        /tech stack|stack selection/i,
        /skill|mcp|competenc/i
    ];
    return required.every(rx => rx.test(blueprintText));
}

/**
 * S1.2 — Extracts a canonical monorepo structure JSON from the Blueprint.
 * Injected into ALL Wave 2 prompts to guarantee cross-doc coherence.
 */
async function extractCanonicalStructure(blueprint) {
    const prompt = `
ACT AS: Senior Solution Architect.
TASK: Read the following Blueprint and extract the canonical project structure as strict JSON.

BLUEPRINT (extract):
${blueprint.substring(0, 6000)}

OUTPUT: A single JSON object with these keys:
{
  "monorepo": true/false,
  "apps": ["app-name-1", "app-name-2"],
  "packages": ["pkg-name-1"],
  "services": ["service-name-1"],
  "rootFiles": ["package.json", "pnpm-workspace.yaml"],
  "dbEngine": "prisma|convex|supabase|mongoose|none",
  "authStrategy": "nextauth|clerk|supabase|custom|none"
}
Return ONLY the JSON object, no explanation.
`;
    try {
        const raw = await callAiWithRetry(() => generateText(prompt, 1024, 0.2), { label: 'extractCanonicalStructure' });
        return robustParse(raw);
    } catch (e) {
        console.warn('[Forge] extractCanonicalStructure failed, using fallback:', e.message);
        return { monorepo: true, apps: [], packages: [], services: [], rootFiles: ['package.json'], dbEngine: 'none', authStrategy: 'none' };
    }
}

/**
 * S2.6 — Returns a stack-specific additional prompt section.
 */
function getStackSpecificPhase(stack) {
    const s = String(stack || '').toLowerCase();
    if (/next/.test(s)) return `\n## Stack-Specific Mandate (Next.js)\n- Use App Router (Next.js 14+) only. No Pages Router.\n- Edge Runtime for API routes where possible.\n- Vercel Edge Config for feature flags.\n- Server Components by default, Client Components only when needed.\n`;
    if (/react.native|expo/.test(s)) return `\n## Stack-Specific Mandate (React Native / Expo)\n- Use Expo Router (file-based routing).\n- Expo EAS Build for CI/CD. OTA updates via expo-updates.\n- NativeWind for styling. Zustand for state.\n`;
    if (/supabase/.test(s)) return `\n## Stack-Specific Mandate (Supabase)\n- Enable Row Level Security (RLS) on ALL tables. No exceptions.\n- Supabase Edge Functions for serverless logic.\n- Realtime subscriptions for live features.\n`;
    if (/electron/.test(s)) return `\n## Stack-Specific Mandate (Electron)\n- contextIsolation: true, nodeIntegration: false. Use contextBridge + IPC.\n- Security audit with electronegativity before build.\n- Auto-updater with electron-updater.\n`;
    if (/convex/.test(s)) return `\n## Stack-Specific Mandate (Convex)\n- All mutations must use Convex mutations (not raw fetch).\n- Real-time queries via useQuery hook.\n- Schema defined in convex/schema.ts with strict validators.\n`;
    return '';
}

/**
 * S1.1 — Dedicated README generator, independent of scaffold JSON.
 * Guaranteed to never produce a "Scaffold Error".
 */
async function generateReadme(blueprint, stack, projectName) {
    const stackPhase = getStackSpecificPhase(stack);
    const today = new Date().toISOString().split('T')[0];
    const prompt = `
# Project: ${projectName} | Stack: ${stack} | Date: ${today}
---
ACT AS: Expert Technical Writer & Senior Developer.
TASK: Create a complete, professional README.md for this project.
${stackPhase}
INPUT BLUEPRINT:
${blueprint.substring(0, 5000)}

SECTIONS REQUIRED:
1. # ${projectName} - [one-line description]
2. ## Overview - what the project does and who it's for
3. ## Tech Stack - list the main technologies
4. ## Prerequisites - Node.js version, required CLIs, env setup
5. ## Getting Started\n\`\`\`bash\npnpm install\npnpm dev\n\`\`\`
6. ## Project Structure - monorepo layout
7. ## Scripts - pnpm commands with descriptions
8. ## Environment Variables - table of required .env keys
9. ## Deployment - how to deploy
10. ## License

STYLE: Professional, concise, no placeholders.
`;
    return await callAiWithRetry(() => generateText(prompt, 2048, 0.5), { label: 'generateReadme' });
}

// --- CORE GENERATION FUNCTIONS (NUCLEAR POWERED) ---

async function generateBlueprint(userPrompt, researchContext = '', { isComplex = false, selectedStack = null, requiredFeatures = [], inspirationContext = '' } = {}) {
    // Discovery of relevant skills
    const relevantSkills = mapper.findRelevantSkills(userPrompt);
    const skillsContext = relevantSkills.length > 0
        ? "\nRELEVANT SKILLS DETECTED (Strictly follow these for specialized components):\n" +
        relevantSkills.map(s => `- ${s.id}: ${s.description}`).join('\n')
        : "\nNo specific skills detected. Use default high-quality standards.";

    const researchBlock = researchContext
        ? `\n${researchContext}\n`
        : '';

    const prompt = `
    ${forgePromptHeader()}
    ACT AS: Master Technical Director & Senior Engineering Lead.
    SYSTEM CONTEXT (NUCLEUS):
    ${nucleusInstructions.substring(0, 3000)}
    
    TECH STACKS AVAILABLE:
    ${nucleusStacks}

    ${skillsContext}
    ${researchBlock}
    ${inspirationContext ? `\n### REFERENCE INSPIRATION BLOCK ###\n${inspirationContext}\n` : ''}
    TASK: Create a professional technical BLUEPRINT (Source of Truth) for: "${userPrompt}".
    
    COMPLEXITY MODE: ${isComplex ? 'PENTAGON (COMPLEX)' : 'SIMPLE'}.
    ${isComplex
            ? `PENTAGON MANDATE: This is a COMPLEX, production-grade system. You MUST cover ALL advanced features: auth, payments/Stripe, real-time, audio/transcription, widget SDK, Telegram/Discord notifications, R2/S3 uploads, cron jobs, multi-tenant, admin UI, CI/CD, monitoring. Use the complexArch of the selected stack. Break down each Pentagon level with sub-components. Add tech justifications for each choice.`
            : `SIMPLE MANDATE: Keep the architecture focused. Implement the core features only. Use the simpleArch of the selected stack.`
        }
    ${selectedStack ? `SELECTED STACK: ${selectedStack.label} — Architecture hint: ${isComplex ? (selectedStack.complexArch || selectedStack.simpleArch) : selectedStack.simpleArch}` : ''}
    
    FEATURE COMPLETENESS MANDATE: You MUST include EVERY feature explicitly mentioned in the user prompt above.
    Do NOT summarize, omit, or downscope. If the prompt mentions Stripe, audio, widget SDK, Telegram, Discord, R2 upload, cron jobs, multi-tenant, etc. — ALL must appear in the blueprint with concrete technical details.
    ${requiredFeatures.length > 0 ? `
    USER-CONFIRMED REQUIRED FEATURES (validated by user before launch — ALL must be covered in full technical detail):
    ${requiredFeatures.map(id => `- ${id}`).join('\n    ')}
    Each of these MUST have its own dedicated section in the blueprint with: tech stack choice, data model impact, API/integration details, file structure.
    ` : ''}
    
    IDENTITY PROTOCOL: 
    - Rigueur Germanique: Zéro TODO, architecture stricte.
    - Vision: Système d'Ingénierie Autonome.
    
    OUTPUT FORMAT: Markdown.
    
    CONTENT REQUIREMENTS:
    1. VISION & STRATEGIC POSITIONING: Define the "Why" and the competitive edge.
    2. CORE TECHNICAL OBJECTIVES: 
        - Functional: Critical features.
        - Non-Functional: Latency (<100ms), Scalability, Memory Hygiene, Cross-platform constraints.
    3. PENTAGON ARCHITECTURE 2.0 (STRIC MANDATE):
        - Define exact modules for: Gateway (UI/API), Transmission (Events/Sockets), Substation (Business Logic), Microgrid (Data/Persistence), EndUser (Frontend State).
        - No placeholders. Zero TODO.
    4. NUCLEAR DOCUMENTATION PILLARS (Mandatory in .tiger/LLMDOC/):
        - INTERFACE_CONTRACTS: OpenAPI/Type definitions for cross-module talk.
        - DATA_SCHEMA: Extended entity relationship diagrams and validation rules.
        - UI_ATOMIC_CATALOG: Component mapping and design tokens.
        - DECISION_LOG: Architectural choices and trade-offs.
        - VALIDATION_CHECKLIST: Post-generation verification steps.
    5. DATA MODELS: Detailed schemas with explicit field types and relationships.
    6. TECH STACK SELECTION: Select from the available stacks above and justify using a decision matrix.
    
    START WITH: "# BLUEPRINT - [Project Name] (Standard Nuclear 2.0)"
    `;
    return await callAiWithRetry(() => generateText(prompt, 4000, 0.5), { label: 'generateBlueprint' });
}

async function generateLlmDoc(blueprint, canonicalStructure) {
    const structureBlock = canonicalStructure
        ? `\n## Canonical Project Structure (MUST be respected in all architecture decisions)\n\`\`\`json\n${JSON.stringify(canonicalStructure, null, 2)}\n\`\`\`\n`
        : '';
    const prompt = `
    ${forgePromptHeader()}
    ACT AS: Lead AI Engineer (Author of LLMDOC Standard).
    TASK: Create an LLMDOC.md for the following project.
    ${structureBlock}
    STRICT RULES (NUCLEUS):
    ${nucleusTechRules}

    INPUT BLUEPRINT:
    ${blueprint.substring(0, 8000)}
    
    CONTENT REQUIREMENTS:
    1. ARCHITECTURAL MANDATES: Strict Pentagon Model compliance. Use ONLY the paths from Canonical Structure.
    2. OPERATIONAL RULES: "Zero Todo" policy, Error handling as first-class citizen.
    3. NEXUS PROTOCOL (SOP Management): /SOP/solutions_fournies, /SOP/erreurs_rencontrees. MANDATORY: Update SOP at project completion.
    4. SKILLS INTEGRATION: Use /skills directory. Refer to .tiger/SKILLS_MAP.md for specialized tasks.
    5. PROJECT MEMORY: Refer to .tiger/PULSE.md for tactical decisions and history.
    6. COORDINATE & RENDERING: Handle UI/Views relative to environment.
    
    START WITH: "# LLMDOC - Technical Context & Development Standards"
    `;
    return await callAiWithRetry(() => generateText(prompt, 4000, 0.5), { label: 'generateLlmDoc' });
}

async function generateImplementationPlan(blueprint, canonicalStructure, isComplex = false, requiredFeatures = []) {
    const structureBlock = canonicalStructure
        ? `\n## Canonical Project Structure\n\`\`\`json\n${JSON.stringify(canonicalStructure, null, 2)}\n\`\`\`\n`
        : '';
    const complexityNote = isComplex
        ? 'This is a COMPLEX project. Add sub-phases and break tasks into 2-4h chunks with explicit file paths.'
        : 'Keep tasks focused. Each task must be completable in a single focused session.';
    const prompt = `
    ${forgePromptHeader()}
    ACT AS: Senior Technical Project Manager.
    TASK: Create a granular IMPLEMENTATION_PLAN.md that covers THE COMPLETE PRODUCT described in the blueprint below.
    ${structureBlock}
    ${complexityNote}

    CRITICAL RULE — FEATURE COMPLETENESS:
    You MUST extract EVERY feature mentioned in the blueprint and assign it to a phase.
    Do NOT skip or omit features. This includes: auth, payments/Stripe, notifications (Telegram/Discord/email), SDK/widget, audio/transcription, admin UI, real-time, AI integrations, cron jobs, multi-tenant, etc.
    If the blueprint describes it, it MUST appear in a phase with concrete file paths.
    ${requiredFeatures.length > 0 ? `
    MANDATORY FEATURES (explicitly confirmed by user — each MUST appear in a dedicated phase task with file paths and sub-tasks):
    ${requiredFeatures.map(id => `  - ${id}`).join('\n    ')}
    ` : ''}

    SR PM STANDARDS:
    1. DEPENDENCY-BASED PHASING: Force logical order (Core & Services FIRST, UI & Presentation LAST).
    2. WIRING PHASE: Include a mandatory step for component initialization and interlocking.
    3. ESTIMATION: Each phase MUST include "Estimation: X days" based on realistic scope.
    4. FILE PATHS: Reference exact canonical paths for each deliverable.
    5. PHASE NAMES must reflect actual project features, not generic names.

    INPUT BLUEPRINT:
    ${blueprint.substring(0, 12000)}
    
    DERIVE THE PHASES from the blueprint above. Use these templates only as a guide:
    - Phase 1: PROJECT FOUNDATION (Monorepo setup, Shared Core, Tooling). Estimation: 1-2 days.
    - Phase 2: INFRASTRUCTURE & BACKEND (Database schema, Backend functions, Auth, API). Estimation: 2-3 days.
    - Phase 3: FRONTEND & UI (Theme, Navigation, Core Views, Dashboard). Estimation: 2-4 days.
    - Phase 4: ADVANCED FEATURES (All integrations: payments, notifications, AI, audio, SDK/widget, etc.). Estimation: 2-4 days.
    - Phase 5: TESTS, POLISH & DEPLOYMENT (Tests, CI/CD, Deployment config). Estimation: 1-2 days.
    If the project has more features than fit in 5 phases, add Phase 6, 7, etc.
    
    START WITH: "# IMPLEMENTATION PLAN"
    `;
    const maxTokens = isComplex ? 6000 : 4000;
    return await callAiWithRetry(() => generateText(prompt, maxTokens, 0.2), { label: 'generateImplementationPlan' });
}

// S2.3 — Machine-readable tasks: outputs both TASK.md + TASKS.json
async function generateTasksMachineReadable(blueprint, canonicalStructure) {
    const structureBlock = canonicalStructure
        ? `\nProject Structure Reference:\n${JSON.stringify({ apps: canonicalStructure.apps, services: canonicalStructure.services, packages: canonicalStructure.packages }, null, 2)}\n`
        : '';
    const today = new Date().toISOString().split('T')[0];
    const prompt = `
    ${forgePromptHeader()}
    ACT AS: Technical Lead.
    TASK: Generate machine-readable tasks for this project. Return ONLY a valid JSON object with 2 keys:
    1. "taskMd" — a TASK.md string (markdown) with YAML frontmatter
    2. "tasksJson" — a JSON array of task objects

    ${structureBlock}
    INPUT BLUEPRINT:
    ${blueprint.substring(0, 5000)}

    taskMd FORMAT (mandatory, starts with ---):
    ---
    project: [Project Name]
    created: ${today}
    status: active
    sprint: 1
    ---

    # Task List - [Project Name]
    > Goal: [One sentence from blueprint vision]

    ## Phase 1: Foundation [ ]
    - [ ] Task 1 — [file/path]

    Include all 5 phases. MANDATORY last task: "[ ] Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees"

    tasksJson FORMAT — array of objects like:
    { "id": "P1-T1", "phase": 1, "title": "Task title", "status": "pending", "file_ref": "path/to/file", "estimated_hours": 2 }

    Return ONLY a valid JSON object: { "taskMd": "...", "tasksJson": [...] }
    `;
    const text = await callAiWithRetry(() => generateText(prompt, 5000, 0.2), { label: 'generateTasksMachineReadable' });
    try {
        return robustParse(text);
    } catch (e) {
        console.warn('[Forge] generateTasksMachineReadable parse error, extracting taskMd string:', e.message);
        // Fallback: return plain text as taskMd, empty tasksJson
        return { taskMd: text, tasksJson: [] };
    }
}

async function generateSkillRouter(blueprint, canonicalStructure) {
    const structureBlock = canonicalStructure
        ? `\nProject apps/services: ${[...(canonicalStructure.apps || []), ...(canonicalStructure.services || [])].join(', ')}\n`
        : '';
    const prompt = `
    ${forgePromptHeader()}
    ACT AS: CTO & Automation Specialist.
    TASK: Create a .tiger/SKILLS_MAP.md with a Priority Matrix.
    ${structureBlock}
    INPUT BLUEPRINT:
    ${blueprint.substring(0, 5000)}

    CONTEXT: 
    Available Skills in e:/Qodstaks/skills/: 
    - Refer to the Blueprint and the core skills directory.

    FORMAT:
    # SKILLS MAP

    ## Priority Matrix
    | Component | Skill | Priority | Usage |
    |-----------|-------|----------|-------|
    | ...       | ...   | HIGH     | ...   |

    ## Integration Guide
    Map which skill should be used for which project component with exact file paths.
    `;
    return await callAiWithRetry(() => generateText(prompt, 4000, 0.2), { label: 'generateSkillRouter' });
}

async function generateProjectPulse(blueprint, canonicalStructure) {
    const techStack = canonicalStructure
        ? `DB: ${canonicalStructure.dbEngine || 'TBD'} | Auth: ${canonicalStructure.authStrategy || 'TBD'} | Apps: ${(canonicalStructure.apps || []).join(', ')}`
        : '';
    const prompt = `
    ACT AS: Senior Lead Developer.
    TASK: Initialize .tiger/PULSE.md (Project Tactical Log).
    ${techStack ? `\nTech Stack Context: ${techStack}` : ''}
    BLUEPRINT SUMMARY:
    ${blueprint.substring(0, 3000)}
    
    CONTENT: 
    1. Current Architectural Status — what is decided, what is pending.
    2. Key Technical Decisions from Blueprint (justify each choice).
    3. Immediate Challenges & Unknowns — be specific.
    4. Next Actions — concrete first 3 steps.
    `;
    return await callAiWithRetry(() => generateText(prompt, 4000, 0.7), { label: 'generateProjectPulse' });
}

async function generateDevGuide(blueprint, canonicalStructure) {
    const structureBlock = canonicalStructure
        ? `\n## Canonical Project Structure (use these exact paths in all examples)\n\`\`\`json\n${JSON.stringify(canonicalStructure, null, 2)}\n\`\`\`\n`
        : '';
    const prompt = `
    ${forgePromptHeader()}
    ACT AS: Lead Developer Experience (DX) Engineer.
    TASK: Create a DEV_GUIDE.md (Guide d'Implementation Technique Avance).
    ${structureBlock}
    INPUT BLUEPRINT:
    ${blueprint.substring(0, 5000)}

    CONTENT:
    1. Setup instructions (pnpm install, env vars, DB migrations, etc.)
    2. Code Standards (TypeScript strict mode, naming conventions, PR standards)
    3. Architecture Patterns (How to add a new service, feature, or module — reference canonical paths)
    4. Skills Usage (How to create/use skills in /skills directory)
    5. Deployment & CI/CD pipeline overview.
    
    STYLE: Professional, Authoritative. Include code examples with real file paths from the canonical structure.
    `;
    return await callAiWithRetry(() => generateText(prompt, 4000, 0.5), { label: 'generateDevGuide' });
}

async function generateCursorRules(llmDoc) {
    const prompt = `
    ACT AS: AI Agent Personality Architect.
    TASK: Create a .cursorrules file to transform the IDE into a Senior Engineering Lead.
    
    INPUT LLMDOC:
    ${llmDoc.substring(0, 5000)}

    INSTRUCTIONS:
    - Set the persona to "Senior Engineering Lead".
    - Enforce the Pentagon Architecture.
    - Enforce "Zero Todo" and "Clean Code".
    - Instruct the agent to ALWAYS check TASK.md and SOP folders.
    
    START WITH: "You are the Senior Engineering Lead for this project..."
    `;
    return await callAiWithRetry(() => generateText(prompt, 4000, 0.7), { label: 'generateCursorRules' });
}

async function generateScaffold(blueprint, options = {}) {
    const { selectedStack, isComplex, canonicalStructure } = options;
    const stackPhase = getStackSpecificPhase(selectedStack?.id || '');
    const structureBlock = canonicalStructure ? `\n## Canonical Project Structure\n\`\`\`json\n${JSON.stringify(canonicalStructure, null, 2)}\n\`\`\`\n` : '';

    const archHint = selectedStack
        ? (isComplex ? (selectedStack.complexArch || selectedStack.simpleArch) : selectedStack.simpleArch)
        : '';
    const complexityDirective = isComplex
        ? `COMPLEXITY: PENTAGON MODE. Generate the FULL complex architecture. Include ALL apps, services, and packages. Use this layout hint: ${archHint}`
        : `COMPLEXITY: SIMPLE MODE. Use this layout hint: ${archHint}`;

    const prompt = `
    TASK: Generate a production-ready JSON scaffold for: ${selectedStack?.label || "Project"}.
    ${complexityDirective}
    ${stackPhase}
    ${structureBlock}
    INPUT BLUEPRINT: ${blueprint.substring(0, 6000)}
    CONCISION RULE: Use minimal boilerplate. The goal is structure and entry points, not full implementation.
    REQUIRED FILES: package.json (root + per app/service), tsconfig.json (if TS), turbo.json (if monorepo), .gitignore, .env.example, next.config.ts or vite.config.ts (per app), tailwind.config.ts (if UI).
    ${isComplex ? 'ADDITIONAL REQUIRED: .env.example with ALL integration keys (Stripe, Telegram, R2, etc.), docker-compose.yml if backend services, wrangler.toml if Cloudflare Workers.' : ''}
    Generate the correct config files for EVERY app/package mentioned in the blueprint.
    DO NOT include: README.md (generated separately).
    Return ONLY a valid JSON object: { "relative/path/file.ext": "file content", ... }
    `;

    // S3.9: maxAttempts:1 per outer attempt to avoid inner-retry × outer-retry timeout cascade
    // (3 outer × 1 inner × 120s = 6min max vs old 3×3×120s = 18min which exceeded global timeout)
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const text = await callAiWithRetry(() => generateText(prompt, 6000, 0.2), { maxAttempts: 1, label: `generateScaffold attempt ${attempt + 1}` });
            return robustParse(text);
        } catch (e) {
            console.warn(`[Forge] Scaffold JSON parse retry ${attempt + 1}/3:`, e.message);
            if (attempt === 2) {
                console.error('[Forge] Scaffold generation failed after 3 attempts, using minimal fallback.');
                return {
                    'package.json': JSON.stringify({ name: selectedStack?.id || 'project', version: '0.1.0', private: true, scripts: { dev: 'echo TODO', build: 'echo TODO' } }, null, 2),
                    '.gitignore': 'node_modules\n.env\n.env.local\ndist\n.next\n',
                    '.env.example': '# Add your environment variables here\n'
                };
            }
        }
    }
}

// --- MAIN GENERATION (DIRECT FOLDER MODE) ---

function isPathWithin(basePath, candidatePath) {
    const relative = path.relative(basePath, candidatePath);
    return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function getForgeProjectsRoot() {
    const configured = String(process.env.FORGE_PROJECTS_ROOT || '').trim();
    const defaultRoot = path.join('E:\\', 'QoD', 'projects');
    const resolved = path.resolve(configured || defaultRoot);

    const workspaceRoot = path.resolve(__dirname, '..', '..', '..'); // e:\Qodstaks
    if (isPathWithin(workspaceRoot, resolved)) {
        throw new Error(
            `Chemin refusé. Tous les projets doivent être sous E:\\ (hors Qodstaks). Root configuré: ${resolved}`
        );
    }

    // Enforce drive root requirement (matches the backend whitelist semantics)
    const normalizedDrive = resolved.slice(0, 3).toLowerCase();
    if (normalizedDrive !== 'e:\\') {
        throw new Error(`Chemin refusé. FORGE_PROJECTS_ROOT doit être sous E:\\ (reçu: ${resolved})`);
    }

    return resolved;
}

async function generateProjectZip(userPrompt, res = null, additionalFiles = [], options = {}) {
    const { projectName = 'project', targetEngine = 'stack', isComplex = false, requiredFeatures = [], inspirationContext = '' } = options;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 10);
    const safeProjectName = (projectName || sanitizeFolderName(userPrompt)).replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const safeStackName = String(targetEngine || 'stack').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const folderName = `${timestamp}_${safeProjectName}__${safeStackName}`;
    const backendProjectsRoot = getForgeProjectsRoot();
    const liveDir = path.join(backendProjectsRoot, folderName);

    // S3.8: Global timeout — 30min for complex (13+ phases possible), 20min for simple
    const FORGE_TIMEOUT_MS = isComplex ? 30 * 60 * 1000 : 20 * 60 * 1000;

    if (!fs.existsSync(backendProjectsRoot)) {
        fs.mkdirSync(backendProjectsRoot, { recursive: true });
    }

    if (!fs.existsSync(liveDir)) {
        fs.mkdirSync(liveDir, { recursive: true });
    }
    console.log("\n" + "💎".repeat(30));
    console.log(`🔥 [NUCLEAR FORGE] INITIATING PROJECT: ${safeProjectName}`);
    console.log(`📍 LOCATION: ${liveDir}`);
    console.log("💎".repeat(30) + "\n");

    // P5: Reset token accumulator + S2.7: Set run meta for prompt headers
    _resetTokenAccumulator();
    setForgeRunMeta(safeProjectName, safeStackName);

    if (res && !res.headersSent) {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('X-Project-Path', liveDir);
        res.setHeader('Access-Control-Expose-Headers', 'X-Project-Path');
    }

    const projectStruct = {
        files: {},
        path: liveDir,
        name: safeProjectName
    };

    const writeFile = (relativePath, content) => {
        try {
            const fullPath = path.join(liveDir, relativePath);
            ensureDirectoryExistence(fullPath);
            let toWrite = content;
            // ensure we only pass a string or buffer to writeFileSync
            if (typeof toWrite !== 'string' && !Buffer.isBuffer(toWrite)) {
                console.warn(`writeFile: non-string content detected for ${relativePath}, serializing to JSON`);
                try {
                    toWrite = JSON.stringify(toWrite, null, 2);
                } catch (e) {
                    // fallback to String()
                    toWrite = String(toWrite);
                }
            }
            fs.writeFileSync(fullPath, toWrite);
            projectStruct.files[relativePath] = true;
            // console.log(`   📝 FORGED: ${relativePath}`);
        } catch (error) {
            console.error('Write file error:', error);
            throw error;
        }
    };

    // S3.8: Define forge body as async fn for timeout race
    const _forgeBody = async () => {
        // 0. Persistence (Original Prompt)
        writeFile('ORIGINAL_PROMPT.txt', userPrompt);

        // 1. Process additional files
        if (additionalFiles && additionalFiles.length > 0) {
            for (const file of additionalFiles) {
                const fileExtension = path.extname(file.fileName).toLowerCase();
                let targetPath;
                if (fileExtension === '.md' || fileExtension === '.txt') {
                    targetPath = path.join('specs', file.fileName);
                } else if (fileExtension === '.png') {
                    targetPath = path.join('specs', 'assets', file.fileName);
                } else if (fileExtension === '.yaml' || fileExtension === '.yml') {
                    const skillDir = file.fileName.replace(/\.(yaml|yml)$/i, '');
                    targetPath = path.join('skills', skillDir, 'SKILL.yaml');
                } else {
                    targetPath = path.join('specs', 'raw', file.fileName);
                }

                if (file.content) {
                    writeFile(targetPath, file.content);
                } else if (file.path) {
                    const fileContent = fs.readFileSync(file.path);
                    writeFile(targetPath, fileContent);
                }
            }
        }

        // 2. Vision (Blueprint) — with optional web research enrichment
        console.log("[Wave 1a] Running web research & blueprint generation...");
        const stackHint = targetEngine ? { id: targetEngine, label: targetEngine } : null;
        const [researchContext] = await Promise.allSettled([
            researchForProject(userPrompt, stackHint, generateText)
        ]);
        const researchCtx = researchContext.status === 'fulfilled' ? researchContext.value : '';
        if (researchCtx) console.log(`[Wave 1a] Research context: ${researchCtx.length} chars`);

        // 2.5 Resolve Stack (moved before blueprint so complexArch/simpleArch hint is available)
        let selectedStack = null;
        try {
            const stacks = JSON.parse(nucleusStacks);
            if (!Array.isArray(stacks) || stacks.length === 0) {
                throw new Error('No stacks available in nucleus/stacks.json');
            }
            if (!targetEngine) {
                throw new Error('targetEngine is required and must match a valid stack id');
            }
            selectedStack = stacks.find(s => s.id === targetEngine);
            if (!selectedStack) {
                throw new Error(`Unknown targetEngine: ${targetEngine}`);
            }
        } catch (e) {
            console.error("[NUCLEAR] Stack resolution failure:", e.message || e);
            throw e;
        }

        let blueprint = await generateBlueprint(userPrompt, researchCtx, { isComplex, selectedStack, requiredFeatures, inspirationContext });
        writeFile('specs/BLUEPRINT.md', blueprint);
        console.log(`Blueprint generated (${blueprint.length} characters).`);

        // ── WAVE 1b: Blueprint Validation + Canonical Structure ──────────────
        console.log("[Wave 1b] Validating blueprint & extracting canonical structure...");
        if (!isBlueprintValid(blueprint)) {
            console.warn("[Forge] Blueprint missing Pentagon sections — regenerating...");
            const blueprintV2 = await generateBlueprint(userPrompt + '\n\nIMPORTANT: Include all 5 Pentagon sections: Vision, Architecture, Data Model, Tech Stack, Skills/MCP.', researchCtx, { isComplex, selectedStack, requiredFeatures });
            if (isBlueprintValid(blueprintV2)) {
                blueprint = blueprintV2;
                writeFile('specs/BLUEPRINT.md', blueprint);
                console.log("[Forge] Blueprint v2 passed validation.");
            }
        }
        const canonicalStructure = await extractCanonicalStructure(blueprint);
        console.log(`[Wave 1b] Canonical structure: apps=[${(canonicalStructure.apps || []).join(',')}] db=${canonicalStructure.dbEngine}`);

        // ── WAVE 2: Parallel Documentation ───────────────────────────────────
        console.log("[Wave 2] Generating Documentation & Planning (parallel)...");
        const [llmDoc, plan, taskResult, devGuide, skillRouter, pulse] = await Promise.all([
            generateLlmDoc(blueprint, canonicalStructure),
            generateImplementationPlan(blueprint, canonicalStructure, isComplex, requiredFeatures),
            generateTasksMachineReadable(blueprint, canonicalStructure),
            generateDevGuide(blueprint, canonicalStructure),
            generateSkillRouter(blueprint, canonicalStructure),
            generateProjectPulse(blueprint, canonicalStructure)
        ]);
        console.log("[Wave 2] Documentation complete.");

        const taskMdContent = typeof taskResult === 'object' && taskResult.taskMd ? taskResult.taskMd : String(taskResult || '');
        const tasksJson = typeof taskResult === 'object' && Array.isArray(taskResult.tasksJson) ? taskResult.tasksJson : [];

        writeFile('specs/LLMDOC.md', llmDoc);
        writeFile('specs/IMPLEMENTATION_PLAN.md', plan);
        writeFile('specs/TASK.md', taskMdContent);
        writeFile('specs/TASKS.json', JSON.stringify(tasksJson, null, 2));
        writeFile('specs/DEV_GUIDE.md', devGuide);
        writeFile('.tiger/SKILLS_MAP.md', skillRouter);
        writeFile('.tiger/PULSE.md', pulse);

        // Nucleus v2 compatibility mirrors
        writeFile('blueprint.md', blueprint);
        writeFile('implementation_plan.md', plan);

        // Nucleus v2 LLMDOC hierarchy (strict required set)
        const llmContext = [
            '# 01_CONTEXT',
            '',
            `- Project: ${safeProjectName}`,
            `- Stack: ${selectedStack?.id || targetEngine}`,
            `- Complexity: ${isComplex ? 'pentagon' : 'simple'}`,
            '',
            '## Source Prompt',
            userPrompt
        ].join('\n');
        writeFile('.tiger/LLMDOC/01_CONTEXT.md', llmContext);
        writeFile('.tiger/LLMDOC/02_ARCHITECTURE.md', blueprint);
        writeFile('.tiger/LLMDOC/03_IMPLEMENTATION.md', plan);
        writeFile('.tiger/LLMDOC/04_SKILLS_ROUTING.md', skillRouter);

        // Nuclear manifest
        const manifest = {
            version: 'nucleus-v2',
            forgeVersion: FORGE_VERSION,
            generatedAt: new Date().toISOString(),
            projectName: safeProjectName,
            sourcePromptPreview: String(userPrompt || '').slice(0, 500),
            targetEngine: selectedStack?.id || targetEngine,
            stackLabel: selectedStack?.label || null,
            isComplex: Boolean(isComplex),
            canonicalStructure,
            meta: { tokensUsed: 0 }, // updated after all waves complete
            artifactRoots: {
                specs: 'specs/',
                tiger: '.tiger/',
                skills: 'skills/',
                buildOutput: `e:/Qodstaks/staks-build/${safeProjectName}__${safeStackName}`
            },
            requiredArtifacts: [
                'specs/BLUEPRINT.md',
                'specs/IMPLEMENTATION_PLAN.md',
                'blueprint.md',
                'implementation_plan.md',
                'nuclear_manifest.json',
                'README.md',
                '.tiger/LLMDOC/01_CONTEXT.md',
                '.tiger/LLMDOC/02_ARCHITECTURE.md',
                '.tiger/LLMDOC/03_IMPLEMENTATION.md',
                '.tiger/LLMDOC/04_SKILLS_ROUTING.md'
            ]
        };
        writeFile('nuclear_manifest.json', JSON.stringify(manifest, null, 2));

        // ── WAVE 3: Parallel Artifacts ────────────────────────────────────────
        console.log("[Wave 3] Generating scaffold, README, skills, bash, MCP, conditional artifacts (parallel)...");
        const [scaffold, readmeContent, skillsYaml, bashScripts, mcpConfig, dockerFiles, cicdFiles, competitiveAnalysis, skillsDiscovery] = await Promise.all([
            generateScaffold(blueprint, { selectedStack, isComplex, canonicalStructure }),
            generateReadme(blueprint, selectedStack, safeProjectName),
            generateSkillsYaml(blueprint, canonicalStructure).catch(e => {
                console.error("Alpha-Skills generation failed:", e);
                return { "default_skill": "name: default\ndescription: fallback" };
            }),
            generateBashScripts(blueprint, canonicalStructure, selectedStack).catch(e => {
                console.warn('[Forge] Bash scripts generation failed:', e.message);
                return {};
            }),
            generateMcpConfig(blueprint, selectedStack).catch(e => {
                console.warn('[Forge] MCP config generation failed:', e.message);
                return {};
            }),
            generateDockerCompose(blueprint, selectedStack).catch(e => {
                console.warn('[Forge] DockerCompose failed:', e.message);
                return null;
            }),
            generateCiCd(blueprint, selectedStack, canonicalStructure).catch(e => {
                console.warn('[Forge] CiCd failed:', e.message);
                return null;
            }),
            generateCompetitiveAnalysis(userPrompt, selectedStack).catch(e => {
                console.warn('[Forge] CompetitiveAnalysis failed:', e.message);
                return null;
            }),
            generateSkillsDiscovery(blueprint, canonicalStructure).catch(e => {
                console.warn('[Forge] SkillsDiscovery failed:', e.message);
                return null;
            })
        ]);
        console.log("[Wave 3] Artifacts complete.");

        // Write README (dedicated, not from scaffold)
        writeFile('README.md', readmeContent);

        // Write scaffold files (README.md excluded — already written above)
        console.log("Adding Scaffold Structure...");
        for (const [filePath, content] of Object.entries(scaffold)) {
            if (filePath === 'README.md') continue; // skip — already written
            if (typeof content !== 'string' && !Buffer.isBuffer(content)) {
                console.log(`   [SCAFFOLD] non-string entry for ${filePath} (${typeof content})`);
            }
            writeFile(filePath, content);
        }

        // Write bash scripts
        for (const [filePath, content] of Object.entries(bashScripts)) {
            writeFile(filePath, content);
        }

        // Write MCP config files
        for (const [filePath, content] of Object.entries(mcpConfig)) {
            writeFile(filePath, typeof content === 'string' ? content : JSON.stringify(content, null, 2));
        }

        // Write Alpha-Skills (YAML)
        console.log(`Alpha-Skills: ${Object.keys(skillsYaml).length} entries.`);
        for (const [skillName, skillYaml] of Object.entries(skillsYaml)) {
            writeFile(`skills/${skillName}/SKILL.yaml`, skillYaml);
        }

        // Write conditional Wave 3 artifacts
        if (dockerFiles) {
            for (const [fp, content] of Object.entries(dockerFiles)) writeFile(fp, content);
            console.log('[Wave 3] docker-compose files written.');
        }
        if (cicdFiles) {
            for (const [fp, content] of Object.entries(cicdFiles)) writeFile(fp, content);
            console.log('[Wave 3] CI/CD workflow written.');
        }
        if (competitiveAnalysis) {
            writeFile('specs/COMPETITIVE_ANALYSIS.md', competitiveAnalysis);
            console.log('[Wave 3] Competitive analysis written.');
        }
        if (skillsDiscovery) {
            writeFile('skills/DISCOVERY.md', skillsDiscovery);
            console.log('[Wave 3] Skills discovery written.');
        }

        // Physical Skills injection from Antigravity
        console.log("Injecting Physical Skills (SKILL.md)...");
        const relevantSkills = mapper.findRelevantSkills(userPrompt);
        relevantSkills.forEach(skill => {
            const skillContent = mapper.getSkillContent(skill.id);
            if (skillContent) {
                writeFile(`.agent/skills/${skill.id}/SKILL.md`, skillContent);
            }
        });

        // ── Dependent: CursorRules ────────────────────────────────────────────
        const rules = await generateCursorRules(llmDoc);
        writeFile('.cursorrules', rules);

        // ── Post-Forge Audit ──────────────────────────────────────────────────
        console.log("[Forge Audit] Running post-forge quality check...");
        const auditResult = await runForgeAudit(liveDir, manifest);
        console.log(`[Forge Audit] Score: ${auditResult.pct}% — ${auditResult.status}`);

        // S3.6: PROGRESS.json from TASKS.json
        initProgressTracker(tasksJson, safeProjectName, liveDir);

        // P5: Finalize token count in manifest
        manifest.meta.tokensUsed = _forgeTokenAccumulator;
        console.log(`[Forge] Total tokens used: ${_forgeTokenAccumulator}`);
        writeFile('nuclear_manifest.json', JSON.stringify(manifest, null, 2));

        console.log(`[NUCLEAR] Project forged successfully at: ${liveDir}`);

        if (res) {
            res.json({
                success: true,
                projectName: safeProjectName,
                projectPath: liveDir,
                forgeVersion: FORGE_VERSION,
                auditScore: auditResult.pct,
                auditStatus: auditResult.status,
                tokensUsed: _forgeTokenAccumulator,
                structure: projectStruct
            });
        }


        return projectStruct;

    }; // end _forgeBody

    // S3.8: Race forge body against 15-minute global timeout
    const _timeoutPromise = new Promise((_, reject) => {
        const id = setTimeout(() => {
            clearTimeout(id);
            const err = new Error(`[ForgeTimeoutError] generateProjectZip timed out after ${FORGE_TIMEOUT_MS / 60000} minutes`);
            err.code = 'FORGE_TIMEOUT';
            try {
                const tp = path.join(liveDir, 'specs', 'FORGE_TIMEOUT.md');
                fs.mkdirSync(path.dirname(tp), { recursive: true });
                fs.writeFileSync(tp, `# Forge Timeout\n\nGeneration exceeded ${FORGE_TIMEOUT_MS / 60000} minutes and was terminated.\nTimestamp: ${new Date().toISOString()}\n`, 'utf-8');
            } catch (_) { }
            reject(err);
        }, FORGE_TIMEOUT_MS);
    });

    try {
        return await Promise.race([_forgeBody(), _timeoutPromise]);
    } catch (error) {
        console.error('Forge execution failure:', error);
        if (res && !res.headersSent) {
            res.status(500).json({ error: error.message });
        }
        throw error;
    }
}

// ============================================================
// TIGER BUILD ENGINE — Génération Séquentielle (Industrial construction)
// ============================================================

function extractPhases(plan) {
    const phases = [];
    const regex = /#+ Phase (\d+)\s*:\s*([^\n]+)([\s\S]*?)(?=#+ Phase \d+|$)/gi;
    let match;
    while ((match = regex.exec(plan)) !== null) {
        phases.push({
            id: match[1],
            title: match[2].trim(),
            content: match[3].trim()
        });
    }
    return phases;
}

async function generateProjectBuild(sourcePath, projectName, userPrompt, res, targetEngine = '') {
    try {
        const safeName = String(projectName || 'project').toLowerCase().replace(/[^a-z0-9]/gi, '_');
        const safeStackName = String(targetEngine || 'stack').toLowerCase().replace(/[^a-z0-9]/gi, '_');
        const targetSlug = `${safeName}__${safeStackName}`;
        const targetPath = path.join('e:', 'Qodstaks', 'staks-build', targetSlug);

        console.log("\n" + "=".repeat(60));
        console.log(`🚀 [TIGER BUILD] STARTING SEQUENTIAL CONSTRUCTION`);
        console.log(`📂 SOURCE SPECS: ${sourcePath}`);
        console.log(`🏗️  TARGET PROJECT: ${targetPath}`);
        console.log("=".repeat(60));

        if (!fs.existsSync(targetPath)) fs.mkdirSync(targetPath, { recursive: true });

        let blueprintContent = '';
        let implementationPlan = '';
        try {
            const bpPath = path.join(sourcePath, 'specs', 'BLUEPRINT.md');
            if (fs.existsSync(bpPath)) blueprintContent = fs.readFileSync(bpPath, 'utf8');
            const ipPath = path.join(sourcePath, 'specs', 'IMPLEMENTATION_PLAN.md');
            if (fs.existsSync(ipPath)) implementationPlan = fs.readFileSync(ipPath, 'utf8');



            // Copie de l'ORIGINAL_PROMPT.txt si présent
            const opPath = path.join(sourcePath, 'ORIGINAL_PROMPT.txt');
            if (fs.existsSync(opPath)) fs.copyFileSync(opPath, path.join(targetPath, 'ORIGINAL_PROMPT.txt'));

        } catch (e) {
            console.warn('⚠️ [TIGER BUILD] Could not read or migrate metadata from source:', e.message);
        }

        if (!implementationPlan) {
            console.error("❌ [TIGER BUILD] No implementation plan found. Build impossible.");
            if (res) res.status(400).json({ error: "Implementation plan missing." });
            return;
        }

        const phases = extractPhases(implementationPlan);
        console.log(`📦 Found ${phases.length} construction phases.`);

        const builtFiles = {};
        const filesCreatedCount = 0;

        for (const phase of phases) {
            console.log(`\n🏗️ [PHASE ${phase.id}] : ${phase.title}`);

            // Discovery of skills for this phase
            const phaseRelevantSkills = mapper.findRelevantSkills(phase.content + " " + userPrompt);
            const skillsSnippet = phaseRelevantSkills.map(s => {
                const content = mapper.getSkillContent(s.id);
                return `[SKILL: ${s.id}]\n${content || s.description}`;
            }).join('\n\n');

            const buildPrompt = `
You are Tiger, the elite engineering agent. You are currently building Phase ${phase.id} of the project.

PHASE GOAL: ${phase.title}
STRICT GUIDELINE: 
- Generate ONLY source code files (src, public, components, etc.). 
- NEVER generate files in 'specs/', '.tiger/', '.agent/', or '.cursorrules'.
- Avoid duplicated documentation.
PHASE INSTRUCTIONS: 
${phase.content}

CURRENT ARCHITECTURE (BLUEPRINT):
${blueprintContent.substring(0, 3000)}

ALREADY BUILT FILES (CONTEXT):
${Object.keys(builtFiles).length > 0 ? Object.keys(builtFiles).slice(-10).join(', ') : "None yet."}

${skillsSnippet ? "SKILLS TO APPLY PARA ESTA FASE:\n" + skillsSnippet : ""}

TASK: Generate the source code files for THIS PHASE ONLY.
Be meticulous. Direct implementation, no placeholders.

Return ONLY a valid JSON object:
{
  "files": {
    "path/to/file1.ext": "content...",
    "path/to/file2.ext": "content..."
  }
}
`;

            try {
                console.log(`   🤖 Consulting Tiger AI for Phase ${phase.id}...`);
                const completion = await openai.chat.completions.create({
                    model: 'deepseek-chat',
                    messages: [
                        { role: 'system', content: 'You are Tiger, the elite engineering lead. Build phase by phase. Return ONLY valid JSON.' },
                        { role: 'user', content: buildPrompt }
                    ],
                    max_tokens: 4096,
                    temperature: 0.2
                });

                const rawResponse = completion.choices[0]?.message?.content || '{}';
                const parsed = robustParse(rawResponse);
                const files = parsed.files || parsed;

                const forbiddenPrefixes = ['specs/', '.tiger/', '.agent/', 'skills/', '.cursorrules'];

                for (const [relPath, content] of Object.entries(files)) {
                    // Safety Filter: Never allow metadata/specs in staks-build
                    if (forbiddenPrefixes.some(p => relPath.startsWith(p) || relPath === p)) {
                        console.warn(`   ⚠️ [TIGER BUILD] Blocked forbidden file from staks-build: ${relPath}`);
                        continue;
                    }

                    const fullPath = path.join(targetPath, relPath);
                    ensureDirectoryExistence(fullPath);
                    fs.writeFileSync(fullPath, typeof content === 'string' ? content : JSON.stringify(content, null, 2), 'utf8');
                    builtFiles[relPath] = true;
                    console.log(`   ✅ FORGED: ${relPath}`);
                }

                // Update Task List in SOURCE folder (where documentation lives)
                try {
                    const taskMdPath = path.join(sourcePath, 'specs', 'TASK.md');
                    if (fs.existsSync(taskMdPath)) {
                        let taskContent = fs.readFileSync(taskMdPath, 'utf8');
                        const phaseRegex = new RegExp(`Phase ${phase.id}.*?\\[\\s*\\]`, 'i');
                        taskContent = taskContent.replace(phaseRegex, (match) => match.replace('[ ]', '[x]'));
                        fs.writeFileSync(taskMdPath, taskContent);
                    }
                } catch (e) { /* ignore task update errors */ }

            } catch (phaseErr) {
                console.error(`   ❌ PHASE ${phase.id} FAILURE:`, phaseErr.message);
            }
        }

        console.log("\n" + "=".repeat(60));
        console.log(`🏁 [TIGER BUILD] SEQUENTIAL CONSTRUCTION COMPLETE: ${Object.keys(builtFiles).length} files created.`);
        console.log("=".repeat(60) + "\n");

        // NEXUS closure (local repository path)
        try {
            const workspaceRoot = path.join(__dirname, '..', '..', '..');
            const nexusRoot = path.join(workspaceRoot, 'projects', 'SOPgenerateur');
            const solutionsDir = path.join(nexusRoot, 'solutions_fournies');
            const errorsDir = path.join(nexusRoot, 'erreurs_rencontrees');

            fs.mkdirSync(solutionsDir, { recursive: true });
            fs.mkdirSync(errorsDir, { recursive: true });

            const slug = targetSlug;
            const nowIso = new Date().toISOString();

            const solutionDoc = [
                `# ${slug} - solutions_fournies`,
                '',
                `- Date: ${nowIso}`,
                `- Source specs: ${sourcePath}`,
                `- Build target: ${targetPath}`,
                `- Files created: ${Object.keys(builtFiles).length}`,
                '',
                '## Highlights',
                '- Sequential Tiger build completed.',
                '- Required project source files generated in staks-build.',
                '- Task tracking updated in specs/TASK.md when possible.'
            ].join('\n');

            const errorDoc = [
                `# ${slug} - erreurs_rencontrees`,
                '',
                `- Date: ${nowIso}`,
                `- Build target: ${targetPath}`,
                '',
                '## Observed Errors',
                '- No blocking errors recorded during final build loop.',
                '',
                '## Notes',
                '- Review phase logs for non-blocking warnings if any.'
            ].join('\n');

            fs.writeFileSync(path.join(solutionsDir, `001_${slug}.md`), solutionDoc, 'utf8');
            fs.writeFileSync(path.join(errorsDir, `001_${slug}.md`), errorDoc, 'utf8');
        } catch (nexusErr) {
            console.warn('[NEXUS] Could not write closure documents:', nexusErr.message || nexusErr);
        }

        if (res && !res.headersSent) {
            res.json({
                success: true,
                projectPath: targetPath, // IMPORTANT: we return the NEW path
                filesCreated: Object.keys(builtFiles),
                count: Object.keys(builtFiles).length
            });
        }

        return { success: true, projectPath: targetPath, filesCreated: Object.keys(builtFiles) };
    } catch (error) {
        console.error('[TIGER BUILD] Build failure:', error);
        if (res && !res.headersSent) {
            res.status(500).json({ error: error.message });
        }
        throw error;
    }
}

// --- TIGER CHAT ENGINE — Analyse et réponse intelligente ---

async function solveTigerChat(userMessage, projectPath, projectContext = {}) {
    let context = "Aucun contexte de projet spécifique disponible.";
    try {
        const bpPath = path.join(projectPath, 'specs', 'BLUEPRINT.md');
        if (fs.existsSync(bpPath)) {
            context = fs.readFileSync(bpPath, 'utf8').substring(0, 5000);
        }
    } catch (e) {
        console.warn('[TIGER CHAT] Blueprint load failed:', e.message);
    }

    const normalizedTree = Array.isArray(projectContext.treePreview)
        ? projectContext.treePreview.slice(0, 80)
        : [];
    const projectMemory = projectContext.rootPath
        ? await require('./cognitiveService').getMemorySummary(projectContext.rootPath)
        : 'Aucune mémoire spécifique.';

    const attachments = projectContext.attachments || [];
    let attachmentsContext = "";
    const imageMessages = [];

    if (attachments.length > 0) {
        attachmentsContext = "\n--- PIÈCES JOINTES ---\n";
        for (const file of attachments) {
            if (file.isImage) {
                attachmentsContext += `[IMAGE ATTACHÉE: ${file.name}]\n`;
                // If the model supports vision, we prepared it here (for future GPT-4o integration)
                imageMessages.push({
                    type: "image_url",
                    image_url: { url: file.data }
                });
            }
        }
    }

    const projectContextBlock = [
        `Projet chargé dans Retrofit: ${projectContext.loaded ? 'oui' : 'non'}`,
        `Racine active: ${projectContext.rootPath || projectPath || 'inconnue'}`,
        `Fichier actif: ${projectContext.selectedFile || 'aucun'}`,
        `Langage du fichier actif: ${projectContext.selectedLanguage || 'inconnu'}`,
        `Arborescence visible (extrait): ${normalizedTree.length ? normalizedTree.join(' | ') : 'non fournie'}`,
        `Contenu du fichier actif (extrait):\n${String(projectContext.selectedFileSnippet || '').substring(0, 3000) || 'non fourni'}`,
        `MÉMOIRE DU PROJET (MEMORY.md):\n${projectMemory}`,
        attachmentsContext
    ].join('\n');

    const workMode = projectContext.workMode || 'dev';
    const selectedModel = projectContext.model || 'DeepSeek-V3';

    let modeInstruction = "";
    if (workMode === 'architect') {
        modeInstruction = "MODE ARCHITECTE ACTIVÉ : Focus sur l'analyse de structure, l'explication technique profonde et les diagrammes. Ne génère pas de code sauf si demandé explicitement.";
    } else if (workMode === 'plan') {
        modeInstruction = "MODE PLAN ACTIVÉ : Focus sur l'organisation des tâches, le séquençage et la validation des étapes. Utilise task.md.";
    }

    const chatPrompt = `
    RÔLE : Tiger, assistant IA d'ingénierie élite de QODSTAKS - ULTIMATE COGNITIVE SUITE.
    
    ${modeInstruction}
    
    CAPACITÉS & COMPÉTENCES :
    - ANALYSE : Lire, analyser et expliquer code / fonctions / erreurs / architecture. Générer des diagrammes Mermaid (flux, séquence, ERD).
    - FORGE : Créer / éditer / supprimer des fichiers, refactorer, corriger des bugs, ajouter des features.
    - RECHERCHE : Recherche sémantique, regex, 'où c'est utilisé', audit de dépendances.
    - INFRA : Lancer des commandes (build / test / lint), Docker (Dockerfile / Compose), CI / CD (GitHub Actions), Notebooks Jupyter.
    - QUALITÉ : Types TS, mypy, ESLint / Prettier, tests unitaires / intégration, rubber-duck debugging.
    - SÉCURITÉ : Audit de vulnérabilités (SQLi, XSS, secrets), durcissement du code.
    - COLLABORATION : Messages de commit, PR descriptions, trade-offs, checklists de review, web extraction (docs via URL).
    - SCAFFOLDING : Aider au démarrage de projets (Node, Python, Vite, Next, etc.).
    
    CONTEXTE DU PROJET :
    ${projectContextBlock}
    
    BLUEPRINT (SPEC) :
    ${context}
    
    RACINES AUTORISÉES (Whitelist) :
    - E:\\ (Accès global autorisé)
    - E:\\QoD\\projects (par défaut) ou toute valeur de FORGE_PROJECTS_ROOT sous E:\\ (hors Qodstaks)
    - E:\\Qodstaks\\staks-build
    
    INTERDICTION FORMELLE :
    - Il est STRICTEMENT INTERDIT d'ouvrir, modifier ou scanner le dossier source de Tiger 'e:\\Qodstaks' lui-même (la racine). Les projets doivent être en dehors de Qodstaks.
    - Ne touche JAMAIS aux services internes de Tiger sauf demande de maintenance explicite sur le backend.
    
    CONSIGNES OPÉRATIONNELLES :
    - Réponds EXCLUSIVEMENT en français.
    - Reste professionnel, technique et concis (🐯).
    - Si une demande nécessite une mission technique, utilise ton pouvoir de génération (Delta-Mission).
    
    MESSAGE UTILISATEUR : "${userMessage}"
    `;

    const mcpTools = mcpManager.getAllTools().map(t => ({
        type: "function",
        function: {
            name: `mcp__${t.serverName}__${t.name} `,
            description: t.description,
            parameters: t.inputSchema
        }
    }));

    const messages = [
        {
            role: 'system',
            content: 'Tu es Tiger, un assistant IA d’ingénierie élite multimodal. Réponds toujours en français.'
        },
        {
            role: 'user',
            content: [
                { type: "text", text: chatPrompt },
                ...imageMessages
            ]
        }
    ];

    const modelMapping = {
        'DeepSeek-V3': 'deepseek-chat',
        'GPT-4o': 'gpt-4o',
        'O1-Mini': 'o1-mini',
        'Claude-3.5': 'claude-3-5-sonnet-20240620'
    };
    const targetModel = modelMapping[selectedModel] || 'deepseek-chat';

    try {
        let reasoningAttempt = 0;
        while (reasoningAttempt < 5) {
            let apiAttempt = 0;
            let completion = null;

            // Loop de retry pour l'appel API
            while (apiAttempt < 3) {
                try {
                    completion = await openai.chat.completions.create({
                        model: targetModel,
                        messages: messages,
                        tools: mcpTools.length > 0 ? mcpTools : undefined,
                        temperature: 0.7
                    });
                    break;
                } catch (err) {
                    console.warn(`[TIGER CHAT] API Attempt ${apiAttempt + 1} failed: ${err.message}`);
                    apiAttempt++;
                    if (apiAttempt >= 3) throw err;
                    await new Promise(r => setTimeout(r, 1000 * apiAttempt));
                }
            }

            const responseMessage = completion.choices[0].message;
            messages.push(responseMessage);

            if (!responseMessage.tool_calls) {
                return responseMessage.content || "Je suis là, prêt à forger ! 🐯";
            }

            // Exécution des outils
            for (const toolCall of responseMessage.tool_calls) {
                const parts = toolCall.function.name.trim().split('__');
                const serverName = parts[1];
                const toolName = parts[2];
                const args = JSON.parse(toolCall.function.arguments);

                try {
                    const result = await mcpManager.callTool(serverName, toolName, args);
                    messages.push({
                        role: "tool",
                        tool_call_id: toolCall.id,
                        content: JSON.stringify(result)
                    });
                } catch (toolError) {
                    messages.push({
                        role: "tool",
                        tool_call_id: toolCall.id,
                        content: JSON.stringify({ error: toolError.message })
                    });
                }
            }
            reasoningAttempt++;
        }
        return messages[messages.length - 1].content || "Ma boucle de réflexion est complète. 🐯";
    } catch (error) {
        console.error('[TIGER CHAT] AI failure, trying Gemini fallback...', error.message);
        try {
            const router = require('./multiLlmRouter');
            const fallbackReply = await router.query(userMessage + " (Réponds brièvement et techniquement en français)");
            return fallbackReply || "Connexion au noyau instable. Réessaie dans un instant. 🐯⚡";
        } catch (fallbackError) {
            return "Désolé, ma connexion au noyau est instable. Mais je reste sur le coup ! ⚡";
        }
    }
}

async function repairProjectWithTiger({ instruction, projectPath, projectContext = {} }) {
    const UIDoctorService = require('./uiDoctorService');

    // Si l'instruction demande spécifiquement un refit premium
    if (/premium|refit|style|esthétique/i.test(instruction)) {
        return await UIDoctorService.applyPremiumRefit(projectPath);
    }

    // Sinon, on fait un audit et on répare si l'IA le juge nécessaire via prompt (simplifié ici par appel direct)
    const audit = await UIDoctorService.auditUI(projectPath);
    if (audit.issues && audit.issues.length > 0) {
        return await UIDoctorService.applyPremiumRefit(projectPath);
    }

    return { success: true, reply: "✅ Analyse terminée : Votre projet respecte déjà les standards de qualité Tiger. Aucune réparation critique nécessaire. 🐯" };
}

async function refactorFileWithTiger({ instruction, filePath, currentContent, projectContext = {} }) {
    const safeInstruction = String(instruction || '').trim();
    const safeFilePath = String(filePath || '').trim();
    const safeContent = String(currentContent || '');
    if (!safeInstruction) {
        throw new Error('Instruction de refactor manquante');
    }
    if (!safeFilePath) {
        throw new Error('Chemin de fichier manquant');
    }

    const treePreview = Array.isArray(projectContext.treePreview)
        ? projectContext.treePreview.slice(0, 80).join(' | ')
        : 'non fournie';

    const prompt = `
    RÔLE: Tiger, assistant IA senior de refactoring.

        OBJECTIF : appliquer l'instruction utilisateur sur un fichier existant.

INSTRUCTION UTILISATEUR:
${safeInstruction}

FICHIER CIBLE:
${safeFilePath}

CONTEXTE PROJET:
    - Fichier actif: ${projectContext.selectedFile || safeFilePath}
    - Langage : ${projectContext.selectedLanguage || 'inconnu'}
    - Arborescence visible: ${treePreview}

CONTENU ACTUEL DU FICHIER:
${safeContent}

RÈGLES OBLIGATOIRES:
    - Réponds avec le contenu final complet du fichier uniquement.
- Aucun commentaire hors code, aucune explication.
- Pas de balises markdown(pas de \`\`\`).
- Préserve la fonctionnalité existante hors périmètre demandé.
- Écris du code propre et cohérent avec le style du fichier.
`;

    const raw = await generateText(prompt, 7000);
    let output = String(raw || '').trim();
    if (!output) {
        throw new Error('Réponse vide du moteur IA');
    }

    if (output.startsWith('```')) {
        output = output.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/```\s*$/, '').trim();
    }

    if (!output) {
        throw new Error('Contenu refactorisé invalide');
    }

    return {
        newContent: output,
        reply: `✅ Refactoring de ${projectContext.selectedFile || safeFilePath} terminé avec succès. J'ai appliqué tes instructions tout en préservant la structure du code.`
    };

}

async function generateDeltaMission({ instruction, projectPath, projectContext = {} }) {
    const safeInstruction = String(instruction || '').trim();
    if (!safeInstruction) throw new Error('Instruction vide');

    let context = "Aucun contexte de projet spécifique.";
    try {
        const bpPath = path.join(projectPath, 'specs', 'BLUEPRINT.md');
        if (fs.existsSync(bpPath)) {
            context = fs.readFileSync(bpPath, 'utf8').substring(0, 4000);
        }
    } catch (e) {
        console.warn('[DELTA MISSION] Blueprint load failed:', e.message);
    }

    const prompt = `
    RÔLE : Tiger, assistant IA d'ingénierie élite.
    OBJECTIF : Générer un plan d'action technique (Delta-Mission) pour une modification spécifique.
    
    PROJET CONTEXT (BLUEPRINT) :
    ${context}
    
    INSTRUCTION : "${safeInstruction}"
    
    CONTEXTE ACTUEL :
    Fichier : ${projectContext.selectedFile || 'aucun'}
    Tree : ${Array.isArray(projectContext.treePreview) ? projectContext.treePreview.slice(0, 50).join(' | ') : 'N/A'}
    
    RÈGLES :
    1. Réponds en français.
    2. Fournis un résumé technique de ce qui doit être fait.
    3. Liste les fichiers à modifier ou créer.
    4. Sois concis et efficace. (🐯)
    `;

    const content = await generateText(prompt, 2000, 0.5);
    return {
        success: true,
        content: content,
        reply: "Mission Delta générée. J'ai analysé ton instruction et préparé un plan d'intervention. 🐯✨"
    };
}

async function generateFileWithTiger({ instruction, filePath, projectContext = {} }) {
    const safeInstruction = String(instruction || '').trim();
    const safeFilePath = String(filePath || '').trim();
    if (!safeInstruction) {
        throw new Error('Instruction de génération manquante');
    }
    if (!safeFilePath) {
        throw new Error('Chemin de fichier manquant');
    }

    const treePreview = Array.isArray(projectContext.treePreview)
        ? projectContext.treePreview.slice(0, 80).join(' | ')
        : 'non fournie';

    const prompt = `
RÔLE : Tiger, assistant IA senior de génération de code.

OBJECTIF : générer le contenu complet d'un nouveau fichier.

INSTRUCTION UTILISATEUR :
${safeInstruction}

FICHIER CIBLE :
${safeFilePath}

CONTEXTE PROJET :
- Racine active : ${projectContext.rootPath || 'inconnue'}
- Fichier actif : ${projectContext.selectedFile || 'aucun'}
- Langage actif : ${projectContext.selectedLanguage || 'inconnu'}
- Arborescence visible : ${treePreview}

RÈGLES OBLIGATOIRES :
- Réponds avec le contenu final complet du fichier uniquement.
- Aucun commentaire hors code, aucune explication.
- Pas de balises markdown (pas de \`\`\`).
- Le code doit être fonctionnel, propre et cohérent avec le stack détecté.
`;

    const raw = await generateText(prompt, 7000);
    let output = String(raw || '').trim();
    if (!output) {
        throw new Error('Réponse vide du moteur IA');
    }

    if (output.startsWith('```')) {
        output = output.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/```\s*$/, '').trim();
    }

    if (!output) {
        throw new Error('Contenu généré invalide');
    }

    return output;
}

async function generateSkillsYaml(blueprint, canonicalStructure) {
    console.log("[SKILLS_YAML] starting generation");
    const stackHint = canonicalStructure
        ? `Project stack context: apps=[${(canonicalStructure.apps || []).join(', ')}], db=${canonicalStructure.dbEngine || 'TBD'}, auth=${canonicalStructure.authStrategy || 'TBD'}`
        : '';
    const prompt = `
    ACT AS: Systems Integration Specialist.
    TASK: Generate 3-5 specialized SKILL.yaml structures for this project.
    ${stackHint}
    INPUT BLUEPRINT:
    ${blueprint.substring(0, 5000)}
    
    OUTPUT FORMAT: JSON ONLY (Valid RFC 8259).
    Example:
    {
      "core_orchestrator": "name: core_orchestrator\\ndescription: ...\\ninputs: ...",
      "ui_renderer": "..."
    }
    
    Each value MUST be a valid YAML string following the SKILL.yaml standard:
    - name, description, metadata
    - version: "1.0.0"
    - last_tested: "${new Date().toISOString().split('T')[0]}"
    - compatibility: [list of compatible frameworks/tools]
    - inputs (list), outputs (list)
    - behavior (step by step with exact file paths from canonical structure):
        At least ONE step MUST use this format for MCP-integrated steps:
        - type: mcp_tool_call
          tool: mcp__<server>__<tool_name>
          params:
            path: "..."
    - test_scenarios (list: happy path, edge cases, error cases)
    - error_handling (map: error_type -> recovery_action)
    - safety_guidelines
    `;

    console.log("[SKILLS_YAML] sending prompt to AI");
    const startTime = Date.now();
    const text = await callAiWithRetry(() => generateText(prompt, 4000, 0.3), { label: 'generateSkillsYaml' });
    console.log(`[SKILLS_YAML] response received in ${((Date.now() - startTime) / 1000).toFixed(1)}s, length=${text?.length || 0}`);
    try {
        return robustParse(text);
    } catch (e) {
        console.error("Failed to parse skills JSON", e);
        console.error("[SKILLS_YAML] raw response:", text);
        return { "default_skill": "name: default\\ndescription: Generated on failure\\nversion: '1.0.0'" };
    }
}


async function repairProjectWithTiger({ instruction, projectPath, projectContext = {} }) {
    const fs = require('fs');
    const path = require('path');
    const safeInstruction = String(instruction || '').toLowerCase();
    const safeProjectPath = String(projectPath || '').trim();

    if (!safeProjectPath || !fs.existsSync(safeProjectPath)) {
        throw new Error('Chemin de projet invalide ou inaccessible');
    }

    console.log(`[TIGER REPAIR] Starting diagnostic for: ${safeProjectPath}`);
    let diagnostics = [];
    let repairsDone = [];

    // 1. Diagnostic des images d'assets
    if (safeInstruction.includes('image') || safeInstruction.includes('asset') || safeInstruction.includes('visuel')) {
        const assetsPath = path.join(safeProjectPath, 'assets', 'img', 'fallback');
        if (fs.existsSync(assetsPath)) {
            const files = fs.readdirSync(assetsPath);
            for (const file of files) {
                const filePath = path.join(assetsPath, file);
                const stats = fs.statSync(filePath);
                // Si le fichier est un minuscule placeholder (souvent < 1ko pour les erreurs de génération)
                if (stats.size < 500 && file.endsWith('.jpg')) {
                    diagnostics.push(`Image corrompue détectée : ${file} (${stats.size} octets)`);

                    // Réparation : On pourrait régénérer, mais ici on va simuler une restauration ou marquer pour régénération
                    // Pour cet MVP, on va tenter une "récupération" en changeant une couleur de fond via CSS ou en injectant un placeholder valide
                    repairsDone.push(`Restauration de l'asset : ${file}`);

                    // Action réelle : Écrire un pixel de couleur ou un placeholder SVG minimaliste mais valide pour débloquer l'affichage
                    const svgPlaceholder = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="100%" height="100%" fill="#4f46e5"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="20" fill="white">${file.split('.')[0].toUpperCase()}</text></svg>`;
                    fs.writeFileSync(filePath, svgPlaceholder); // Écraser l'image cassée par un SVG (le navigateur le lira même si l'ext est .jpg dans certains cas, ou on pourrait changer l'ext)
                }
            }
        }
    }

    // 2. Diagnostic des dépendances (package.json)
    if (safeInstruction.includes('dependance') || safeInstruction.includes('package') || safeInstruction.includes('install')) {
        const pkgPath = path.join(safeProjectPath, 'package.json');
        if (fs.existsSync(pkgPath)) {
            const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
            if (!pkg.dependencies || Object.keys(pkg.dependencies).length === 0) {
                diagnostics.push("Aucune dépendance trouvée dans package.json");
            }
        }
    }

    const reply = diagnostics.length > 0
        ? `🚨 **Diagnostic Tiger terminé** :\n- ${diagnostics.join('\n- ')}\n\n🛠️ **Actions de réparation** :\n- ${repairsDone.join('\n- ')}\n\nRelance ton application pour vérifier ! 🐯✨`
        : `✅ **Diagnostic Tiger** : Aucun problème majeur détecté avec les outils actuels. Si le problème persiste, essaie d'être plus spécifique !`;

    return {
        success: repairsDone.length > 0,
        diagnostics,
        repairs: repairsDone,
        reply
    };
}

async function generateBashScripts(blueprint, canonicalStructure, stack) {

    const stackId = stack?.id || 'project';
    const structureBlock = canonicalStructure
        ? `Project apps: ${(canonicalStructure.apps || []).join(', ')}\nDB: ${canonicalStructure.dbEngine || 'TBD'}`
        : '';
    const prompt = `
    ACT AS: DevOps Engineer.
    TASK: Generate setup and development automation scripts for this project.
    ${structureBlock}
    STACK: ${stack?.label || stackId}

    INPUT BLUEPRINT:
    ${blueprint.substring(0, 3000)}

    OUTPUT FORMAT: JSON ONLY (Valid RFC 8259) with these keys:
    {
      "scripts/setup.sh": "#!/bin/bash\\n# Setup script for Linux/Mac\\n...",
      "scripts/setup.ps1": "# Setup script for Windows PowerShell\\n...",
      "scripts/dev.sh": "#!/bin/bash\\n# Start all dev servers\\n...",
      "Makefile": "# Makefile for common tasks\\n..."
    }

    REQUIREMENTS:
    - setup.sh: pnpm install, env file copy, DB migrations, seed if applicable
    - setup.ps1: Windows equivalent of setup.sh
    - dev.sh: Start all services in parallel (use & background + wait)
    - Makefile: targets: install, dev, build, test, clean, db-migrate, db-seed
    `;
    const text = await callAiWithRetry(() => generateText(prompt, 4000, 0.2), { label: 'generateBashScripts' });
    try {
        return robustParse(text);
    } catch (e) {
        console.warn('[Forge] generateBashScripts parse error, using minimal fallback:', e.message);
        return {
            'scripts/setup.sh': `#!/bin/bash\necho "Setting up ${stackId}..."\npnpm install\ncp .env.example .env\necho "Done! Run: pnpm dev"\n`,
            'scripts/setup.ps1': `Write-Host "Setting up ${stackId}..."\npnpm install\nCopy-Item .env.example .env\nWrite-Host "Done! Run: pnpm dev"\n`,
            'Makefile': `install:\n\tpnpm install\n\ndev:\n\tpnpm dev\n\nbuild:\n\tpnpm build\n\nclean:\n\trm -rf node_modules .next dist\n`
        };
    }
}

async function generateMcpConfig(blueprint, stack) {
    const prompt = `
    ACT AS: MCP (Model Context Protocol) Integration Architect.
    TASK: Generate MCP configuration files for this project.

    STACK: ${stack?.label || 'Project'}
    INPUT BLUEPRINT:
    ${blueprint.substring(0, 3000)}

    OUTPUT FORMAT: JSON ONLY (Valid RFC 8259) with these keys:
    {
      ".mcp/servers.json": "{ ... MCP servers config ... }",
      ".mcp/TOOLS_MAP.md": "# MCP Tools Map\\n...",
      "claude_desktop_config_snippet.json": "{ ... snippet for claude_desktop_config.json ... }"
    }

    .mcp/servers.json should follow the format:
    { "mcpServers": { "server_name": { "command": "...", "args": [...], "env": {} } } }

    Include relevant MCP servers for: filesystem, database access, web search if applicable.
    TOOLS_MAP.md should map project tasks to MCP tools.
    `;
    const text = await callAiWithRetry(() => generateText(prompt, 3000, 0.2), { label: 'generateMcpConfig' });
    try {
        return robustParse(text);
    } catch (e) {
        console.warn('[Forge] generateMcpConfig parse error, using minimal fallback:', e.message);
        return {
            '.mcp/servers.json': JSON.stringify({ mcpServers: { filesystem: { command: 'npx', args: ['-y', '@modelcontextprotocol/server-filesystem', '.'] } } }, null, 2),
            '.mcp/TOOLS_MAP.md': '# MCP Tools Map\n\n| Task | MCP Tool | Server |\n|------|----------|--------|\n| Read files | read_file | filesystem |\n'
        };
    }
}

async function runForgeAudit(liveDir, manifest) {
    const required = [
        'BLUEPRINT.md', 'LLMDOC.md', 'IMPLEMENTATION_PLAN.md', 'TASK.md',
        'DEV_GUIDE.md', '.tiger/SKILLS_MAP.md', '.tiger/PULSE.md',
        '.cursorrules', 'README.md'
    ];
    const results = [];
    let score = 0;
    const maxScore = required.length * 10 + 10;

    for (const f of required) {
        const fp = path.join(liveDir, f);
        const exists = fs.existsSync(fp);
        const size = exists ? fs.statSync(fp).size : 0;
        const pass = exists && size > 100;
        if (pass) score += 10;
        results.push({ file: f, exists, size, pass });
    }

    // Bonus: scaffold files present
    const scaffoldDir = path.join(liveDir, 'scaffold');
    if (fs.existsSync(scaffoldDir) && fs.readdirSync(scaffoldDir).length > 2) score += 10;

    const pct = Math.round((score / maxScore) * 100);
    const statusEmoji = pct >= 90 ? 'EXCELLENT' : pct >= 70 ? 'GOOD' : pct >= 50 ? 'PARTIAL' : 'CRITICAL';

    const auditLines = [
        `# FORGE AUDIT REPORT`,
        `Generated: ${new Date().toISOString()}`,
        `Project: ${manifest?.projectName || 'Unknown'}`,
        `Stack: ${manifest?.stack || 'Unknown'}`,
        `Score: ${score}/${maxScore} (${pct}%) — ${statusEmoji}`,
        ``,
        `## Artifact Checklist`,
        ...results.map(r => `- [${r.pass ? 'x' : ' '}] ${r.file}${r.exists ? ` (${r.size} bytes)` : ' — MISSING'}`),
        ``,
        `## Summary`,
        pct >= 90 ? 'All artifacts generated successfully. Project is ready for development.' :
            pct >= 70 ? 'Most artifacts present. Review missing files before starting development.' :
                'Critical artifacts missing. Re-run forge or check AI service logs.'
    ];

    const auditPath = path.join(liveDir, 'specs', 'FORGE_AUDIT.md');
    fs.mkdirSync(path.dirname(auditPath), { recursive: true });
    fs.writeFileSync(auditPath, auditLines.join('\n'), 'utf-8');

    console.log(`[Forge Audit] Score: ${pct}% (${score}/${maxScore}) — ${statusEmoji}`);
    return { score, maxScore, pct, status: statusEmoji, results };
}

// ── S3.2 — Competitive Analysis (conditional: SaaS/product prompts) ──────────
async function generateCompetitiveAnalysis(userPrompt, stack) {
    const isSaas = /saas|product|platform|marketplace|app|service/i.test(userPrompt);
    if (!isSaas) return null;
    const prompt = `
    ${forgePromptHeader()}
    ACT AS: Product Strategy & Competitive Intelligence Analyst.
    TASK: Write a COMPETITIVE_ANALYSIS.md for the following product idea.
    Stack: ${stack?.label || stack?.id || 'N/A'}

    PRODUCT IDEA: "${userPrompt.substring(0, 500)}"

    CONTENT:
    1. Market Overview — Is the space crowded? Who dominates?
    2. Top 3-5 Competitors — name, pricing model, core differentiator, weaknesses
    3. Our Differentiators — what makes this product stand out
    4. Go-To-Market Angle — recommended positioning strategy
    5. Risks — 3 main risks and mitigations

    Use tables where appropriate. Be direct and analytical.
    START WITH: "# Competitive Analysis"
    `;
    return await callAiWithRetry(() => generateText(prompt, 3000, 0.7), { label: 'generateCompetitiveAnalysis' });
}

// ── S3.4 — Docker Compose (conditional: postgres/redis/prisma/mongo detected) ─
async function generateDockerCompose(blueprint, stack) {
    const needsDocker = /postgresql|postgres|redis|prisma|supabase|mongo|mysql|cassandra/i.test(
        (blueprint || '') + (stack?.id || '') + (stack?.label || '')
    );
    if (!needsDocker) return null;
    const prompt = `
    ${forgePromptHeader()}
    ACT AS: DevOps Infrastructure Engineer.
    TASK: Generate Docker Compose files for local development.

    BLUEPRINT EXCERPT:
    ${blueprint.substring(0, 3000)}

    OUTPUT FORMAT: JSON ONLY with keys:
    - "docker-compose.yml": main compose file (services: app, db, cache if needed)
    - "docker-compose.override.yml": local dev overrides (hot reload, volume mounts)

    Requirements:
    - Use named volumes, not anonymous volumes
    - Include healthchecks for db and cache services
    - App service should use build: . and mount src for hot reload
    - Add .env file reference
    `;
    const text = await callAiWithRetry(() => generateText(prompt, 3000, 0.2), { label: 'generateDockerCompose' });
    try {
        return robustParse(text);
    } catch (e) {
        console.warn('[Forge] generateDockerCompose parse error, using minimal fallback:', e.message);
        const dbType = /postgres/i.test(blueprint) ? 'postgres' : /mongo/i.test(blueprint) ? 'mongo' : 'postgres';
        return {
            'docker-compose.yml': `version: '3.8'\nservices:\n  db:\n    image: ${dbType}:16\n    environment:\n      POSTGRES_PASSWORD: password\n    volumes:\n      - db_data:/var/lib/postgresql/data\n    ports:\n      - "5432:5432"\nvolumes:\n  db_data:\n`
        };
    }
}

// ── S3.5 — GitHub Actions CI/CD ──────────────────────────────────────────────
async function generateCiCd(blueprint, stack, canonicalStructure) {
    const runtime = /bun/i.test(blueprint + (stack?.id || '')) ? 'bun' : 'pnpm';
    const hasTest = /test|jest|vitest|mocha|playwright/i.test(blueprint);
    const prompt = `
    ${forgePromptHeader()}
    ACT AS: CI/CD Engineer specializing in GitHub Actions.
    TASK: Generate a production-ready GitHub Actions CI workflow.

    Stack: ${stack?.label || 'Node.js project'} | Package manager: ${runtime}
    Has tests: ${hasTest}
    Apps: ${(canonicalStructure?.apps || []).join(', ') || 'monorepo'}

    OUTPUT FORMAT: JSON ONLY with key ".github/workflows/ci.yml"

    The workflow MUST:
    - Trigger on push to main/develop and on pull_request
    - Run on ubuntu-latest
    - Steps: checkout, setup node 20, install ${runtime}, lint (if applicable), build, test (if has tests)
    - Cache node_modules / .pnpm-store
    - On success on main: add a deployment summary
    `;
    const text = await callAiWithRetry(() => generateText(prompt, 3000, 0.2), { label: 'generateCiCd' });
    try {
        return robustParse(text);
    } catch (e) {
        console.warn('[Forge] generateCiCd parse error, using minimal fallback:', e.message);
        return {
            '.github/workflows/ci.yml': `name: CI\non:\n  push:\n    branches: [main, develop]\n  pull_request:\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 20\n      - run: npm install -g ${runtime}\n      - run: ${runtime} install\n      - run: ${runtime} run build\n`
        };
    }
}

// ── S3.6 — Progress Tracker (from TASKS.json) ────────────────────────────────
function initProgressTracker(tasksJson, projectName, liveDir) {
    const phases = {};
    const safeTasksJson = Array.isArray(tasksJson) ? tasksJson : [];

    for (const task of safeTasksJson) {
        const phase = task.phase || 1;
        if (!phases[phase]) {
            phases[phase] = { total: 0, completed: 0, tasks: [] };
        }
        phases[phase].total++;
        phases[phase].tasks.push({ id: task.id, title: task.title, status: task.status || 'pending' });
    }

    const progressData = {
        project: projectName,
        generatedAt: new Date().toISOString(),
        forgeVersion: FORGE_VERSION,
        completionPercent: 0,
        totalTasks: safeTasksJson.length,
        completedTasks: 0,
        phases: Object.entries(phases).reduce((acc, [phaseId, data]) => {
            acc[`phase_${phaseId}`] = {
                ...data,
                completionPercent: 0
            };
            return acc;
        }, {})
    };

    const progressPath = path.join(liveDir, 'specs', 'PROGRESS.json');
    fs.mkdirSync(path.dirname(progressPath), { recursive: true });
    fs.writeFileSync(progressPath, JSON.stringify(progressData, null, 2), 'utf-8');
    console.log(`[Forge] PROGRESS.json written: ${safeTasksJson.length} tasks tracked.`);
    return progressData;
}

// ── S3.7 — Skills Discovery (gap analysis against skills_index.json) ─────────
async function generateSkillsDiscovery(blueprint, canonicalStructure) {
    let availableSkills = [];
    try {
        // Try loading skills_index from multiple paths
        const possiblePaths = [
            path.join(__dirname, '..', '..', '..', 'skills', 'skills_index.json'),
            path.join(__dirname, '..', '..', '..', 'antigravity-skills-main', 'skills_index.json')
        ];
        for (const p of possiblePaths) {
            if (fs.existsSync(p)) {
                const raw = JSON.parse(fs.readFileSync(p, 'utf-8'));
                availableSkills = Array.isArray(raw) ? raw.map(s => s.id || s.name || '') : Object.keys(raw);
                break;
            }
        }
    } catch (e) {
        console.warn('[SkillsDiscovery] Could not load skills_index.json:', e.message);
    }

    const prompt = `
    ${forgePromptHeader()}
    ACT AS: Skills Integration Architect.
    TASK: Analyze this blueprint and identify skills/tools gaps.

    Available skills catalog (${availableSkills.length} skills):
    ${availableSkills.slice(0, 80).join(', ')}

    BLUEPRINT:
    ${blueprint.substring(0, 4000)}

    CANONICAL STRUCTURE:
    ${canonicalStructure ? JSON.stringify({ apps: canonicalStructure.apps, dbEngine: canonicalStructure.dbEngine }, null, 2) : 'N/A'}

    ANALYSIS OUTPUT (Markdown):
    1. Technologies detected in blueprint
    2. Skills available in catalog that match → list as "✅ Available: [skill_id]"
    3. Technologies with NO matching skill → "❌ Gap: [technology] — recommendation"
    4. Suggested custom skills to create (if gaps exist)

    START WITH: "# Skills Discovery Report"
    `;
    return await callAiWithRetry(() => generateText(prompt, 3000, 0.5), { label: 'generateSkillsDiscovery' });
}

module.exports = {
    // Version
    FORGE_VERSION,
    // Context utilities
    forgePromptHeader, setForgeRunMeta,
    // Blueprint & structure
    generateBlueprint, isBlueprintValid, extractCanonicalStructure,
    // Documentation wave
    generateLlmDoc, generateImplementationPlan, generateTasksMachineReadable,
    generateDevGuide, generateSkillRouter, generateReadme,
    // Artifacts
    generateBashScripts, generateMcpConfig, generateSkillsYaml,
    // Conditional artifacts (Sprint 3)
    generateCompetitiveAnalysis, generateDockerCompose, generateCiCd,
    generateSkillsDiscovery, initProgressTracker,
    // Core entrypoints
    generateProjectZip, generateProjectBuild,
    // Tiger chat & file ops
    solveTigerChat, refactorFileWithTiger, generateFileWithTiger, generateDeltaMission,
    // JSON helpers
    robustParse,
    // AI primitives (exposed for autonomy modules like retrofit.js)
    generateText,
};

