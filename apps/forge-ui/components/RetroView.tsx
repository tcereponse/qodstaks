import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    ChevronRight,
    ChevronDown,
    FileText,
    Folder,
    Search,
    Terminal,
    ArrowRight,
    Loader2,
    X,
    Database,
    Save,
    Edit2,
    Trash2 as TrashIcon,
    CheckCircle2,
    Plus,
    Zap,
    Shield,
    Maximize2,
    Minimize2,
    Activity,
    Stethoscope,
    MessageSquare,
    Files,
    Settings as SettingsIcon,
    Mic,
    AlertTriangle,
    Check
} from 'lucide-react';

import { FileNode, ConversionResult, LogEntry } from '../types';

// ── Autonomy Pipeline Types ─────────────────────────────────────
type AutonomyStatus = 'running' | 'done' | 'error' | 'skip';
interface AutonomyPhaseState {
    status: AutonomyStatus;
    data: Record<string, unknown>;
}
interface AutonomyState {
    audit?: AutonomyPhaseState;
    gap_fill?: AutonomyPhaseState;
    dep_fix?: AutonomyPhaseState;
    env_boot?: AutonomyPhaseState;
    validate?: AutonomyPhaseState;
    complete?: AutonomyPhaseState;
}
import Editor from '@monaco-editor/react';


import { TigerUnifiedPanel } from './TigerUnifiedPanel';
import { TigerCapabilitiesPanel } from './TigerCapabilitiesPanel';
import { ApiKeyManager } from './ApiKeyManager';
import { askTigerUnified } from '../services/tigerUnifiedService';
import TerminalPanel from './TerminalPanel';
import { UiUxWorkspace } from '../uiux/UiUxWorkspace';


const FileTreeNode: React.FC<{
    node: FileNode,
    onSelect: (p: string) => void,
    onRefresh: () => void,
    onAdd: (type: 'file' | 'folder', target: string) => void,
    root: string,
    level: number,
    openPaths: Set<string>,
    togglePath: (path: string) => void,
    activeCreation: { type: 'file' | 'folder', target: string, name: string } | null,
    setCreationName: (val: string) => void,
    onConfirmCreation: () => void,
    onCancelCreation: () => void,
    selectedFile: string | null
}> = ({
    node, onSelect, onRefresh, onAdd, root, level,
    openPaths, togglePath, activeCreation,
    setCreationName, onConfirmCreation, onCancelCreation,
    selectedFile
}) => {
        const isOpen = openPaths.has(node.path);
        const [isRenaming, setIsRenaming] = useState(false);
        const [newName, setNewName] = useState(node.name);
        const [showContextMenu, setShowContextMenu] = useState<{ x: number, y: number } | null>(null);
        const isDir = node.type === 'directory';

        const handleContextMenu = (e: React.MouseEvent) => {
            e.preventDefault();
            setShowContextMenu({ x: e.clientX, y: e.clientY });
        };

        const handleDelete = async () => {
            if (!confirm(`Supprimer ${node.name} ?`)) return;
            try {
                await fetch('/api/delete-item', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ path: node.path, rootPath: root })
                });
                onRefresh();
            } catch (e) { console.error(e); }
            setShowContextMenu(null);
        };

        const handleRename = async () => {
            if (newName === node.name) {
                setIsRenaming(false);
                return;
            }
            const oldDirPath = node.path.substring(0, node.path.lastIndexOf(node.name));
            const newPath = oldDirPath + (oldDirPath ? '/' : '') + newName;

            try {
                await fetch('/api/rename-item', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ oldPath: node.path, newPath, rootPath: root })
                });
                onRefresh();
            } catch (e) { console.error(e); }
            setIsRenaming(false);
            setShowContextMenu(null);
        };

        return (
            <div className="relative">
                <div
                    onClick={() => isDir ? togglePath(node.path) : onSelect(node.path)}
                    onContextMenu={handleContextMenu}
                    className={`flex items-center gap-1.5 py-1 px-2 rounded cursor-pointer transition-colors group ${selectedFile === node.path ? 'bg-indigo-600/20 text-indigo-400' : 'hover:bg-slate-800/50'}`}
                >
                    <span className="text-slate-600 group-hover:text-slate-400 transition-colors">
                        {isDir ? (isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />) : <FileText size={14} className="text-slate-500" />}
                    </span>

                    {isRenaming ? (
                        <input
                            autoFocus
                            className="bg-slate-950 border border-indigo-500 rounded px-1 py-0 text-xs text-white outline-none w-full"
                            value={newName}
                            onChange={e => setNewName(e.target.value)}
                            onBlur={handleRename}
                            onKeyDown={e => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleRename();
                                }
                            }}
                        />
                    ) : (
                        <>
                            {isDir ? <Folder size={14} className="text-indigo-400/80" fill="currentColor" /> : null}
                            <span className={`${isDir ? 'text-slate-300 font-medium' : 'text-slate-400'} truncate flex-1 text-[11px]`}>{node.name}</span>
                        </>
                    )}
                </div>

                {showContextMenu && (
                    <>
                        <div className="fixed inset-0 z-[110]" onClick={() => setShowContextMenu(null)} />
                        <div
                            className="fixed z-[120] bg-slate-900 border border-slate-800 rounded-lg shadow-2xl py-1 min-w-[140px] animate-in fade-in zoom-in-95 duration-100"
                            style={{ left: showContextMenu.x, top: showContextMenu.y }}
                        >
                            {isDir && (
                                <>
                                    <button
                                        onClick={() => { onAdd('file', node.path); setShowContextMenu(null); }}
                                        className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] text-slate-300 hover:bg-slate-800"
                                    >
                                        <FileText size={12} /> New File
                                    </button>
                                    <button
                                        onClick={() => { onAdd('folder', node.path); setShowContextMenu(null); }}
                                        className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] text-slate-300 hover:bg-slate-800 border-b border-slate-800 mb-1"
                                    >
                                        <Folder size={12} /> New Folder
                                    </button>
                                </>
                            )}
                            <button
                                onClick={() => { setIsRenaming(true); setShowContextMenu(null); }}
                                className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] text-slate-300 hover:bg-indigo-600 hover:text-white"
                            >
                                <Edit2 size={12} /> Rename
                            </button>
                            <button
                                onClick={handleDelete}
                                className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] text-red-400 hover:bg-red-600 hover:text-white"
                            >
                                <TrashIcon size={12} /> Delete
                            </button>
                        </div>
                    </>
                )}

                {isDir && isOpen && (
                    <div className="ml-[18px] border-l border-slate-700 pl-1 my-0.5 transition-all">
                        {/* Render input IF this node is the target of creation */}
                        {activeCreation && activeCreation.target === node.path && (
                            <div className="flex items-center gap-1.5 py-1 px-2 mb-0.5">
                                <span className="text-indigo-400 shrink-0">
                                    {activeCreation.type === 'file' ? <FileText size={14} /> : <Folder size={14} fill="currentColor" />}
                                </span>
                                <input
                                    autoFocus
                                    className="bg-slate-950 border border-indigo-500 rounded px-1 py-0 text-xs text-white outline-none w-full"
                                    placeholder={`Name ${activeCreation.type}...`}
                                    value={activeCreation.name}
                                    onChange={e => setCreationName(e.target.value)}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            onConfirmCreation();
                                        }
                                        if (e.key === 'Escape') onCancelCreation();
                                    }}
                                />
                            </div>
                        )}
                        {node.children && node.children.map(child => (
                            <FileTreeNode
                                key={child.path}
                                node={child}
                                onSelect={onSelect}
                                onRefresh={onRefresh}
                                onAdd={onAdd}
                                root={root}
                                level={level + 1}
                                openPaths={openPaths}
                                togglePath={togglePath}
                                activeCreation={activeCreation}
                                setCreationName={setCreationName}
                                onConfirmCreation={onConfirmCreation}
                                onCancelCreation={onCancelCreation}
                                selectedFile={selectedFile}
                            />
                        ))}
                    </div>
                )}
            </div>
        );
    };

interface RetroViewProps {
    initialPath?: string;
    onClose: () => void;
    autoRefreshEnabled?: boolean;
    onStartBuild?: (projectPath: string, selectedModules?: string[]) => void;
    projectName?: string;
    result?: ConversionResult;
    missions?: any[];
    onMissionComplete?: (mission: any) => void;
    externalLogs?: LogEntry[];
    externalProgress?: number;
    onPathChange?: (path: string) => void;
}

// ── Path Utilities ──────────────────────────────────────────────
// Normalise les séparateurs (slashes/backslashes) vers backslash Windows, en minuscules
const normalizePath = (p: string) => p.replace(/[\\\/]+/g, '\\').toLowerCase();
const DEFAULT_ACTION_ROOT = 'e:\\Qodstaks';
const allowedRootsText = "Disque E:\\ (Accès Total)";

// Accepte e:\ (backslash) et e:/ (unix-style) pour compatibilité avec les retours backend
const isInsideRequiredRoot = (input: string) => {
    if (!input) return false;
    const target = normalizePath(input);
    // Vérifie le disque E: (format Windows normalisé)
    return target.startsWith('e:\\');
};

