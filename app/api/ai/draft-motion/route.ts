import { NextRequest } from 'next/server';
import { runFactOrganizer } from '@/lib/agents/fact-organizer';
import { runResearchAgent } from '@/lib/agents/research-agent';
import { runDraftingAgent } from '@/lib/agents/drafting-agent';
import { runCitationVerifier } from '@/lib/agents/citation-verifier';
import { trackEvent } from '@/lib/analytics';

function emit(controller: ReadableStreamDefaultController, data: object) {
  controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify(data)}\n\n`));
}

export async function POST(req: NextRequest) {
  const { intakeData, motionType, apiKey } = await req.json();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        emit(controller, {
          agent: 'fact_organizer',
          status: 'started',
          message: 'Organizing case facts...',
          timestamp: new Date().toISOString(),
        });
        const t0 = Date.now();
        const facts = await runFactOrganizer(intakeData, apiKey);
        emit(controller, {
          agent: 'fact_organizer',
          status: 'complete',
          message: 'Facts organized into 4 sections.',
          elapsed_ms: Date.now() - t0,
          timestamp: new Date().toISOString(),
        });

        emit(controller, {
          agent: 'research_agent',
          status: 'started',
          message: 'Researching statutes and case law...',
          timestamp: new Date().toISOString(),
        });
        const t1 = Date.now();
        const research = await runResearchAgent(facts, motionType, apiKey);
        emit(controller, {
          agent: 'research_agent',
          status: 'complete',
          message: `Found ${research.case_law?.length ?? 0} supporting cases.`,
          elapsed_ms: Date.now() - t1,
          timestamp: new Date().toISOString(),
        });

        emit(controller, {
          agent: 'drafting_agent',
          status: 'started',
          message: 'Drafting motion...',
          timestamp: new Date().toISOString(),
        });
        const t2 = Date.now();
        const draft = await runDraftingAgent(facts, research, motionType, intakeData, apiKey);
        emit(controller, {
          agent: 'drafting_agent',
          status: 'complete',
          message: 'Draft complete — 6 sections generated.',
          elapsed_ms: Date.now() - t2,
          timestamp: new Date().toISOString(),
        });

        emit(controller, {
          agent: 'citation_verifier',
          status: 'started',
          message: 'Verifying citations against CourtListener...',
          timestamp: new Date().toISOString(),
        });
        const t3 = Date.now();
        const citations = await runCitationVerifier(draft);
        emit(controller, {
          agent: 'citation_verifier',
          status: 'complete',
          message: `Verified ${citations.filter((c) => c.status === 'verified').length}/${citations.length} citations.`,
          elapsed_ms: Date.now() - t3,
          timestamp: new Date().toISOString(),
        });

        await trackEvent('motion_drafted', { motion_type: motionType, citation_count: citations.length, verified_count: citations.filter((c) => c.status === 'verified').length }, Date.now() - t0, intakeData.case_id);

        emit(controller, { type: 'result', draft, citations, facts, research });
      } catch (err: any) {
        emit(controller, {
          agent: 'drafting_agent',
          status: 'error',
          message: err.message || 'Pipeline failed.',
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
