import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  let connected = false;
  try {
    await connectDB();
    connected = mongoose.connection.readyState === 1;
  } catch {
    // A missing connection must not expose connection strings or server details.
  }
  return NextResponse.json({
    status: connected ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    database: { connected },
    googleSheetSync: { enabled: Boolean(process.env.GOOGLE_SHEET_WEBHOOK_URL) },
  }, { headers: { 'Cache-Control': 'no-store' } });
}
