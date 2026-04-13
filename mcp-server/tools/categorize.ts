import Anthropic from '@anthropic-ai/sdk';

const CATEGORIES = [
  'police_report', 'body_camera', 'witness_statements', 'lab_results',
  'medical_records', 'phone_records', 'surveillance', 'booking_records',
  'dispatch_records', 'expert_reports', 'prior_records', 'search_warrant',
  'probation_records', 'charging_documents', 'plea_offers', 'photos_evidence',
  'financial_records', 'other',
] as const;

const SYSTEM_PROMPT = `You are a criminal defense paralegal categorizing discovery documents. Given the extracted text from a document, determine:
1. The discovery category (from the provided list)
2. A 2-3 sentence summary of the document's contents
3. Your confidence level (0.0 to 1.0)

Respond in JSON only:
{
  "category": "police_report",
  "subcategory": "supplemental_report",
  "summary": "...",
  "confidence": 0.92
}

Categories: ${CATEGORIES.join(', ')}`;

export async function categorizeDiscovery(
  text: string,
  caseCharges: string[]
): Promise<{ category: string; subcategory: string; summary: string; confidence: number }> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 500,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Charges in this case: ${caseCharges.join(', ')}\n\nDocument text:\n${text.slice(0, 8000)}`,
      },
    ],
  });

  const raw = response.content[0].type === 'text' ? response.content[0].text : '{}';
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  return jsonMatch
    ? JSON.parse(jsonMatch[0])
    : { category: 'other', subcategory: '', summary: '', confidence: 0.5 };
}
