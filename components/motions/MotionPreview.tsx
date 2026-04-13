'use client';

import { useState } from 'react';
import { Motion, CitationResult } from '@/lib/types';
import { CitationBadge } from './CitationBadge';
import { Button } from '@/components/ui/button';
import { Download, Edit2, CheckCircle, ExternalLink, Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

interface MotionPreviewProps {
  motion: Motion;
  caseId: string;
}

const SECTION_LABELS: Record<string, string> = {
  notice: 'NOTICE OF MOTION',
  introduction: 'I. INTRODUCTION',
  background: 'II. BACKGROUND',
  legal_argument: 'III. LEGAL ARGUMENT',
  conclusion: 'IV. CONCLUSION',
  declaration: 'DECLARATION OF COUNSEL',
};

function renderTextWithCitations(text: string, citations: CitationResult[]) {
  if (!citations || citations.length === 0) {
    return <p className="whitespace-pre-wrap leading-relaxed text-slate-700 text-sm">{text}</p>;
  }

  // Simple text rendering — citations listed in panel, not inline for simplicity
  const parts = text.split('\n\n');
  return (
    <>
      {parts.map((para, i) => (
        <p key={i} className="text-slate-700 text-sm leading-relaxed mb-4">
          {para}
        </p>
      ))}
    </>
  );
}

export function MotionPreview({ motion, caseId }: MotionPreviewProps) {
  const [downloading, setDownloading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [sections, setSections] = useState<Record<string, string>>(
    motion.draft_sections || {}
  );

  const citations = motion.citations || [];

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await fetch('/api/docx/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sections,
          caseInfo: {
            defendant_name: 'Defendant',
            case_number: motion.intake_data?.case_number || '',
            motion_type: motion.motion_type,
          },
        }),
      });

      if (!res.ok) throw new Error('Download failed');

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `motion_${motion.intake_data?.case_number || motion.id}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      toast({ title: 'Download failed', description: err.message, variant: 'destructive' });
    } finally {
      setDownloading(false);
    }
  };

  const verifiedCount = citations.filter((c) => c.status === 'verified').length;
  const warningCount = citations.filter((c) => c.status === 'exists_check_holding').length;
  const errorCount = citations.filter((c) => c.status === 'not_found').length;

  return (
    <div className="flex gap-6">
      {/* Main motion document — 70% */}
      <div className="flex-1 min-w-0">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Toolbar */}
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Motion Draft</h2>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditMode((e) => !e)}
                className="gap-1.5 text-xs"
              >
                <Edit2 className="w-3.5 h-3.5" />
                {editMode ? 'Preview' : 'Edit'}
              </Button>
              <Button
                size="sm"
                onClick={handleDownload}
                disabled={downloading}
                className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5 text-xs"
              >
                {downloading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                Download DOCX
              </Button>
            </div>
          </div>

          {/* Document */}
          <div className="p-8 max-w-3xl mx-auto">
            {/* Header */}
            <div className="text-center mb-8 space-y-1">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                IN THE SUPERIOR COURT OF THE STATE OF CALIFORNIA
              </p>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                FOR THE COUNTY OF LOS ANGELES
              </p>
            </div>

            {/* Caption */}
            <div className="flex gap-8 mb-8">
              <div className="flex-1 text-sm text-slate-700 space-y-1">
                <p>People of the State of California,</p>
                <p className="ml-6 italic">Plaintiff,</p>
                <p>vs.</p>
                <p>{motion.intake_data?.defendant_name || 'Defendant'},</p>
                <p className="ml-6 italic">Defendant.</p>
              </div>
              <div className="text-sm text-slate-700">
                <p className="font-semibold">Case No. {motion.intake_data?.case_number}</p>
              </div>
            </div>

            {/* Sections */}
            {Object.entries(SECTION_LABELS).map(([key, label]) => {
              if (!sections[key]) return null;
              return (
                <div key={key} className="mb-8">
                  <h3 className="text-sm font-bold text-slate-900 mb-3 uppercase">{label}</h3>
                  {editMode ? (
                    <textarea
                      className="w-full text-sm text-slate-700 leading-relaxed border border-slate-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[200px]"
                      value={sections[key]}
                      onChange={(e) =>
                        setSections((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                    />
                  ) : (
                    renderTextWithCitations(sections[key], citations)
                  )}
                </div>
              );
            })}

            {/* Signature */}
            <div className="mt-10 space-y-4 text-sm text-slate-700">
              <p>Respectfully submitted,</p>
              <div className="mt-6 pt-4 border-t border-slate-300 inline-block">
                <p>___________________________</p>
                <p>Attorney for Defendant</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Citation Panel — 30% */}
      <div className="w-72 flex-shrink-0">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden sticky top-6">
          <div className="px-4 py-3 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800 text-sm">Citations</h3>
            <div className="flex items-center gap-3 mt-1.5 text-xs">
              {verifiedCount > 0 && (
                <span className="flex items-center gap-1 text-green-600">
                  <CheckCircle className="w-3 h-3" />
                  {verifiedCount} verified
                </span>
              )}
              {warningCount > 0 && (
                <span className="text-amber-600">{warningCount} check</span>
              )}
              {errorCount > 0 && (
                <span className="text-red-600">{errorCount} not found</span>
              )}
            </div>
          </div>

          <div className="p-3 space-y-2 max-h-[600px] overflow-y-auto">
            {citations.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No citations extracted.</p>
            ) : (
              citations.map((citation, i) => <CitationBadge key={i} citation={citation} />)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
