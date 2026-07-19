/**
 * SOP Unblocker System - Shared Types
 * Core types for project scanning, error analysis, SOP management, and repair
 */

// ============================================
// Project Types
// ============================================

export type ProjectType = 'expo' | 'react-web' | 'electron' | 'node-ts' | 'unknown';

export interface ProjectMetadata {
  id: string;
  name: string;
  rootPath: string;
  type: ProjectType;
  packageJsonPath: string | null;
  hasTsConfig: boolean;
  hasExpoConfig: boolean;
  scripts: Record<string, string>;
  lastScanAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScanOptions {
  rootPaths?: string[];
  maxDepth?: number;
  includePatterns?: string[];
  excludePatterns?: string[];
}

// ============================================
// Issue Types
// ============================================

export type IssueSeverity = 'info' | 'warning' | 'error';

export type IssueKind =
  | 'typescript'
  | 'eslint'
  | 'metro'
  | 'webpack'
  | 'node-deprecation'
  | 'dependency'
  | 'runtime'
  | 'unknown';

export type ProcessRole = 'server' | 'metro' | 'worker' | 'test' | 'lint' | 'install' | 'other';

export interface AnalyzedIssue {
  id: string;
  severity: IssueSeverity;
  kind: IssueKind;
  message: string;
  suggestion?: string;
  rawSnippet: string;
  sourceProcess: ProcessRole;
  createdAt: Date;
}

// ============================================
// SOP Types
// ============================================

export interface SopStep {
  id: string;
  title: string;
  description: string;
  command?: string;
  fileEdits?: string[];
}

export interface SopDocument {
  id: string;
  projectId: string;
  projectPath: string;
  runId?: string;
  summary: string;
  rootCause?: string;
  steps: SopStep[];
  issuesIds: string[];
  aiModel?: string;
  embedding?: number[];
  version: number;
  isDraft: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SopSearchResult {
  sop: SopDocument;
  score: number;
}

// ============================================
// Fix Plan Types
// ============================================

export interface FixStep {
  id: string;
  title: string;
  description: string;
  command?: string;
  fileEdits?: { filePath: string; patch: string }[];
}

export interface FixPlan {
  id: string;
  sopId: string;
  summary: string;
  steps: FixStep[];
  confidence: 'low' | 'medium' | 'high';
  applied: boolean;
  createdAt: Date;
}

// ============================================
// Pipeline Types
// ============================================

export type PipelineStep = 'envCheck' | 'install' | 'lint' | 'test' | 'dev';

export interface PipelineResult {
  status: 'pending' | 'running' | 'completed' | 'failed';
  stepsExecuted: PipelineStep[];
  issues: AnalyzedIssue[];
  fixPlan?: FixPlan;
  durationMs?: number;
  startedAt?: Date;
  completedAt?: Date;
}

// ============================================
// Process Manager Types
// ============================================

export interface ProcessLogEntry {
  timestamp: Date;
  role: ProcessRole;
  stream: 'stdout' | 'stderr';
  line: string;
}

export interface SpawnOptions {
  cwd: string;
  env?: NodeJS.ProcessEnv;
  role: ProcessRole;
  command: string;
  args: string[];
  timeoutMs?: number;
}

export interface ProcessResult {
  exitCode: number | null;
  logs: ProcessLogEntry[];
  durationMs: number;
}

// ============================================
// Repair Agent Types
// ============================================

export interface RepairRequest {
  projectId: string;
  fixPlanId: string;
  filesContext?: string[];
  mode: 'suggest' | 'auto-fix';
  trigger: 'web-ui' | 'vscode' | 'api';
}

export interface RepairAction {
  filePath: string;
  patch: string;
  description: string;
  status: 'pending' | 'applied' | 'failed' | 'rolled-back';
  error?: string;
  executedAt?: Date;
}

export interface RepairSessionResult {
  project: ProjectMetadata;
  issuesBefore: AnalyzedIssue[];
  fixPlan: FixPlan;
  actionsApplied: RepairAction[];
  issuesAfter: AnalyzedIssue[];
  sopUpdated: SopDocument;
}

// ============================================
// AI Client Types
// ============================================

export interface FixPlanContext {
  project: ProjectMetadata;
  issues: AnalyzedIssue[];
  similarSops: SopSearchResult[];
  rawLogs: string;
}

export interface EmbeddingVector {
  model: string;
  values: number[];
}

// ============================================
// WebSocket Types
// ============================================

export type WSMessageType =
  | 'pipeline-start'
  | 'pipeline-progress'
  | 'pipeline-complete'
  | 'logs'
  | 'issue-detected'
  | 'fix-plan-generated'
  | 'repair-progress'
  | 'repair-complete'
  | 'error';

export interface WSMessage {
  type: WSMessageType;
  payload: any;
  timestamp: Date;
  correlationId?: string;
}

export interface PipelineProgressMessage extends WSMessage {
  type: 'pipeline-progress';
  payload: {
    projectId: string;
    runId: string;
    step: PipelineStep;
    progress: number;
  };
}

export interface LogMessage extends WSMessage {
  type: 'logs';
  payload: {
    runId: string;
    logs: ProcessLogEntry[];
  };
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ============================================
// Dashboard Types
// ============================================

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  totalSops: number;
  avgConfidence: number;
  mttrMinutes: number;
}

export interface ProjectStatus {
  project: ProjectMetadata;
  lastRun?: PipelineResult;
  hasSop: boolean;
  issueCount: number;
  lastActivity: Date;
}

// ============================================
// VS Code Extension Types
// ============================================

export interface VSCodeCommand {
  type: 'open-file' | 'show-diff' | 'run-task' | 'show-notification';
  payload: any;
}

export interface VSCodeExtensionConfig {
  agentUrl: string;
  authToken?: string;
  autoSync: boolean;
  sopDirectory?: string;
}

// ============================================
// Shared SOP Directory Types
// ============================================

export interface SharedSopConfig {
  rootDirectory: string;
  enabled: boolean;
  syncWithCloud: boolean;
  projectPrefix: boolean;
}

export interface SharedSopFile {
  project: string;
  filename: string;
  path: string;
  lastModified: Date;
  content?: string;
}
