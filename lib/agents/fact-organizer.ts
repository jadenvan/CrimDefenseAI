import { getAnthropicClient } from '../anthropic';
import { getPrompt, renderPrompt } from '../prompts';

export async function runFactOrganizer(intakeData: Record<string, any>, apiKey?: string) {
  const client = getAnthropicClient(apiKey);
  const promptTemplate = getPrompt('fact_organizer');
  const prompt = renderPrompt(promptTemplate.template, {
    intakeData: JSON.stringify(intakeData, null, 2),
  });

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  });
  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  return jsonMatch ? JSON.parse(jsonMatch[0]) : {};
}
