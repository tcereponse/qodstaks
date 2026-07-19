/**
 * API Routes for Projects
 * GET /api/projects - List all projects
 * POST /api/projects/scan - Scan for new projects
 * GET /api/projects/[id] - Get project details
 */

import { NextRequest, NextResponse } from 'next/server';
import { getProjectScanner } from '@/lib/project-scanner';
import { db } from '@/lib/db';

/**
 * GET /api/projects - List all projects
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const rescan = searchParams.get('rescan') === 'true';

    // Rescan if requested
    if (rescan) {
      const scanner = getProjectScanner();
      const discoveredProjects = await scanner.scan();

      // Upsert projects in database
      for (const project of discoveredProjects) {
        await db.project.upsert({
          where: { rootPath: project.rootPath },
          update: {
            name: project.name,
            type: project.type,
            packageJsonPath: project.packageJsonPath,
            hasTsConfig: project.hasTsConfig,
            hasExpoConfig: project.hasExpoConfig,
            scripts: JSON.stringify(project.scripts),
            lastScanAt: new Date(),
            updatedAt: new Date(),
          },
          create: {
            id: project.id,
            name: project.name,
            rootPath: project.rootPath,
            type: project.type,
            packageJsonPath: project.packageJsonPath,
            hasTsConfig: project.hasTsConfig,
            hasExpoConfig: project.hasExpoConfig,
            scripts: JSON.stringify(project.scripts),
            lastScanAt: new Date(),
            createdAt: project.createdAt,
            updatedAt: project.updatedAt,
          },
        });
      }
    }

    // Fetch all projects from database
    const projects = await db.project.findMany({
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      data: projects.map(p => ({
        ...p,
        scripts: JSON.parse(p.scripts),
      })),
    });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'PROJECTS_FETCH_ERROR',
          message: 'Failed to fetch projects',
          details: error instanceof Error ? error.message : String(error),
        },
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/projects/scan - Trigger a scan
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { rootPaths, maxDepth } = body;

    const scanner = getProjectScanner();
    const discoveredProjects = await scanner.scan({
      rootPaths,
      maxDepth,
    });

    // Upsert projects in database
    const results = [];
    for (const project of discoveredProjects) {
      const upserted = await db.project.upsert({
        where: { rootPath: project.rootPath },
        update: {
          name: project.name,
          type: project.type,
          packageJsonPath: project.packageJsonPath,
          hasTsConfig: project.hasTsConfig,
          hasExpoConfig: project.hasExpoConfig,
          scripts: JSON.stringify(project.scripts),
          lastScanAt: new Date(),
          updatedAt: new Date(),
        },
        create: {
          id: project.id,
          name: project.name,
          rootPath: project.rootPath,
          type: project.type,
          packageJsonPath: project.packageJsonPath,
          hasTsConfig: project.hasTsConfig,
          hasExpoConfig: project.hasExpoConfig,
          scripts: JSON.stringify(project.scripts),
          lastScanAt: new Date(),
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
        },
      });

      results.push({
        ...upserted,
        scripts: JSON.parse(upserted.scripts),
      });
    }

    return NextResponse.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error('Error scanning projects:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'PROJECTS_SCAN_ERROR',
          message: 'Failed to scan projects',
          details: error instanceof Error ? error.message : String(error),
        },
      },
      { status: 500 }
    );
  }
}
