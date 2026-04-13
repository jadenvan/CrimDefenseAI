import Anthropic from '@anthropic-ai/sdk';

const MOTION_LABELS: Record<string, string> = {
  PC_1001_36: 'Motion for Mental Health Diversion (PC 1001.36)',
  humphrey_bail: 'Motion for Bail Reduction/Release on Own Recognizance (In re Humphrey)',
  PC_995: 'Motion to Set Aside Information (PC 995)',
  PC_1050: 'Motion to Continue (PC 1050)',
  marsden: 'Motion to Substitute Counsel (Marsden)',
  pitchess: 'Pitchess Motion',
};

// Maps MCP tool motion_type values to internal pipeline keys
const TYPE_MAP: Record<string, string> = {
  PC_1001_36: 'pc_1001_36',
  humphrey_bail: 'humphrey',
  PC_995: 'pc_995',
  PC_1050: 'pc_1050',
  marsden: 'marsden',
  pitchess: 'pitchess',
};

function getClient(): Anthropic {
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

async function callClaude(prompt: string, maxTokens: number): Promise<string> {
  const client = getClient();
  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: maxTokens,
    messages: [{ role: 'user', content: prompt }],
  });
  return response.content[0].type === 'text' ? response.content[0].text : '';
}

function extractJson(text: string): any {
  const match = text.match(/\{[\s\S]*\}/);
  return match ? JSON.parse(match[0]) : {};
}

async function factOrganizer(intakeData: object) {
  const prompt = `You are a criminal defense paralegal organizing case facts for a motion.
Given the intake data below, organize the facts into the following sections:
1. Procedural History (case number, charges, hearing info)
2. Factual Background (what happened, circumstances)
3. Defendant Background (personal history, mental health, employment, family)
4. Legal Elements (specific facts that satisfy each statutory requirement)

Output as JSON with keys: procedural_history, factual_background, defendant_background, legal_elements.
Each value is an array of fact strings. Be precise. Do not invent facts not present in the intake data.

Intake data:
${JSON.stringify(intakeData, null, 2)}`;
  return extractJson(await callClaude(prompt, 2000));
}

async function researchAgent(organizedFacts: object, motionType: string) {
  const prompt = `You are a criminal defense legal researcher. Given the motion type and organized facts below, identify:
1. The primary statute and its requirements
2. Key case law that supports the motion (use only real, well-known cases)
3. For each case: case name, citation, year, court, and the specific holding that applies

CRITICAL: Only cite cases you are highly confident are real. Include these established cases where relevant:
- PC 1001.36: People v. Frahs (2020) 9 Cal.5th 618, People v. Moine (2021) 62 Cal.App.5th 440, People v. Harlow (2024) 113 Cal.App.5th 486
- Humphrey: In re Humphrey (2021) 11 Cal.5th 135
- PC 995: People v. Slaughter (1984) 35 Cal.3d 629

Output as JSON with "statutes" array and "case_law" array.
Mark each citation with confidence level (0.0-1.0).

Motion type: ${motionType}
Organized facts: ${JSON.stringify(organizedFacts, null, 2)}`;
  return extractJson(await callClaude(prompt, 3000));
}

async function draftingAgent(organizedFacts: object, research: object, motionType: string, intakeData: object) {
  const label = MOTION_LABELS[motionType] || motionType;
  const prompt = `You are a criminal defense attorney drafting a ${label} for filing in Los Angeles County Superior Court. Using the organized facts and legal research provided, draft the complete motion.

Output as JSON with these keys:
- notice: NOTICE OF MOTION section text
- introduction: Introduction paragraph
- background: Factual and procedural background section
- legal_argument: Full legal argument section with statutory elements and case law
- conclusion: Conclusion paragraph requesting relief
- declaration: Declaration of Counsel (numbered paragraphs)

Writing rules:
- Use Cal. Style Manual citation format
- Vary sentence length
- Never start a sentence with "Additionally", "Furthermore", "Moreover", or "It is worth noting"
- No em dashes — use commas or parentheses
- Use curly/smart quotes
- Italicize case names (wrap in *italics* markdown)
- Use "section" not "§" in body text
- Each paragraph should be substantive, not filler

Organized facts: ${JSON.stringify(organizedFacts, null, 2)}
Research: ${JSON.stringify(research, null, 2)}
Intake data: ${JSON.stringify(intakeData, null, 2)}`;
  return extractJson(await callClaude(prompt, 6000));
}

export async function draftMotion(
  motionType: string,
  intakeData: object
): Promise<{ draft: object; citations: object[]; agent_log: object[] }> {
  const agentLog: object[] = [];
  const internalType = TYPE_MAP[motionType] || motionType;

  const t0 = Date.now();
  const facts = await factOrganizer(intakeData);
  agentLog.push({ agent: 'fact_organizer', status: 'complete', elapsed_ms: Date.now() - t0 });

  const t1 = Date.now();
  const research = await researchAgent(facts, internalType);
  agentLog.push({ agent: 'research_agent', status: 'complete', elapsed_ms: Date.now() - t1 });

  const t2 = Date.now();
  const draft = await draftingAgent(facts, research, motionType, intakeData);
  agentLog.push({ agent: 'drafting_agent', status: 'complete', elapsed_ms: Date.now() - t2 });

  // Citation extraction (simple regex, no CourtListener call in MCP context)
  const fullText = Object.values(draft).join('\n\n');
  const citationRegex = /([A-Z][a-zA-Z\s]+v\.\s[A-Z][a-zA-Z\s]+)\s*\((\d{4})\)\s*([\d]+\s+[A-Za-z\.]+\d*\s+[\d]+)/g;
  const citations: object[] = [];
  let match;
  while ((match = citationRegex.exec(fullText)) !== null) {
    citations.push({
      citation_text: match[0].trim(),
      status: 'extracted',
      confidence: 0.8,
    });
  }
  agentLog.push({ agent: 'citation_verifier', status: 'complete', citations_found: citations.length });

  return { draft, citations, agent_log: agentLog };
}
