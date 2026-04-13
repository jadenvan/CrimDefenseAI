'use client';

import { useEffect, useState } from 'react';
import { useMode } from '@/lib/mode-context';
import { Case } from '@/lib/types';
import { CaseCard } from '@/components/cases/CaseCard';
import { CreateCaseModal } from '@/components/cases/CreateCaseModal';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Plus, Scale } from 'lucide-react';

export default function DashboardPage() {
  const { isExampleMode } = useMode();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    if (isExampleMode) {
      fetch('/examples/case.json')
        .then((r) => r.json())
        .then((data) => {
          setCases([data]);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    } else {
      supabase
        .from('cases')
        .select('*')
        .order('created_at', { ascending: false })
        .then(({ data, error }) => {
          if (!error && data) setCases(data as Case[]);
          setLoading(false);
        });
    }
  }, [isExampleMode]);

  const handleCaseCreated = (newCase: Case) => {
    setCases((prev) => [newCase, ...prev]);
    setShowCreate(false);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Your Cases</h1>
          <p className="text-slate-500 mt-1">
            Manage discovery, draft motions, and track case progress.
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          New Case
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : cases.length === 0 ? (
        <div className="text-center py-20">
          <Scale className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-600">No cases yet</h2>
          <p className="text-slate-400 mt-1 mb-6">
            Create your first case to start managing discovery and drafting motions.
          </p>
          <Button onClick={() => setShowCreate(true)} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="w-4 h-4 mr-2" />
            Create First Case
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cases.map((c) => (
            <CaseCard key={c.id} caseData={c} />
          ))}
        </div>
      )}

      <CreateCaseModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={handleCaseCreated}
      />
    </div>
  );
}
