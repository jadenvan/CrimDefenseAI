'use client';

import { useEffect, useState } from 'react';
import { useMode } from '@/lib/mode-context';
import { exampleMetrics } from '@/lib/example-metrics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  FolderSearch,
  Clock,
  CheckCircle,
} from 'lucide-react';

interface Metrics {
  total_motions_drafted: number;
  total_discovery_categorized: number;
  total_gap_analyses: number;
  total_demand_letters: number;
  avg_motion_draft_time_ms: number;
  avg_manual_motion_time_ms: number;
  avg_categorization_time_ms: number;
  avg_manual_categorization_time_ms: number;
  time_saved_hours: number;
  citation_accuracy: number;
  recent_events: any[];
}

const EVENT_LABELS: Record<string, string> = {
  motion_drafted: 'Motion Drafted',
  discovery_categorized: 'Discovery Categorized',
  gap_analysis_run: 'Gap Analysis',
  demand_letter_generated: 'Demand Letter',
};

const EVENT_COLORS: Record<string, string> = {
  motion_drafted: 'bg-blue-100 text-blue-800',
  discovery_categorized: 'bg-purple-100 text-purple-800',
  gap_analysis_run: 'bg-amber-100 text-amber-800',
  demand_letter_generated: 'bg-green-100 text-green-800',
};

function formatMs(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  if (ms < 3600000) return `${Math.round(ms / 60000)}min`;
  return `${(ms / 3600000).toFixed(1)}hr`;
}

function TimeBar({ aiMs, manualMs, label }: { aiMs: number; manualMs: number; label: string }) {
  const aiPercent = Math.max((aiMs / manualMs) * 100, 2);
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-slate-700">{label}</p>
      <div className="space-y-1.5">
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 w-14 flex-shrink-0">AI</span>
          <div className="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full flex items-center justify-end pr-2"
              style={{ width: `${aiPercent}%`, minWidth: '60px' }}
            >
              <span className="text-[10px] font-medium text-white">{formatMs(aiMs)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 w-14 flex-shrink-0">Manual</span>
          <div className="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden">
            <div className="bg-slate-400 h-full rounded-full flex items-center justify-end pr-2 w-full">
              <span className="text-[10px] font-medium text-white">{formatMs(manualMs)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MetricsPage() {
  const { isExampleMode } = useMode();
  const [metrics, setMetrics] = useState<Metrics>(exampleMetrics);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isExampleMode) {
      setMetrics(exampleMetrics);
      setLoading(false);
      return;
    }
    fetch('/api/analytics')
      .then((r) => r.json())
      .then((data) => setMetrics(data))
      .catch(() => setMetrics(exampleMetrics))
      .finally(() => setLoading(false));
  }, [isExampleMode]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-48" />
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-slate-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Metrics</h1>
        <p className="text-slate-500 mt-1">Usage analytics and time savings.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-4.5 h-4.5 text-blue-600" />
              </div>
              <p className="text-sm text-slate-500">Motions Drafted</p>
            </div>
            <p className="text-3xl font-bold text-slate-900">{metrics.total_motions_drafted}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-purple-100 rounded-lg flex items-center justify-center">
                <FolderSearch className="w-4.5 h-4.5 text-purple-600" />
              </div>
              <p className="text-sm text-slate-500">Docs Categorized</p>
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {metrics.total_discovery_categorized}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center">
                <Clock className="w-4.5 h-4.5 text-green-600" />
              </div>
              <p className="text-sm text-slate-500">Hours Saved</p>
            </div>
            <p className="text-3xl font-bold text-slate-900">{metrics.time_saved_hours}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-4.5 h-4.5 text-amber-600" />
              </div>
              <p className="text-sm text-slate-500">Citation Accuracy</p>
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {Math.round(metrics.citation_accuracy * 100)}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Time comparison bars */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">AI vs Manual Time Comparison</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <TimeBar
            aiMs={metrics.avg_motion_draft_time_ms}
            manualMs={metrics.avg_manual_motion_time_ms}
            label="Motion Drafting (avg)"
          />
          <TimeBar
            aiMs={metrics.avg_categorization_time_ms}
            manualMs={metrics.avg_manual_categorization_time_ms}
            label="Document Categorization (avg)"
          />
        </CardContent>
      </Card>

      {/* Recent activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-2 pr-4 font-medium text-slate-500">Event</th>
                  <th className="text-left py-2 pr-4 font-medium text-slate-500">Case</th>
                  <th className="text-left py-2 pr-4 font-medium text-slate-500">Duration</th>
                  <th className="text-left py-2 font-medium text-slate-500">Date</th>
                </tr>
              </thead>
              <tbody>
                {metrics.recent_events.map((event, i) => (
                  <tr key={event.id || i} className="border-b border-slate-50">
                    <td className="py-2.5 pr-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${EVENT_COLORS[event.event_type] || 'bg-slate-100 text-slate-700'}`}
                      >
                        {EVENT_LABELS[event.event_type] || event.event_type}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 font-mono text-xs">
                      {event.case_id === 'example-001' ? 'Rivera' : event.case_id?.slice(0, 8) || '-'}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600">
                      {event.elapsed_ms ? formatMs(event.elapsed_ms) : '-'}
                    </td>
                    <td className="py-2.5 text-slate-500">
                      {new Date(event.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
