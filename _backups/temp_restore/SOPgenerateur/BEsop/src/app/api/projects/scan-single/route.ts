/**
 * API Route for scanning a single project from custom path
 * POST /api/projects/scan-single - Scan and add a single project
 */

import { NextRequest, NextResponse } from 'next/server';
import { getProjectScanner } from '@/lib/project-scanner';
import { db } from '@/lib/db';

/**
 * POST /api/projects/scan-single - Scan a single project from a path
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { path } = body;

    if (!path) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'MISSING_PATH',
            message: 'Path is required',
          },
        },
        { status: 400 }
      );
    }

    // Detect Windows paths on Linux systems
    if (process.platform !== 'win32' && /^[A-Za-z]:\\/.test(path)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'WINDOWS_PATH_ON_LINUX',
            message: 'Les chemins Windows (ex: E:\\) ne sont pas accessibles depuis le serveur Linux actuel.',
            hint: 'Solution: Installez et exécutez cette application directement sur votre machine Windows locale pour accéder à vos projets sur disque dur.',
          },
        },
        { status: 400 }
      );
    }

    // Scan the single path
    const scanner = getProjectScanner();
    const project = await scanner.scanSingle(path);

    if (!project) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NO_PROJECT_FOUND',
            message: `No valid project found at ${path}`,
          },
        },
        { status: 404 }
      );
    }

    // Upsert project in database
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

    return NextResponse.json({
      success: true,
      data: {
        ...upserted,
        scripts: JSON.parse(upserted.scripts),
      },
    });
  } catch (error) {
    console.error('Error scanning single project:', error);

    // Provide helpful error messages
    const errorMessage = error instanceof Error ? error.message : String(error);
    let friendlyMessage = 'Failed to scan project';

    if (errorMessage.includes('ENOENT')) {
      friendlyMessage = 'Le dossier spécifié n\'existe pas';
    } else if (errorMessage.includes('EACCES')) {
      friendlyMessage = 'Permission refusée pour accéder à ce dossier';
    } else if (errorMessage.includes('package.json')) {
      friendlyMessage = 'Aucun fichier package.json trouvé dans ce dossier';
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SCAN_ERROR',
          message: friendlyMessage,
          details: errorMessage,
        },
      },
      { status: 500 }
    );
  }
}
