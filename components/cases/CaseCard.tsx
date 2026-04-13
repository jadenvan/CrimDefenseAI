'use client';

import Link from 'next/link';
import { Case } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { MapPin, Calendar, ArrowRight } from 'lucide-react';

interface CaseCardProps {
  caseData: Case;
  discoveryCount?: number;
}

export function CaseCard({ caseData, discoveryCount }: CaseCardProps) {
  const formattedDate = new Date(caseData.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Link href={`/case/${caseData.id}`}>
      <div className="bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all group cursor-pointer">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-900 text-base truncate">
              {caseData.defendant_name}
            </h3>
            <p className="text-sm text-slate-500 font-mono mt-0.5">{caseData.case_number}</p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors flex-shrink-0 mt-1" />
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {caseData.charges.map((charge) => (
            <Badge key={charge} variant="secondary" className="text-xs">
              {charge}
            </Badge>
          ))}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <MapPin className="w-3.5 h-3.5" />
            <span>
              {caseData.county} County
              {caseData.courthouse ? ` — ${caseData.courthouse}` : ''}
              {caseData.department ? `, Dept. ${caseData.department}` : ''}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
              <span>Created {formattedDate}</span>
            </div>
            {discoveryCount !== undefined && (
              <span className="text-xs text-slate-400">
                {discoveryCount} discovery item{discoveryCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
