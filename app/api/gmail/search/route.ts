import { NextRequest, NextResponse } from 'next/server';
import { searchGmailForCase } from '@/lib/gmail';

export async function POST(req: NextRequest) {
  try {
    const { accessToken, caseNumber, defendantName } = await req.json();
    const result = await searchGmailForCase(accessToken, caseNumber, defendantName);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
