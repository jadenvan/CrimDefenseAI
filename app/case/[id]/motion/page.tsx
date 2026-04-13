'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useMode } from '@/lib/mode-context';
import { Case, Motion } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { MotionTypeSelector } from '@/components/motions/MotionTypeSelector';
import { IntakeForm } from '@/components/motions/IntakeForm';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function MotionPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { isExampleMode } = useMode();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isExampleMode || id === 'example-001') {
      fetch('/examples/case.json')
        .then((r) => r.json())
        .then((data) => {
          setCaseData(data);
          setLoading(false);
        });
    } else {
      supabase
        .from('cases')
        .select('*')
        .eq('id', id)
        .single()
        .then(({ data }) => {
          if (data) setCaseData(data as Case);
          setLoading(false);
        });
    }
  }, [id, isExampleMode]);

  const handleMotionCreated = (motionId: string) => {
    router.push(`/case/${id}/motion/${motionId}`);
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="h-64 bg-slate-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Draft a Motion</h1>
        {caseData && (
          <p className="text-slate-500 mt-1">
            {caseData.defendant_name} — Case {caseData.case_number}
          </p>
        )}
      </div>

      {!selectedType ? (
        <MotionTypeSelector onSelect={setSelectedType} />
      ) : (
        <div>
          <Button
            variant="ghost"
            onClick={() => setSelectedType(null)}
            className="mb-4 text-slate-600"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Motion Types
          </Button>
          {caseData && (
            <IntakeForm
              motionType={selectedType}
              caseData={caseData}
              onMotionCreated={handleMotionCreated}
            />
          )}
        </div>
      )}
    </div>
  );
}
