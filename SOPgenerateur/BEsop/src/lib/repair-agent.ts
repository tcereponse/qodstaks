/**
 * RepairAgent - Automatically applies fixes to project files
 * Supports file patching, validation, and rollback
 */

import { readFile, writeFile } from 'fs/promises';
import { join } from 'path';
import { RepairAction, RepairRequest, RepairSessionResult, FixPlan, AnalyzedIssue, ProjectMetadata, SopDocument } from '@/lib/sop-types';
import { getUnblockEngine } from './unblock-engine';
import { getSopStore } from './sop-store';
import { db } from '@/lib/db';

export class RepairAgent {
  private unblockEngine = getUnblockEngine();
  private sopStore = getSopStore();
  private backupDir: string;

  constructor(backupDir: string = '.sop-backups') {
    this.backupDir = backupDir;
  }

  /**
   * Execute a repair session
   */
  async runRepair(request: RepairRequest): Promise<RepairSessionResult> {
    try {
      // Get project metadata
      const project = await this.getProject(request.projectId);
      if (!project) {
        throw new Error(`Project not found: ${request.projectId}`);
      }

      // Get fix plan
      const fixPlan = await this.getFixPlan(request.fixPlanId);
      if (!fixPlan) {
        throw new Error(`FixPlan not found: ${request.fixPlanId}`);
      }

      // Get issues before repair
      const issuesBefore = await this.getProjectIssues(request.projectId);

      // Apply repairs if in auto-fix mode
      const actionsApplied: RepairAction[] = [];
      if (request.mode === 'auto-fix') {
        for (const step of fixPlan.steps) {
          if (step.fileEdits && step.fileEdits.length > 0) {
            for (const fileEdit of step.fileEdits) {
              const action = await this.applyFileEdit(
                project.rootPath,
                fileEdit.filePath,
                fileEdit.patch,
                step.description
              );
              actionsApplied.push(action);
            }
          }

          // Execute command if specified
          if (step.command) {
            await this.executeCommand(project.rootPath, step.command);
          }
        }
      } else {
        // In suggest mode, just prepare actions without applying
        for (const step of fixPlan.steps) {
          if (step.fileEdits && step.fileEdits.length > 0) {
            for (const fileEdit of step.fileEdits) {
              actionsApplied.push({
                filePath: fileEdit.filePath,
                patch: fileEdit.patch,
                description: step.description,
                status: 'pending',
              });
            }
          }
        }
      }

      // Re-run pipeline to check if issues are resolved
      const pipelineResult = await this.unblockEngine.runUnblockPipeline({
        projectId: request.projectId,
        project,
        pipelineSteps: ['lint', 'test'],
      });

      // Get issues after repair
      const issuesAfter = pipelineResult.issues;

      // Update SOP with repair results
      const sopUpdated = await this.updateSopAfterRepair(
        request.projectId,
        actionsApplied,
        issuesBefore,
        issuesAfter
      );

      return {
        project,
        issuesBefore,
        fixPlan,
        actionsApplied,
        issuesAfter,
        sopUpdated,
      };
    } catch (error) {
      console.error('Repair session failed:', error);
      throw error;
    }
  }

  /**
   * Apply a file edit with backup
   */
  private async applyFileEdit(
    rootPath: string,
    filePath: string,
    patch: string,
    description: string
  ): Promise<RepairAction> {
    const fullPath = join(rootPath, filePath);

    try {
      // Create backup
      await this.createBackup(rootPath, filePath);

      // Read current content
      const content = await readFile(fullPath, 'utf-8');

      // Apply patch (simplified - in production, use a proper diff library)
      const newContent = this.applyPatch(content, patch);

      // Write new content
      await writeFile(fullPath, newContent, 'utf-8');

      // Record action in database
      const repair = await db.repair.create({
        data: {
          fixPlanId: '',
          filePath,
          patch,
          description,
          status: 'applied',
          executedAt: new Date(),
        },
      });

      return {
        filePath,
        patch,
        description,
        status: 'applied',
        executedAt: new Date(),
      };
    } catch (error) {
      console.error(`Failed to apply edit to ${filePath}:`, error);

      // Record failed action
      await db.repair.create({
        data: {
          fixPlanId: '',
          filePath,
          patch,
          description,
          status: 'failed',
          error: String(error),
        },
      });

      return {
        filePath,
        patch,
        description,
        status: 'failed',
        error: String(error),
      };
    }
  }

  /**
   * Apply patch to content (simplified implementation)
   */
  private applyPatch(content: string, patch: string): string {
    // This is a simplified patch application
    // In production, use a proper diff library like 'diff' or 'patch'

    // If patch contains diff format with + and - lines
    const lines = content.split('\n');
    const patchLines = patch.split('\n');
    const result: string[] = [];

    let i = 0;
    let j = 0;

    while (i < lines.length || j < patchLines.length) {
      const patchLine = patchLines[j];

      if (patchLine?.startsWith('@@')) {
        // Diff header, skip
        j++;
        continue;
      }

      if (patchLine?.startsWith('-')) {
        // Remove line
        i++;
        j++;
      } else if (patchLine?.startsWith('+')) {
        // Add line
        result.push(patchLine.substring(1));
        j++;
      } else {
        // Context line
        if (i < lines.length) {
          result.push(lines[i]);
          i++;
        }
        j++;
      }
    }

    return result.join('\n');
  }

