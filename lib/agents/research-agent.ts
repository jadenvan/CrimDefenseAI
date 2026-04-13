import { getAnthropicClient } from '../anthropic';
import { getPrompt, renderPrompt } from '../prompts';

export async function runResearchAgent(
  organizedFacts: Record<string, any>,
  motionType: string,
  apiKey?: string
) {
  const client = getAnthropicClient(apiKey);
  const promptTemplate = getPrompt('research_agent');
  const prompt = renderPrompt(promptTemplate.template, {
    motionType,
    organizedFacts: JSON.stringify(organizedFacts, null, 2),
  });

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 3000,
    messages: [{ role: 'user', content: prompt }],
  });
  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  return jsonMatch ? JSON.parse(jsonMatch[0]) : { statutes: [], case_law: [] };
}
