import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    let text = '';

    if (
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf')
    ) {
      try {
        // Dynamic import to avoid issues with pdf-parse's test file requirement
        const pdfParse = (await import('pdf-parse')).default;
        const result = await pdfParse(buffer);
        text = result.text;
      } catch (err) {
        // Fallback: return filename if PDF parsing fails
        text = `PDF document: ${file.name}`;
      }
    } else if (
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.name.toLowerCase().endsWith('.docx')
    ) {
      try {
        const mammoth = await import('mammoth');
        const result = await mammoth.extractRawText({ buffer });
        text = result.value;
      } catch (err) {
        text = `Word document: ${file.name}`;
      }
    } else {
      text = `File: ${file.name} (${file.type})`;
    }

    return NextResponse.json({ text: text.slice(0, 50000) });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
