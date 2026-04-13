import { getAnthropicClient } from '../anthropic';
import { getPrompt, renderPrompt } from '../prompts';

const MOTION_LABELS: Record<string, string> = {
  pc_1001_36: 'Motion for Mental Health Diversion (PC 1001.36)',
  humphrey: 'Motion for Bail Reduction/Release on Own Recognizance (In re Humphrey)',
  pc_995: 'Motion to Set Aside Information (PC 995)',
  pc_1050: 'Motion to Continue (PC 1050)',
  marsden: 'Motion to Substitute Counsel (Marsden)',
  pitchess: 'Pitchess Motion',
};

export async function runDraftingAgent(
  organizedFacts: Record<string, any>,
  research: Record<string, any>,
  motionType: string,
  intakeData: Record<string, any>,
  apiKey?: string
) {
  const client = getAnthropicClient(apiKey);
  const label = MOTION_LABELS[motionType] || motionType;
  const promptTemplate = getPrompt('drafting_agent');
  const prompt = renderPrompt(promptTemplate.template, {
    motionLabel: label,
    organizedFacts: JSON.stringify(organizedFacts, null, 2),
    research: JSON.stringify(research, null, 2),
    intakeData: JSON.stringify(intakeData, null, 2),
  });

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 6000,
    messages: [{ role: 'user', content: prompt }],
  });
  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  return jsonMatch ? JSON.parse(jsonMatch[0]) : {};
}
