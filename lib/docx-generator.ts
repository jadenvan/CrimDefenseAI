import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  PageNumber,
  Footer,
} from 'docx';

export async function generateMotionDocx(
  sections: Record<string, string>,
  caseInfo: { defendant_name: string; case_number: string; motion_type: string }
): Promise<Buffer> {
  const makeBodyParagraphs = (text: string) =>
    text
      .split('\n\n')
      .filter(Boolean)
      .map(
        (para) =>
          new Paragraph({
            children: [
              new TextRun({
                text: para.replace(/\*([^*]+)\*/g, '$1'),
                font: 'Times New Roman',
                size: 24,
              }),
            ],
            spacing: { line: 480 },
            indent: { firstLine: 720 },
          })
      );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ children: [PageNumber.CURRENT] })],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({
            text: 'IN THE SUPERIOR COURT OF THE STATE OF CALIFORNIA',
            heading: HeadingLevel.HEADING_2,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: 'FOR THE COUNTY OF LOS ANGELES',
                font: 'Times New Roman',
                size: 24,
              }),
            ],
          }),
          new Paragraph({ text: '' }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'People of the State of California,',
                font: 'Times New Roman',
                size: 24,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: '    Plaintiff,', font: 'Times New Roman', size: 24 }),
            ],
          }),
          new Paragraph({
            children: [new TextRun({ text: 'vs.', font: 'Times New Roman', size: 24 })],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `${caseInfo.defendant_name},`,
                font: 'Times New Roman',
                size: 24,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: '    Defendant.', font: 'Times New Roman', size: 24 }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Case No. ${caseInfo.case_number}`,
                font: 'Times New Roman',
                size: 24,
                bold: true,
              }),
            ],
          }),
          new Paragraph({ text: '' }),
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: 'NOTICE OF MOTION AND MOTION',
                font: 'Times New Roman',
                size: 24,
                bold: true,
              }),
            ],
          }),
          new Paragraph({ text: '' }),
          ...makeBodyParagraphs(sections.notice || ''),
          new Paragraph({ text: '' }),
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: 'MEMORANDUM OF POINTS AND AUTHORITIES',
                font: 'Times New Roman',
                size: 24,
                bold: true,
              }),
            ],
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_3,
            children: [
              new TextRun({
                text: 'I. INTRODUCTION',
                font: 'Times New Roman',
                size: 24,
                bold: true,
              }),
            ],
          }),
          ...makeBodyParagraphs(sections.introduction || ''),
          new Paragraph({
            heading: HeadingLevel.HEADING_3,
            children: [
              new TextRun({
                text: 'II. BACKGROUND',
                font: 'Times New Roman',
                size: 24,
                bold: true,
              }),
            ],
          }),
          ...makeBodyParagraphs(sections.background || ''),
          new Paragraph({
            heading: HeadingLevel.HEADING_3,
            children: [
              new TextRun({
                text: 'III. LEGAL ARGUMENT',
                font: 'Times New Roman',
                size: 24,
                bold: true,
              }),
            ],
          }),
          ...makeBodyParagraphs(sections.legal_argument || ''),
          new Paragraph({
            heading: HeadingLevel.HEADING_3,
            children: [
              new TextRun({
                text: 'IV. CONCLUSION',
                font: 'Times New Roman',
                size: 24,
                bold: true,
              }),
            ],
          }),
          ...makeBodyParagraphs(sections.conclusion || ''),
          new Paragraph({ text: '' }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Respectfully submitted,',
                font: 'Times New Roman',
                size: 24,
              }),
            ],
          }),
          new Paragraph({ text: '' }),
          new Paragraph({ text: '' }),
          new Paragraph({
            children: [
              new TextRun({
                text: '/s/ ___________________________',
                font: 'Times New Roman',
                size: 24,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Attorney for Defendant',
                font: 'Times New Roman',
                size: 24,
              }),
            ],
          }),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}
