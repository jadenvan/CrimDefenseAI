import { NextRequest, NextResponse } from 'next/server';
import { getAnthropicClient } from '@/lib/anthropic';
import { getPrompt } from '@/lib/prompts';
import { trackEvent } from '@/lib/analytics';

export async function POST(req: NextRequest) {
  try {
    const t0 = Date.now();
    const { text, fileName, apiKey, caseId } = await req.json();
    const client = getAnthropicClient(apiKey);
    const promptTemplate = getPrompt('discovery_categorizer');

    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 500,
      system: promptTemplate.template,
      messages: [
        {
          role: 'user',
          content: `File name: ${fileName}\n\nExtracted text:\n${text.slice(0, 8000)}`,
        },
      ],
    });

    const raw = response.content[0].type === 'text' ? response.content[0].text : '{}';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    const result = jsonMatch
      ? JSON.parse(jsonMatch[0])
      : { category: 'other', confidence: 0.5, summary: '' };
    await trackEvent('discovery_categorized', { file_name: fileName, category: result.category }, Date.now() - t0, caseId);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
