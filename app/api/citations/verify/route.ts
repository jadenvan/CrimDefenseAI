import { NextRequest, NextResponse } from 'next/server';
import { verifyCitation } from '@/lib/courtlistener';

export async function POST(req: NextRequest) {
  try {
    const { citation } = await req.json();
    const result = await verifyCitation(citation);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
