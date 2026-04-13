'use client';

import { useState } from 'react';
import { useMode } from '@/lib/mode-context';
import { DiscoveryItem } from '@/lib/types';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Mail, Loader2, Paperclip, Check, X } from 'lucide-react';
import { useSession, signIn } from 'next-auth/react';

interface GmailSyncProps {
  caseId: string;
  caseNumber: string;
  defendantName: string;
  onItemAdded: (item: DiscoveryItem) => void;
}

interface EmailResult {
  id: string;
  subject: string;
  from: string;
  date: string;
  attachments: { id: string; filename: string; mimeType: string; size: number }[];
  selected: boolean;
}

export function GmailSync({ caseId, caseNumber, defendantName, onItemAdded }: GmailSyncProps) {
  const { isExampleMode, apiKey } = useMode();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [emails, setEmails] = useState<EmailResult[]>([]);
  const [importing, setImporting] = useState(false);

  const handleSync = async () => {
    if (isExampleMode) {
      toast({
        title: 'Example mode',
        description: 'Gmail sync is not available in example mode.',
      });
      return;
    }

    if (!session) {
      signIn('google');
      return;
    }

    setLoading(true);
    try {
      const accessToken = (session as any).accessToken;
      const res = await fetch('/api/gmail/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken, caseNumber, defendantName }),
      });
      const data = await res.json();
      const messages = data.messages || [];

      const emailDetails: EmailResult[] = [];
      for (const msg of messages.slice(0, 10)) {
        const detailRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        const detail = await detailRes.json();
        const headers = detail.payload?.headers || [];
        const getHeader = (name: string) =>
          headers.find((h: any) => h.name === name)?.value || '';

        const parts = detail.payload?.parts || [];
        const attachments = parts
          .filter((p: any) => p.filename && p.body?.attachmentId)
          .map((p: any) => ({
            id: p.body.attachmentId,
            filename: p.filename,
            mimeType: p.mimeType,
            size: p.body.size || 0,
          }));

        if (attachments.length > 0) {
          emailDetails.push({
            id: msg.id,
            subject: getHeader('Subject'),
            from: getHeader('From'),
            date: getHeader('Date'),
            attachments,
            selected: false,
          });
        }
      }

      setEmails(emailDetails);
      if (emailDetails.length === 0) {
        toast({ title: 'No emails found', description: 'No emails with attachments match this case.' });
      }
    } catch (err: any) {
      toast({ title: 'Gmail sync failed', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const toggleEmail = (id: string) => {
    setEmails((prev) =>
      prev.map((e) => (e.id === id ? { ...e, selected: !e.selected } : e))
    );
  };

  const handleImport = async () => {
    const selected = emails.filter((e) => e.selected);
    if (selected.length === 0) return;

    setImporting(true);
    const accessToken = (session as any).accessToken;

    for (const email of selected) {
      for (const attachment of email.attachments) {
        try {
          const res = await fetch('/api/gmail/attachments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accessToken, messageId: email.id, attachmentId: attachment.id }),
          });
          const data = await res.json();
          // data.data is base64url encoded
          const catRes = await fetch('/api/ai/categorize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: `Gmail attachment: ${attachment.filename} from ${email.from}`,
              fileName: attachment.filename,
              apiKey,
            }),
          });
          const catData = await catRes.json();

          const newItem: DiscoveryItem = {
            id: `gmail-${email.id}-${attachment.id}`,
            case_id: caseId,
            file_name: attachment.filename,
            category: catData.category || 'other',
            subcategory: catData.subcategory,
            ai_summary: catData.summary,
            source: 'gmail',
            gmail_message_id: email.id,
            confidence: catData.confidence,
            created_at: new Date().toISOString(),
          };
          onItemAdded(newItem);
        } catch (err: any) {
          toast({ title: `Failed to import ${attachment.filename}`, description: err.message, variant: 'destructive' });
        }
      }
    }

    setImporting(false);
    setEmails([]);
    toast({ title: 'Import complete', description: `Imported attachments from ${selected.length} email(s).`, variant: 'success' as any });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-red-500" />
          <h3 className="font-medium text-slate-800">Gmail Sync</h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSync}
          disabled={loading}
          className="text-sm"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Mail className="w-3.5 h-3.5 mr-1.5" />
              Sync Gmail
            </>
          )}
        </Button>
      </div>

      {emails.length === 0 && !loading && (
        <p className="text-xs text-slate-400">
          Find case-related emails with attachments. Requires Gmail connection.
        </p>
      )}

      {emails.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 font-medium">
            Found {emails.length} email(s) with attachments. Select to import:
          </p>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {emails.map((email) => (
              <div
                key={email.id}
                onClick={() => toggleEmail(email.id)}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  email.selected
                    ? 'border-blue-300 bg-blue-50'
                    : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className="flex items-start gap-2">
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      email.selected ? 'bg-blue-600 border-blue-600' : 'border-slate-300'
                    }`}
                  >
                    {email.selected && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{email.subject}</p>
                    <p className="text-xs text-slate-400 truncate">{email.from}</p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {email.attachments.map((att) => (
                        <span
                          key={att.id}
                          className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded"
                        >
                          <Paperclip className="w-2.5 h-2.5" />
                          {att.filename}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Button
            onClick={handleImport}
            disabled={!emails.some((e) => e.selected) || importing}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm"
          >
            {importing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                Importing...
              </>
            ) : (
              `Import Selected (${emails.filter((e) => e.selected).length})`
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
