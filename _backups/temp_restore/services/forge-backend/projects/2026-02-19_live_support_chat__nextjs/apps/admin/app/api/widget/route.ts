import { NextRequest, NextResponse } from 'next/server';
import { getEdgeConfig } from '@edge-config/react';

export const runtime = 'edge';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    // Validate request
    // Process widget message
    // Forward to Convex
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}

export async function GET(request: NextRequest) {
  const config = await getEdgeConfig('widget-config');
  return NextResponse.json(config);
}