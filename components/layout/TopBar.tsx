'use client';

import { usePathname } from 'next/navigation';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/how-it-works': 'How It Works',
  '/settings': 'Settings',
};

export function TopBar() {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] || '';

  if (!title) return null;

  return (
    <div className="h-12 border-b border-slate-200 bg-white px-6 flex items-center">
      <h1 className="font-semibold text-slate-800 text-sm">{title}</h1>
    </div>
  );
}
