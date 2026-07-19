/**
 * API Routes for SOPs
 * GET /api/sops - List all SOPs
 * GET /api/sops/[id] - Get SOP by ID
 * GET /api/sops/project/[projectId] - Get SOPs for a project
 * POST /api/sops/search - Search SOPs (RAG)
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSopStore } from '@/lib/sop-store';
import { db } from '@/lib/db';

/**
 * GET /api/sops - List all SOPs
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const projectId = searchParams.get('projectId');

    let sops;

    if (projectId) {
      // Get SOPs for specific project
      const sopsData = await db.sop.findMany({
        where: {
          projectId,
          isDraft: false,
        },
        orderBy: { createdAt: 'desc' },
      });

      sops = sopsData.map(sop => ({
        ...sop,
        steps: JSON.parse(sop.steps),
      }));
    } else {
      // Get all SOPs
      const sopsData = await db.sop.findMany({
        where: { isDraft: false },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });

      sops = sopsData.map(sop => ({
        ...sop,
        steps: JSON.parse(sop.steps),
      }));
    }

    return NextResponse.json({
      success: true,
      data: sops,
    });
  } catch (error) {
    console.error('Error fetching SOPs:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SOPS_FETCH_ERROR',
          message: 'Failed to fetch SOPs',
          details: error instanceof Error ? error.message : String(error),
        },
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/sops/search - Search SOPs
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, limit = 5 } = body;

    if (!query) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'MISSING_QUERY',
            message: 'Search query is required',
          },
        },
        { status: 400 }
      );
    }

    const sopStore = getSopStore();
    const results = await sopStore.searchSimilarSops(query, limit);

    return NextResponse.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error('Error searching SOPs:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SOPS_SEARCH_ERROR',
          message: 'Failed to search SOPs',
          details: error instanceof Error ? error.message : String(error),
        },
      },
      { status: 500 }
    );
  }
}
