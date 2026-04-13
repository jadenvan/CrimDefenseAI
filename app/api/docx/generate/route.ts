import { NextRequest, NextResponse } from 'next/server';
import { generateMotionDocx } from '@/lib/docx-generator';

export async function POST(req: NextRequest) {
  try {
    const { sections, caseInfo } = await req.json();
    const buffer = await generateMotionDocx(sections, caseInfo);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="motion_${caseInfo.case_number}.docx"`,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
