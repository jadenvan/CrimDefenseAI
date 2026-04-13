'use client';

import { useState } from 'react';
import {
  Upload, Mail, Tags, BarChart3, FileText, ClipboardList, Search, PenTool, ShieldCheck, BookOpen,
} from 'lucide-react';

interface NodeDef {
  id: string;
  label: string;
  sublabel?: string;
  icon: React.ReactNode;
  x: number;
  y: number;
  color: string;
  description: string;
}

interface EdgeDef {
  from: string;
  to: string;
}

const DISCOVERY_NODES: NodeDef[] = [
  {
    id: 'upload',
    label: 'Upload / Gmail',
    sublabel: 'PDF, DOCX, images',
    icon: <Upload className="w-4 h-4" />,
    x: 40,
    y: 60,
    color: 'bg-blue-600',
    description: 'Documents are uploaded directly or synced from Gmail attachments related to the case number and defendant name.',
  },
  {
    id: 'categorizer',
    label: 'AI Categorizer',
    sublabel: 'Claude claude-opus-4-6',
    icon: <Tags className="w-4 h-4" />,
    x: 220,
    y: 60,
    color: 'bg-purple-600',
    description: 'Claude reads each document and assigns a category (police report, lab results, etc.), generates a 2-3 sentence summary, and assigns a confidence score.',
  },
  {
    id: 'inventory',
    label: 'Discovery Inventory',
    sublabel: 'Categorized table',
    icon: <ClipboardList className="w-4 h-4" />,
    x: 400,
    y: 60,
    color: 'bg-slate-600',
    description: 'All categorized documents are stored in a searchable, sortable table. Filter by category, source, or confidence.',
  },
  {
    id: 'gap',
    label: 'Gap Analysis',
    sublabel: 'Charge-based rules',
    icon: <BarChart3 className="w-4 h-4" />,
    x: 580,
    y: 60,
    color: 'bg-amber-600',
    description: 'Based on the charges, the system computes which discovery categories are critical, recommended, or optional — and flags what is missing.',
  },
  {
    id: 'demand',
    label: 'Demand Letter',
    sublabel: 'PC 1054.1 / Brady',
    icon: <FileText className="w-4 h-4" />,
    x: 760,
    y: 60,
    color: 'bg-green-600',
    description: 'A formal discovery demand letter is generated citing Penal Code sections 1054.1 and 1054.5 and Brady v. Maryland, listing each missing item.',
  },
];

const MOTION_NODES: NodeDef[] = [
  {
    id: 'intake',
    label: 'Intake Form',
    sublabel: 'Motion-specific fields',
    icon: <ClipboardList className="w-4 h-4" />,
    x: 40,
    y: 60,
    color: 'bg-blue-600',
    description: 'A dynamic intake form collects all information needed for the specific motion type — diagnosis, procedural history, defendant background, etc.',
  },
  {
    id: 'fact_org',
    label: 'Fact Organizer',
    sublabel: 'Agent 1',
    icon: <Tags className="w-4 h-4" />,
    x: 175,
    y: 60,
    color: 'bg-indigo-600',
    description: 'Organizes intake data into four structured categories: procedural history, factual background, defendant background, and legal elements.',
  },
  {
    id: 'research',
    label: 'Research Agent',
    sublabel: 'Agent 2',
    icon: <Search className="w-4 h-4" />,
    x: 310,
    y: 60,
    color: 'bg-purple-600',
    description: 'Identifies the governing statute, its elements, and supporting case law. Uses known landmark cases and flags confidence level for each citation.',
  },
  {
    id: 'drafter',
    label: 'Drafting Agent',
    sublabel: 'Agent 3',
    icon: <PenTool className="w-4 h-4" />,
    x: 445,
    y: 60,
    color: 'bg-violet-600',
    description: 'Drafts the complete motion in six sections: Notice, Introduction, Background, Legal Argument, Conclusion, and Declaration of Counsel.',
  },
  {
    id: 'verifier',
    label: 'Citation Verifier',
    sublabel: 'Agent 4',
    icon: <ShieldCheck className="w-4 h-4" />,
    x: 580,
    y: 60,
    color: 'bg-amber-600',
    description: 'Extracts every case citation from the draft and verifies it against CourtListener, flagging citations that cannot be confirmed.',
  },
  {
    id: 'final',
    label: 'Final Draft + DOCX',
    sublabel: 'Ready to file',
    icon: <BookOpen className="w-4 h-4" />,
    x: 715,
    y: 60,
    color: 'bg-green-600',
    description: 'The finished motion is displayed with citations annotated by verification status. Download as a properly formatted DOCX for filing.',
  },
];

