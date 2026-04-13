'use client';

import Link from 'next/link';
import { useMode } from '@/lib/mode-context';
import { Info } from 'lucide-react';

export function ModeIndicator() {
  const { isExampleMode } = useMode();

  if (!isExampleMode) return null;

  return (
    <div className="bg-blue-600 text-white px-4 py-2 flex items-center justify-center gap-2 text-sm flex-shrink-0">
      <Info className="w-4 h-4 flex-shrink-0" />
      <span>
        You are viewing a demo with sample data. Add your Claude API key in{' '}
        <Link href="/settings" className="underline font-medium hover:text-blue-100">
          Settings
        </Link>{' '}
        to use with real cases.
      </span>
    </div>
  );
}
