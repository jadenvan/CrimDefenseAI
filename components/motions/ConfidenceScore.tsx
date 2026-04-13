import { cn } from '@/lib/utils';

interface ConfidenceScoreProps {
  score: number;
  label?: string;
}

export function ConfidenceScore({ score, label }: ConfidenceScoreProps) {
  const pct = Math.round(score * 100);
  const colorClass =
    score >= 0.9
      ? 'bg-green-100 text-green-800'
      : score >= 0.7
      ? 'bg-amber-100 text-amber-800'
      : 'bg-red-100 text-red-800';

  return (
    <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium', colorClass)}>
      {label && <span className="text-xs opacity-70">{label}</span>}
      {pct}%
    </span>
  );
}
