'use client';

import { useState } from 'react';
import { Case } from '@/lib/types';
import { useMode } from '@/lib/mode-context';
import { supabase } from '@/lib/supabase';
import { toast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { X } from 'lucide-react';

interface CreateCaseModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (newCase: Case) => void;
}

const COMMON_CHARGES = [
  'PC 187', 'PC 211', 'PC 245', 'PC 459', 'PC 664/187',
  'PC 11358', 'HS 11359', 'VC 23152', 'PC 484', 'PC 496',
  'PC 422', 'PC 273.5', 'PC 23110', 'PC 4573',
];

export function CreateCaseModal({ open, onClose, onCreated }: CreateCaseModalProps) {
  const { isExampleMode } = useMode();
  const [loading, setLoading] = useState(false);
  const [charges, setCharges] = useState<string[]>([]);
  const [chargeInput, setChargeInput] = useState('');

  const [form, setForm] = useState({
    defendant_name: '',
    case_number: '',
    county: '',
    courthouse: '',
    department: '',
    notes: '',
  });

  const addCharge = (charge: string) => {
    const trimmed = charge.trim().toUpperCase();
    if (trimmed && !charges.includes(trimmed)) {
      setCharges((prev) => [...prev, trimmed]);
    }
    setChargeInput('');
  };

  const removeCharge = (charge: string) => {
    setCharges((prev) => prev.filter((c) => c !== charge));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.defendant_name.trim()) {
      toast({ title: 'Defendant name is required.', variant: 'destructive' });
      return;
    }

    if (isExampleMode) {
      toast({
        title: 'Example mode',
        description: 'Switch to live mode in Settings to create real cases.',
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('cases')
        .insert([{ ...form, charges }])
        .select()
        .single();

      if (error) throw error;
      onCreated(data as Case);
      toast({ title: 'Case created successfully.', variant: 'success' as any });
      setForm({ defendant_name: '', case_number: '', county: '', courthouse: '', department: '', notes: '' });
      setCharges([]);
    } catch (err: any) {
      toast({ title: 'Error creating case', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Case</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="defendant_name">
              Defendant Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="defendant_name"
              placeholder="e.g. John Smith"
              value={form.defendant_name}
              onChange={(e) => setForm((f) => ({ ...f, defendant_name: e.target.value }))}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="case_number">Case Number</Label>
            <Input
              id="case_number"
              placeholder="e.g. 24LACF00123"
              value={form.case_number}
              onChange={(e) => setForm((f) => ({ ...f, case_number: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Charges</Label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {charges.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                >
                  {c}
                  <button
                    type="button"
                    onClick={() => removeCharge(c)}
                    className="hover:text-blue-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Type a charge code and press Enter"
                value={chargeInput}
                onChange={(e) => setChargeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCharge(chargeInput);
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addCharge(chargeInput)}
                disabled={!chargeInput.trim()}
              >
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {COMMON_CHARGES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => addCharge(c)}
                  disabled={charges.includes(c)}
                  className="text-xs px-2 py-0.5 rounded border border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600 disabled:opacity-40 disabled:cursor-default"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="county">County</Label>
            <Input
              id="county"
              placeholder="e.g. Los Angeles"
              value={form.county}
              onChange={(e) => setForm((f) => ({ ...f, county: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="courthouse">Courthouse</Label>
              <Input
                id="courthouse"
                placeholder="e.g. Van Nuys West"
                value={form.courthouse}
                onChange={(e) => setForm((f) => ({ ...f, courthouse: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                placeholder="e.g. 112"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Any notes about the case..."
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
              {loading ? 'Creating...' : 'Create Case'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
