'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useMode } from '@/lib/mode-context';
import { Motion, AgentLogEntry, CitationResult } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { MotionPreview } from '@/components/motions/MotionPreview';
import { AgentActivityFeed } from '@/components/motions/AgentActivityFeed';

export default function MotionDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const motionId = params.motionId as string;
  const { isExampleMode } = useMode();
  const [motion, setMotion] = useState<Motion | null>(null);
  const [agentLog, setAgentLog] = useState<AgentLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (isExampleMode || motionId === 'example-motion-001') {
        const [draftData, logData, citationData] = await Promise.all([
          fetch('/examples/motion-draft.json').then((r) => r.json()),
          fetch('/examples/agent-log.json').then((r) => r.json()),
          fetch('/examples/citations.json').then((r) => r.json()),
        ]);
        const exampleMotion: Motion = {
          id: 'example-motion-001',
          case_id: id,
          motion_type: 'pc_1001_36',
          intake_data: {},
          draft_sections: draftData,
          citations: citationData,
          agent_log: logData,
          status: 'draft',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setMotion(exampleMotion);
        setAgentLog(logData);
      } else {
        const { data, error } = await supabase
          .from('motions')
          .select('*')
          .eq('id', motionId)
          .single();
        if (!error && data) {
          setMotion(data as Motion);
          setAgentLog((data as Motion).agent_log || []);
        }
      }
      setLoading(false);
    };
    loadData();
  }, [id, motionId, isExampleMode]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="h-96 bg-slate-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!motion) {
    return (
      <div className="max-w-6xl mx-auto text-center py-20">
        <p className="text-slate-500">Motion not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex gap-6">
        <div className="flex-1 min-w-0">
          <MotionPreview motion={motion} caseId={id} />
        </div>
        <div className="w-80 flex-shrink-0">
          <AgentActivityFeed entries={agentLog} isRunning={false} />
        </div>
      </div>
    </div>
  );
}
