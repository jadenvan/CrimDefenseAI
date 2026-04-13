'use client';

import { useState } from 'react';
import { CitationResult } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ExternalLink, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

interface CitationBadgeProps {
  citation: CitationResult;
  inline?: boolean;
}

export function CitationBadge({ citation, inline = false }: CitationBadgeProps) {
  const [showPopover, setShowPopover] = useState(false);

  const colorClass =
    citation.status === 'verified'
      ? 'bg-green-100 text-green-800 border-green-200'
      : citation.status === 'exists_check_holding'
      ? 'bg-amber-100 text-amber-800 border-amber-200'
      : 'bg-red-100 text-red-800 border-red-200';

  const Icon =
    citation.status === 'verified'
      ? CheckCircle
      : citation.status === 'exists_check_holding'
      ? AlertTriangle
      : XCircle;

  if (inline) {
    return (
      <span className="relative inline-block">
        <span
          onClick={() => setShowPopover((s) => !s)}
          className={cn(
            'inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded border font-medium cursor-pointer',
            colorClass
          )}
        >
          <Icon className="w-3 h-3" />
          {citation.citation_text.length > 40
            ? citation.citation_text.slice(0, 40) + '...'
            : citation.citation_text}
        </span>
        {showPopover && (
          <div className="absolute z-50 bottom-full left-0 mb-2 w-72 bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-sm">
            <p className="font-semibold text-slate-800 mb-1 text-xs">{citation.citation_text}</p>
            <div className="flex items-center gap-1.5 mb-2">
              <Icon className={cn('w-3.5 h-3.5', citation.status === 'verified' ? 'text-green-600' : citation.status === 'exists_check_holding' ? 'text-amber-600' : 'text-red-600')} />
              <span className="text-xs text-slate-600 capitalize">{citation.status.replace(/_/g, ' ')}</span>
              <span className="text-xs text-slate-400">— {Math.round(citation.confidence * 100)}% confident</span>
            </div>
            {citation.note && <p className="text-xs text-slate-500 mb-2">{citation.note}</p>}
            {citation.courtlistener_url && (
              <a
                href={citation.courtlistener_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink className="w-3 h-3" />
                View on CourtListener
              </a>
            )}
            <button
              onClick={() => setShowPopover(false)}
              className="absolute top-2 right-2 text-slate-300 hover:text-slate-500 text-xs"
            >
              ×
            </button>
          </div>
        )}
      </span>
    );
  }

  // Panel view
  return (
    <div className={cn('border rounded-lg p-3 space-y-1.5', colorClass.split(' ').slice(2).join(' '), 'bg-white')}>
      <div className="flex items-start gap-2">
        <Icon className={cn('w-4 h-4 flex-shrink-0 mt-0.5', citation.status === 'verified' ? 'text-green-600' : citation.status === 'exists_check_holding' ? 'text-amber-600' : 'text-red-600')} />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-slate-800 leading-relaxed">
            {citation.citation_text}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className={cn('text-xs px-1.5 py-0.5 rounded-full font-medium', colorClass)}>
              {citation.status === 'verified' ? 'Verified' : citation.status === 'exists_check_holding' ? 'Check Holding' : 'Not Found'}
            </span>
            <span className="text-xs text-slate-400">{Math.round(citation.confidence * 100)}%</span>
          </div>
          {citation.courtlistener_url && (
            <a
              href={citation.courtlistener_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-1.5"
            >
              <ExternalLink className="w-3 h-3" />
              CourtListener
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
