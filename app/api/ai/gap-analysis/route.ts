import { NextRequest, NextResponse } from 'next/server';
import { computeGapAnalysis } from '@/lib/case-intelligence';
import { trackEvent } from '@/lib/analytics';

export async function POST(req: NextRequest) {
  try {
    const t0 = Date.now();
    const { charges, haveCategories, caseId } = await req.json();
    const { have, missing_critical, missing_recommended } = computeGapAnalysis(
      charges,
      haveCategories
    );
    await trackEvent('gap_analysis_run', { missing_critical: missing_critical.length, missing_recommended: missing_recommended.length }, Date.now() - t0, caseId);
    return NextResponse.json({ have, missing_critical, missing_recommended });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