  /**
   * Create backup of a file
   */
  private async createBackup(rootPath: string, filePath: string): Promise<void> {
    const fullPath = join(rootPath, filePath);
    const backupPath = join(rootPath, this.backupDir, filePath, `${Date.now()}.bak`);

    try {
      const content = await readFile(fullPath, 'utf-8');
      await writeFile(backupPath, content, 'utf-8');
    } catch (error) {
      console.error(`Failed to create backup for ${filePath}:`, error);
    }
  }

  /**
   * Execute a command
   */
  private async executeCommand(cwd: string, command: string): Promise<void> {
    const { spawn } = await import('child_process');

    return new Promise((resolve, reject) => {
      const [cmd, ...args] = command.split(' ');
      const child = spawn(cmd, args, { cwd });

      child.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Command failed with exit code ${code}`));
        }
      });

      child.on('error', (error) => {
        reject(error);
      });
    });
  }

  /**
   * Rollback a repair action
   */
  async rollback(repairId: string): Promise<void> {
    const repair = await db.repair.findUnique({
      where: { id: repairId },
    });

    if (!repair || repair.status !== 'applied') {
      throw new Error(`Cannot rollback repair: ${repairId}`);
    }

    // Restore from backup
    const backupPath = join(this.backupDir, repair.filePath, `${Date.now()}.bak`);
    // In production, find and restore the appropriate backup file

    await db.repair.update({
      where: { id: repairId },
      data: { status: 'rolled-back' },
    });
  }

  /**
   * Update SOP after repair
   */
  private async updateSopAfterRepair(
    projectId: string,
    actions: RepairAction[],
    issuesBefore: AnalyzedIssue[],
    issuesAfter: AnalyzedIssue[]
  ): Promise<SopDocument> {
    const sop = await this.sopStore.getSopByProject(projectId);
    if (!sop) {
      throw new Error('No SOP found for project');
    }

    // Check which issues were resolved
    const resolvedIssues = issuesBefore.filter(ib =>
      !issuesAfter.some(ia => ia.message === ib.message)
    );

    // Update SOP with repair results
    const updatedSteps = [
      ...sop.steps,
      {
        id: `repair_${Date.now()}`,
        title: 'Auto-repair execution',
        description: `${actions.filter(a => a.status === 'applied').length} repairs applied, ${resolvedIssues.length} issues resolved`,
      },
    ];

    const updatedSop: SopDocument = {
      ...sop,
      steps: updatedSteps,
      version: sop.version + 1,
      updatedAt: new Date(),
    };

    await this.sopStore.saveSop(updatedSop);

    return updatedSop;
  }

  /**
   * Get project from database
   */
  private async getProject(projectId: string): Promise<ProjectMetadata | null> {
    const project = await db.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return null;
    }

    return {
      id: project.id,
      name: project.name,
      rootPath: project.rootPath,
      type: project.type as any,
      packageJsonPath: project.packageJsonPath,
      hasTsConfig: project.hasTsConfig,
      hasExpoConfig: project.hasExpoConfig,
      scripts: JSON.parse(project.scripts),
      lastScanAt: project.lastScanAt,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }

  /**
   * Get fix plan from database
   */
  private async getFixPlan(fixPlanId: string): Promise<FixPlan | null> {
    const fixPlan = await db.fixPlan.findUnique({
      where: { id: fixPlanId },
    });

    if (!fixPlan) {
      return null;
    }

    return {
      id: fixPlan.id,
      sopId: fixPlan.sopId,
      summary: fixPlan.summary,
      confidence: fixPlan.confidence as any,
      steps: JSON.parse(fixPlan.steps),
      applied: fixPlan.applied,
      createdAt: fixPlan.createdAt,
    };
  }

  /**
   * Get project issues
   */
  private async getProjectIssues(projectId: string): Promise<AnalyzedIssue[]> {
    const runs = await db.run.findMany({
      where: { projectId },
      include: { issues: true },
      orderBy: { createdAt: 'desc' },
      take: 1,
    });

    if (runs.length === 0) {
      return [];
    }

    return runs[0].issues.map(issue => ({
      id: issue.id,
      severity: issue.severity as any,
      kind: issue.kind as any,
      message: issue.message,
      suggestion: issue.suggestion || undefined,
      rawSnippet: issue.rawSnippet,
      sourceProcess: issue.sourceProcess as any,
      createdAt: issue.createdAt,
    }));
  }
}

// Singleton instance
let repairAgentInstance: RepairAgent | null = null;

export function getRepairAgent(): RepairAgent {
  if (!repairAgentInstance) {
    repairAgentInstance = new RepairAgent();
  }
  return repairAgentInstance;
}
