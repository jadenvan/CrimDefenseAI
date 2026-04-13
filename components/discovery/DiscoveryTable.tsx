'use client';

import { useState } from 'react';
import { DiscoveryItem } from '@/lib/types';
import { CategoryBadge } from './CategoryBadge';
import { DISCOVERY_CATEGORIES } from '@/lib/case-intelligence';
import { Upload, Mail, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DiscoveryTableProps {
  items: DiscoveryItem[];
}

type SortField = 'file_name' | 'category' | 'confidence' | 'created_at';
type SortDir = 'asc' | 'desc';

export function DiscoveryTable({ items }: DiscoveryTableProps) {
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [filterCategory, setFilterCategory] = useState('');

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const filtered = items.filter((item) =>
    filterCategory ? item.category === filterCategory : true
  );

  const sorted = [...filtered].sort((a, b) => {
    let valA: any = a[sortField];
    let valB: any = b[sortField];
    if (sortField === 'confidence') {
      valA = a.confidence ?? 0;
      valB = b.confidence ?? 0;
    }
    if (valA < valB) return sortDir === 'asc' ? -1 : 1;
    if (valA > valB) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <span className="w-4" />;
    return sortDir === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5" />
    );
  };

  const categories = [...new Set(items.map((i) => i.category))];

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="font-semibold text-slate-800">
          Discovery Items ({items.length})
        </h2>
        <div className="flex items-center gap-2">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="text-sm border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {DISCOVERY_CATEGORIES[cat]?.label || cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="py-12 text-center text-slate-400 text-sm">
          No discovery items yet. Upload files or sync Gmail to get started.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th
                  className="text-left px-5 py-3 font-medium text-slate-500 cursor-pointer select-none"
                  onClick={() => toggleSort('file_name')}
                >
                  <span className="flex items-center gap-1">
                    File Name
                    <SortIcon field="file_name" />
                  </span>
                </th>
                <th
                  className="text-left px-4 py-3 font-medium text-slate-500 cursor-pointer select-none"
                  onClick={() => toggleSort('category')}
                >
                  <span className="flex items-center gap-1">
                    Category
                    <SortIcon field="category" />
                  </span>
                </th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Summary</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Source</th>
                <th
                  className="text-left px-4 py-3 font-medium text-slate-500 cursor-pointer select-none"
                  onClick={() => toggleSort('confidence')}
                >
                  <span className="flex items-center gap-1">
                    Confidence
                    <SortIcon field="confidence" />
                  </span>
                </th>
                <th
                  className="text-left px-4 py-3 font-medium text-slate-500 cursor-pointer select-none"
                  onClick={() => toggleSort('created_at')}
                >
                  <span className="flex items-center gap-1">
                    Date
                    <SortIcon field="created_at" />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sorted.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="font-medium text-slate-800 truncate max-w-[200px] block">
                      {item.file_name}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <CategoryBadge category={item.category} />
                    {item.subcategory && (
                      <div className="text-xs text-slate-400 mt-0.5">{item.subcategory}</div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 max-w-xs">
                    <p className="text-slate-500 text-xs line-clamp-2">
                      {item.ai_summary || 'No summary available.'}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full',
                        item.source === 'upload'
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-red-50 text-red-600'
                      )}
                    >
                      {item.source === 'upload' ? (
                        <Upload className="w-3 h-3" />
                      ) : (
                        <Mail className="w-3 h-3" />
                      )}
                      {item.source === 'upload' ? 'Upload' : 'Gmail'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {item.confidence !== undefined ? (
                      <span
                        className={cn(
                          'text-xs font-medium',
                          item.confidence >= 0.9
                            ? 'text-green-600'
                            : item.confidence >= 0.7
                            ? 'text-amber-600'
                            : 'text-red-600'
                        )}
                      >
                        {Math.round(item.confidence * 100)}%
                      </span>
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-400">
                    {new Date(item.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