const DISCOVERY_EDGES: EdgeDef[] = [
  { from: 'upload', to: 'categorizer' },
  { from: 'categorizer', to: 'inventory' },
  { from: 'inventory', to: 'gap' },
  { from: 'gap', to: 'demand' },
];

const MOTION_EDGES: EdgeDef[] = [
  { from: 'intake', to: 'fact_org' },
  { from: 'fact_org', to: 'research' },
  { from: 'research', to: 'drafter' },
  { from: 'drafter', to: 'verifier' },
  { from: 'verifier', to: 'final' },
];

function PipelineRow({
  title,
  nodes,
  edges,
  completedNodes,
}: {
  title: string;
  nodes: NodeDef[];
  edges: EdgeDef[];
  completedNodes: string[];
}) {
  const [tooltip, setTooltip] = useState<NodeDef | null>(null);

  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const rowWidth = 860;
  const nodeW = 130;
  const nodeH = 70;
  const svgH = 120;

  return (
    <div className="space-y-2">
      <h3 className="font-semibold text-slate-700 text-sm">{title}</h3>
      <div className="relative bg-white border border-slate-200 rounded-xl p-6 overflow-x-auto">
        <div className="flex items-center gap-0 min-w-max">
          {nodes.map((node, i) => (
            <div key={node.id} className="flex items-center">
              <div
                className={`relative flex flex-col items-center cursor-pointer group`}
                onMouseEnter={() => setTooltip(node)}
                onMouseLeave={() => setTooltip(null)}
              >
                <div
                  className={`w-28 rounded-xl p-3 flex flex-col items-center gap-1.5 transition-transform group-hover:scale-105 ${
                    completedNodes.includes(node.id)
                      ? 'bg-green-600 text-white'
                      : node.color + ' text-white'
                  }`}
                >
                  {node.icon}
                  <p className="text-xs font-semibold text-center leading-tight">{node.label}</p>
                  {node.sublabel && (
                    <p className="text-xs opacity-75 text-center leading-tight">{node.sublabel}</p>
                  )}
                </div>
              </div>
              {i < nodes.length - 1 && (
                <div className="flex items-center px-2">
                  <div className="w-6 h-0.5 bg-slate-300 relative">
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[4px] border-b-[4px] border-l-[6px] border-t-transparent border-b-transparent border-l-slate-300" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Tooltip */}
        {tooltip && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 bg-slate-900 text-white text-xs rounded-xl p-4 shadow-xl z-20 pointer-events-none">
            <p className="font-semibold mb-1">{tooltip.label}</p>
            <p className="text-slate-300 leading-relaxed">{tooltip.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface AgentGraphProps {
  completedNodes: string[];
}

export function AgentGraph({ completedNodes }: AgentGraphProps) {
  return (
    <div className="space-y-6">
      <PipelineRow
        title="Discovery Pipeline"
        nodes={DISCOVERY_NODES}
        edges={DISCOVERY_EDGES}
        completedNodes={completedNodes}
      />
      <PipelineRow
        title="Motion Drafting Pipeline"
        nodes={MOTION_NODES}
        edges={MOTION_EDGES}
        completedNodes={completedNodes}
      />
      <p className="text-xs text-slate-400 text-center">
        Hover over any node for a description. Green nodes indicate completed steps.
      </p>
    </div>
  );
}
