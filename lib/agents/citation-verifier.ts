import { verifyCitation } from '../courtlistener';
import { CitationResult } from '../types';

const CITATION_REGEX = /([A-Z][a-zA-Z\s]+v\.\s[A-Z][a-zA-Z\s]+)\s*\((\d{4})\)\s*([\d]+\s+[A-Za-z\.]+\d*\s+[\d]+)/g;

export function extractCitations(text: string): string[] {
  const citations: string[] = [];
  let match;
  CITATION_REGEX.lastIndex = 0;
  while ((match = CITATION_REGEX.exec(text)) !== null) {
    citations.push(match[0].trim());
  }
  return Array.from(new Set(citations));
}

export async function runCitationVerifier(draftSections: Record<string, string>): Promise<CitationResult[]> {
  const fullText = Object.values(draftSections).join('\n\n');
  const citations = extractCitations(fullText);
  const results: CitationResult[] = [];

  for (const citation of citations) {
    try {
      const result = await verifyCitation(citation);
      results.push({
        citation_text: citation,
        ...result,
      } as CitationResult);
    } catch {
      results.push({
        citation_text: citation,
        status: 'not_found',
        confidence: 0,
        courtlistener_url: null,
      });
    }
  }
  return results;
}
