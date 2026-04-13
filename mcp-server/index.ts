import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { categorizeDiscovery } from './tools/categorize';
import { runGapAnalysis } from './tools/gap-analysis';
import { draftMotion } from './tools/draft-motion';
import { generateDemandLetter } from './tools/demand-letter';

const server = new McpServer({
  name: 'crimdefense',
  version: '0.1.0',
});

server.tool(
  'categorize_discovery',
  'Categorize a criminal discovery document into one of 18 standard categories using AI. Returns category, subcategory, summary, and confidence score.',
  {
    text: z.string().describe('The extracted text content of the discovery document'),
    case_charges: z.array(z.string()).describe('Array of charge codes for the case, e.g. ["PC 11358", "HS 11359"]'),
  },
  async ({ text, case_charges }) => {
    const result = await categorizeDiscovery(text, case_charges);
    return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
  }
);

server.tool(
  'run_gap_analysis',
  'Compare received discovery categories against what is legally required for the given charges. Returns missing critical items, missing recommended items, and coverage percentage.',
  {
    charges: z.array(z.string()).describe('Array of charge codes, e.g. ["PC 11358", "HS 11359"]'),
    received_categories: z.array(z.string()).describe('Array of discovery categories already received, e.g. ["police_report", "search_warrant"]'),
  },
  async ({ charges, received_categories }) => {
    const result = runGapAnalysis(charges, received_categories);
    return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
  }
);

server.tool(
  'draft_motion',
  'Draft a complete criminal defense motion using a 4-agent AI pipeline (Fact Organizer, Research Agent, Drafting Agent, Citation Verifier). Returns the full draft, extracted citations, and agent processing log.',
  {
    motion_type: z.enum(['PC_1001_36', 'humphrey_bail', 'PC_995', 'PC_1050', 'marsden', 'pitchess']).describe('The type of motion to draft'),
    intake_data: z.record(z.any()).describe('Intake form data including defendant_name, case_number, charges, hearing_date, and motion-specific fields'),
  },
  async ({ motion_type, intake_data }) => {
    const result = await draftMotion(motion_type, intake_data);
    return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
  }
);

server.tool(
  'generate_demand_letter',
  'Generate a formal discovery demand letter to the District Attorney citing PC 1054.1/1054.5 and Brady v. Maryland. Returns the complete letter text.',
  {
    case_number: z.string().describe('The case number, e.g. "24VWCF00412-01"'),
    defendant_name: z.string().describe('The defendant name'),
    da_name: z.string().describe('The assigned Deputy District Attorney name'),
    missing_items: z.array(z.string()).describe('Array of missing discovery category names to demand'),
  },
  async ({ case_number, defendant_name, da_name, missing_items }) => {
    const result = await generateDemandLetter(case_number, defendant_name, da_name, missing_items);
    return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
