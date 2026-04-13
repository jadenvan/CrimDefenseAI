import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  FolderSearch,
  Search,
  FileText,
  Mail,
  ArrowRight,
} from 'lucide-react';

const TOOLS = [
  {
    name: 'categorize_discovery',
    title: 'Categorize Discovery',
    description: 'Categorize a criminal discovery document into one of 18 standard categories. Returns the category, subcategory, a brief summary, and confidence score.',
    icon: <FolderSearch className="w-5 h-5 text-purple-600" />,
    iconBg: 'bg-purple-100',
    input: '{ text: string, case_charges: string[] }',
    output: '{ category, subcategory, summary, confidence }',
  },
  {
    name: 'run_gap_analysis',
    title: 'Gap Analysis',
    description: 'Compare received discovery categories against legal requirements for the given charges. Identifies critical and recommended missing items with a coverage percentage.',
    icon: <Search className="w-5 h-5 text-amber-600" />,
    iconBg: 'bg-amber-100',
    input: '{ charges: string[], received_categories: string[] }',
    output: '{ missing_critical, missing_recommended, coverage_percentage }',
  },
  {
    name: 'draft_motion',
    title: 'Draft Motion',
    description: 'Run the full 4-agent pipeline (Fact Organizer, Research Agent, Drafting Agent, Citation Verifier) to produce a complete court motion with citations and processing log.',
    icon: <FileText className="w-5 h-5 text-blue-600" />,
    iconBg: 'bg-blue-100',
    input: '{ motion_type: string, intake_data: object }',
    output: '{ draft, citations, agent_log }',
  },
  {
    name: 'generate_demand_letter',
    title: 'Demand Letter',
    description: 'Generate a formal discovery demand letter to the District Attorney citing PC 1054.1/1054.5 and Brady v. Maryland for missing evidence categories.',
    icon: <Mail className="w-5 h-5 text-green-600" />,
    iconBg: 'bg-green-100',
    input: '{ case_number, defendant_name, da_name, missing_items }',
    output: '{ letter_text }',
  },
];

const CONFIG_SNIPPET = `{
  "mcpServers": {
    "crimdefense": {
      "command": "npx",
      "args": ["ts-node", "mcp-server/index.ts"],
      "env": {
        "ANTHROPIC_API_KEY": "your-key-here"
      }
    }
  }
}`;

export default function McpPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">MCP Integration</h1>
        <p className="text-slate-500 mt-1">
          Connect CrimDefense AI tools to any MCP-compatible client.
        </p>
      </div>

      {/* What is MCP */}
      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold text-slate-800 mb-2">What is MCP?</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            The Model Context Protocol (MCP) is an open standard that lets AI assistants connect to
            external tools and data sources. CrimDefense AI exposes its Discovery Manager and Motion
            Drafter as MCP tools, so any compatible client (Claude Desktop, Cursor, Windsurf, or
            custom agents) can categorize discovery documents, run gap analyses, draft motions, and
            generate demand letters directly from the AI conversation.
          </p>
        </CardContent>
      </Card>

      {/* Available tools */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Available Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TOOLS.map((tool) => (
            <Card key={tool.name}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 ${tool.iconBg} rounded-lg flex items-center justify-center`}>
                    {tool.icon}
                  </div>
                  <div>
                    <CardTitle className="text-sm">{tool.title}</CardTitle>
                    <code className="text-[11px] text-slate-400">{tool.name}</code>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-slate-600">{tool.description}</p>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] font-mono">Input</Badge>
                    <code className="text-[11px] text-slate-500">{tool.input}</code>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="success" className="text-[10px] font-mono">Output</Badge>
                    <code className="text-[11px] text-slate-500">{tool.output}</code>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Tool flow */}
      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Tool Pipeline</h2>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {[
              { label: 'Categorize', color: 'bg-purple-100 text-purple-800' },
              { label: 'Gap Analysis', color: 'bg-amber-100 text-amber-800' },
              { label: 'Demand Letter', color: 'bg-green-100 text-green-800' },
            ].map((step, i) => (
              <div key={step.label} className="flex items-center gap-2">
                <span className={`px-3 py-1.5 rounded-lg text-sm font-medium ${step.color}`}>
                  {step.label}
                </span>
                {i < 2 && <ArrowRight className="w-4 h-4 text-slate-300" />}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-2 flex-wrap mt-4">
            {[
              { label: 'Fact Organizer', color: 'bg-blue-100 text-blue-800' },
              { label: 'Research Agent', color: 'bg-blue-100 text-blue-800' },
              { label: 'Drafting Agent', color: 'bg-blue-100 text-blue-800' },
              { label: 'Citation Verifier', color: 'bg-blue-100 text-blue-800' },
            ].map((step, i) => (
              <div key={step.label} className="flex items-center gap-2">
                <span className={`px-3 py-1.5 rounded-lg text-sm font-medium ${step.color}`}>
                  {step.label}
                </span>
                {i < 3 && <ArrowRight className="w-4 h-4 text-slate-300" />}
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400 text-center mt-3">
            Discovery pipeline (top) and motion drafting pipeline (bottom)
          </p>
        </CardContent>
      </Card>

      {/* Setup instructions */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="font-semibold text-slate-800">Connect to Claude Desktop</h2>
          <p className="text-sm text-slate-600">
            Add this to your Claude Desktop config file
            (<code className="text-xs bg-slate-100 px-1 py-0.5 rounded">~/Library/Application Support/Claude/claude_desktop_config.json</code>):
          </p>
          <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg text-sm font-mono overflow-x-auto leading-relaxed">
            {CONFIG_SNIPPET}
          </pre>
          <p className="text-xs text-slate-500">
            Replace <code className="bg-slate-100 px-1 py-0.5 rounded">your-key-here</code> with
            your Anthropic API key. Restart Claude Desktop after saving.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
