import { NextRequest, NextResponse } from 'next/server';
import { getAttachment } from '@/lib/gmail';

export async function POST(req: NextRequest) {
  try {
    const { accessToken, messageId, attachmentId } = await req.json();
    const data = await getAttachment(accessToken, messageId, attachmentId);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
