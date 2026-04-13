import { NextRequest, NextResponse } from 'next/server';
import { getAnthropicClient } from '@/lib/anthropic';
import { getPrompt } from '@/lib/prompts';
import { trackEvent } from '@/lib/analytics';

export async function POST(req: NextRequest) {
  try {
    const t0 = Date.now();
    const { caseInfo, missingItems, apiKey } = await req.json();
    const client = getAnthropicClient(apiKey);
    const promptTemplate = getPrompt('demand_letter');

    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 2000,
      system: promptTemplate.template,
      messages: [
        {
          role: 'user',
          content: `Case: ${JSON.stringify(caseInfo)}\nMissing discovery items: ${JSON.stringify(missingItems)}`,
        },
      ],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    await trackEvent('demand_letter_generated', { missing_items_count: missingItems?.length || 0 }, Date.now() - t0, caseInfo?.case_id);
    return NextResponse.json({ letter: text });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
