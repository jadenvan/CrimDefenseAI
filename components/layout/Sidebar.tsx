'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Scale,
  LayoutDashboard,
  GitBranch,
  Settings,
  FileText,
  BookOpen,
  BarChart3,
  FlaskConical,
  Plug,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  exact?: boolean;
}

const mainNav: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, exact: true },
  { href: '/metrics', label: 'Metrics', icon: <BarChart3 className="w-4 h-4" />, exact: true },
  { href: '/how-it-works', label: 'How It Works', icon: <GitBranch className="w-4 h-4" />, exact: true },
  { href: '/prompts', label: 'Prompt Lab', icon: <FlaskConical className="w-4 h-4" />, exact: true },
  { href: '/mcp', label: 'MCP Integration', icon: <Plug className="w-4 h-4" />, exact: true },
  { href: '/settings', label: 'Settings', icon: <Settings className="w-4 h-4" />, exact: true },
];

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
        active
          ? 'bg-blue-600 text-white'
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      )}
    >
      {item.icon}
      {item.label}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();

  // Extract case ID from the pathname for case-specific nav
  const caseMatch = pathname.match(/^\/case\/([^/]+)/);
  const caseId = caseMatch ? caseMatch[1] : null;

  const isActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  };

  const caseNav: NavItem[] = caseId
    ? [
        {
          href: `/case/${caseId}/discovery`,
          label: 'Discovery',
          icon: <FileText className="w-4 h-4" />,
        },
        {
          href: `/case/${caseId}/motion`,
          label: 'Motions',
          icon: <BookOpen className="w-4 h-4" />,
        },
      ]
    : [];

  return (
    <aside className="w-56 bg-slate-900 flex flex-col h-screen flex-shrink-0">
      {/* Logo */}
      <div className="px-4 py-5 flex items-center gap-2.5">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <Scale className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-white text-sm leading-tight">CrimDefense AI</span>
      </div>

      <div className="px-3 flex-1 overflow-y-auto">
        {/* Main nav */}
        <nav className="space-y-1">
          {mainNav.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(item)} />
          ))}
        </nav>

        {/* Case-specific nav */}
        {caseId && (
          <div className="mt-6">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">
              Current Case
            </p>
            <nav className="space-y-1">
              {caseNav.map((item) => (
                <NavLink key={item.href} item={item} active={isActive(item)} />
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-slate-800 space-y-1">
        <p className="text-xs text-slate-500 text-center font-medium">Built by Jaden Van</p>
        <p className="text-xs text-slate-600 text-center">Powered by Claude</p>
      </div>
    </aside>
  );
}
