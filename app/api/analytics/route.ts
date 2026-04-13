import { NextResponse } from 'next/server';
import { getMetrics } from '@/lib/analytics';

export async function GET() {
  try {
    const metrics = await getMetrics();
    return NextResponse.json(metrics);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
