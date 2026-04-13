'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useMode } from '@/lib/mode-context';
import { Case, DiscoveryItem } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { FileUploader } from '@/components/discovery/FileUploader';
import { GmailSync } from '@/components/discovery/GmailSync';
import { GapAnalysis } from '@/components/discovery/GapAnalysis';
import { DiscoveryTable } from '@/components/discovery/DiscoveryTable';

export default function DiscoveryPage() {
  const params = useParams();
  const id = params.id as string;
  const { isExampleMode } = useMode();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [items, setItems] = useState<DiscoveryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (isExampleMode || id === 'example-001') {
        const [caseRes, itemsRes] = await Promise.all([
          fetch('/examples/case.json').then((r) => r.json()),
          fetch('/examples/discovery-items.json').then((r) => r.json()),
        ]);
        setCaseData(caseRes);
        setItems(itemsRes);
      } else {
        const [{ data: caseRow }, { data: itemRows }] = await Promise.all([
          supabase.from('cases').select('*').eq('id', id).single(),
          supabase.from('discovery_items').select('*').eq('case_id', id).order('created_at', { ascending: false }),
        ]);
        if (caseRow) setCaseData(caseRow as Case);
        if (itemRows) setItems(itemRows as DiscoveryItem[]);
      }
      setLoading(false);
    };
    loadData();
  }, [id, isExampleMode]);

  const handleItemAdded = (item: DiscoveryItem) => {
    setItems((prev) => [item, ...prev]);
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-4">
        <div className="h-48 bg-slate-100 rounded-xl animate-pulse" />
        <div className="h-64 bg-slate-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Discovery Manager</h1>
        {caseData && (
          <p className="text-slate-500 mt-1">
            {caseData.defendant_name} — Case {caseData.case_number}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FileUploader caseId={id} onItemAdded={handleItemAdded} />
        <GmailSync
          caseId={id}
          caseNumber={caseData?.case_number || ''}
          defendantName={caseData?.defendant_name || ''}
          onItemAdded={handleItemAdded}
        />
      </div>

      {caseData && (
        <GapAnalysis charges={caseData.charges} discoveryItems={items} caseInfo={caseData} />
      )}

      <DiscoveryTable items={items} />
    </div>
  );
}
