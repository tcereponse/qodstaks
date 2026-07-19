import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

export async function POST(request: NextRequest) {
  // Handle Convex webhooks for real-time updates
  return NextResponse.json({ received: true });
}