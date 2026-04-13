import Anthropic from '@anthropic-ai/sdk';

export async function generateDemandLetter(
  caseNumber: string,
  defendantName: string,
  daName: string,
  missingItems: string[]
): Promise<{ letter_text: string }> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 2000,
    system: `You are a criminal defense attorney drafting a discovery demand letter to the District Attorney's Office. Generate a formal letter requesting missing discovery items.

Format: Standard legal letter format. Address to the assigned DDA. Reference the case number, defendant name, and next hearing date. List each missing category with a specific description of what documents are being requested. Cite California Penal Code sections 1054.1 and 1054.5 and Brady v. Maryland (1963) for exculpatory evidence obligations.

Tone: Professional, firm, not aggressive.`,
    messages: [
      {
        role: 'user',
        content: `Case Number: ${caseNumber}\nDefendant: ${defendantName}\nDA: ${daName}\nMissing discovery items: ${JSON.stringify(missingItems)}`,
      },
    ],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  return { letter_text: text };
}
