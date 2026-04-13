'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Case } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, Hash, FileText, BookOpen } from 'lucide-react';

interface CaseOverviewProps {
  caseData: Case;
}

export function CaseOverview({ caseData }: CaseOverviewProps) {
  const pathname = usePathname();
  const isDiscovery = pathname.includes('/discovery');
  const isMotion = pathname.includes('/motion');
  const defaultTab = isDiscovery ? 'discovery' : isMotion ? 'motions' : 'overview';

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Case Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{caseData.defendant_name}</h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5" />
                {caseData.case_number}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {caseData.county} County
                {caseData.courthouse ? ` — ${caseData.courthouse}` : ''}
                {caseData.department ? `, Dept. ${caseData.department}` : ''}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 justify-end max-w-xs">
            {caseData.charges.map((charge) => (
              <Badge key={charge} variant="secondary">
                {charge}
              </Badge>
            ))}
          </div>
        </div>
        {caseData.notes && (
          <p className="mt-4 text-sm text-slate-600 bg-slate-50 rounded-lg p-3 border border-slate-100">
            {caseData.notes}
          </p>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-3">
        <Link
          href={`/case/${caseData.id}/discovery`}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            isDiscovery
              ? 'bg-blue-600 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-4 h-4" />
          Discovery
        </Link>
        <Link
          href={`/case/${caseData.id}/motion`}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            isMotion
              ? 'bg-blue-600 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Motions
        </Link>
      </div>

      {/* Case overview when on the base case page */}
      {!isDiscovery && !isMotion && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href={`/case/${caseData.id}/discovery`}
            className="bg-white border border-slate-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-semibold text-slate-800">Discovery Manager</h3>
            </div>
            <p className="text-sm text-slate-500">
              Upload and categorize discovery documents, sync Gmail attachments, analyze gaps, and
              generate demand letters.
            </p>
          </Link>
          <Link
            href={`/case/${caseData.id}/motion`}
            className="bg-white border border-slate-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="font-semibold text-slate-800">Motion Drafting</h3>
            </div>
            <p className="text-sm text-slate-500">
              Use AI agents to draft court-ready motions with verified citations. Download as DOCX
              for immediate filing.
            </p>
          </Link>
        </div>
      )}
    </div>
  );
}
