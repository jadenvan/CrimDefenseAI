'use client';

import { useState, useEffect } from 'react';
import {
  DEFAULT_PROMPTS,
  getPrompt,
  getPromptHistory,
  savePrompt,
  resetPrompt,
  PromptTemplate,
} from '@/lib/prompts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import {
  Brain,
  Search,
  FileText,
  FolderSearch,
  Mail,
  RotateCcw,
  Save,
  ChevronDown,
  ChevronRight,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const PROMPT_ICONS: Record<string, React.ReactNode> = {
  fact_organizer: <Brain className="w-4 h-4" />,
  research_agent: <Search className="w-4 h-4" />,
  drafting_agent: <FileText className="w-4 h-4" />,
  discovery_categorizer: <FolderSearch className="w-4 h-4" />,
  demand_letter: <Mail className="w-4 h-4" />,
};

export default function PromptsPage() {
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_PROMPTS[0].id);
  const [currentPrompt, setCurrentPrompt] = useState<PromptTemplate>(DEFAULT_PROMPTS[0]);
  const [editedTemplate, setEditedTemplate] = useState(DEFAULT_PROMPTS[0].template);
  const [history, setHistory] = useState<PromptTemplate[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [previewVersion, setPreviewVersion] = useState<PromptTemplate | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const prompt = getPrompt(selectedId);
    setCurrentPrompt(prompt);
    setEditedTemplate(prompt.template);
    setHistory(getPromptHistory(selectedId));
    setHasChanges(false);
    setHistoryOpen(false);
    setPreviewVersion(null);
  }, [selectedId]);

  const handleSave = () => {
    const updated = savePrompt(selectedId, editedTemplate);
    setCurrentPrompt(updated);
    setHistory(getPromptHistory(selectedId));
    setHasChanges(false);
    toast({ title: 'Prompt saved', description: `Version ${updated.version} saved.`, variant: 'success' as any });
  };

  const handleReset = () => {
    resetPrompt(selectedId);
    const defaultPrompt = DEFAULT_PROMPTS.find((p) => p.id === selectedId)!;
    setCurrentPrompt(defaultPrompt);
    setEditedTemplate(defaultPrompt.template);
    setHistory(getPromptHistory(selectedId));
    setHasChanges(false);
    setResetDialogOpen(false);
    toast({ title: 'Prompt reset', description: 'Reverted to default template.' });
  };

  const handleTemplateChange = (value: string) => {
    setEditedTemplate(value);
    setHasChanges(value !== currentPrompt.template);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Prompt Lab</h1>
        <p className="text-slate-500 mt-1">
          View, edit, and version the system prompts that power each AI agent.
        </p>
      </div>

      <div className="flex gap-6">
        {/* Left sidebar — prompt list */}
        <div className="w-72 flex-shrink-0 space-y-2">
          {DEFAULT_PROMPTS.map((p) => {
            const current = selectedId === p.id ? currentPrompt : getPrompt(p.id);
            return (
              <Card
                key={p.id}
                className={cn(
                  'cursor-pointer transition-colors',
                  selectedId === p.id
                    ? 'border-blue-500 ring-1 ring-blue-500'
                    : 'hover:border-slate-300'
                )}
                onClick={() => setSelectedId(p.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-2.5 mb-1">
                    <div className="w-7 h-7 bg-slate-100 rounded-md flex items-center justify-center flex-shrink-0">
                      {PROMPT_ICONS[p.id]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-slate-800 truncate">{p.name}</p>
                    </div>
                    <Badge variant="secondary" className="text-[10px] px-1.5">
                      v{current.version}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 ml-[38px]">{p.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Right content — editor */}
        <div className="flex-1 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{currentPrompt.name}</CardTitle>
                  <CardDescription>{currentPrompt.description}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">v{currentPrompt.version}</Badge>
                  {hasChanges && <Badge variant="warning">Unsaved</Badge>}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={editedTemplate}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="font-mono text-sm min-h-[400px] leading-relaxed"
              />

              {/* Variable badges */}
              {currentPrompt.variables.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-slate-500 font-medium">Variables:</span>
                  {currentPrompt.variables.map((v) => (
                    <Badge key={v} variant="outline" className="font-mono text-xs">
                      {`{{${v}}}`}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setResetDialogOpen(true)}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Reset to Default
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={!hasChanges}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Save className="w-3.5 h-3.5 mr-1.5" />
                  Save (v{currentPrompt.version + 1})
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Version history */}
          <Card>
            <CardContent className="p-4">
              <button
                onClick={() => setHistoryOpen(!historyOpen)}
                className="flex items-center gap-2 w-full text-left"
              >
                {historyOpen ? (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-500" />
                )}
                <span className="font-medium text-sm text-slate-700">
                  Version History ({history.length} version{history.length !== 1 ? 's' : ''})
                </span>
              </button>

              {historyOpen && (
                <div className="mt-3 space-y-2">
                  {history.map((version, i) => (
                    <div
                      key={`${version.id}-v${version.version}`}
                      className={cn(
                        'flex items-center justify-between p-3 rounded-lg border text-sm',
                        previewVersion?.version === version.version
                          ? 'border-blue-300 bg-blue-50'
                          : 'border-slate-100 hover:bg-slate-50'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-medium text-slate-700">v{version.version}</span>
                        <span className="text-slate-400 text-xs">
                          {new Date(version.updated_at).toLocaleDateString()}
                        </span>
                        {i === 0 && (
                          <Badge variant="secondary" className="text-[10px]">
                            Default
                          </Badge>
                        )}
                        {i === history.length - 1 && i > 0 && (
                          <Badge variant="success" className="text-[10px]">
                            Current
                          </Badge>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setPreviewVersion(
                            previewVersion?.version === version.version ? null : version
                          )
                        }
                      >
                        {previewVersion?.version === version.version ? 'Hide' : 'Preview'}
                      </Button>
                    </div>
                  ))}

                  {previewVersion && (
                    <div className="mt-3 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                      <p className="text-xs font-medium text-slate-500 mb-2">
                        Preview — v{previewVersion.version}
                      </p>
                      <pre className="text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                        {previewVersion.template}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Reset confirmation dialog */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset to Default?</DialogTitle>
            <DialogDescription>
              This will revert the "{currentPrompt.name}" prompt to its default template and
              clear all version history. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleReset}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
