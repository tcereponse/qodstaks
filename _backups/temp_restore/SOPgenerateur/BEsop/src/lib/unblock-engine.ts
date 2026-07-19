/**
 * UnblockEngine - Orchestrates the unblocker pipeline
 * Runs env check, install, lint, test, dev steps and generates SOPs
 */

import { getProcessManager } from './process-manager';
import { getLogAnalyzer } from './log-analyzer';
import { getSopStore } from './sop-store';
import { getAiClient } from './ai-client';
import { PipelineStep, PipelineResult, ProjectMetadata, AnalyzedIssue, SopDocument, FixPlan, ProcessLogEntry } from '@/lib/sop-types';

export interface UnblockRunOptions {
  projectId: string;
  project: ProjectMetadata;
  pipelineSteps?: PipelineStep[];
}

export class UnblockEngine {
  private processManager = getProcessManager();
  private logAnalyzer = getLogAnalyzer();
  private sopStore = getSopStore();
  private aiClient = getAiClient();

  /**
   * Run the complete unblocker pipeline
   */
  async runUnblockPipeline(options: UnblockRunOptions): Promise<PipelineResult> {
    const steps = options.pipelineSteps || ['envCheck', 'install', 'lint', 'test', 'dev'];
    const allLogs: ProcessLogEntry[] = [];
    const startTime = Date.now();

    try {
      // Run each pipeline step
      for (const step of steps) {
        const stepResult = await this.runStep(options.project, step);
        allLogs.push(...stepResult.logs);

        // If critical step fails, we can still continue to collect more errors
        if (stepResult.exitCode !== 0 && step !== 'dev') {
          console.warn(`Step ${step} failed with exit code ${stepResult.exitCode}`);
        }
      }

      // Analyze all collected logs for issues
      const issues = this.logAnalyzer.analyzeLogs(allLogs);

      // Search for similar SOPs
      const similarSops = issues.length > 0
        ? await this.sopStore.searchSimilarSops(
            issues.map(i => i.message).join(' '),
            5
          )
        : [];

      // Generate FixPlan using AI
      let fixPlan: FixPlan | undefined;
      if (issues.length > 0) {
        fixPlan = await this.aiClient.analyseIssues({
          project: options.project,
          issues,
          similarSops,
          rawLogs: allLogs.map(l => l.line).join('\n'),
        });
      }

      // Create or update SOP
      if (issues.length > 0 && fixPlan) {
        const sop = await this.createSop(options, issues, fixPlan, similarSops);

        // Save FixPlan with sopId
        fixPlan.sopId = sop.id;
      }

      const durationMs = Date.now() - startTime;

      return {
        status: 'completed',
        stepsExecuted: steps,
        issues,
        fixPlan,
        durationMs,
        startedAt: new Date(startTime),
        completedAt: new Date(),
      };
    } catch (error) {
      console.error('Pipeline failed:', error);
      const issues = this.logAnalyzer.analyzeLogs(allLogs);

      return {
        status: 'failed',
        stepsExecuted: steps,
        issues,
        durationMs: Date.now() - startTime,
        startedAt: new Date(startTime),
        completedAt: new Date(),
      };
    }
  }

  /**
   * Run a single pipeline step
   */
  private async runStep(project: ProjectMetadata, step: PipelineStep) {
    const { rootPath } = project;

    switch (step) {
      case 'envCheck':
        return await this.processManager.checkEnvironment(rootPath);

      case 'install':
        return await this.processManager.installDependencies(rootPath);

      case 'lint':
        return await this.processManager.runLint(rootPath);

      case 'test':
        return await this.processManager.runTests(rootPath);

      case 'dev':
        return await this.processManager.runDev(rootPath);

      default:
        throw new Error(`Unknown pipeline step: ${step}`);
    }
  }

  /**
   * Create SOP from analysis results
   */
  private async createSop(
    options: UnblockRunOptions,
    issues: AnalyzedIssue[],
    fixPlan: FixPlan,
    similarSops: any[]
  ): Promise<SopDocument> {
    // Generate summary
    const summary = this.generateSummary(options.project, issues, fixPlan);

    // Identify root cause
    const rootCause = this.identifyRootCause(issues);

    // Convert FixPlan steps to SOP steps
    const sopSteps = fixPlan.steps.map((step, index) => ({
      id: `sop_step_${index + 1}`,
      title: step.title,
      description: step.description,
      command: step.command,
      fileEdits: step.fileEdits?.map(f => f.filePath),
    }));

    // Create SOP document
    const sop: SopDocument = {
      id: `sop_${Date.now()}`,
      projectId: options.projectId,
      projectPath: options.project.rootPath,
      summary,
      rootCause,
      steps: sopSteps,
      issuesIds: issues.map(i => i.id),
      aiModel: fixPlan.confidence === 'high' ? 'gemini-2.0-flash-exp' : 'fallback',
      version: 1,
      isDraft: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Save SOP
    await this.sopStore.saveSop(sop);

    return sop;
  }

  /**
   * Generate summary for SOP
   */
  private generateSummary(project: ProjectMetadata, issues: AnalyzedIssue[], fixPlan: FixPlan): string {
    const issueTypes = [...new Set(issues.map(i => i.kind))].join(', ');
    const errorCount = issues.filter(i => i.severity === 'error').length;
    const warningCount = issues.filter(i => i.severity === 'warning').length;

    return `Fix for ${project.name} (${project.type}): ${errorCount} errors and ${warningCount} warnings detected. Issues include: ${issueTypes}. ${fixPlan.summary}`;
  }

  /**
   * Identify root cause from issues
   */
  private identifyRootCause(issues: AnalyzedIssue[]): string {
    // Prioritize dependency errors
    const depErrors = issues.filter(i => i.kind === 'dependency');
    if (depErrors.length > 0) {
      return `Missing or incompatible dependencies: ${depErrors.map(i => i.message).join('; ')}`;
    }

    // Prioritize TypeScript errors
    const tsErrors = issues.filter(i => i.kind === 'typescript');
    if (tsErrors.length > 0) {
      return `TypeScript compilation errors: ${tsErrors[0].message}`;
    }

    // Check for ESLint errors
    const eslintErrors = issues.filter(i => i.kind === 'eslint');
    if (eslintErrors.length > 0) {
      return `Code style and linting issues: ${eslintErrors[0].message}`;
    }

    // Runtime errors
    const runtimeErrors = issues.filter(i => i.kind === 'runtime');
    if (runtimeErrors.length > 0) {
      return `Runtime errors: ${runtimeErrors[0].message}`;
    }

    return 'Multiple issues detected during pipeline execution';
  }

  /**
   * Re-run AI analysis on existing issues
   */
  async reanalyzeIssues(
    project: ProjectMetadata,
    issues: AnalyzedIssue[],
    logs: ProcessLogEntry[]
  ): Promise<FixPlan> {
    const similarSops = await this.sopStore.searchSimilarSops(
      issues.map(i => i.message).join(' '),
      5
    );

    return this.aiClient.analyseIssues({
      project,
      issues,
      similarSops,
      rawLogs: logs.map(l => l.line).join('\n'),
    });
  }

  /**
   * Get pipeline status
   */
  getPipelineStatus(): { activeProcesses: number; totalRuns: number } {
    return {
      activeProcesses: this.processManager.getActiveProcessCount(),
      totalRuns: 0, // Would track from database
    };
  }
}

// Singleton instance
let unblockEngineInstance: UnblockEngine | null = null;

export function getUnblockEngine(): UnblockEngine {
  if (!unblockEngineInstance) {
    unblockEngineInstance = new UnblockEngine();
  }
  return unblockEngineInstance;
}
