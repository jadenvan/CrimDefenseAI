'use client';

import { useState, useRef } from 'react';
import { useMode } from '@/lib/mode-context';
import { DiscoveryItem } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { toast } from '@/components/ui/use-toast';
import { Upload, Loader2, FileText, X, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileUploaderProps {
  caseId: string;
  onItemAdded: (item: DiscoveryItem) => void;
}

interface FileState {
  file: File;
  status: 'pending' | 'extracting' | 'categorizing' | 'saving' | 'done' | 'error';
  error?: string;
}

export function FileUploader({ caseId, onItemAdded }: FileUploaderProps) {
  const { isExampleMode, apiKey } = useMode();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<FileState[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const extractText = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      const arrayBuffer = await file.arrayBuffer();
      // We'll send the raw bytes; the server will use pdf-parse
      const res = await fetch('/api/extract-text', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) return file.name;
      const data = await res.json();
      return data.text || file.name;
    }

    if (
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.name.endsWith('.docx')
    ) {
      const res = await fetch('/api/extract-text', { method: 'POST', body: formData });
      if (!res.ok) return file.name;
      const data = await res.json();
      return data.text || file.name;
    }

    // For images, just use the filename as context
    return `Image file: ${file.name}`;
  };

  const processFile = async (file: File) => {
    if (isExampleMode) {
      toast({
        title: 'Example mode',
        description: 'Files cannot be uploaded in example mode. Add your API key in Settings.',
      });
      return;
    }

    setFiles((prev) => [...prev, { file, status: 'extracting' }]);

    try {
      // Extract text
      const text = await extractText(file);

      setFiles((prev) =>
        prev.map((f) => (f.file === file ? { ...f, status: 'categorizing' } : f))
      );

      // Categorize
      const catRes = await fetch('/api/ai/categorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, fileName: file.name, apiKey }),
      });
      const catData = await catRes.json();

      setFiles((prev) =>
        prev.map((f) => (f.file === file ? { ...f, status: 'saving' } : f))
      );

      // Upload to Supabase Storage
      const filePath = `${caseId}/${Date.now()}_${file.name}`;
      let fileUrl: string | undefined;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('discovery')
        .upload(filePath, file);

      if (!uploadError && uploadData) {
        const { data: urlData } = supabase.storage.from('discovery').getPublicUrl(filePath);
        fileUrl = urlData.publicUrl;
      }

      // Save to database
      const { data: saved, error: saveError } = await supabase
        .from('discovery_items')
        .insert([
          {
            case_id: caseId,
            file_name: file.name,
            file_url: fileUrl,
            category: catData.category || 'other',
            subcategory: catData.subcategory,
            ai_summary: catData.summary,
            extracted_text: text.slice(0, 10000),
            source: 'upload',
            confidence: catData.confidence,
          },
        ])
        .select()
        .single();

      if (saveError) throw saveError;

      setFiles((prev) =>
        prev.map((f) => (f.file === file ? { ...f, status: 'done' } : f))
      );

      onItemAdded(saved as DiscoveryItem);
    } catch (err: any) {
      setFiles((prev) =>
        prev.map((f) =>
          f.file === file ? { ...f, status: 'error', error: err.message } : f
        )
      );
      toast({ title: 'Error processing file', description: err.message, variant: 'destructive' });
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    droppedFiles.forEach(processFile);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    selected.forEach(processFile);
    e.target.value = '';
  };

  const removeFile = (file: File) => {
    setFiles((prev) => prev.filter((f) => f.file !== file));
  };

  const statusLabel = (s: FileState['status']) => {
    switch (s) {
      case 'extracting': return 'Extracting text...';
      case 'categorizing': return 'Categorizing...';
      case 'saving': return 'Saving...';
      case 'done': return 'Done';
      case 'error': return 'Error';
      default: return '';
    }
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors',
          dragging
            ? 'border-blue-400 bg-blue-50'
            : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
        )}
      >
        <Upload className="w-8 h-8 text-slate-300 mx-auto mb-3" />
        <p className="text-sm font-medium text-slate-700">Drop files here or click to upload</p>
        <p className="text-xs text-slate-400 mt-1">PDF, DOCX, JPG, PNG accepted</p>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          multiple
          accept=".pdf,.docx,.jpg,.jpeg,.png"
          onChange={handleFileInput}
        />
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map(({ file, status, error }) => (
            <div
              key={file.name + file.size}
              className="flex items-center gap-3 bg-white border border-slate-100 rounded-lg px-3 py-2.5"
            >
              <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-700 truncate">{file.name}</p>
                {status !== 'done' && status !== 'pending' && (
                  <p className={cn('text-xs', error ? 'text-red-500' : 'text-slate-400')}>
                    {error || statusLabel(status)}
                  </p>
                )}
              </div>
              {status === 'done' ? (
                <CheckCircle className="w-4 h-4 text-green-500" />
              ) : status === 'error' ? (
                <X className="w-4 h-4 text-red-500" />
              ) : (
                <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
              )}
              {(status === 'done' || status === 'error') && (
                <button onClick={() => removeFile(file)} className="text-slate-300 hover:text-slate-500">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
