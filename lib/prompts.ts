export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  template: string;
  variables: string[];
  version: number;
  updated_at: string;
}

export const DEFAULT_PROMPTS: PromptTemplate[] = [
  {
    id: 'fact_organizer',
    name: 'Fact Organizer',
    description: 'Organizes raw intake data into structured legal fact sections',
    template: `You are a criminal defense paralegal organizing case facts for a motion.
Given the intake data below, organize the facts into the following sections:
1. Procedural History (case number, charges, hearing info)
2. Factual Background (what happened, circumstances)
3. Defendant Background (personal history, mental health, employment, family)
4. Legal Elements (specific facts that satisfy each statutory requirement)

Output as JSON with keys: procedural_history, factual_background, defendant_background, legal_elements.
Each value is an array of fact strings. Be precise. Do not invent facts not present in the intake data.

Intake data:
{{intakeData}}`,
    variables: ['intakeData'],
    version: 1,
    updated_at: '2024-01-15T00:00:00Z',
  },
  {
    id: 'research_agent',
    name: 'Research Agent',
    description: 'Identifies applicable statutes and case law for a given motion type',
    template: `You are a criminal defense legal researcher. Given the motion type and organized facts below, identify:
1. The primary statute and its requirements
2. Key case law that supports the motion (use only real, well-known cases)
3. For each case: case name, citation, year, court, and the specific holding that applies

CRITICAL: Only cite cases you are highly confident are real. Include these established cases where relevant:
- PC 1001.36: People v. Frahs (2020) 9 Cal.5th 618, People v. Moine (2021) 62 Cal.App.5th 440, People v. Harlow (2024) 113 Cal.App.5th 486
- Humphrey: In re Humphrey (2021) 11 Cal.5th 135
- PC 995: People v. Slaughter (1984) 35 Cal.3d 629

Output as JSON with "statutes" array and "case_law" array.
Mark each citation with confidence level (0.0-1.0).

Motion type: {{motionType}}
Organized facts: {{organizedFacts}}`,
    variables: ['motionType', 'organizedFacts'],
    version: 1,
    updated_at: '2024-01-15T00:00:00Z',
  },
  {
    id: 'drafting_agent',
    name: 'Drafting Agent',
    description: 'Drafts a complete court motion with all sections and citations',
    template: `You are a criminal defense attorney drafting a {{motionLabel}} for filing in Los Angeles County Superior Court. Using the organized facts and legal research provided, draft the complete motion.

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

Organized facts: {{organizedFacts}}
Research: {{research}}
Intake data: {{intakeData}}`,
    variables: ['motionLabel', 'organizedFacts', 'research', 'intakeData'],
    version: 1,
    updated_at: '2024-01-15T00:00:00Z',
  },
  {
    id: 'discovery_categorizer',
    name: 'Discovery Categorizer',
    description: 'Categorizes uploaded discovery documents into standard criminal defense categories',
    template: `You are a criminal defense paralegal categorizing discovery documents. Given the extracted text from a document, determine:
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

Categories: police_report, body_camera, witness_statements, lab_results, medical_records, phone_records, surveillance, booking_records, dispatch_records, expert_reports, prior_records, search_warrant, probation_records, charging_documents, plea_offers, photos_evidence, financial_records, other`,
    variables: [],
    version: 1,
    updated_at: '2024-01-15T00:00:00Z',
  },
  {
    id: 'demand_letter',
    name: 'Demand Letter Generator',
    description: 'Generates a formal discovery demand letter to the District Attorney',
    template: `You are a criminal defense attorney drafting a discovery demand letter to the District Attorney's Office. Generate a formal letter requesting missing discovery items.

Format: Standard legal letter format. Address to the assigned DDA. Reference the case number, defendant name, and next hearing date. List each missing category with a specific description of what documents are being requested. Cite California Penal Code sections 1054.1 and 1054.5 and Brady v. Maryland (1963) for exculpatory evidence obligations.

Tone: Professional, firm, not aggressive.`,
    variables: [],
    version: 1,
    updated_at: '2024-01-15T00:00:00Z',
  },
];

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function getStoredPrompts(): Record<string, PromptTemplate[]> {
  if (!isBrowser()) return {};
  try {
    const raw = localStorage.getItem('crimdefense_prompt_versions');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function setStoredPrompts(data: Record<string, PromptTemplate[]>) {
  if (!isBrowser()) return;
  localStorage.setItem('crimdefense_prompt_versions', JSON.stringify(data));
}

export function getPrompt(id: string): PromptTemplate {
  if (isBrowser()) {
    const stored = getStoredPrompts();
    const history = stored[id];
    if (history && history.length > 0) {
      return history[history.length - 1];
    }
  }
  const defaultPrompt = DEFAULT_PROMPTS.find((p) => p.id === id);
  if (!defaultPrompt) {
    throw new Error(`Prompt template not found: ${id}`);
  }
  return defaultPrompt;
}

export function savePrompt(id: string, template: string): PromptTemplate {
  const current = getPrompt(id);
  const newVersion: PromptTemplate = {
    ...current,
    template,
    version: current.version + 1,
    updated_at: new Date().toISOString(),
  };
  const stored = getStoredPrompts();
  const history = stored[id] || [];
  history.push(newVersion);
  stored[id] = history;
  setStoredPrompts(stored);
  return newVersion;
}

export function getPromptHistory(id: string): PromptTemplate[] {
  const defaultPrompt = DEFAULT_PROMPTS.find((p) => p.id === id);
  const stored = getStoredPrompts();
  const history = stored[id] || [];
  return defaultPrompt ? [defaultPrompt, ...history] : history;
}

export function resetPrompt(id: string): void {
  const stored = getStoredPrompts();
  delete stored[id];
  setStoredPrompts(stored);
}

export function renderPrompt(template: string, variables: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
  }
  return result;
}
