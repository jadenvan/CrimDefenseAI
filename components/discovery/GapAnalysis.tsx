'use client';

import { useState } from 'react';
import { DiscoveryItem, Case } from '@/lib/types';
import { computeGapAnalysis, DISCOVERY_CATEGORIES } from '@/lib/case-intelligence';
import { useMode } from '@/lib/mode-context';
import { DemandLetterPreview } from './DemandLetterPreview';
import { Button } from '@/components/ui/button';
import { CheckCircle, AlertTriangle, AlertCircle, Loader2, FileWarning, Mail } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

interface GapAnalysisProps {
  charges: string[];
  discoveryItems: DiscoveryItem[];
  caseInfo: Case;
}

export function GapAnalysis({ charges, discoveryItems, caseInfo }: GapAnalysisProps) {
  const { isExampleMode, apiKey } = useMode();
  const [demandLetter, setDemandLetter] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const haveCategories = [...new Set(discoveryItems.map((i) => i.category))];
  const { have, missing_critical, missing_recommended } = computeGapAnalysis(
    charges,
    haveCategories
  );

  const generateDemandLetter = async () => {
    if (isExampleMode) {
      // Load example demand letter
      try {
        const res = await fetch('/examples/demand-letter.json');
        const data = await res.json();
        setDemandLetter(data.letter);
        setShowPreview(true);
      } catch {
        toast({ title: 'Could not load example letter.', variant: 'destructive' });
      }
      return;
    }

    setGenerating(true);
    try {
      const res = await fetch('/api/ai/demand-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseInfo: {
            defendant_name: caseInfo.defendant_name,
            case_number: caseInfo.case_number,
            charges: caseInfo.charges,
            courthouse: caseInfo.courthouse,
            department: caseInfo.department,
          },
          missingItems: [
            ...missing_critical.map((cat) => ({
              category: cat,
              label: DISCOVERY_CATEGORIES[cat]?.label || cat,
              priority: 'critical',
            })),
            ...missing_recommended.map((cat) => ({
              category: cat,
              label: DISCOVERY_CATEGORIES[cat]?.label || cat,
              priority: 'recommended',
            })),
          ],
          apiKey,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setDemandLetter(data.letter);
      setShowPreview(true);
    } catch (err: any) {
      toast({ title: 'Failed to generate demand letter', description: err.message, variant: 'destructive' });
    } finally {
      setGenerating(false);
    }
  };

  const hasMissing = missing_critical.length > 0 || missing_recommended.length > 0;

  if (charges.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-slate-800">Discovery Gap Analysis</h2>
          <p className="text-sm text-slate-500">
            Based on charges: {charges.join(', ')}
          </p>
        </div>
        {hasMissing && (
          <Button
            onClick={generateDemandLetter}
            disabled={generating}
            variant="outline"
            className="gap-2 text-sm"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Mail className="w-4 h-4" />
                Generate Demand Letter
              </>
            )}
          </Button>
        )}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-green-700">{have.length}</p>
          <p className="text-xs text-green-600 mt-0.5">Have</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-red-700">{missing_critical.length}</p>
          <p className="text-xs text-red-600 mt-0.5">Missing Critical</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-amber-700">{missing_recommended.length}</p>
          <p className="text-xs text-amber-600 mt-0.5">Missing Recommended</p>
        </div>
      </div>

      {/* Category grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {missing_critical.map((cat) => (
          <div key={cat} className="bg-white border-2 border-red-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <span className="text-sm font-medium text-slate-800">
                {DISCOVERY_CATEGORIES[cat]?.label || cat}
              </span>
            </div>
            <span className="inline-block text-xs font-semibold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
              MISSING — CRITICAL
            </span>
          </div>
        ))}

        {missing_recommended.map((cat) => (
          <div key={cat} className="bg-white border-2 border-amber-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <span className="text-sm font-medium text-slate-800">
                {DISCOVERY_CATEGORIES[cat]?.label || cat}
              </span>
            </div>
            <span className="inline-block text-xs font-semibold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
              MISSING — RECOMMENDED
            </span>
          </div>
        ))}

        {have.map((cat) => {
          const count = discoveryItems.filter((i) => i.category === cat).length;
          return (
            <div key={cat} className="bg-white border border-slate-100 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                <span className="text-sm font-medium text-slate-700">
                  {DISCOVERY_CATEGORIES[cat]?.label || cat}
                </span>
              </div>
              <span className="text-xs text-slate-400">
                {count} file{count !== 1 ? 's' : ''}
              </span>
            </div>
          );
        })}
      </div>

      {demandLetter && (
        <DemandLetterPreview
          letter={demandLetter}
          open={showPreview}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
}
