import { DISCOVERY_CATEGORIES } from '@/lib/case-intelligence';
import { cn } from '@/lib/utils';

interface CategoryBadgeProps {
  category: string;
  className?: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  police_report: 'bg-blue-100 text-blue-800',
  body_camera: 'bg-blue-100 text-blue-800',
  charging_documents: 'bg-blue-100 text-blue-800',
  dispatch_records: 'bg-blue-100 text-blue-800',
  booking_records: 'bg-blue-100 text-blue-800',
  medical_records: 'bg-green-100 text-green-800',
  expert_reports: 'bg-green-100 text-green-800',
  lab_results: 'bg-emerald-100 text-emerald-800',
  phone_records: 'bg-purple-100 text-purple-800',
  surveillance: 'bg-purple-100 text-purple-800',
  financial_records: 'bg-purple-100 text-purple-800',
  witness_statements: 'bg-amber-100 text-amber-800',
  search_warrant: 'bg-orange-100 text-orange-800',
  probation_records: 'bg-orange-100 text-orange-800',
  prior_records: 'bg-slate-100 text-slate-700',
  photos_evidence: 'bg-pink-100 text-pink-800',
  plea_offers: 'bg-cyan-100 text-cyan-800',
  other: 'bg-slate-100 text-slate-600',
};

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const info = DISCOVERY_CATEGORIES[category] || { label: category, icon: 'Folder' };
  const color = CATEGORY_COLORS[category] || 'bg-slate-100 text-slate-600';

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        color,
        className
      )}
    >
      {info.label}
    </span>
  );
}
