'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useMode } from '@/lib/mode-context';
import { Case } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { CaseOverview } from '@/components/cases/CaseOverview';

export default function CasePage() {
  const params = useParams();
  const id = params.id as string;
  const { isExampleMode } = useMode();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isExampleMode || id === 'example-001') {
      fetch('/examples/case.json')
        .then((r) => r.json())
        .then((data) => {
          setCaseData(data);
          setLoading(false);
        })
        .catch(() => {
          setError('Failed to load example case.');
          setLoading(false);
        });
    } else {
      supabase
        .from('cases')
        .select('*')
        .eq('id', id)
        .single()
        .then(({ data, error: err }) => {
          if (err || !data) {
            setError('Case not found.');
          } else {
            setCaseData(data as Case);
          }
          setLoading(false);
        });
    }
  }, [id, isExampleMode]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="h-32 bg-slate-100 rounded-xl animate-pulse mb-4" />
        <div className="h-96 bg-slate-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (error || !caseData) {
    return (
      <div className="max-w-6xl mx-auto text-center py-20">
        <p className="text-slate-500">{error || 'Case not found.'}</p>
      </div>
    );
  }

  return <CaseOverview caseData={caseData} />;
}
