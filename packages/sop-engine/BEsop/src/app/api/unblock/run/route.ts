/**
 * API Route for Unblock Pipeline
 * POST /api/unblock/run - Run unblocker pipeline on a project
 */

import { NextRequest, NextResponse } from 'next/server';
import { getUnblockEngine } from '@/lib/unblock-engine';
import { db } from '@/lib/db';
import { PipelineStep } from '@/lib/sop-types';

/**
 * POST /api/unblock/run - Run unblocker pipeline
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, pipelineSteps } = body;

    if (!projectId) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'MISSING_PROJECT_ID',
            message: 'Project ID is required',
          },
        },
        { status: 400 }
      );
    }

    // Get project from database
    const projectRecord = await db.project.findUnique({
      where: { id: projectId },
    });

    if (!projectRecord) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'PROJECT_NOT_FOUND',
            message: `Project not found: ${projectId}`,
          },
        },
        { status: 404 }
      );
    }

    // Create run record
    const run = await db.run.create({
      data: {
        projectId,
        status: 'running',
        pipelineSteps: JSON.stringify(pipelineSteps || ['envCheck', 'install', 'lint', 'test', 'dev']),
        startedAt: new Date(),
      },
    });

    // Get project metadata
    const project = {
      id: projectRecord.id,
      name: projectRecord.name,
      rootPath: projectRecord.rootPath,
      type: projectRecord.type,
      packageJsonPath: projectRecord.packageJsonPath,
      hasTsConfig: projectRecord.hasTsConfig,
      hasExpoConfig: projectRecord.hasExpoConfig,
      scripts: JSON.parse(projectRecord.scripts),
      lastScanAt: projectRecord.lastScanAt,
      createdAt: projectRecord.createdAt,
      updatedAt: projectRecord.updatedAt,
    };

    // Run pipeline (in background, don't await)
    runPipelineAsync(run.id, project, pipelineSteps as PipelineStep[]);

    return NextResponse.json({
      success: true,
      data: {
        runId: run.id,
        status: 'running',
      },
    });
  } catch (error) {
    console.error('Error running unblock pipeline:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'UNBLOCK_RUN_ERROR',
          message: 'Failed to run unblock pipeline',
          details: error instanceof Error ? error.message : String(error),
        },
      },
      { status: 500 }
    );
  }
}

/**
 * Async function to run pipeline in background
 */
async function runPipelineAsync(runId: string, project: any, pipelineSteps?: PipelineStep[]) {
  try {
    const engine = getUnblockEngine();

    const result = await engine.runUnblockPipeline({
      projectId: project.id,
      project,
      pipelineSteps,
    });

    // Save issues to database
    const issueRecords = await db.issue.createMany({
      data: result.issues.map(issue => ({
        runId,
        severity: issue.severity,
        kind: issue.kind,
        message: issue.message,
        suggestion: issue.suggestion || null,
        rawSnippet: issue.rawSnippet,
        sourceProcess: issue.sourceProcess,
      })),
    });

    // Update run record
    await db.run.update({
      where: { id: runId },
      data: {
        status: result.status,
        durationMs: result.durationMs,
        completedAt: result.completedAt,
      },
    });
  } catch (error) {
    console.error('Pipeline execution failed:', error);

    // Update run with failed status
    await db.run.update({
      where: { id: runId },
      data: {
        status: 'failed',
        completedAt: new Date(),
      },
    });
  }
}
