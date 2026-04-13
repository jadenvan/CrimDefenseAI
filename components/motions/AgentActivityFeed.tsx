'use client';

import { AgentLogEntry } from '@/lib/types';
import { CheckCircle, XCircle, Loader2, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AgentActivityFeedProps {
  entries: AgentLogEntry[];
  isRunning: boolean;
}

const AGENT_LABELS: Record<string, string> = {
  fact_organizer: 'Fact Organizer',
  research_agent: 'Research Agent',
  drafting_agent: 'Drafting Agent',
  citation_verifier: 'Citation Verifier',
};

const AGENT_COLORS: Record<string, string> = {
  fact_organizer: 'text-blue-400',
  research_agent: 'text-purple-400',
  drafting_agent: 'text-green-400',
  citation_verifier: 'text-amber-400',
};

function StatusIcon({ status }: { status: AgentLogEntry['status'] }) {
  switch (status) {
    case 'complete':
      return <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />;
    case 'error':
      return <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />;
    case 'started':
    case 'processing':
      return <Loader2 className="w-4 h-4 text-blue-400 flex-shrink-0 animate-spin" />;
    default:
      return <Clock className="w-4 h-4 text-slate-500 flex-shrink-0" />;
  }
}

export function AgentActivityFeed({ entries, isRunning }: AgentActivityFeedProps) {
  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden sticky top-6">
      <div className="px-4 py-3 border-b border-slate-700 flex items-center gap-2">
        {isRunning && <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />}
        <h3 className="text-sm font-semibold text-slate-100">Agent Activity</h3>
      </div>

      <div className="p-4 space-y-4 max-h-[500px] overflow-y-auto">
        {entries.length === 0 ? (
          <div className="text-center py-6">
            <Clock className="w-6 h-6 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-500">Waiting to start...</p>
          </div>
        ) : (
          entries.map((entry, i) => (
            <div key={i} className="flex gap-3">
              <div className="flex flex-col items-center">
                <StatusIcon status={entry.status} />
                {i < entries.length - 1 && (
                  <div className="w-px flex-1 bg-slate-700 mt-1 min-h-[16px]" />
                )}
              </div>
              <div className="pb-4 flex-1 min-w-0">
                <p className={cn('text-xs font-semibold mb-0.5', AGENT_COLORS[entry.agent] || 'text-slate-300')}>
                  {AGENT_LABELS[entry.agent] || entry.agent}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">{entry.message}</p>
                {entry.elapsed_ms && (
                  <p className="text-xs text-slate-600 mt-1">
                    {(entry.elapsed_ms / 1000).toFixed(1)}s
                  </p>
                )}
                {entry.timestamp && (
                  <p className="text-xs text-slate-600 mt-0.5">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
