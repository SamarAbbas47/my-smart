import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const latencyMs = Date.now() - start;

    return NextResponse.json({
      status: 'ok',
      database: 'connected',
      orm: 'prisma',
      latencyMs,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[Health Check Failed]:', err);
    return NextResponse.json(
      {
        status: 'error',
        database: 'disconnected',
        orm: 'prisma',
        error: err instanceof Error ? err.message : 'Database ping failed(public)',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}