// Nettoie et normalise un chemin de projet (supprime file:///, normalise séparateurs)
const sanitizeProjectPath = (raw: string): string => {
    let p = String(raw || '').trim();
    // Supprimer le préfixe file:/// ou file://
    if (p.startsWith('file:///')) {
        p = p.slice('file:///'.length);
    } else if (p.startsWith('file://')) {
        p = p.slice('file://'.length);
    }
    // Convertir les slashes Unix en backslashes Windows
    p = p.replace(/\//g, '\\');
    // Supprimer le backslash de début superflu (ex: \e:\...)
    if (p.startsWith('\\') && p[1] !== '\\') {
        p = p.slice(1);
    }
    return p;
};

const nucleusRequiredArtifacts = [
    'specs/BLUEPRINT.md',
    'specs/IMPLEMENTATION_PLAN.md',
    'blueprint.md',
    'implementation_plan.md',
    'nuclear_manifest.json',
    '.tiger/LLMDOC/01_CONTEXT.md',
    '.tiger/LLMDOC/02_ARCHITECTURE.md',
    '.tiger/LLMDOC/03_IMPLEMENTATION.md',
    '.tiger/LLMDOC/04_SKILLS_ROUTING.md'
];

export const RetroView: React.FC<RetroViewProps> = ({
    initialPath = "e:\\Qodstaks\\services\\forge-backend\\projects",
    onClose,
    missions = [],
    onMissionComplete,
    autoRefreshEnabled = false,
    onStartBuild,
    projectName = "project",
    result,
    externalLogs = [],
    externalProgress = 0,
    onPathChange
}) => {
    const flattenTreePaths = (nodes: FileNode[]): Set<string> => {
        const collected = new Set<string>();
        const walk = (items: FileNode[]) => {
            for (const item of items) {
                // Normalise vers forward-slash et enlève tout slash de début
                let p = String(item.path || '').replace(/\\/g, '/');
                if (p.startsWith('/')) p = p.slice(1);

                if (p) collected.add(p);

                if (item.type === 'directory' && item.children) {
                    walk(item.children);
                }
            }
        };
        walk(nodes);
        return collected;
    };

    const [tree, setTree] = useState<FileNode[]>([]);
    const [root, setRoot] = useState("");
    const [isSandbox, setIsSandbox] = useState(false);
    const [health, setHealth] = useState({ score: 100, insights: [] });
    const [isPulseActive, setIsPulseActive] = useState(false);
    const [loading, setLoading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<string | null>(null);
    const [fileContent, setFileContent] = useState("");
    const [saving, setSaving] = useState(false);
    const [hasBlueprint, setHasBlueprint] = useState(false);
    // nouvelle variable pour indiquer que l'étape 1 (scan + blueprint valide) est terminée
    const [phase1Ready, setPhase1Ready] = useState(false);
    const [phase1Error, setPhase1Error] = useState<string | null>(null);

    const [showBuildLogs, setShowBuildLogs] = useState(false);
    const [buildLogs, setBuildLogs] = useState<string[]>([]);
    const [autonomyState, setAutonomyState] = useState<AutonomyState>({});

    // ── Modal de sélection de modules Build ──────────────────────────────
    const [showBuildModal, setShowBuildModal] = useState(false);
    const [selectedModules, setSelectedModules] = useState<string[]>([]);
    const [availablePhases, setAvailablePhases] = useState<any[]>([]);


    const BUILD_MODULES = [
        { id: '1', label: 'Phase 1: Foundation & Project Structure' },
        { id: '2', label: 'Phase 2: Core Models & Data Schema' },
        { id: '3', label: 'Phase 3: Backend Services & API' },
        { id: '4', label: 'Phase 4: Frontend Components & UI' },
        { id: '5', label: 'Phase 5: Feature Implementation' },
        { id: '6', label: 'Phase 6: External Integrations' },
        { id: '7', label: 'Phase 7: Optimization & Final Polish' }
    ];

    // ── État Système modal (on-demand autonomy pipeline) ──────────────────
    const [showSystemModal, setShowSystemModal] = useState(false);
    const [sysRunning, setSysRunning] = useState(false);
    const [sysArchiving, setSysArchiving] = useState(false);
    const [sysAutonomyState, setSysAutonomyState] = useState<AutonomyState>({});
    const [sysLogs, setSysLogs] = useState<string[]>([]);
    const sysLogsEndRef = useRef<HTMLDivElement>(null);
    const sysEsRef = useRef<EventSource | null>(null);
    // Project picker inside modal
    const [sysProjectPath, setSysProjectPath] = useState<string>('');
    const [sysProjectInput, setSysProjectInput] = useState<string>('');
    const [sysProjectList, setSysProjectList] = useState<string[]>([]);
    const [sysShowPicker, setSysShowPicker] = useState(false);
    const [sysLoadingProjects, setSysLoadingProjects] = useState(false);
    const logsEndRef = useRef<HTMLDivElement>(null);
    const userClosedBuildLogsRef = useRef(false);

    const [showSidebar, setShowSidebar] = useState(true);
    const [showChat, setShowChat] = useState(true);
    const [showTerminal, setShowTerminal] = useState(false);
    // ...existing code...

    // Ajout du bouton Terminal dédié en haut de l'écran
    // et affichage du TerminalPanel si showTerminal est true
    const [isCreating, setIsCreating] = useState<'file' | 'folder' | null>(null);
    const [creationName, setCreationName] = useState("");
    const [creationTarget, setCreationTarget] = useState<string | null>(null);
    const [openPaths, setOpenPaths] = useState<Set<string>>(new Set());
    const [manualPath, setManualPath] = useState("");
    const [history, setHistory] = useState<string[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [isInternalChange, setIsInternalChange] = useState(false);
    const [inspirationPath, setInspirationPath] = useState<string | null>(null);

    const [autoRefresh, setAutoRefresh] = useState(false);
    const [copyState, setCopyState] = useState<'idle' | 'ok' | 'error'>('idle');
    const [autoReportState, setAutoReportState] = useState<'idle' | 'sync' | 'ok' | 'error'>('idle');
    const lastArchiveSignatureRef = useRef<string>('');
    const lastArchiveAtRef = useRef<number>(0);
    const archiveHistoryRef = useRef<Array<{ fileName: string; score: string; generatedAt: string }>>([]);

    const discoveredArtifactPaths = flattenTreePaths(tree || []);
    const nucleusChecklist = nucleusRequiredArtifacts.map(artifactPath => ({
        artifactPath,
        ok: discoveredArtifactPaths.has(artifactPath)
    }));
    const nucleusChecklistOkCount = nucleusChecklist.filter(item => item.ok).length;
    const missingArtifacts = nucleusChecklist.filter(item => !item.ok).map(item => item.artifactPath);
    const checklistSignature = nucleusChecklist.map(item => `${item.ok ? 1 : 0}:${item.artifactPath}`).join('|');
    const treePreview = (tree || [])
        .flatMap((node) => {
            const acc: string[] = [];
            const visit = (item: FileNode) => {
                const p = String(item.path || '').replace(/\\/g, '/');
                if (p) acc.push(p);
                if (item.type === 'directory' && item.children) {
                    item.children.forEach(visit);
                }
            };
            visit(node);
            return acc;
        })
        .slice(0, 80);
    const selectedFileSnippet = String(fileContent || '').slice(0, 20000);


    const nuclearPipelineStages = [
        {
            key: 'forge-received',
            label: 'Réception des directives Forge',
            patterns: [/\[forge\]\s*received prompt/i, /connected to nuclear core/i, /connecté au nuclear core/i, /Initiating Nuclear Protocol/i, /INITIATING ATOMIC DIRECT/i]
        },
        {
            key: 'forge-init',
            label: 'Initialisation du projet NUCLEAR',
            patterns: [/\[nuclear forge\].*initiating project/i, /initiating project/i, /📍\s*location/i, /Initialisation du projet/i, /Atomic chain/i, /STARTING UNIFIED PIPE/i]
        },
        {
            key: 'blueprint-start',
            label: 'Génération du Blueprint',
            patterns: [/generating blueprint/i, /\[wave 1a\]/i, /web research.*blueprint/i, /blueprint.*generation/i, /Génération du Blueprint/i]
        },
        {
            key: 'blueprint-done',
            label: 'Blueprint validé',
            patterns: [/blueprint generated/i, /Blueprint validé/i, /blueprint valid/i]
        },
        {
            key: 'docs-start',
            label: 'Génération documentation & plan',
            patterns: [/generating documentation\s*&\s*planning/i, /\[wave 2\].*generating/i, /Génération documentation/i]
        },
        {
            key: 'docs-done',
            label: 'Documentation & planning validés',
            patterns: [/documentation.*&.*planning generation complete/i, /\[wave 2\].*documentation complete/i, /\[wave 2\].*complete/i, /documentation complete/i, /\[wave 3\].*generating/i, /Documentation & planning validés/i]
        },
        {
            key: 'skills-physical',
            label: 'Injection des skills physiques',
            patterns: [/injecting physical skills/i, /\[wave 1b\]/i, /canonical structure/i, /\[wave 3\]/i, /Injection des skills/i]
        },
        {
            key: 'skills-yaml',
            label: 'Génération Alpha-Skills (YAML)',
            patterns: [/\[skills_yaml\].*starting generation/i, /\[skills_yaml\].*sending prompt/i, /\[skills_yaml\].*response received/i, /alpha-skills generated/i, /alpha-skills:/i, /alpha-skills.*entries/i, /Génération Alpha-Skills/i]
        },
        {
            key: 'scaffold',
            label: 'Construction du scaffold projet',
            patterns: [/adding scaffold structure/i, /\[scaffold\]/i, /artifacts complete/i, /\[wave 3\].*docker/i, /\[wave 3\].*ci/i, /\[wave 3\].*skills discovery/i, /alpha-skills.*entries/i, /Construction du scaffold/i]
        },
        {
            key: 'forge-done',
            label: 'Phase documentation terminée',
            patterns: [/\[nuclear\]\s*project forged successfully/i, /Phase documentation terminée/i, /Blueprints ready/i, /Project forged successfully/i, /Phase 1 Completion/i]
        },
        {
            key: 'build-start',
            label: 'Démarrage build final (staks-build)',
            patterns: [/\[tiger build\]\s*starting sequential construction/i, /target project:/i, /Démarrage build final/i]
        },
        { key: 'build-p1', label: 'Build: Phase 1 (Foundation)', patterns: [/\[PHASE 1\]/i] },
        { key: 'build-p2', label: 'Build: Phase 2 (Data/Core)', patterns: [/\[PHASE 2\]/i] },
        { key: 'build-p3', label: 'Build: Phase 3 (UI Engine)', patterns: [/\[PHASE 3\]/i] },
        { key: 'build-p4', label: 'Build: Phase 4 (Mandatory Features)', patterns: [/\[PHASE 4\]/i] },
        { key: 'build-p5', label: 'Build: Phase 5 (Advanced Integrations)', patterns: [/\[PHASE 5\]/i] },
        { key: 'build-p6', label: 'Build: Phase 6 (Wiring/Testing)', patterns: [/\[PHASE 6\]/i] },
        { key: 'build-p7', label: 'Build: Phase 7 (Validation)', patterns: [/\[PHASE 7\]/i] },
        {
            key: 'build-done',
            label: 'Projet final livré dans staks-build',
            patterns: [/deployment successful/i, /build complete/i, /files created/i, /sequential construction complete/i, /\[tiger build\].*complete/i, /Projet final livré/i]
        },
        { key: 'auto-audit', label: 'Autonomie: Audit specs vs build', patterns: [/\[autonomy\].*audit/i, /autonomy.*phase 1/i] },
        { key: 'auto-gap', label: 'Autonomie: Création fichiers critiques', patterns: [/\[autonomy\].*gap fill/i, /autonomy.*phase 2/i] },
        { key: 'auto-dep', label: 'Autonomie: Correction dépendances', patterns: [/\[autonomy\].*dep/i, /autonomy.*phase 3/i] },
        { key: 'auto-env', label: 'Autonomie: Génération .env.local', patterns: [/\[autonomy\].*env/i, /autonomy.*phase 4/i] },
        { key: 'auto-validate', label: 'Autonomie: Validation & rapport final', patterns: [/\[autonomy\].*pipeline termin/i, /autonomy.*phase 5/i, /rapport écrit/i] }
    ];

    const allLogs = [
        ...externalLogs.map(l => l.text),
        ...buildLogs
    ];

    const rawStageStatus = nuclearPipelineStages.map(stage =>
        stage.patterns.some(pattern => allLogs.some(log => pattern.test(log)))
    );

    // Auto-complete previous stages if a later stage is reached (Sequential Waterfall)
    const pipelineStageStatus = [...rawStageStatus];
    let highestDoneIndex = -1;
    for (let i = pipelineStageStatus.length - 1; i >= 0; i--) {
        if (pipelineStageStatus[i]) {
            highestDoneIndex = Math.max(highestDoneIndex, i);
        }
        if (highestDoneIndex >= i) {
            pipelineStageStatus[i] = true;
        }
    }

    const docStagesCount = 10;
    const docStageStatus = pipelineStageStatus.slice(0, docStagesCount);
    const buildStageStatus = pipelineStageStatus.slice(docStagesCount);

    const docCompletedCount = docStageStatus.filter(Boolean).length;
    const buildCompletedCount = buildStageStatus.filter(Boolean).length;

    const docProgress = Math.round((docCompletedCount / docStagesCount) * 100);
    const buildProgress = Math.round((buildCompletedCount / (nuclearPipelineStages.length - docStagesCount)) * 100);

    const isForgeDone = allLogs.some(log => /\[nuclear\]\s*project forged successfully|Phase documentation terminée|Blueprints ready/i.test(log));
    const finalDocProgress = isForgeDone ? 100 : docProgress;

    const isBuildDone = allLogs.some(log => /files created|sequential construction complete|Projet final livré/i.test(log));
    const finalBuildProgress = isBuildDone ? 100 : buildProgress;

    // Force 100% when forge is confirmed done + build complete
    const isFullyDone = isForgeDone && isBuildDone;

    // Main progress combines both for the modal summary
    const pipelineProgress = isFullyDone ? 100 : Math.round(((docCompletedCount + buildCompletedCount) / nuclearPipelineStages.length) * 100);
    const nextStageIndex = pipelineStageStatus.findIndex(done => !done);
    const activeStageIndex = nextStageIndex;
    const nextStageLabel = nextStageIndex === -1 ? 'Workflow NUCLEAR terminé' : nuclearPipelineStages[nextStageIndex].label;

    const isPipelineRelevantLog = (line: string) => {
        const text = String(line || '');
        if (!text.trim()) return false;
        if (/\[scan\]|\[load_missions\]/i.test(text)) return false;
        return /(\[forge\]|\[nuclear|\[tiger|\[skills_yaml\]|\[scaffold\]|\[wave|blueprint|documentation|planning|alpha-skills|build|sequential construction|target project|deployment successful|connected to nuclear core|connecté au nuclear core|injecting physical|adding scaffold|canonical structure|artifacts complete|files created|Initiating|Protocol|Génération|Phase|validés|terminée|Démarrage|⚠️|❌|✅)/i.test(text);
    };

    const buildChecklistReport = () => {
        const now = new Date().toISOString();
        const textLines = nucleusChecklist.map(item => `${item.ok ? '[OK]' : '[MISSING]'} ${item.artifactPath}`);
        const markdownLines = nucleusChecklist.map(item => `- ${item.ok ? '✅' : '❌'} \`${item.artifactPath}\``);

        return [
            `# Nucleus Checklist Report - ${now}`,
            `- Score: ${nucleusChecklistOkCount}/${nucleusChecklist.length}`,
            '',
            '## Text format',
            ...textLines,
            '',
            '## Markdown format',
            ...markdownLines
        ].join('\n');
    };

    const toArchiveFileName = () => {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const hh = String(now.getHours()).padStart(2, '0');
        const min = String(now.getMinutes()).padStart(2, '0');
        return `nucleus_checklist_${yyyy}${mm}${dd}_${hh}${min}.md`;
    };

    const handleCopyMissingArtifacts = async () => {
        if (missingArtifacts.length === 0) {
            setCopyState('ok');
            setTimeout(() => setCopyState('idle'), 1800);
            return;
        }

        const plainList = missingArtifacts.map(p => `- ${p}`).join('\n');
        const markdownList = missingArtifacts.map(p => `- \`${p}\``).join('\n');
        const payload = [
            'Missing Nucleus artifacts',
            '',
            plainList,
            '',
            'Markdown format:',
            markdownList
        ].join('\n');

        try {
            await navigator.clipboard.writeText(payload);
            setCopyState('ok');
        } catch (e) {
            setCopyState('error');
        }

        setTimeout(() => setCopyState('idle'), 1800);
    };

    const handleCopyFullChecklist = async () => {
        const fullLines = nucleusChecklist.map(item => `${item.ok ? '[OK]' : '[MISSING]'} ${item.artifactPath}`);
        const markdownLines = nucleusChecklist.map(item => `- ${item.ok ? '✅' : '❌'} \`${item.artifactPath}\``);

        const payload = [
            `Nucleus v2 Checklist (${nucleusChecklistOkCount}/${nucleusChecklist.length})`,
            '',
            ...fullLines,
            '',
            'Markdown format:',
            ...markdownLines
        ].join('\n');

        try {
            await navigator.clipboard.writeText(payload);
            setCopyState('ok');
        } catch (e) {
            setCopyState('error');
        }

        setTimeout(() => setCopyState('idle'), 1800);
    };

    // ─── TIGER COGNITIVE HEARTBEAT (V3) ───────────────────────────────────────
    useEffect(() => {
        if (!manualPath || !isInsideRequiredRoot(manualPath)) return;

        const runHeartbeatCycle = async () => {
            setIsPulseActive(true);
            try {
                const response = await fetch(`/api/cognitive/insights?projectPath=${encodeURIComponent(manualPath)}`);
                if (response.ok) {
                    const data = await response.json();
                    setHealth({ score: data.healthScore, insights: data.insights || [] });
                }
            } catch (err) {
                console.error("[TIGER HEARTBEAT] Failed:", err);
            } finally {
                setTimeout(() => setIsPulseActive(false), 2000);
            }
        };

        runHeartbeatCycle();
        const interval = setInterval(runHeartbeatCycle, 45000);
        return () => clearInterval(interval);
    }, [manualPath]);

    useEffect(() => {
        if (!root) return;

        let cancelled = false;

        const persistChecklistReport = async () => {
            setAutoReportState('sync');
            try {
                const reportContent = buildChecklistReport();
                const response = await fetch('/api/save-file', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        rootPath: root,
                        filePath: '.tiger/NUCLEUS_CHECKLIST_REPORT.md',
                        content: reportContent
                    })
                });

                if (!response.ok) {
                    throw new Error('Failed to persist Nucleus checklist report');
                }

                // Timestamped archive (throttled): max one archive every 5 minutes per distinct signature
                const nowMs = Date.now();
                const shouldArchiveByTime = nowMs - lastArchiveAtRef.current > 5 * 60 * 1000;
                const shouldArchiveByContent = lastArchiveSignatureRef.current !== checklistSignature;

                if (shouldArchiveByTime && shouldArchiveByContent) {
                    const archiveFileName = toArchiveFileName();
                    await fetch('/api/save-file', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            rootPath: root,
                            filePath: `.tiger/reports/${archiveFileName}`,
                            content: reportContent
                        })
                    });

                    const historyEntry = {
                        fileName: archiveFileName,
                        score: `${nucleusChecklistOkCount}/${nucleusChecklist.length}`,
                        generatedAt: new Date().toISOString()
                    };
                    archiveHistoryRef.current = [historyEntry, ...archiveHistoryRef.current]
                        .slice(0, 50)
                        .filter((entry, index, arr) => arr.findIndex(e => e.fileName === entry.fileName) === index);

                    const indexContent = [
                        '# Nucleus Checklist Reports Index',
                        '',
                        '| File | Score | Generated At |',
                        '|---|---:|---|',
                        ...archiveHistoryRef.current.map(entry => `| ${entry.fileName} | ${entry.score} | ${entry.generatedAt} |`)
                    ].join('\n');

                    await fetch('/api/save-file', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            rootPath: root,
                            filePath: '.tiger/reports/INDEX.md',
                            content: indexContent
                        })
                    });

                    lastArchiveAtRef.current = nowMs;
                    lastArchiveSignatureRef.current = checklistSignature;
                }

                if (!cancelled) {
                    setAutoReportState('ok');
                    setTimeout(() => {
                        if (!cancelled) setAutoReportState('idle');
                    }, 1800);
                }
            } catch (e) {
                if (!cancelled) {
                    setAutoReportState('error');
                    setTimeout(() => {
                        if (!cancelled) setAutoReportState('idle');
                    }, 2500);
                }
            }
        };

        persistChecklistReport();

        return () => {
            cancelled = true;
        };
    }, [root, checklistSignature]);

    useEffect(() => {
        setIsSandbox(root.includes('.worktrees'));
    }, [root]);

    useEffect(() => {
        if (!root) return;

        const pulse = setInterval(async () => {
            try {
                const res = await fetch(`/api/cognitive/insights?projectPath=${encodeURIComponent(root)}`);
                const data = await res.json();
                setHealth({ score: data.healthScore, insights: data.insights });

                // Si Tiger détecte quelque chose d'important via le pouls
                if (data.insights.length > 0 && Math.random() > 0.7) {
                    setTigerInsight(`🐯 **Tiger Pulse** : J'ai remarqué une anomalie : "${data.insights[0].message}". Vous voulez que j'y jette un œil ?`);
                }
            } catch (e) { }
        }, 30000); // Toutes les 30 secondes

        return () => clearInterval(pulse);
    }, [root]);

    const handleCreateSandbox = async () => {
        if (!root || isSandbox) return;
        setLoading(true);
        try {
            const sessionId = `rev-${Date.now()}`;
            const res = await fetch('/api/worktree/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId, baseBranch: 'main' })
            });
            const data = await res.json();
            if (data.path) {
                handleScan(data.path);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleExitSandbox = async () => {
        if (!isSandbox) return;
        const sessionId = root.split(/[\\/]/).pop();
        if (!sessionId) return;

        setLoading(true);
        try {
            await fetch('/api/worktree/remove', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId })
            });
            handleScan(initialPath);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleAuditUI = async () => {
        if (!root) return;
        setLoading(true);
        try {
            const res = await fetch('/api/ui-doctor/audit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectPath: root })
            });
            const data = await res.json();
            if (data.issues && data.issues.length > 0) {
                const issuesText = data.issues.map((i: any) => `- ${i.message} (${i.recommendation})`).join('\n');
                setTigerInsight(`🩺 **Audit UI Doctor** :\n\nJ'ai détecté des opportunités d'amélioration :\n${issuesText}\n\nClique sur **Premium Refit** pour que je m'en occupe ! 🐯✨`);
                setShowChat(true);
            } else {
                setTigerInsight("✅ **Audit UI Doctor** : Votre projet respecte déjà les standards de qualité Tiger. Aucune action requise ! 🐯");
                setShowChat(true);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handlePremiumRefit = async () => {
        if (!root) return;
        setLoading(true);
        try {
            const res = await fetch('/api/ui-doctor/premium-refit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectPath: root })
            });
            const data = await res.json();
            if (data.success) {
                setTigerInsight(data.reply);
                setShowChat(true);
                await handleScan(root, true);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const rootRef = useRef(root);
    useEffect(() => { rootRef.current = root; }, [root]);

    // Activer le Live Sync automatiquement quand un build commence
    useEffect(() => {
        if (autoRefreshEnabled) {
            setAutoRefresh(true);
        }
    }, [autoRefreshEnabled]);

    // Auto-open Pipeline Console when forge or build is active
    useEffect(() => {
        if (!isFullyDone && ((externalProgress > 0 && externalProgress < 100) || autoRefreshEnabled) && !showBuildLogs && !userClosedBuildLogsRef.current) {
            setShowBuildLogs(true);
        }
    }, [externalProgress, autoRefreshEnabled, showBuildLogs, isFullyDone]);

    // Reset the manual close flag when a new build starts (progress resets)
    useEffect(() => {
        if (externalProgress === 0 && !autoRefreshEnabled) {
            userClosedBuildLogsRef.current = false;
        }
    }, [externalProgress, autoRefreshEnabled]);

    // Fermeture automatique de la console une fois le pipeline terminé
    useEffect(() => {
        if (isFullyDone && showBuildLogs) {
            const timer = setTimeout(() => {
                setShowBuildLogs(false);
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [isFullyDone, showBuildLogs]);

    // Auto-scroll logs
    useEffect(() => {
        if (showBuildLogs && logsEndRef.current) {
            logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [buildLogs, showBuildLogs]);

    // Auto-scroll système logs
    useEffect(() => {
        if (showSystemModal && sysLogsEndRef.current) {
            sysLogsEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [sysLogs, showSystemModal]);

    // ── Charger la liste des projets disponibles ────────────────────────────
    const fetchSysProjects = async () => {
        setSysLoadingProjects(true);
        const roots = ['e:\\Qodstaks\\projects', 'e:\\Qodstaks\\staks-build', 'e:\\Qodstaks\\services\\forge-backend\\projects'];
        const found: string[] = [];
        for (const r of roots) {
            try {
                const resp = await fetch('/api/scan', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ projectPath: r, silent: true }),
                });
                if (resp.ok) {
                    const data = await resp.json();
                    const dirs = (data.tree || []).filter((n: { type: string; path: string }) => n.type === 'directory');
                    dirs.forEach((n: { path: string }) => {
                        const full = r + '\\' + n.path.replace(/\//g, '\\');
                        found.push(full);
                    });
                }
            } catch { /* skip */ }
        }
        // Also add current root if present
        if (root && !found.includes(root)) found.unshift(root);
        setSysProjectList(found);
        setSysLoadingProjects(false);
    };

    // ── Ouvrir explorateur de fichier OS pour choisir un projet ──────────
    const [sysDialogLoading, setSysDialogLoading] = useState(false);
    const loadFolderDialog = async () => {
        if (sysDialogLoading || sysRunning) return;
        setSysDialogLoading(true);
        try {
            const startPath = sysProjectPath || root || 'e:\\Qodstaks';
            const resp = await fetch(`/api/folder-dialog?startPath=${encodeURIComponent(startPath)}`);
            const data = await resp.json();
            if (data.path) {
                setSysProjectPath(data.path);
                setSysProjectInput(data.path);
                setSysAutonomyState({});
                setSysLogs([]);
                setSysShowPicker(false);
            }
        } catch { /* ignore cancel */ } finally {
            setSysDialogLoading(false);
        }
    };

    // ── Lancer le pipeline d'autonomie on-demand ─────────────────────────
    const launchAutonomy = () => {
        if (sysRunning) return;
        const targetPath = sysProjectPath || root;
        if (!targetPath) return;

        // Close previous connection if any
        if (sysEsRef.current) { sysEsRef.current.close(); sysEsRef.current = null; }

        setSysRunning(true);
        setSysAutonomyState({});
        setSysLogs([]);

        const encodedPath = encodeURIComponent(targetPath);
        const es = new EventSource(`/api/autonomy/run?projectPath=${encodedPath}`);
        sysEsRef.current = es;

        es.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);

                if (data.type === 'autonomy') {
                    const phase: string = data.phase;
                    // eslint-disable-next-line @typescript-eslint/no-unused-vars
                    const { type: _u1, phase: _u2, ts: _u3, ...phaseData } = data;
                    setSysAutonomyState(prev => ({
                        ...prev,
                        [phase]: { status: data.status as AutonomyStatus, data: phaseData as Record<string, unknown> }
                    }));
                    if (phase === 'complete') {
                        setSysRunning(false);
                        es.close();
                        sysEsRef.current = null;
                    }
                    return;
                }

                if (data.type === 'log') {
                    setSysLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${data.message}`]);
                    return;
                }

                // Legacy broadcastLog format
                if (data.text) {
                    setSysLogs(prev => [...prev, `[${data.timestamp}] ${data.text}`]);
                }
            } catch (e) { /* skip */ }
        };

        es.onerror = () => {
            setSysRunning(false);
            setSysLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [STREAM] Connexion terminée`]);
            es.close();
            sysEsRef.current = null;
        };
    };

    const archiveSopNow = async () => {
        if (sysArchiving || sysRunning) return;
        const targetPath = sysProjectPath || root;
        if (!targetPath) return;

        setSysArchiving(true);
        try {
            const completeData = (sysAutonomyState.complete?.data || {}) as {
                readyToLaunch?: boolean;
                launchCommand?: string;
                additionalCommands?: string;
            };

            const response = await fetch('/api/autonomy/archive', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    projectPath: targetPath,
                    readyToLaunch: completeData.readyToLaunch === true,
                    launchCommand: completeData.launchCommand,
                    additionalCommands: completeData.additionalCommands,
                })
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(String(data.error || 'Archive SOP manuelle impossible'));
            }

            setSysLogs(prev => [
                ...prev,
                `[${new Date().toLocaleTimeString()}] [AUTONOMY][SOP] Archive manuelle créée: ${String(data.filePath || data.filename || 'OK')}`
            ]);
        } catch (e) {
            setSysLogs(prev => [
                ...prev,
                `[${new Date().toLocaleTimeString()}] [AUTONOMY][SOP] ❌ ${e instanceof Error ? e.message : 'Archive SOP manuelle impossible'}`
            ]);
        } finally {
            setSysArchiving(false);
        }
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => { if (sysEsRef.current) sysEsRef.current.close(); };
    }, []);

    // ── Auto-trigger État Système quand le build atteint 100% ─────────────
    const prevIsFullyDoneRef = useRef(false);
    useEffect(() => {
        if (isFullyDone && !prevIsFullyDoneRef.current) {
            // Transition false → true : build vient de terminer
            prevIsFullyDoneRef.current = true;
            // Ouvre automatiquement le modal État Système
            setShowSystemModal(true);
        }
        if (!isFullyDone) {
            prevIsFullyDoneRef.current = false;
        }
    }, [isFullyDone]);

    // ── Sync sysProjectPath avec root quand modal s'ouvre ────────────────
    const prevShowSystemModalRef = useRef(false);
    useEffect(() => {
        if (showSystemModal && !prevShowSystemModalRef.current) {
            // Pré-remplir avec le projet courant si sysProjectPath vide
            if (!sysProjectPath && root) {
                setSysProjectPath(root);
                setSysProjectInput(root);
            }
            // Auto-start si build terminé et pipeline pas encore lancé
            if (isFullyDone && !sysRunning && Object.keys(sysAutonomyState).length === 0 && (sysProjectPath || root)) {
                launchAutonomy();
            }
            // Pre-fetch project list
            fetchSysProjects();
        }
        prevShowSystemModalRef.current = showSystemModal;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showSystemModal]);

    // SSE Connection for Logs (toujours actif pour ne rien perdre)
    useEffect(() => {
        const es = new EventSource('/api/build/events');
        es.onopen = () => {
        };
        es.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);

                // Handle autonomy phase events
                if (data.type === 'autonomy') {
                    const phase: string = data.phase;
                    // eslint-disable-next-line @typescript-eslint/no-unused-vars
                    const { type: _unused1, phase: _unused2, ts: _unused3, ...phaseData } = data;
                    setAutonomyState(prev => ({
                        ...prev,
                        [phase]: { status: data.status as AutonomyStatus, data: phaseData as Record<string, unknown> }
                    }));
                    if (phase === 'complete' && data.status === 'done') setShowBuildLogs(true);
                    return;
                }

                // Handle sendLog events (type:'log', message:'...')
                if (data.type === 'log') {
                    const line = `[${new Date().toLocaleTimeString()}] ${data.message}`;
                    setBuildLogs(prev => {
                        if (prev.length > 0 && prev[prev.length - 1] === line) return prev;
                        return [...prev, line];
                    });
                    if (/\[autonomy\]/i.test(String(data.message || ''))) setShowBuildLogs(true);
                    return;
                }

                // Handle legacy broadcastLog events ({text, timestamp})
                const line = `[${data.timestamp}] ${data.text}`;
                if (!isPipelineRelevantLog(line)) return;
                setBuildLogs(prev => {
                    if (prev.length > 0 && prev[prev.length - 1] === line) return prev;
                    return [...prev, line];
                });
                if (/(\[forg|\[nuclear|generating|project forged|tiger build|sequential construction|deployment successful)/i.test(String(data.text || ''))) {
                    setShowBuildLogs(true);
                }
            } catch (e) { }
        };
        es.onerror = () => {
            setBuildLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [STREAM] Connexion perdue ou indisponible`]);
        };
        return () => es?.close();
    }, []);

    const fileContentRef = useRef(fileContent);
    useEffect(() => { fileContentRef.current = fileContent; }, [fileContent]);

    const selectedFileRef = useRef(selectedFile);
    useEffect(() => { selectedFileRef.current = selectedFile; }, [selectedFile]);

    // Auto-save logic (Debounced)
    useEffect(() => {
        if (!selectedFile || !fileContent) return;
        const timer = setTimeout(() => {
            handleSaveFile();
        }, 3000); // 3 seconds of inactivity
        return () => clearTimeout(timer);
    }, [fileContent, selectedFile]);

    const handleContentChange = (newVal: string) => {
        if (isInternalChange) return;
        setFileContent(newVal);
    };

    const commitToHistory = (content: string) => {
        setHistory(prev => {
            const newHist = prev.slice(0, historyIndex + 1);
            return [...newHist, content].slice(-50);
        });
        setHistoryIndex(prev => prev + 1);
    };

    const handleUndo = () => {
        if (historyIndex > 0) {
            setIsInternalChange(true);
            const prev = history[historyIndex - 1];
            setFileContent(prev);
            setHistoryIndex(historyIndex - 1);
            setTimeout(() => setIsInternalChange(false), 100);
        }
    };

    const handleRedo = () => {
        if (historyIndex < history.length - 1) {
            setIsInternalChange(true);
            const next = history[historyIndex + 1];
            setFileContent(next);
            setHistoryIndex(historyIndex + 1);
            setTimeout(() => setIsInternalChange(false), 100);
        }
    };


    const handleScan = useCallback(async (pathOverride?: string, isSilent = false) => {
        let path = sanitizeProjectPath(pathOverride || initialPath);

        if (!path || (!path.includes('\\') && !path.includes('/'))) {
            setTree([]);
            return;
        }

        if (!isInsideRequiredRoot(path)) {
            if (!isSilent) {
                alert(`Chemin refusé. Tous les projets doivent être sous: ${allowedRootsText}`);
            }
            setTree([]);
            setRoot('');
            return;
        }

        if (!isSilent) setLoading(true);
        try {
            const res = await fetch('/api/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectPath: path, silent: isSilent })
            });
            const data = await res.json();
            console.log(`[RETROVIEW] Scan response for ${path}:`, data);

            if (data.error) {
                console.error("Scan Error:", data.error);
                // Si le chemin est introuvable mais qu'un forge est en cours, ne pas alerter (UX silencieuse pendant la construction)
                const isForging = allLogs.some(l => /Initiating|Generating|Wave/i.test(l)) && !isForgeDone;
                if (!isSilent && !isForging) {
                    alert(`Erreur de Scan : ${data.error}`);
                }
                setTree([]);
                setAvailablePhases([]);
            } else {
                setTree(data.tree || []);
                setRoot(data.root || "");
                if (data.root && onPathChange) {
                    onPathChange(data.root);
                }

                // TIGER: Capture des phases détectées
                if (data.phases && data.phases.length > 0) {
                    setAvailablePhases(data.phases);
                    setSelectedModules(data.phases.map((p: any) => p.id));
                } else {
                    setAvailablePhases([]);
                    setSelectedModules(['1', '2', '3', 'frontend', 'backend', '4', '5', '6', '7']); // Fallback legacy
                }

                const discoveredPaths = flattenTreePaths(data.tree || []);
                console.log(`[RETROVIEW] Discovered ${discoveredPaths.size} paths:`, Array.from(discoveredPaths).slice(0, 10));

                const missingArtifacts = nucleusRequiredArtifacts.filter(p => !discoveredPaths.has(p));
                console.log(`[RETROVIEW] Missing Artifacts (${missingArtifacts.length}):`, missingArtifacts);

                const blueprintPresent = discoveredPaths.has('specs/BLUEPRINT.md') || discoveredPaths.has('BLUEPRINT.md') || discoveredPaths.has('blueprint.md') || discoveredPaths.has('specs/blueprint.md') || discoveredPaths.has('.tiger/LLMDOC/01_CONTEXT.md');
                setHasBlueprint(blueprintPresent);

                if (blueprintPresent) {
                    setPhase1Ready(true);
                    setPhase1Error(null);
                    if (missingArtifacts.length > 0) {
                        console.warn(`[RETROVIEW] Blueprint found but some specs missing in scan root: ${missingArtifacts.join(', ')}`);
                    }
                } else {
                    setPhase1Ready(false);
                    setPhase1Error(`Nucleus Blueprint manquant (specs/BLUEPRINT.md).`);
                }
            }

            // Charger les missions persistées
            const mRes = await fetch('/api/load-missions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rootPath: data.root, silent: isSilent })
            });
            const mData = await mRes.json();
            if (mData.missions && onMissionComplete) {
                mData.missions.forEach((m: any) => onMissionComplete(m));
            }
        } catch (err) {
            console.error("Fetch Scan Error:", err);
            setTree([]);
            setPhase1Ready(false);
            setPhase1Error('Erreur de scan : ' + (err instanceof Error ? err.message : String(err)));
        } finally {
            if (!isSilent) setLoading(false);
        }
    }, [initialPath]);

    // Activer le Live Sync automatiquement quand Tiger lance la construction
    useEffect(() => {
        if (autoRefreshEnabled) {
            setAutoRefresh(true);
            setShowBuildLogs(true);
        }
    }, [autoRefreshEnabled]);

    // Auto-refresh for Live Tracking (Moved after handleScan)
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (autoRefresh && root) {
            // Intervalle plus rapide pendant le build (1.5s)
            const refreshInterval = autoRefreshEnabled ? 1500 : 3000;
            interval = setInterval(() => {
                handleScan(root, true);
            }, refreshInterval);
        }
        return () => clearInterval(interval);
    }, [autoRefresh, root, handleScan, autoRefreshEnabled]);

    // ── Réinitialisation complète quand un nouveau projet est chargé ─────────
    useEffect(() => {
        if (!initialPath) return;

        // Réinitialiser tous les états liés à l'ancien projet
        setBuildLogs([]);
        setAutonomyState({});
        setSysProjectPath('');
        setSysProjectInput('');
        setSysAutonomyState({});
        setSysLogs([]);
        setSelectedFile(null);
        setFileContent('');
        setManualPath('');
        setOpenPaths(new Set());
        setShowBuildLogs(false);

        if (initialPath.includes('\\') || initialPath.includes('/')) {
            // Passer initialPath explicitement pour éviter le stale closure sur useCallback
            handleScan(initialPath);
        }
    }, [initialPath]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleFileSelect = async (path: string) => {
        console.log("Selecting file:", path);
        setSelectedFile(path);
        try {
            const res = await fetch('/api/read-file', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filePath: path, rootPath: rootRef.current })
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            console.log("File content loaded, length:", data.content?.length);
            const content = data.content || "";
            setFileContent(content);
            setHistory([content]);
            setHistoryIndex(0);
        } catch (err) {
            console.error("Load File Error:", err);
            setFileContent(`Erreur de lecture : ${err instanceof Error ? err.message : 'Inconnue'}`);
        }
    };

    const handleSaveFile = useCallback(async () => {
        const currentFile = selectedFileRef.current;
        if (!currentFile) return;
        setSaving(true);
        try {
            const res = await fetch('/api/save-file', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    filePath: currentFile,
                    rootPath: rootRef.current,
                    content: fileContentRef.current
                })
            });
            if (res.ok) {
                console.log("File saved successfully");
            }
        } catch (err) {
            console.error("Save error:", err);
        } finally {
            setSaving(false);
        }
    }, []);

    const handleConfirmCreation = useCallback(async (targetDirPath?: string) => {
        if (!creationName.trim() || !rootRef.current) {
            if (!rootRef.current) alert("Veuillez d'abord importer un dossier de projet (File > Import).");
            return;
        }

        if (!isInsideRequiredRoot(rootRef.current)) {
            alert(`Création refusée. Le projet actif doit être sous: ${allowedRootsText}`);
            return;
        }

        const relativeDirPath = targetDirPath || "";
        const fullItemPath = relativeDirPath ? `${relativeDirPath}/${creationName}` : creationName;
        const createdType = isCreating;

        const endpoint = isCreating === 'file' ? '/api/create-file' : '/api/create-folder';
        const payload = isCreating === 'file'
            ? { filePath: fullItemPath, rootPath: rootRef.current }
            : { folderPath: fullItemPath, rootPath: rootRef.current };

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok) {
                await handleScan();
                if (createdType === 'file') {
                    await handleFileSelect(fullItemPath);
                }
            } else {
                alert(data.error || "Erreur de création");
            }
        } catch (e) {
            console.error("Erreur de création :", e);
        }
        setIsCreating(null);
        setCreationName("");
        setCreationTarget(null);
    }, [creationName, isCreating, handleScan]);

    useEffect(() => {
        const onSave = () => handleSaveFile();
        const onToggleSidebar = () => setShowSidebar(prev => !prev);
        const onToggleChat = () => setShowChat(prev => !prev);
        const onRefresh = () => handleScan();
        const onCreateFile = () => { setIsCreating('file'); setCreationName(""); setCreationTarget(null); };
        const onCreateFolder = () => { setIsCreating('folder'); setCreationName(""); setCreationTarget(null); };
        const onUndoAction = () => handleUndo();
        const onRedoAction = () => handleRedo();
        const onRunBuild = () => {
            const buildPath = rootRef.current || root || initialPath;
            if (onStartBuild && buildPath) {
                setShowBuildLogs(true);
                onStartBuild(buildPath);
            }
        };
        const onResetIde = () => {
            setSelectedFile(null);
            setFileContent('');
            setHistory([]);
            setHistoryIndex(-1);
            setIsCreating(null);
            setCreationName('');
            setCreationTarget(null);
            setOpenPaths(new Set());
        };
        const onImportProject = async () => {
            try {
                const response = await fetch('/api/browse-folder');
                const raw = await response.text();
                let data: any = {};
                try {
                    data = raw ? JSON.parse(raw) : {};
                } catch {
                    throw new Error('Backend API indisponible sur /api/browse-folder (réponse non JSON). Vérifie le proxy Vite vers forge-backend.');
                }
                if (data?.path) {
                    if (!isInsideRequiredRoot(String(data.path))) {
                        throw new Error(`Dossier refusé. Choisis un dossier sous: ${allowedRootsText}`);
                    }
                    setManualPath(String(data.path));
                    await handleScan(String(data.path));
                } else if (data?.error) {
                    throw new Error(String(data.error));
                }
            } catch (e) {
                console.error('Import project failed:', e);
                alert(`Import projet impossible: ${e instanceof Error ? e.message : String(e)}`);
            }
        };
        const onNewProject = async () => {
            const defaultName = `project_${Date.now()}`;
            const userProjectName = window.prompt('Nom du nouveau projet :', defaultName);
            if (!userProjectName || !userProjectName.trim()) return;
            try {
                const response = await fetch('/api/create-project', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ projectName: userProjectName.trim() })
                });

                const raw = await response.text();
                let data: any = {};
                try {
                    data = raw ? JSON.parse(raw) : {};
                } catch {
                    throw new Error('Backend API indisponible sur /api/create-project (réponse non JSON). Vérifie le proxy Vite vers forge-backend.');
                }

                if (response.ok && data?.path) {
                    if (!isInsideRequiredRoot(String(data.path))) {
                        throw new Error(`Projet créé hors périmètre attendu: ${String(data.path)}`);
                    }
                    setManualPath(String(data.path));
                    await handleScan(String(data.path));
                } else {
                    alert(data?.error || 'Impossible de créer le projet');
                }
            } catch (e) {
                console.error('Create project failed:', e);
            }
        };

        const onImportInspiration = async () => {
            try {
                const response = await fetch('/api/browse-folder');
                const data = await response.json();
                if (data?.path) {
                    setInspirationPath(String(data.path));
                    console.log("[INSPIRATION] Reference project selected:", data.path);
                }
            } catch (e) {
                console.error('Inspiration import failed:', e);
            }
        };

        window.addEventListener('retro-save', onSave);
        window.addEventListener('toggle-sidebar', onToggleSidebar);
        window.addEventListener('toggle-chat', onToggleChat);
        window.addEventListener('retro-refresh', onRefresh);
        window.addEventListener('retro-create-file', onCreateFile);
        window.addEventListener('retro-create-folder', onCreateFolder);
        window.addEventListener('retro-undo', onUndoAction);
        window.addEventListener('retro-redo', onRedoAction);
        window.addEventListener('retro-run-build', onRunBuild);
        window.addEventListener('retro-reset', onResetIde);
        window.addEventListener('retro-import-project', onImportProject);
        window.addEventListener('retro-new-project', onNewProject);
        window.addEventListener('file-new-project-trigger', onNewProject);
        window.addEventListener('retro-import-inspiration', onImportInspiration);

        return () => {
            window.removeEventListener('retro-save', onSave);
            window.removeEventListener('toggle-sidebar', onToggleSidebar);
            window.removeEventListener('toggle-chat', onToggleChat);
            window.removeEventListener('retro-refresh', onRefresh);
            window.removeEventListener('retro-create-file', onCreateFile);
            window.removeEventListener('retro-create-folder', onCreateFolder);
            window.removeEventListener('retro-undo', onUndoAction);
            window.removeEventListener('retro-redo', onRedoAction);
            window.removeEventListener('retro-run-build', onRunBuild);
            window.removeEventListener('retro-reset', onResetIde);
            window.removeEventListener('retro-import-project', onImportProject);
            window.removeEventListener('retro-new-project', onNewProject);
            window.removeEventListener('file-new-project-trigger', onNewProject);
            window.removeEventListener('retro-import-inspiration', onImportInspiration);
        };
    }, [handleSaveFile, handleScan, handleUndo, handleRedo, onStartBuild, root, initialPath]);

    const getLanguageFromPath = (path: string) => {
        const ext = path.split('.').pop()?.toLowerCase();
        switch (ext) {
            case 'js':
            case 'jsx': return 'javascript';
            case 'ts':
            case 'tsx': return 'typescript';
            case 'json': return 'json';
            case 'md': return 'markdown';
            case 'css': return 'css';
            case 'html': return 'html';
            case 'sql': return 'sql';
            case 'py': return 'python';
            default: return 'plaintext';
        }
    };

    const [isGeneratingMission, setIsGeneratingMission] = useState(false);
    const [tigerInsight, setTigerInsight] = useState('Analyse du projet terminée. Structure détectée :\n📦 Backend (Express/Node)\n📱 Mobile (Expo/React)\n🔧 Scripts & Utils');

    const handleLaunchMission = async (prompt: string): Promise<{ handled: boolean; reply: string }> => {
        const input = String(prompt || '').trim();
        if (!input) return { handled: false, reply: '' };

        // 1. Tenter l'exécution directe dans RetroView (Open, Create, Delete, etc.)
        const directResult = await executeTigerDirectAction(input);
        if (directResult.executed) {
            return { handled: true, reply: directResult.note || 'Action de maintenance exécutée.' };
        }

        // 2. Vérifier si l'instruction ressemble à une mission technique
        // Si c'est juste "Bonjour" ou "C'est quoi ce projet ?", on laisse le chat normal gérer.
        const isTechnicalInstruction =
            refactorVerbRegex.test(input) ||
            repairVerbRegex.test(input) ||
            generateVerbRegex.test(input) ||
            createVerbRegex.test(input) ||
            createFolderVerbRegex.test(input) ||
            auditVerbRegex.test(input) ||
            input.length > 100; // Les instructions longues sont souvent des missions

        if (!isTechnicalInstruction) {
            return { handled: false, reply: '' };
        }

        // 3. Sinon, on tente de générer une Delta-Mission via l'IA
        setIsGeneratingMission(true);
        try {
            const rootPath = getRootPathForActions();
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    instruction: input,
                    projectPath: rootPath,
                    inspirationPath: inspirationPath,
                    projectContext: {
                        selectedFile: selectedFile || '',
                        treePreview: treePreview.slice(0, 100), // Limiter pour éviter de saturer le payload
                        fileContent: selectedFileSnippet?.slice(0, 1000)
                    }
                })
            });

            if (!response.ok) {
                // Si l'API de génération échoue, on ne bloque pas l'utilisateur
                // On laisse handled: false pour que le chat standard prenne le relais
                setIsGeneratingMission(false);
                return { handled: false, reply: '' };
            }

            const data = await response.json();

            // Créer l'objet mission pour le dashboard
            const newMission = {
                id: Date.now().toString(),
                title: input.slice(0, 50) + (input.length > 50 ? '...' : ''),
                description: data.content?.slice(0, 150) || 'Analyse technique en cours...',
                timestamp: new Date().toLocaleTimeString(),
                status: 'completed',
                type: 'delta-skill',
                reply: data.reply
            };

            onMissionComplete(newMission);
            setIsGeneratingMission(false);

            return {
                handled: true,
                reply: data.reply || `Mission Delta acceptée. J'ai analysé ton instruction : "${input.slice(0, 30)}...".`
            };
        } catch (err: any) {
            console.warn('[TIGER] Mission generation fallback:', err);
            setIsGeneratingMission(false);
            // Fallback ultime : laisser le chat normal tenter de répondre
            return { handled: false, reply: '' };
        }
    };

    const extractQuotedValues = (text: string): string[] => {
        const matches = Array.from(String(text || '').matchAll(/["“”'`]([^"“”'`]+)["“”'`]/g));
        return matches.map(m => String(m[1] || '').trim()).filter(Boolean);
    };

    const hasFileExtensionToken = (text: string) => /([a-zA-Z0-9_./\\:-]+\.[a-zA-Z0-9]{1,10})\b/.test(String(text || ''));
    const isLikelyPathToken = (token: string) => /[\\/]|\.[a-zA-Z0-9]{1,10}$/i.test(String(token || '').trim());
    const fileNounRegex = /(fichier|file|doc|document|source|script|module|composant|component|page|classe|class)/i;
    const folderNounRegex = /(dossier|folder|dir|directory|r[ée]pertoire|repo|workspace)/i;
    const openVerbRegex = /(ouvrir|ouvre|open|load|charger|charge|affiche|afficher|montre|montrer|show|display|read|lire|cat|view|visualise|visualiser|peek|inspect|edit|editer|[ée]diter|code|open\s+in\s+editor|show\s+me|print|dump)/i;
    const createVerbRegex = /(cr[eé]er|creer|ajouter|ajoute|nouveau|new|touch|scaffold|init|initialize|initialiser|boilerplate|stub)/i;
    const createFolderVerbRegex = /(cr[eé]er|creer|ajouter|ajoute|nouveau|new|mkdir|mkd|make\s+dir|create\s+dir|create\s+folder)/i;
    const renameVerbRegex = /(renomme|renommer|rename|retitle)/i;
    const deleteVerbRegex = /(supprime|supprimer|delete|remove|rm|erase|wipe|kill)/i;
    const refactorVerbRegex = /(refactor|refacto|optimis|corrig|nettoi|amélior|amelior|clean\s*up|cleanup|lint\s*fix|fix\s*lint|modernis|rework|rewrite|change|modifie|ajoute|style|couleur|color|texte|titre|title|background|police|font)/i;
    const repairVerbRegex = /(r[eé]par|fix|debug|corrige|bug|probl[eè]me|diagnostic|analyse|audit)/i;
    const auditVerbRegex = /(audit|v[eé]rifie|check|analyse|coh[eé]rence|diagnostique|diagnostic)/i;


    const moveVerbRegex = /(d[eé]placer|deplacer|move|mv|relocate|shift)/i;
    const duplicateVerbRegex = /(dupliquer|duplicate|dup|copie|copier|copy|cp|clone)/i;
    const generateVerbRegex = /(g[eé]n[eé]rer|genere|génère|generate|codegen|autogen|boilerplate|scaffold|stub)/i;
    const youtubeRegex = /(youtube|vid[eé]o|yt|clip)/i;
    const webActionRegex = /(ouvrir|ouvre|open|aller|va|cherche|recherche|search|google|surf|navigateur|browser|page|url|http|www|visite|visiter)/i;
    const pairPathToken = '([a-zA-Z0-9_./\\:-]+)';

    const isOpenFileInstruction = (text: string) => {
        const input = String(text || '').trim();
        if (!input) return false;

        const quoted = extractQuotedValues(input);
        const hasQuotedPath = quoted.some(isLikelyPathToken);

        if (openVerbRegex.test(input) && fileNounRegex.test(input)) return true;
        if (openVerbRegex.test(input) && (hasFileExtensionToken(input) || hasQuotedPath)) return true;
        if (hasFileExtensionToken(input) && String(input).split(/\s+/).length <= 4) return true;
        return false;
    };

    const isCreateFileInstruction = (text: string) => {
        const input = String(text || '').trim();
        if (!input) return false;
        const quoted = extractQuotedValues(input);
        const hasQuotedPath = quoted.some(isLikelyPathToken);

        if (!createVerbRegex.test(input)) return false;
        if (folderNounRegex.test(input) || /mkdir|mkd|make\s+dir|create\s+dir|create\s+folder/i.test(input)) return false;
        if (fileNounRegex.test(input)) return true;
        return hasFileExtensionToken(input) || hasQuotedPath;
    };

    const isCreateFolderInstruction = (text: string) => {
        const input = String(text || '').trim();
        if (!input) return false;
        const quoted = extractQuotedValues(input);
        const hasFolderLikeQuotedPath = quoted.some(v => /[\\/]/.test(v) && !/\.[a-z0-9]{1,10}$/i.test(v));

        if (!createFolderVerbRegex.test(input)) return false;
        if (folderNounRegex.test(input)) return true;
        return hasFolderLikeQuotedPath || /mkdir\s+[a-zA-Z0-9_./\\-]+/i.test(input);
    };

    const isRenameInstruction = (text: string) => renameVerbRegex.test(String(text || ''));
    const isMoveInstruction = (text: string) => moveVerbRegex.test(String(text || ''));
    const isDuplicateInstruction = (text: string) => duplicateVerbRegex.test(String(text || ''));
    const isAuditInstruction = (text: string) => auditVerbRegex.test(String(text || ''));
    const isGenerateFileInstruction = (text: string) => {
        const input = String(text || '').trim();
        if (!input || !generateVerbRegex.test(input)) return false;
        const quoted = extractQuotedValues(input);
        const hasQuotedPath = quoted.some(isLikelyPathToken);
        return /(code|fichier|file|component|composant|module|page|script|classe|class)/i.test(input) || hasFileExtensionToken(input) || hasQuotedPath;
    };
    const isDeleteInstruction = (text: string) => {
        const input = String(text || '').trim();
        if (!input) return false;
        return deleteVerbRegex.test(input) && (fileNounRegex.test(input) || folderNounRegex.test(input) || hasFileExtensionToken(input) || extractQuotedValues(input).length > 0 || /\b(selected|actif|active|current)\b/i.test(input));
    };
    const isRefactorInstruction = (text: string) => refactorVerbRegex.test(String(text || ''));

    const extractRenamePaths = (input: string, quoted: string[]) => {
        if (quoted.length >= 2) {
            return { oldPath: quoted[0], newPath: quoted[1] };
        }

        const direct = String(input || '').match(/(?:renomme|renommer|rename|retitle)\s+([a-zA-Z0-9_./\\:-]+)\s+(?:en|to|vers|->)\s+([a-zA-Z0-9_./\\:-]+)/i);
        if (direct?.[1] && direct?.[2]) {
            return { oldPath: direct[1], newPath: direct[2] };
        }
        return null;
    };

    const extractPairPaths = (input: string, quoted: string[], verbRegex: RegExp) => {
        if (quoted.length >= 2) return { fromPath: quoted[0], toPath: quoted[1] };
        const cleaned = String(input || '').trim();
        const withTo = cleaned.match(new RegExp(`${verbRegex.source}\\s+${pairPathToken}\\s+(?:to|vers|en|->)\\s+${pairPathToken}`, 'i'));
        if (withTo?.[1] && withTo?.[2]) return { fromPath: withTo[1], toPath: withTo[2] };

        const shellLike = cleaned.match(new RegExp(`${verbRegex.source}\\s+${pairPathToken}\\s+${pairPathToken}`, 'i'));
        if (shellLike?.[1] && shellLike?.[2]) return { fromPath: shellLike[1], toPath: shellLike[2] };
        return null;
    };

    const extractDeletePath = (input: string, quoted: string[]) => {
        const quotedPath = quoted.find(isLikelyPathToken);
        if (quotedPath) return quotedPath;

        const cleaned = String(input || '').trim();
        const explicit = cleaned.match(/(?:supprime|supprimer|delete|remove|erase|wipe|kill|rm)\s+(?:-[a-zA-Z]+\s+)?([a-zA-Z0-9_./\\:-]+)/i);
        if (explicit?.[1]) return explicit[1];

        const filePath = extractActionPath(cleaned, 'file', quoted);
        if (filePath) return filePath;
        const folderPath = extractActionPath(cleaned, 'folder', quoted);
        if (folderPath) return folderPath;

        return selectedFileRef.current || '';
    };

    const extractActionPath = (input: string, kind: 'file' | 'folder', quoted: string[]) => {
        if (kind === 'file') {
            const quotedFileCandidate = quoted.find(isLikelyPathToken);
            if (quotedFileCandidate) return quotedFileCandidate;
        } else if (quoted.length > 0) {
            return quoted[0];
        }
        const cleaned = String(input || '').trim();
        const fileCreateMatch = cleaned.match(/(?:fichier|file|touch|create\s+file|new\s+file|cr[eé]er\s+fichier|nouveau\s+fichier)\s+([a-zA-Z0-9_./\\:-]+)\b/i);
        if (kind === 'file' && fileCreateMatch?.[1]) return fileCreateMatch[1];
        const fileMatch = cleaned.match(/(?:fichier|file)\s+([a-zA-Z0-9_./\\:-]+\.[a-zA-Z0-9]{1,10})\b/i);
        if (kind === 'file' && fileMatch?.[1]) return fileMatch[1];
        if (kind === 'file') {
            const genericFileMatches = Array.from(cleaned.matchAll(/([a-zA-Z0-9_./\\:-]+\.[a-zA-Z0-9]{1,10})\b/g));
            if (genericFileMatches.length > 0) {
                return String(genericFileMatches[genericFileMatches.length - 1][1] || '').trim();
            }
            // Fallback pour "une page html"
            if (/(page|site|accueil|index)\s+(html|php|js)/i.test(cleaned)) return 'index.html';
        }
        const folderMatch = cleaned.match(/(?:dossier|folder)\s+([a-zA-Z0-9_./\\-]+)\b/i);
        if (kind === 'folder' && folderMatch?.[1]) return folderMatch[1];
        const mkdirMatch = cleaned.match(/(?:mkdir|mkd|make\s+dir|create\s+dir|create\s+folder)\s+([a-zA-Z0-9_./\\-]+)\b/i);
        if (kind === 'folder' && mkdirMatch?.[1]) return mkdirMatch[1];
        return '';
    };

    const getRootPathForActions = () => rootRef.current || root || initialPath;

    const executeTigerDirectAction = async (missionText: string): Promise<{ executed: boolean; note?: string }> => {
        const input = String(missionText || '').trim();
        const lower = input.toLowerCase();
        const quoted = extractQuotedValues(input);
        const actionRoot = getRootPathForActions();
        const projectLoaded = treePreview.length > 0;

        if (!actionRoot) {
            return { executed: false };
        }

        const scopedRoot = isInsideRequiredRoot(actionRoot) ? actionRoot : DEFAULT_ACTION_ROOT;
        const scopeWasAdjusted = scopedRoot !== actionRoot;

        const requiresLoadedProject = (
            isCreateFileInstruction(input) ||
            isCreateFolderInstruction(input) ||
            isRenameInstruction(input) ||
            isMoveInstruction(input) ||
            isDuplicateInstruction(input) ||
            isDeleteInstruction(input) ||
            isRefactorInstruction(input) ||
            isGenerateFileInstruction(input) ||
            /(build protocol|lance.*build|compiler|compile|build)/i.test(input)
        );
        const isLoadCommand = /(charger|charge|ouvrir|ouvre|importer|importe).*(projet|dossier)/i.test(input);

        if (requiresLoadedProject && !projectLoaded && !isLoadCommand) {
            return {
                executed: true,
                note: 'Aucun projet actif dans Retrofit Explorer. Charge d’abord un dossier de projet (ex: "Charge le projet \"E:\\Qodstaks\\projects\\project\"").'
            };
        }

        const computeTreeStats = () => {
            let files = 0;
            let folders = 0;
            const walk = (nodes: FileNode[]) => {
                for (const node of nodes || []) {
                    if (node.type === 'directory') {
                        folders += 1;
                        if (node.children) walk(node.children);
                    } else {
                        files += 1;
                    }
                }
            };
            walk(tree || []);
            return { files, folders };
        };

        const pathRegex = /[a-zA-Z]:\\[^\n"']+/;
        const detectedAbsolutePath = input.match(pathRegex)?.[0];

        const isLoadRequest =
            /(charger|charge|ouvrir|ouvre|importer|importe).*(projet|dossier)/i.test(input) ||
            ((/ouvrir|ouvre|charger|charge/i.test(input)) && !!detectedAbsolutePath);

        if (isLoadRequest) {
            const targetPath = quoted[0] || detectedAbsolutePath || '';
            if (!targetPath) return { executed: false };
            if (!isInsideRequiredRoot(targetPath)) {
                return {
                    executed: true,
                    note: `Chemin refusé. Les projets doivent être dans: ${allowedRootsText}`
                };
            }
            await handleScan(targetPath, false);
            setManualPath(targetPath);
            return { executed: true, note: `Projet chargé automatiquement : ${targetPath}` };
        }

        if (/(analyse|scanner|diagnostic).*(projet|arborescence|explorer)/i.test(input)) {
            await handleScan(scopedRoot, false);
            const stats = computeTreeStats();
            return {
                executed: true,
                note: `Diagnostic projet terminé : ${stats.files} fichiers, ${stats.folders} dossiers, racine active ${scopedRoot}`
            };
        }

        if (/(debug|débog|debog|erreur|logs?)/i.test(input) && buildLogs.length > 0) {
            const latest = buildLogs.slice(-5).join('\n');
            return {
                executed: true,
                note: `Contexte debug capturé (5 derniers logs):\n${latest}`
            };
        }

        if (/(build protocol|lance.*build|compiler|compile|build)/i.test(input)) {
            if (onStartBuild && scopedRoot) {
                onStartBuild(scopedRoot);
                return { executed: true, note: 'Build Protocol lancé depuis Tiger Retrofit.' };
            }
        }

        if (isOpenFileInstruction(input)) {
            const targetFile = extractActionPath(input, 'file', quoted);
            if (!targetFile) return { executed: false };

            if (scopeWasAdjusted || !projectLoaded) {
                await handleScan(scopedRoot, false);
                setManualPath(scopedRoot);
            }

            const tryReadFile = async (filePath: string) => {
                const response = await fetch('/api/read-file', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ filePath, rootPath: scopedRoot })
                });
                return response.ok;
            };

            if (await tryReadFile(targetFile)) {
                await handleFileSelect(targetFile);
                return { executed: true, note: `Fichier ouvert : ${targetFile}` };
            }

            const scanRes = await fetch('/api/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectPath: scopedRoot, silent: true })
            });

            const scanData = await scanRes.json().catch(() => ({ tree: [] }));
            const allPaths: string[] = [];
            const walk = (nodes: FileNode[]) => {
                for (const node of nodes || []) {
                    const p = String(node.path || '').replace(/\\/g, '/');
                    if (p && node.type !== 'directory') allPaths.push(p);
                    if (node.type === 'directory' && node.children) walk(node.children);
                }
            };
            walk(scanData.tree || []);

            const fileName = targetFile.replace(/\\/g, '/').split('/').pop()?.toLowerCase() || '';
            const matched = allPaths.find(p => p.toLowerCase() === targetFile.toLowerCase() || p.toLowerCase().endsWith(`/${fileName}`));

            if (matched) {
                await handleFileSelect(matched);
                return { executed: true, note: `Fichier ouvert : ${matched}` };
            }

            return { executed: true, note: `Fichier introuvable dans ${scopedRoot} : ${targetFile}` };
        }

        if (isCreateFileInstruction(input)) {
            let filePath = extractActionPath(input, 'file', quoted);
            if (!filePath && /(page|site|web|html)/i.test(input)) filePath = 'index.html';

            if (!filePath) return { executed: false };

            // Check if there is an AI content intent (e.g. "cree une page de bienvenue" vs "touch file.txt")
            const isCreativeRequest = input.length > 20 || /(avec|bienvenue|theme|style|contenu|rempli)/i.test(input);

            let note = `Fichier créé : ${filePath}`;

            if (isCreativeRequest) {
                // Generate content with AI
                const genRes = await fetch('/api/generate-file', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        instruction: input,
                        filePath,
                        projectContext: {
                            rootPath: scopedRoot,
                            treePreview: treePreview.slice(0, 50)
                        }
                    })
                });
                const genData = await genRes.json().catch(() => ({}));
                if (genRes.ok && genData.content) {
                    await fetch('/api/save-file', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ rootPath: scopedRoot, filePath, content: genData.content })
                    });
                    note = `🚀 Page générée et créée : ${filePath}`;
                } else {
                    // Fallback to empty file
                    await fetch('/api/create-file', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ filePath, rootPath: scopedRoot })
                    });
                }
            } else {
                const res = await fetch('/api/create-file', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ filePath, rootPath: scopedRoot })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.error || 'Création de fichier impossible');
            }

            // Helper pour vérifier si un chemin est absolu (Win/Unix)
            const isAbsolute = (p: string) => /^(?:[a-z]:\\|\\|[a-z]:\/|\/)/i.test(p);
            const getDirname = (p: string) => {
                const parts = p.replace(/\\/g, '/').split('/');
                return parts.slice(0, -1).join('/') || (p.startsWith('/') ? '/' : '.');
            };

            // Si c'est un chemin absolu hors de la racine actuelle, on suggère de charger ce dossier
            if (isAbsolute(filePath)) {
                const newRoot = getDirname(filePath);
                await handleScan(newRoot, false);
                setManualPath(newRoot);
            } else {
                await handleScan(scopedRoot, true);
                if (!isAbsolute(filePath)) await handleFileSelect(filePath);
            }

            return { executed: true, note: `${note}. Il est maintenant visible dans l'explorateur.` };
        }


        if (isRefactorInstruction(input)) {
            const targetFile = extractActionPath(input, 'file', quoted) || selectedFile || '';
            if (!targetFile) return { executed: true, note: "Précisez le fichier à refactorer ou ouvrez-en un." };

            const res = await fetch('/api/refactor-file', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    instruction: input,
                    filePath: targetFile,
                    projectContext: {
                        rootPath: scopedRoot,
                        selectedFile: targetFile,
                        selectedLanguage: getLanguageFromPath(targetFile),
                        fileContent: fileContent // Contenu complet pour le backend
                    }
                })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Refactoring impossible');

            // Recharger le fichier pour voir les changements
            await handleFileSelect(targetFile);

            return {
                executed: true,
                note: data.reply || `✅ Refactoring de ${targetFile} terminé.`
            };
        }


        if (repairVerbRegex.test(input)) {
            const res = await fetch('/api/repair-project', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    instruction: input,
                    projectPath: scopedRoot,
                    projectContext: {
                        selectedFile: selectedFile || '',
                        treePreview
                    }
                })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Diagnostic de réparation impossible');

            return { executed: true, note: data.reply || "Réparation terminée." };
        }

        // --- WEB / SYSTEM ACTIONS ---
        const isYT = youtubeRegex.test(input);
        const urlMatch = input.match(/(https?:\/\/[^\s]+)/);
        const webIntent = webActionRegex.test(input);

        if (isYT && webIntent) {
            const query = input.replace(youtubeRegex, '').replace(webActionRegex, '').replace(/sur|la|page|de|une/gi, '').trim();
            await fetch('/api/actions/search-yt', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: query || 'musique elite' })
            });
            return { executed: true, note: `🎬 Ouverture de YouTube pour : ${query || 'musique elite'}` };
        }

        if (urlMatch && webIntent) {
            await fetch('/api/actions/open-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: urlMatch[1] })
            });
            return { executed: true, note: `🌐 Navigation vers : ${urlMatch[1]}` };
        }

        if (webIntent && /google|facebook|gmail|github|chatgpt/i.test(input)) {
            const domain = input.match(/google|facebook|gmail|github|chatgpt/i)?.[0].toLowerCase();
            const url = `https://www.${domain}.com`;
            await fetch('/api/actions/open-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });
            return { executed: true, note: `🌐 Ouverture de ${domain}...` };
        }

        if (isAuditInstruction(input)) {
            const res = await fetch('/api/audit-project', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectPath: scopedRoot })
            });
            const data = await res.json().catch(() => ({}));

            if (data.success && data.issues?.length > 0) {
                const issuesList = data.issues.map((i: any) => `- **${i.file}:${i.line}** [${i.type}]: ${i.message} (Recommandation: ${i.recommendation})`).join('\n');
                return {
                    executed: true,
                    note: `🚨 **Problèmes détectés par l'UI Doctor** :\n${issuesList}\n\nTiger peut les réparer si vous lui demandez ("répare" ou "corrige") ! 🐯✨`
                };
            }

            return {
                executed: true,
                note: `✅ **Audit terminé** : Aucune incohérence majeure détectée dans ${scopedRoot}. Votre projet respecte les standards de qualité Tiger.`
            };
        }

        if (isGenerateFileInstruction(input)) {


            const filePath = quoted.find(v => /\.[a-z0-9]+$/i.test(v)) || extractActionPath(input, 'file', quoted) || '';
            if (!filePath) return { executed: false };

            const res = await fetch('/api/generate-file', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    rootPath: scopedRoot,
                    filePath,
                    instruction: input,
                    overwrite: true,
                    projectContext: {
                        rootPath: scopedRoot,
                        selectedFile: selectedFileRef.current || '',
                        selectedLanguage: selectedFileRef.current ? getLanguageFromPath(selectedFileRef.current) : '',
                        selectedFileSnippet: fileContentRef.current.slice(0, 3000),
                        treePreview,
                        loaded: treePreview.length > 0
                    }
                })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Génération de code impossible');
            await handleScan(scopedRoot, true);
            await handleFileSelect(filePath);
            return { executed: true, note: `Code généré automatiquement dans : ${filePath}` };
        }

        if (isCreateFolderInstruction(input)) {
            const folderPath = extractActionPath(input, 'folder', quoted);
            if (!folderPath) return { executed: false };
            const res = await fetch('/api/create-folder', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ folderPath, rootPath: scopedRoot })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Création de dossier impossible');
            await handleScan(scopedRoot, true);
            return { executed: true, note: `Dossier créé : ${folderPath}` };
        }

        if (isRenameInstruction(input)) {
            const renamePaths = extractRenamePaths(input, quoted);
            if (!renamePaths) return { executed: false };
            const oldPath = renamePaths.oldPath;
            const newPath = renamePaths.newPath;
            const res = await fetch('/api/rename-item', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ oldPath, newPath, rootPath: scopedRoot })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Renommage impossible');
            await handleScan(scopedRoot, true);
            if (selectedFileRef.current === oldPath) {
                await handleFileSelect(newPath);
            }
            return { executed: true, note: `Élément renommé : ${oldPath} → ${newPath}` };
        }

        if (isMoveInstruction(input)) {
            const movePaths = extractPairPaths(input, quoted, moveVerbRegex);
            if (!movePaths) return { executed: false };
            const oldPath = movePaths.fromPath;
            const newPath = movePaths.toPath;
            const res = await fetch('/api/rename-item', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ oldPath, newPath, rootPath: scopedRoot })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Déplacement impossible');
            await handleScan(scopedRoot, true);
            return { executed: true, note: `Élément déplacé : ${oldPath} → ${newPath}` };
        }

        if (isDuplicateInstruction(input)) {
            const duplicatePaths = extractPairPaths(input, quoted, duplicateVerbRegex);
            if (!duplicatePaths) return { executed: false };
            const sourcePath = duplicatePaths.fromPath;
            const targetPath = duplicatePaths.toPath;

            const readRes = await fetch('/api/read-file', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filePath: sourcePath, rootPath: scopedRoot })
            });
            const readData = await readRes.json().catch(() => ({}));
            if (!readRes.ok) throw new Error(readData.error || 'Lecture source impossible');

            const saveRes = await fetch('/api/save-file', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filePath: targetPath, rootPath: scopedRoot, content: String(readData.content || '') })
            });
            const saveData = await saveRes.json().catch(() => ({}));
            if (!saveRes.ok) throw new Error(saveData.error || 'Duplication impossible');

            await handleScan(scopedRoot, true);
            return { executed: true, note: `Élément dupliqué : ${sourcePath} → ${targetPath}` };
        }

        if (isDeleteInstruction(input)) {
            const itemPath = extractDeletePath(input, quoted);
            if (!itemPath) return { executed: false };
            const res = await fetch('/api/delete-item', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: itemPath, rootPath: scopedRoot })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Suppression impossible');
            if (selectedFileRef.current === itemPath) {
                setSelectedFile(null);
                setFileContent('');
            }
            await handleScan(scopedRoot, true);
            return { executed: true, note: `Élément supprimé : ${itemPath}` };
        }

        if (isRefactorInstruction(input)) {
            const targetFile = quoted.find(v => /\.[a-z0-9]+$/i.test(v)) || selectedFileRef.current || '';
            if (!targetFile) {
                return { executed: false };
            }

            const res = await fetch('/api/refactor-file', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    rootPath: scopedRoot,
                    filePath: targetFile,
                    instruction: input,
                    projectContext: {
                        rootPath: scopedRoot,
                        selectedFile: selectedFileRef.current || '',
                        selectedLanguage: selectedFileRef.current ? getLanguageFromPath(selectedFileRef.current) : '',
                        selectedFileSnippet: fileContentRef.current.slice(0, 3000),
                        treePreview,
                        loaded: treePreview.length > 0
                    }
                })
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Refactor automatique impossible');

            if (selectedFileRef.current === targetFile) {
                commitToHistory(fileContentRef.current);
                setFileContent(String(data.content || ''));
                commitToHistory(String(data.content || ''));
            } else {
                await handleFileSelect(targetFile);
            }

            await handleScan(scopedRoot, true);
            return { executed: true, note: `Refactor appliqué automatiquement sur : ${targetFile}` };
        }

        return { executed: false };
    };

    const [activeSidebarTab, setActiveSidebarTab] = useState<'explorer' | 'tiger' | 'uiux' | 'settings'>('explorer');
    const [showApiKeyManager, setShowApiKeyManager] = useState(false);

    return (
        <div className="flex flex-1 bg-slate-950 overflow-hidden animate-in fade-in duration-500 h-[calc(100vh-100px)] relative">

            {/* ⬅️ Rail: Vertical Sidebar Tabs */}
            <div className="w-14 bg-slate-950 border-r border-slate-800 flex flex-col items-center py-4 gap-4 z-20">
                <button
                    onClick={() => setActiveSidebarTab('explorer')}
                    className={`p-3 rounded-xl transition-all ${activeSidebarTab === 'explorer' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-500 hover:bg-slate-900 hover:text-slate-300'}`}
                    title="Explorateur de fichiers"
                >
                    <Files size={20} />
                </button>
                <button
                    onClick={() => setActiveSidebarTab('tiger')}
                    className={`p-3 rounded-xl transition-all ${activeSidebarTab === 'tiger' ? 'bg-orange-600 text-white shadow-lg shadow-orange-500/20' : 'text-slate-500 hover:bg-slate-900 hover:text-slate-300'}`}
                    title="Tiger Intelligence Agent"
                >
                    <div className="text-xl">🐯</div>
                </button>

                <div className="flex-1" />
                <button
                    onClick={() => setShowApiKeyManager(true)}
                    className="p-3 rounded-xl text-slate-500 hover:bg-slate-900 hover:text-amber-400 transition-all"
                    title="Configuration API Keys"
                >
                    <SettingsIcon size={20} />
                </button>
            </div>

            {/* Sidebar: Content Area (Explorer or Tiger) */}
            {showSidebar && (
                <div className="w-80 bg-slate-900/50 border-r border-slate-800 flex flex-col animate-in slide-in-from-left-4 duration-300 relative z-10">

                    {activeSidebarTab === 'explorer' && (
                        <div className="flex-1 flex flex-col min-h-0">
                            <div className="p-4 border-b border-slate-800 flex flex-col gap-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-widest">
                                        <Database size={15} className="text-orange-400" /> Retro-fit Explorer
                                    </div>
                                    <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full border border-emerald-500/20">
                                        <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-[8px] font-black uppercase">Sovereign</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between mt-1">
                                    <div className="text-[10px] text-slate-500 font-mono truncate max-w-[150px]">
                                        {root || initialPath}
                                    </div>
                                    <button
                                        onClick={() => setAutoRefresh(!autoRefresh)}
                                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider transition-all border ${autoRefresh ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400' : 'bg-slate-800 border-slate-700 text-slate-500 hover:text-slate-300'}`}
                                    >
                                        <Zap size={8} className={autoRefresh ? 'animate-pulse' : ''} />
                                        Sync
                                    </button>

                                    <button
                                        onClick={() => window.dispatchEvent(new CustomEvent('retro-import-inspiration'))}
                                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider transition-all border ${inspirationPath ? 'bg-orange-600/20 border-orange-500 text-orange-400' : 'bg-slate-800 border-slate-700 text-slate-500 hover:text-slate-300'}`}
                                        title={inspirationPath || "Sélectionner un projet d'inspiration"}
                                    >
                                        <Plus size={8} />
                                        Inspiration
                                    </button>

                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={handleAuditUI}
                                            className="p-1 px-1.5 rounded bg-slate-800 border border-slate-700 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/50 transition-all"
                                            title="Audit UI Doctor"
                                        >
                                            <Stethoscope size={10} />
                                        </button>
                                        <button
                                            onClick={handlePremiumRefit}
                                            className="p-1 px-1.5 rounded bg-orange-600/10 border border-orange-500/30 text-orange-400 hover:bg-orange-600 hover:text-white transition-all"
                                            title="Premium Refit"
                                        >
                                            <Zap size={10} />
                                        </button>
                                    </div>
                                </div>
                                {inspirationPath && (
                                    <div className="flex items-center gap-1.5 px-2 py-1 bg-orange-950/30 border border-orange-900/50 rounded-md mt-1 animate-in slide-in-from-top-1">
                                        <span className="text-[7px] text-orange-400 font-black uppercase">DNA Source</span>
                                        <span className="text-[9px] text-orange-200/70 truncate flex-1 font-mono">
                                            {inspirationPath.split(/[\\/]/).pop()}
                                        </span>
                                        <X
                                            size={10}
                                            className="text-orange-900 hover:text-orange-400 cursor-pointer"
                                            onClick={(e) => { e.stopPropagation(); setInspirationPath(null); }}
                                        />
                                    </div>
                                )}

                                <div className={`rounded-md border px-2.5 py-2 text-[10px] ${isSandbox ? 'bg-purple-500/10 border-purple-500/30 text-purple-300' : root ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-amber-500/10 border-amber-500/30 text-amber-300'}`}>
                                    <div className="flex items-center justify-between">
                                        <div className="font-black uppercase tracking-widest mb-0.5">
                                            {isSandbox ? 'Sandbox Active' : root ? 'Projet actif' : 'Aucun projet chargé'}
                                        </div>
                                        {root && (
                                            <div className={`flex items-center gap-1.5 transition-all duration-700 ${isPulseActive ? 'opacity-100 scale-110' : 'opacity-80'}`} title="Score de santé cognitive (Heartbeat Tiger active)">
                                                <Activity size={10} className={`${health.score > 70 ? 'text-emerald-400' : 'text-orange-400'} ${isPulseActive ? 'animate-pulse' : ''}`} />
                                                <span className={`text-[8px] font-bold ${health.score > 70 ? 'text-emerald-400' : 'text-orange-400'}`}>{health.score}%</span>
                                            </div>
                                        )}
                                        {root && !isSandbox && (
                                            <button
                                                onClick={handleCreateSandbox}
                                                className="text-[8px] bg-purple-600 hover:bg-purple-500 text-white px-2 py-0.5 rounded font-black transition-all"
                                            >
                                                Go Sandbox
                                            </button>
                                        )}
                                        {isSandbox && (
                                            <button
                                                onClick={handleExitSandbox}
                                                className="text-[8px] bg-red-600 hover:bg-red-500 text-white px-2 py-0.5 rounded font-black transition-all"
                                            >
                                                Exit
                                            </button>
                                        )}
                                    </div>
                                    <div className="font-mono text-[9px] truncate opacity-90">
                                        {root || 'Utilise File > Import Project Scan'}
                                    </div>
                                </div>

                                {/* BOUTON START BUILD PROTOCOL (s'affiche si blueprint ou phases détectées) */}
                                {onStartBuild && (root || initialPath) && (phase1Ready || availablePhases.length > 0) && (
                                    <button
                                        onClick={() => setShowBuildModal(true)}
                                        disabled={autoRefreshEnabled}
                                        className={`
                                    mt-4 w-full py-3 rounded-lg font-black text-[10px] tracking-widest uppercase flex items-center justify-center gap-2 transition-all
                                    ${autoRefreshEnabled
                                                ? 'bg-orange-500/10 text-orange-500/50 border border-orange-500/20 cursor-not-allowed'
                                                : 'bg-orange-600 hover:bg-orange-500 text-white shadow-lg shadow-orange-900/40 hover:-translate-y-0.5 shadow-[0_0_20px_rgba(234,88,12,0.3)]'}
                                `}
                                    >
                                        <Zap size={14} fill={autoRefreshEnabled ? 'none' : 'currentColor'} className={autoRefreshEnabled ? 'animate-pulse' : ''} />
                                        {autoRefreshEnabled ? 'Building In Progress...' : (availablePhases.length > 0 ? 'Universal Build Protocol' : 'Start Build Protocol')}
                                    </button>
                                )}

                                <button
                                    onClick={() => setShowBuildLogs(true)}
                                    className="mt-2 w-full rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-left hover:bg-indigo-500/15 transition-all"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-indigo-300">
                                            <Terminal size={13} />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Nuclear Console</span>
                                        </div>
                                        <span className="text-[10px] font-black text-indigo-300">{pipelineProgress}%</span>
                                    </div>
                                    <div className="mt-1 text-[9px] text-slate-400 font-mono truncate">{nextStageLabel}</div>
                                    <div className="mt-2 h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                                        <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400" style={{ width: `${pipelineProgress}%` }} />
                                    </div>
                                </button>

                                {/* État Système — toujours disponible dès qu'un projet est chargé */}
                                {root && (() => {
                                    const needsRun = isFullyDone && !sysRunning && Object.keys(sysAutonomyState).length === 0;
                                    return (
                                        <button
                                            onClick={() => setShowSystemModal(true)}
                                            className={`mt-2 w-full rounded-xl border p-3 text-left transition-all group ${needsRun
                                                ? 'border-purple-400/60 bg-purple-500/18 shadow-[0_0_16px_rgba(168,85,247,0.25)] animate-pulse hover:animate-none hover:bg-purple-500/25'
                                                : 'border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/18'
                                                }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2 text-purple-300">
                                                    <Zap size={13} className={needsRun ? 'text-purple-300' : 'group-hover:text-purple-200'} fill={needsRun ? 'currentColor' : 'none'} />
                                                    <span className="text-[10px] font-black uppercase tracking-widest">État Système</span>
                                                </div>
                                                {sysRunning && <Loader2 size={11} className="animate-spin text-purple-400" />}
                                                {!sysRunning && needsRun && (
                                                    <span className="text-[9px] font-black text-purple-300 bg-purple-500/20 border border-purple-500/40 rounded px-1.5 py-0.5">PRÊT</span>
                                                )}
                                                {!sysRunning && sysAutonomyState.complete?.status === 'done' && (
                                                    <CheckCircle2 size={11} className="text-emerald-400" />
                                                )}
                                            </div>
                                            <div className="mt-1 text-[9px] text-slate-400 font-mono">
                                                {sysRunning
                                                    ? 'Pipeline en cours...'
                                                    : sysAutonomyState.complete?.status === 'done'
                                                        ? (sysAutonomyState.complete.data as { readyToLaunch?: boolean })?.readyToLaunch
                                                            ? '🚀 Prêt à lancer'
                                                            : '⚠️ Configurer .env.local'
                                                        : needsRun
                                                            ? 'Build terminé — cliquez pour lancer le pipeline'
                                                            : 'Audit · Gap Fill · Deps · Env · Validation'}
                                            </div>
                                        </button>
                                    );
                                })()}
                            </div>

                            <div className="p-3">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" size={14} />
                                    <input
                                        type="text"
                                        placeholder="Search files..."
                                        className="w-full bg-slate-950 border border-slate-800 rounded-md pl-9 pr-3 py-1.5 text-xs text-slate-300 focus:ring-1 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-2 space-y-0.5 custom-scrollbar">
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center h-40 gap-3 text-slate-500">
                                        <Loader2 className="animate-spin text-indigo-500" size={24} />
                                        <span className="text-[10px] font-bold uppercase tracking-widest">Scanning Project...</span>
                                    </div>
                                ) : tree.length === 0 && !root ? (
                                    <div className="flex flex-col items-center justify-center h-full gap-4 px-6 text-center">
                                        <Search size={32} className="text-slate-700" />
                                        <div className="space-y-1">
                                            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">Initialisation requise</p>
                                            <p className="text-[10px] text-slate-600">Entrez le chemin du projet ou utilisez le menu</p>
                                        </div>

                                        <div className="w-full max-w-xs flex flex-col gap-2">
                                            <input
                                                type="text"
                                                placeholder="E:\\Qodstaks\\projects\\mon-projet"
                                                value={manualPath}
                                                onChange={(e) => setManualPath(e.target.value)}
                                                className="bg-slate-900 border border-slate-800 rounded px-3 py-2 text-[10px] text-slate-300 outline-none focus:border-indigo-500 transition-colors"
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        handleScan(manualPath);
                                                    }
                                                }}
                                            />
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => window.dispatchEvent(new CustomEvent('file-new-project-trigger'))}
                                                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded text-[9px] font-bold uppercase tracking-widest transition-all"
                                                >
                                                    Nouveau
                                                </button>
                                                <button
                                                    onClick={() => handleScan(manualPath)}
                                                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded text-[9px] font-bold uppercase tracking-widest transition-all"
                                                >
                                                    Scanner
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-xs">
                                        {isCreating && !creationTarget && (
                                            <div className="flex items-center gap-1.5 py-1.5 px-3 bg-indigo-500/10 rounded mb-1 border border-indigo-500/40">
                                                <span className="text-indigo-400 shrink-0">
                                                    {isCreating === 'file' ? <FileText size={14} /> : <Folder size={14} fill="currentColor" />}
                                                </span>
                                                <input
                                                    autoFocus
                                                    className="bg-transparent border-none text-[11px] text-white outline-none w-full"
                                                    placeholder={`Name root ${isCreating}...`}
                                                    value={creationName}
                                                    onChange={e => setCreationName(e.target.value)}
                                                    onKeyDown={e => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            handleConfirmCreation();
                                                        }
                                                        if (e.key === 'Escape') setIsCreating(null);
                                                    }}
                                                />
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button onClick={() => handleConfirmCreation()} className="text-emerald-500" type="button"><CheckCircle2 size={12} /></button>
                                                    <button onClick={() => setIsCreating(null)} className="text-red-500" type="button"><X size={12} /></button>
                                                </div>
                                            </div>
                                        )}
                                        {tree.map(node => (
                                            <FileTreeNode
                                                key={node.path}
                                                node={node}
                                                onSelect={handleFileSelect}
                                                onRefresh={handleScan}
                                                onAdd={(type, target) => {
                                                    setIsCreating(type);
                                                    setCreationTarget(target);
                                                    setCreationName("");
                                                    setOpenPaths(prev => {
                                                        const next = new Set(prev);
                                                        next.add(target);
                                                        return next;
                                                    });
                                                }}
                                                root={root}
                                                level={0}
                                                openPaths={openPaths}
                                                togglePath={(path) => setOpenPaths(prev => {
                                                    const next = new Set(prev);
                                                    if (next.has(path)) next.delete(path);
                                                    else next.add(path);
                                                    return next;
                                                })}
                                                activeCreation={isCreating && creationTarget ? { type: isCreating, target: creationTarget, name: creationName } : null}
                                                setCreationName={setCreationName}
                                                onConfirmCreation={() => handleConfirmCreation(creationTarget || undefined)}
                                                onCancelCreation={() => { setIsCreating(null); setCreationTarget(null); }}
                                                selectedFile={selectedFile}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeSidebarTab === 'tiger' && (
                        <div className="flex-1 flex flex-col min-h-0 bg-slate-950/20 animate-in fade-in duration-300">
                            <TigerUnifiedPanel
                                projectPath={root || initialPath}
                                projectContext={{
                                    rootPath: root || initialPath,
                                    selectedFile: selectedFile || '',
                                    selectedLanguage: selectedFile ? getLanguageFromPath(selectedFile) : '',
                                    selectedFileSnippet: fileContent.slice(0, 3000),
                                    treePreview,
                                    loaded: treePreview.length > 0
                                }}
                                title="Tiger Intelligence"
                                subtitle="Explorer Core Agent"
                                className="h-full border-none rounded-none bg-transparent shadow-none"
                                onUserPrompt={async (prompt) => {
                                    return await handleLaunchMission(prompt);
                                }}
                                onTigerReply={(reply) => setTigerInsight(reply)}
                            />
                        </div>
                    )}

                    {activeSidebarTab === 'uiux' && (
                        <div className="flex-1 flex flex-col min-h-0 bg-slate-950/20 animate-in fade-in duration-300">
                            <UiUxWorkspace />
                        </div>
                    )}
                </div>
            )}

            {/* Main Area: Code / Preview */}
            <div className="flex-1 flex flex-col bg-slate-950 relative">
                <div className="h-10 border-b border-slate-800 bg-slate-900/30 flex items-center justify-between px-4">
                    <div className="flex items-center gap-4">
                        {selectedFile ? (
                            <div className="flex items-center gap-2 text-slate-400 text-xs font-mono">
                                <FileText size={14} className="text-indigo-400" />
                                {selectedFile}
                                {isSandbox && (
                                    <span className="ml-4 flex items-center gap-1.5 px-2 py-0.5 bg-purple-600/20 text-purple-400 border border-purple-500/30 rounded-full text-[9px] font-black uppercase tracking-tighter">
                                        <Shield size={10} fill="currentColor" /> Sandbox Mode
                                    </span>
                                )}
                            </div>
                        ) : (
                            <div className="text-slate-600 text-xs italic">Select a file to preview</div>
                        )}
                    </div>

                    <div className="flex items-center gap-2 bg-slate-800/40 p-1 px-2 rounded-full border border-slate-700/50 ml-4 max-w-[500px]">
                        <button
                            onClick={() => setShowTerminal(prev => !prev)}
                            className={`p-1.5 px-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${showTerminal ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-slate-900/50 text-slate-400 hover:text-indigo-400'}`}
                        >
                            <Terminal size={12} />
                            {showTerminal ? 'Hide Terminal' : 'Tiger Terminal'}
                        </button>

                        <div className="w-[1px] h-4 bg-slate-700 mx-1" />

                        <TigerCapabilitiesPanel
                            projectPath={root || initialPath}
                            onMessageSend={async (text) => {
                                setTigerInsight("Transcription : " + text);
                                await askTigerUnified({
                                    message: text,
                                    projectPath: root || initialPath,
                                    projectContext: {
                                        selectedFile: selectedFile || '',
                                        selectedFileSnippet: fileContent.slice(0, 3000)
                                    }
                                });
                            }}
                        />
                    </div>

                    <div className="flex-1" />


                    {selectedFile && (
                        <div className="flex items-center gap-2">
                            <span className="text-[9px] text-slate-600 font-bold uppercase tracking-widest mr-2 flex items-center gap-1">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Auto-save Active
                            </span>
                            <button
                                onClick={handleUndo}
                                disabled={historyIndex <= 0}
                                className="p-1.5 hover:bg-slate-800 rounded text-slate-400 disabled:opacity-30"
                                title="Undo (Mémoire QODSTAKS)"
                            >
                                <ChevronRight className="rotate-180" size={16} />
                            </button>
                            <button
                                onClick={handleRedo}
                                disabled={historyIndex >= history.length - 1}
                                className="p-1.5 hover:bg-slate-800 rounded text-slate-400 disabled:opacity-30"
                                title="Redo"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
                </div>

                {selectedFile && (
                    <button
                        onClick={handleSaveFile}
                        disabled={saving}
                        className="absolute bottom-6 right-6 z-20 bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-full shadow-2xl transition-all active:scale-95 flex items-center gap-2 group border border-indigo-400/30"
                    >
                        {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 text-xs font-bold uppercase tracking-widest">
                            Save Changes
                        </span>
                    </button>
                )}

                <div className="flex-1 overflow-hidden bg-slate-950/50">
                    {selectedFile ? (
                        <Editor
                            height="100%"
                            theme="vs-dark"
                            language={getLanguageFromPath(selectedFile)}
                            value={fileContent}
                            onChange={(val) => handleContentChange(val || "")}
                            options={{
                                readOnly: false,
                                minimap: { enabled: true },
                                fontSize: 13,
                                fontFamily: 'Fira Code, JetBrains Mono, monospace',
                                scrollBeyondLastLine: false,
                                automaticLayout: true,
                                padding: { top: 16 },
                                tabSize: 2,
                                wordWrap: "on"
                            }}
                        />
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center opacity-20 filter grayscale text-center">
                            <Database size={64} className="mb-4 text-orange-500/50 mx-auto" />
                            <p className="text-sm font-bold tracking-widest uppercase text-slate-500">
                                {(initialPath.includes('\\') || initialPath.includes('/')) ? `Audit du projet : ${initialPath}` : 'Choisissez un projet via File > Import'}
                            </p>
                        </div>
                    )}
                </div>

                {/* Mission Status / Active Skills */}
                {missions.length > 0 && (
                    <div className="h-32 border-t border-slate-800 bg-slate-900/50 p-4 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-slate-800">
                        <div className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                            <Terminal size={12} /> Active Delta-Missions
                        </div>
                        <div className="space-y-2">
                            {missions.map(m => (
                                <div key={m.id} className="flex items-center justify-between bg-slate-950/50 border border-slate-800/50 rounded p-2 animate-in slide-in-from-left-2">
                                    <div className="flex items-center gap-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                                        <span className="text-[10px] text-slate-300 font-mono truncate max-w-[400px]">{m.title}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded uppercase font-bold">Skill Generated</span>
                                        <span className="text-[9px] text-slate-600 font-mono">{m.timestamp}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Right Sidebar: Tiger AI Chat */}
            {
                showChat && (
                    <div className="w-80 bg-slate-900/50 border-l border-slate-800 flex flex-col h-full">
                        <div className="flex-1 p-3 min-h-0">
                            <TigerUnifiedPanel
                                projectPath={root || initialPath}
                                projectContext={{
                                    rootPath: root || initialPath,
                                    selectedFile: selectedFile || '',
                                    selectedLanguage: selectedFile ? getLanguageFromPath(selectedFile) : '',
                                    selectedFileSnippet,
                                    treePreview,
                                    loaded: treePreview.length > 0
                                }}
                                title="Tiger Retro-fit"
                                subtitle={isGeneratingMission ? 'MISSION ENGINE RUNNING' : 'INSIGHT SCANNER'}
                                initialTigerMessage={`System Scan:\n${tigerInsight}\n\nChaque requête dans ce chat génère une Micro-Mission (Delta-Skill) pour sécuriser ton code. 🐯💎`}
                                placeholder="Ex: Refactoriser le système de cache sans toucher à la database..."
                                className="h-full"
                                onUserPrompt={async (prompt) => {
                                    return await handleLaunchMission(prompt);
                                }}
                                onTigerReply={(reply) => {
                                    setTigerInsight(reply);
                                    if (reply.includes('[SYSTEM_COMMAND:')) {
                                        const openFolderMatch = reply.match(/\[SYSTEM_COMMAND:OPEN_FOLDER:([^\]]+)\]/);
                                        if (openFolderMatch) {
                                            const target = openFolderMatch[1].trim();
                                            if (isInsideRequiredRoot(target)) {
                                                handleScan(target, false);
                                                setManualPath(target);
                                            }
                                        }
                                    }
                                }}
                            />
                        </div>
                    </div>
                )
            }

            {/* Build Logs Modal */}
            {
                showBuildLogs && (
                    <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-10 animate-in fade-in duration-200">
                        <div className="w-full max-w-4xl h-[80vh] bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900">
                                <div className="flex items-center gap-3">
                                    <Terminal className="text-indigo-400" size={20} />
                                    <div>
                                        <h3 className="text-white font-bold text-sm tracking-wide">NUCLEAR PIPELINE CONSOLE</h3>
                                        <p className="text-[10px] text-slate-500 font-mono">Documentation + Build live stream</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => setBuildLogs([])} className="text-[10px] text-slate-500 hover:text-white px-3 py-1.5 rounded hover:bg-slate-800 transition-colors">CLEAR</button>
                                    <button onClick={() => { userClosedBuildLogsRef.current = true; setShowBuildLogs(false); }} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                                        <X size={20} />
                                    </button>
                                </div>
                            </div>

                            <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/80 space-y-4">
                                {/* Master Progress Bar 0% ... 100% */}
                                <div className="space-y-1">
                                    <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest text-indigo-300">
                                        <span>0%</span>
                                        <span>{pipelineProgress}%</span>
                                        <span>100%</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 flex-1 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-0.5 shadow-inner">
                                            <div className="h-full bg-gradient-to-r from-indigo-600 via-purple-500 to-emerald-400 rounded-full transition-all duration-700 ease-out shadow-[0_0_15px_rgba(79,70,229,0.5)]" style={{ width: `${pipelineProgress}%` }} />
                                        </div>
                                    </div>
                                    <div className="flex justify-between px-1 translate-y-[-2px]">
                                        <div className={`w-0.5 h-2 rounded-full ${pipelineProgress > 10 ? 'bg-indigo-500' : 'bg-slate-800'}`} />
                                        <div className={`w-0.5 h-2 rounded-full ${pipelineProgress > 30 ? 'bg-indigo-500' : 'bg-slate-800'}`} />
                                        <div className={`w-0.5 h-2 rounded-full ${pipelineProgress > 50 ? 'bg-purple-500' : 'bg-slate-800'}`} />
                                        <div className={`w-0.5 h-2 rounded-full ${pipelineProgress > 70 ? 'bg-purple-500' : 'bg-slate-800'}`} />
                                        <div className={`w-0.5 h-2 rounded-full ${pipelineProgress > 90 ? 'bg-emerald-500' : 'bg-slate-800'}`} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    {/* Documentation Bar */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-indigo-400">
                                            <span>Phase 1: Documentation & Blueprints</span>
                                            <span>{finalDocProgress}%</span>
                                        </div>
                                        <div className="h-1 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                                            <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${finalDocProgress}%` }} />
                                        </div>
                                    </div>

                                    {/* Build Bar */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-emerald-400">
                                            <span>Phase 2: Live Build Stream</span>
                                            <span>{finalBuildProgress}%</span>
                                        </div>
                                        <div className="h-1 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                                            <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${finalBuildProgress}%` }} />
                                        </div>
                                    </div>
                                </div>

                                <div className="text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-800/50">
                                    Étape active: <span className="text-orange-400 font-bold">{nextStageIndex === -1 ? 'Aucune (workflow terminé)' : nuclearPipelineStages[nextStageIndex].label}</span>
                                </div>
                                <div className="flex flex-col gap-1.5 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 pr-2">
                                    {nuclearPipelineStages.map((stage, index) => {
                                        const done = pipelineStageStatus[index];
                                        const isActive = !done && index === activeStageIndex;

                                        // "S'affiche au fur et à mesure de l'intervention": hide future steps
                                        if (index > activeStageIndex && activeStageIndex !== -1) return null;

                                        return (
                                            <div key={stage.key} className={`flex items-center gap-3 rounded border px-3 py-2 text-[10px] ${done ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' : isActive ? 'border-orange-500/60 bg-orange-500/15 text-orange-200 shadow-[0_0_0_1px_rgba(249,115,22,0.25)]' : 'border-slate-800 bg-slate-900/40 text-slate-500 opacity-70'}`}>
                                                {done ? <CheckCircle2 size={13} className="shrink-0" /> : isActive ? <ArrowRight size={13} className="animate-pulse shrink-0 text-orange-400" /> : <Loader2 size={13} className="opacity-40 shrink-0" />}
                                                <span className="truncate flex-1 font-medium">{stage.label}</span>
                                            </div>
                                        );
                                    })}
                                    {autonomyState.complete?.status === 'done' && (
                                        <div className={`flex items-center gap-3 rounded border px-3 py-2 text-[10px] font-black uppercase tracking-widest mt-2 ${(autonomyState.complete.data as { readyToLaunch?: boolean })?.readyToLaunch
                                            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                                            : 'border-amber-500/50 bg-amber-500/15 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                                            }`}>
                                            <Zap size={14} className="shrink-0 animate-pulse" />
                                            <span>
                                                {(autonomyState.complete.data as { readyToLaunch?: boolean })?.readyToLaunch
                                                    ? `🚀 PRÊT: ${(autonomyState.complete.data as { launchCommand?: string })?.launchCommand || 'npm run dev'}`
                                                    : '⚠️ CONFIGURER LES VARIABLES DANS .env.local'}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 font-mono text-xs space-y-1 bg-black/50">
                                {allLogs.length === 0 && (
                                    <div className="text-slate-600 italic text-center mt-20">Waiting for pipeline signals...</div>
                                )}
                                {allLogs.map((log, i) => (
                                    <div key={i} className={`break-words ${/error|échec|❌/i.test(log) ? 'text-red-400' : /✅|success|forged successfully/i.test(log) ? 'text-emerald-400' : /⚠️|warn/i.test(log) ? 'text-amber-400' : /phase|\[tiger build\]|\[nuclear/i.test(log) ? 'text-indigo-300 font-bold mt-3 mb-1' : 'text-slate-300'}`}>
                                        {log}
                                    </div>
                                ))}
                                <div ref={logsEndRef} />
                            </div>
                        </div>
                    </div>
                )
            }

            {/* ── État Système Modal ─────────────────────────────────────────────── */}
            {
                showSystemModal && (
                    <div
                        className="absolute inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200"
                        onClick={(e) => { if (e.target === e.currentTarget) setShowSystemModal(false); }}
                    >
                        <div className="w-full max-w-3xl h-[88vh] bg-slate-950 border border-purple-500/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden">

                            {/* Header */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-purple-500/20 bg-slate-900/80 shrink-0">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
                                        <Zap className="text-purple-400" size={16} />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-bold text-sm tracking-wide">ÉTAT SYSTÈME — Post-Forge Autonomy</h3>
                                        <p className="text-[10px] text-slate-500 font-mono truncate max-w-xs">
                                            {(sysProjectPath || root) ? (sysProjectPath || root).split('\\').slice(-2).join(' / ') : 'Aucun projet chargé'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {!sysRunning && (
                                        <button
                                            onClick={() => { setSysAutonomyState({}); setSysLogs([]); }}
                                            className="text-[10px] text-slate-500 hover:text-slate-300 px-3 py-1.5 rounded hover:bg-slate-800 transition-colors"
                                        >
                                            RESET
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setShowSystemModal(false)}
                                        className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* ── Project Picker ─────────────────────────────────── */}
                            <div className="px-6 py-3 border-b border-slate-800 bg-slate-900/60 shrink-0">
                                {/* Selected project display */}
                                <div className="flex items-center gap-2 mb-2">
                                    <div className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg border ${(sysProjectPath || root) ? 'border-purple-500/30 bg-purple-500/5' : 'border-slate-700 bg-slate-950'
                                        }`}>
                                        <Folder size={12} className={sysProjectPath || root ? 'text-purple-400 shrink-0' : 'text-slate-600 shrink-0'} />
                                        <span className={`text-[11px] font-mono truncate ${sysProjectPath || root ? 'text-slate-200' : 'text-slate-600 italic'
                                            }`}>
                                            {(sysProjectPath || root) || 'Aucun projet sélectionné'}
                                        </span>
                                        {(sysProjectPath || root) && (
                                            <CheckCircle2 size={11} className="text-purple-400 shrink-0 ml-auto" />
                                        )}
                                    </div>
                                </div>

                                {/* Action buttons row */}
                                <div className="flex items-center gap-2">
                                    {/* PRIMARY: native folder picker */}
                                    <button
                                        onClick={loadFolderDialog}
                                        disabled={sysRunning || sysDialogLoading}
                                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-[11px] font-black uppercase tracking-wider transition-colors shrink-0 shadow-md shadow-purple-900/40"
                                    >
                                        {sysDialogLoading
                                            ? <Loader2 size={12} className="animate-spin" />
                                            : <Folder size={12} />
                                        }
                                        Charger
                                    </button>

                                    {/* SECONDARY: dropdown from known projects */}
                                    <button
                                        onClick={() => {
                                            setSysShowPicker(v => !v);
                                            if (!sysShowPicker) fetchSysProjects();
                                        }}
                                        disabled={sysRunning}
                                        title="Sélectionner parmi les projets connus"
                                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-black uppercase tracking-wider disabled:opacity-40 transition-colors shrink-0"
                                    >
                                        {sysLoadingProjects
                                            ? <Loader2 size={11} className="animate-spin" />
                                            : <ChevronDown size={11} className={sysShowPicker ? 'rotate-180 transition-transform duration-150' : 'transition-transform duration-150'} />
                                        }
                                        Projets
                                    </button>

                                    {/* Manual path input */}
                                    <div className="relative flex-1 min-w-0">
                                        <input
                                            type="text"
                                            value={sysProjectInput}
                                            onChange={(e) => setSysProjectInput(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    const v = sysProjectInput.trim();
                                                    if (v) { setSysProjectPath(v); setSysShowPicker(false); setSysAutonomyState({}); setSysLogs([]); }
                                                }
                                            }}
                                            placeholder="ou saisir le chemin manuellement…"
                                            disabled={sysRunning}
                                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-[10px] font-mono text-slate-400 placeholder-slate-700 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 outline-none disabled:opacity-50"
                                        />
                                    </div>
                                </div>

                                {/* Dropdown list of known projects */}
                                {sysShowPicker && (
                                    <div className="mt-2 rounded-xl border border-slate-700 bg-slate-950 overflow-hidden max-h-52 overflow-y-auto custom-scrollbar">
                                        {sysProjectList.length === 0 && !sysLoadingProjects && (
                                            <div className="px-4 py-3 text-[10px] text-slate-500 italic">Aucun projet trouvé dans staks-build / projects</div>
                                        )}
                                        {sysLoadingProjects && (
                                            <div className="px-4 py-3 flex items-center gap-2 text-[10px] text-slate-500">
                                                <Loader2 size={11} className="animate-spin" /> Chargement…
                                            </div>
                                        )}
                                        {sysProjectList.map((p) => {
                                            const parts = p.split('\\');
                                            const name = parts[parts.length - 1];
                                            const parent = parts[parts.length - 2] || '';
                                            const isSelected = p === (sysProjectPath || root);
                                            return (
                                                <button
                                                    key={p}
                                                    onClick={() => {
                                                        setSysProjectPath(p);
                                                        setSysProjectInput(p);
                                                        setSysShowPicker(false);
                                                        setSysAutonomyState({});
                                                        setSysLogs([]);
                                                    }}
                                                    className={`w-full text-left px-4 py-2.5 flex items-center gap-3 hover:bg-slate-800 transition-colors border-b border-slate-800/60 last:border-0 ${isSelected ? 'bg-purple-500/10' : ''
                                                        }`}
                                                >
                                                    <Folder size={12} className={`shrink-0 ${isSelected ? 'text-purple-400' : 'text-slate-500'}`} />
                                                    <div className="min-w-0">
                                                        <div className={`text-[11px] font-mono font-bold truncate ${isSelected ? 'text-purple-200' : 'text-slate-300'}`}>{name}</div>
                                                        <div className="text-[9px] text-slate-600 font-mono">{parent}</div>
                                                    </div>
                                                    {isSelected && <CheckCircle2 size={11} className="text-purple-400 ml-auto shrink-0" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* ── Phase grid ─────────────────────────────────────────── */}
                            <div className="px-6 py-4 border-b border-purple-500/15 bg-slate-950/80 shrink-0 space-y-3">

                                {/* Launch button */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    <button
                                        onClick={launchAutonomy}
                                        disabled={sysRunning || sysArchiving || !(sysProjectPath || root)}
                                        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${sysRunning
                                            ? 'border border-purple-500/30 bg-purple-500/10 text-purple-400 cursor-wait'
                                            : !(sysProjectPath || root)
                                                ? 'border border-slate-700 bg-slate-900 text-slate-600 cursor-not-allowed'
                                                : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-900/40 hover:-translate-y-0.5'
                                            }`}
                                    >
                                        {sysRunning ? (
                                            <><Loader2 size={14} className="animate-spin" /> Pipeline en cours...</>
                                        ) : (
                                            <><Zap size={14} fill="currentColor" /> Full Audit &amp; Repair — Lancer le pipeline</>
                                        )}
                                    </button>

                                    <button
                                        onClick={archiveSopNow}
                                        disabled={sysRunning || sysArchiving || !(sysProjectPath || root)}
                                        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${sysArchiving
                                            ? 'border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 cursor-wait'
                                            : !(sysProjectPath || root)
                                                ? 'border border-slate-700 bg-slate-900 text-slate-600 cursor-not-allowed'
                                                : 'border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/15 text-cyan-200'
                                            }`}
                                    >
                                        {sysArchiving ? (
                                            <><Loader2 size={14} className="animate-spin" /> Archivage SOP...</>
                                        ) : (
                                            <><Database size={14} /> Archive SOP now</>
                                        )}
                                    </button>
                                </div>

                                {/* Phase badges */}
                                {Object.keys(sysAutonomyState).length > 0 && (
                                    <div className="grid grid-cols-2 gap-2 pt-1">
                                        {([
                                            { key: 'audit', label: '1 · Audit specs vs build', icon: '🔍' },
                                            { key: 'gap_fill', label: '2 · Gap Fill (fichiers critiques)', icon: '📝' },
                                            { key: 'dep_fix', label: '3 · Dépendances & package.json', icon: '📦' },
                                            { key: 'env_boot', label: '4 · .env.local bootstrap', icon: '🔑' },
                                            { key: 'validate', label: '5 · Validation TS + Env', icon: '✔️' },
                                        ] as const).map(({ key, label, icon }) => {
                                            const phase = sysAutonomyState[key as keyof AutonomyState];
                                            const isDone = phase?.status === 'done';
                                            const isRun = phase?.status === 'running';
                                            const isErr = phase?.status === 'error';
                                            return (
                                                <div key={key} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-[10px] font-medium transition-all ${isDone ? 'border-purple-500/40 bg-purple-500/12 text-purple-200'
                                                    : isRun ? 'border-indigo-400/60 bg-indigo-500/15 text-indigo-100 shadow-[0_0_0_1px_rgba(99,102,241,0.3)]'
                                                        : isErr ? 'border-red-500/40 bg-red-500/10 text-red-300'
                                                            : 'border-slate-700/60 bg-slate-900/60 text-slate-500'
                                                    }`}>
                                                    {isDone ? <CheckCircle2 size={12} className="text-purple-400 shrink-0" />
                                                        : isRun ? <Loader2 size={12} className="animate-spin shrink-0" />
                                                            : isErr ? <X size={12} className="shrink-0 text-red-400" />
                                                                : <span className="text-base leading-none shrink-0">{icon}</span>}
                                                    <span className="truncate">{label}</span>
                                                </div>
                                            );
                                        })}

                                        {/* Final result banner */}
                                        {sysAutonomyState.complete?.status && (
                                            <div className={`col-span-2 flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-[11px] font-bold mt-1 ${sysAutonomyState.complete.status === 'done' &&
                                                (sysAutonomyState.complete.data as { readyToLaunch?: boolean })?.readyToLaunch
                                                ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-100'
                                                : sysAutonomyState.complete.status === 'done'
                                                    ? 'border-amber-500/50 bg-amber-500/12 text-amber-100'
                                                    : 'border-red-500/40 bg-red-500/10 text-red-200'
                                                }`}>
                                                <span className="text-xl leading-none">
                                                    {sysAutonomyState.complete.status === 'done' &&
                                                        (sysAutonomyState.complete.data as { readyToLaunch?: boolean })?.readyToLaunch
                                                        ? '🚀' : sysAutonomyState.complete.status === 'done' ? '⚠️' : '❌'}
                                                </span>
                                                <div>
                                                    <div>
                                                        {sysAutonomyState.complete.status === 'done' &&
                                                            (sysAutonomyState.complete.data as { readyToLaunch?: boolean })?.readyToLaunch
                                                            ? 'Projet prêt à lancer'
                                                            : sysAutonomyState.complete.status === 'done'
                                                                ? 'Pipeline terminé — configurer les vars REPLACE_ME'
                                                                : 'Erreur pipeline'}
                                                    </div>
                                                    {sysAutonomyState.complete.status === 'done' &&
                                                        (sysAutonomyState.complete.data as { launchCommand?: string })?.launchCommand && (
                                                            <div className="mt-0.5 font-mono text-[10px] opacity-80">
                                                                {(sysAutonomyState.complete.data as { launchCommand: string }).launchCommand}
                                                                {(sysAutonomyState.complete.data as { additionalCommands?: string })?.additionalCommands && (
                                                                    <span className="ml-2 opacity-60">
                                                                        + {(sysAutonomyState.complete.data as { additionalCommands: string }).additionalCommands.split('\n')[0]}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* ── Log console ─────────────────────────────────────────── */}
                            <div className="flex items-center justify-between px-6 py-2 border-b border-slate-800 bg-slate-900/40 shrink-0">
                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                    <Terminal size={11} />
                                    <span>Full Audit Logs</span>
                                </div>
                                {sysLogs.length > 0 && (
                                    <button
                                        onClick={() => setSysLogs([])}
                                        className="text-[9px] text-slate-600 hover:text-slate-400 px-2 py-1 rounded hover:bg-slate-800 transition-colors"
                                    >
                                        CLEAR
                                    </button>
                                )}
                            </div>
                            <div className="flex-1 overflow-y-auto p-5 font-mono text-[11px] space-y-0.5 bg-black/40 custom-scrollbar">
                                {sysLogs.length === 0 && (
                                    <div className="text-slate-600 italic text-center mt-16 text-xs">
                                        {root ? 'Cliquez sur "Full Audit & Repair" pour lancer le pipeline.' : 'Chargez un projet pour activer le pipeline.'}
                                    </div>
                                )}
                                {sysLogs.map((log, i) => (
                                    <div
                                        key={i}
                                        className={`break-words leading-5 ${/error|échec|❌/i.test(log) ? 'text-red-400'
                                            : /✅|success|prêt à lancer|ready/i.test(log) ? 'text-emerald-400'
                                                : /⚠️|warn|replace_me/i.test(log) ? 'text-amber-400'
                                                    : /\[autonomy\].*phase|pipeline démarré|pipeline terminé/i.test(log) ? 'text-purple-300 font-bold mt-2 mb-0.5'
                                                        : /audit:|gap fill:|dep|env:|validation:/i.test(log) ? 'text-indigo-300'
                                                            : 'text-slate-400'
                                            }`}
                                    >
                                        {log}
                                    </div>
                                ))}
                                <div ref={sysLogsEndRef} />
                            </div>
                        </div>
                    </div>
                )
            }

            {/* 🔑 API Key Manager Modal (Global in RetroFit) */}
            <ApiKeyManager isOpen={showApiKeyManager} onClose={() => setShowApiKeyManager(false)} />

            {/* 🚀 MODAL DE BUILD ADAPTATIF (TIGER) */}
            {showBuildModal && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl w-[500px] shadow-2xl overflow-hidden flex flex-col border-t-2 border-t-orange-500/50">
                        <div className="px-5 py-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-900/20">
                            <div>
                                <h3 className="text-white font-black tracking-[0.2em] uppercase text-xs flex items-center gap-2">
                                    <Zap size={14} className="text-orange-500 fill-orange-500" />
                                    Phase Selection Protocol
                                </h3>
                                <p className="text-[9px] text-slate-500 uppercase font-bold mt-0.5 tracking-wider">Dynamic Project Decomposition</p>
                            </div>
                            <button onClick={() => setShowBuildModal(false)} className="text-slate-500 hover:text-white transition-colors">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 flex flex-col gap-4 max-h-[500px] overflow-y-auto custom-scrollbar bg-slate-900/40">
                            <div className="bg-orange-500/5 border border-orange-500/10 p-3 rounded-lg flex gap-3">
                                <AlertTriangle size={16} className="text-orange-500 shrink-0 mt-0.5" />
                                <p className="text-[11px] text-slate-300 leading-relaxed italic">
                                    To bypass token limits, Tiger has analyzed the project documentation and split the build into logical phases.
                                    Each phase will be generated in a separate AI context.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Detected Phases / Modules</label>
                                <div className="grid grid-cols-1 gap-2">
                                    {(availablePhases.length > 0 ? availablePhases : BUILD_MODULES).map((mod: any) => {
                                        const isSelected = selectedModules.includes(mod.id);
                                        return (
                                            <label
                                                key={mod.id}
                                                className={`flex items-center gap-3 cursor-pointer group p-3 rounded-xl border transition-all ${isSelected
                                                    ? 'bg-indigo-600/10 border-indigo-500/40'
                                                    : 'bg-slate-950/40 hover:bg-slate-800/40 border-slate-800'
                                                    }`}
                                            >
                                                <div className="relative flex items-center justify-center">
                                                    <input
                                                        type="checkbox"
                                                        className="peer sr-only"
                                                        checked={isSelected}
                                                        onChange={(e) => {
                                                            if (e.target.checked) setSelectedModules(prev => [...prev, mod.id]);
                                                            else setSelectedModules(prev => prev.filter(m => m !== mod.id));
                                                        }}
                                                    />
                                                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${isSelected ? 'bg-indigo-600 border-indigo-400' : 'bg-slate-900 border-slate-700'
                                                        }`}>
                                                        {isSelected && <CheckCircle2 size={14} strokeWidth={4} className="text-white" />}
                                                    </div>
                                                </div>
                                                <div className="flex-1">
                                                    <div className={`text-xs font-bold transition-all ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                                                        {mod.title || mod.label}
                                                    </div>
                                                    {mod.content && (
                                                        <div className="text-[9px] text-slate-600 mt-1 line-clamp-1 italic">
                                                            {mod.content.substring(0, 100)}...
                                                        </div>
                                                    )}
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-800 bg-slate-900/80 flex items-center gap-3">
                            <button
                                onClick={() => setSelectedModules([])}
                                className="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider text-slate-500 hover:text-white hover:bg-slate-800 transition-all border border-transparent hover:border-slate-700"
                            >
                                Empty
                            </button>
                            <button
                                onClick={() => setSelectedModules((availablePhases.length > 0 ? availablePhases : BUILD_MODULES).map((m: any) => m.id))}
                                className="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider text-slate-500 hover:text-white hover:bg-slate-800 transition-all border border-transparent hover:border-slate-700"
                            >
                                All
                            </button>
                            <div className="flex-1" />
                            <button
                                onClick={() => {
                                    setShowBuildModal(false);
                                    setShowBuildLogs(true);
                                    setBuildLogs(prev => [
                                        ...prev,
                                        `[${new Date().toLocaleTimeString()}] ────── 🚀 NOUVELLE SESSION BUILD ADAPTATIF ──────`,
                                        `[${new Date().toLocaleTimeString()}] Modules sélectionnés : ${selectedModules.join(', ')}`
                                    ]);
                                    if (onStartBuild) onStartBuild(root || initialPath || '', selectedModules);
                                }}
                                disabled={selectedModules.length === 0}
                                className="px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-[0.2em] text-white bg-orange-600 hover:bg-orange-500 shadow-xl shadow-orange-900/40 disabled:opacity-50 disabled:grayscale transition-all flex items-center gap-2 group"
                            >
                                <Zap size={14} className="group-hover:scale-110 transition-transform" /> START BUILD
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
