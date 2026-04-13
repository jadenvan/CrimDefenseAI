'use client';

import { useState } from 'react';
import { Case } from '@/lib/types';
import { useMode } from '@/lib/mode-context';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';
import { AgentActivityFeed } from './AgentActivityFeed';
import { AgentLogEntry } from '@/lib/types';
import { Loader2, Sparkles } from 'lucide-react';

interface IntakeFormProps {
  motionType: string;
  caseData: Case;
  onMotionCreated: (motionId: string) => void;
}

const MOTION_TITLES: Record<string, string> = {
  pc_1001_36: 'Mental Health Diversion (PC 1001.36)',
  humphrey: 'Bail Reduction (In re Humphrey)',
  pc_995: 'Motion to Dismiss (PC 995)',
  pc_1050: 'Motion to Continue (PC 1050)',
  marsden: 'Marsden Motion (Substitute Counsel)',
  pitchess: 'Pitchess Motion',
};

type FieldDef = {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'date' | 'time';
  placeholder?: string;
  required?: boolean;
};

function getFields(motionType: string, caseData: Case): FieldDef[] {
  const common: FieldDef[] = [
    { id: 'defendant_name', label: 'Defendant Name', type: 'text', required: true },
    { id: 'case_number', label: 'Case Number', type: 'text', required: true },
    { id: 'hearing_date', label: 'Hearing Date', type: 'date', required: true },
    { id: 'hearing_time', label: 'Hearing Time', type: 'time' },
    { id: 'department', label: 'Department/Courtroom', type: 'text' },
    { id: 'dda_name', label: 'Deputy District Attorney Name', type: 'text' },
  ];

  switch (motionType) {
    case 'pc_1001_36':
      return [
        ...common,
        { id: 'diagnosis', label: 'Mental Health Diagnosis (with DSM code)', type: 'text', required: true, placeholder: 'e.g. Adjustment Disorder with Depressed Mood, 309.0 (F43.21)' },
        { id: 'diagnosing_doctor', label: 'Diagnosing Clinician Name', type: 'text', required: true },
        { id: 'doctor_credentials', label: 'Clinician Credentials', type: 'text', placeholder: 'e.g. M.D., Board Certified Psychiatrist' },
        { id: 'eval_date', label: 'Evaluation Date', type: 'date' },
        { id: 'how_disorder_contributed', label: 'How Disorder Contributed to Offense', type: 'textarea', required: true, placeholder: 'Explain the nexus between the mental health diagnosis and the alleged conduct.' },
        { id: 'life_stressors', label: 'Life Stressors / Precipitating Factors', type: 'textarea', placeholder: 'Recent traumas, losses, financial hardship, etc.' },
        { id: 'proposed_treatment', label: 'Proposed Treatment Plan', type: 'textarea', required: true, placeholder: 'Individual therapy, medication, inpatient/outpatient, etc.' },
        { id: 'treatment_provider', label: 'Treatment Provider / Program', type: 'text', required: true },
        { id: 'criminal_history', label: 'Criminal History Summary', type: 'textarea', placeholder: 'Prior convictions, pending cases, probation status, etc.' },
        { id: 'family_situation', label: 'Family / Community Ties', type: 'textarea' },
        { id: 'employment', label: 'Employment / Education', type: 'textarea' },
        { id: 'exhibits', label: 'Attached Exhibits (one per line)', type: 'textarea', placeholder: 'Exhibit A — Psychiatric Evaluation\nExhibit B — Program Enrollment Proof' },
        { id: 'dda_email', label: 'DDA Email Address', type: 'text' },
      ];

    case 'humphrey':
      return [
        ...common,
        { id: 'current_bail', label: 'Current Bail Amount', type: 'text', required: true, placeholder: 'e.g. $250,000' },
        { id: 'requested_bail', label: 'Requested Bail / OR', type: 'text', placeholder: 'e.g. $25,000 or OR release' },
        { id: 'income', label: 'Monthly Income / Financial Resources', type: 'textarea', required: true },
        { id: 'assets', label: 'Assets', type: 'textarea' },
        { id: 'debts', label: 'Debts / Obligations', type: 'textarea' },
        { id: 'residence', label: 'Residence Stability', type: 'textarea', placeholder: 'Years at current address, homeowner vs. renter, etc.' },
        { id: 'employment', label: 'Employment', type: 'textarea' },
        { id: 'family_ties', label: 'Family / Community Ties', type: 'textarea' },
        { id: 'public_safety', label: 'Public Safety Factors (explain why defendant poses minimal risk)', type: 'textarea', required: true },
        { id: 'flight_risk', label: 'Flight Risk Factors (explain why defendant will appear)', type: 'textarea' },
      ];

    case 'pc_995':
      return [
        ...common,
        { id: 'preliminary_hearing_date', label: 'Preliminary Hearing Date', type: 'date', required: true },
        { id: 'committing_magistrate', label: 'Committing Magistrate', type: 'text' },
        { id: 'charges_at_issue', label: 'Charges Being Challenged', type: 'textarea', required: true, placeholder: 'List the specific counts and code sections.' },
        { id: 'insufficiency_argument', label: 'Insufficiency of Evidence Argument', type: 'textarea', required: true, placeholder: 'What element was not supported by competent evidence at the preliminary hearing?' },
        { id: 'illegal_search', label: 'Illegal Search/Seizure Issues (if any)', type: 'textarea' },
        { id: 'hearsay_issues', label: 'Hearsay or Incompetent Evidence Issues', type: 'textarea' },
      ];

    case 'pc_1050':
      return [
        ...common,
        { id: 'current_trial_date', label: 'Current Trial Date', type: 'date', required: true },
        { id: 'requested_new_date', label: 'Requested New Date (approximate)', type: 'text' },
        { id: 'good_cause', label: 'Statement of Good Cause', type: 'textarea', required: true, placeholder: 'Why is the continuance necessary? Be specific.' },
        { id: 'discovery_outstanding', label: 'Outstanding Discovery', type: 'textarea' },
        { id: 'expert_needed', label: 'Expert Witness / Investigation Needed', type: 'textarea' },
        { id: 'time_waived', label: 'Is Speedy Trial Time Already Waived?', type: 'text', placeholder: 'Yes / No / Partially' },
      ];

    case 'marsden':
      return [
        ...common,
        { id: 'appointed_counsel', label: 'Current Appointed Counsel', type: 'text', required: true },
        { id: 'conflicts', label: 'Conflicts / Breakdown in Communication', type: 'textarea', required: true, placeholder: 'Describe specific incidents and attempts to resolve them.' },
        { id: 'inadequate_representation', label: 'Specific Failures of Representation', type: 'textarea', required: true, placeholder: 'e.g. Did not file motions, failed to investigate, refused to call witnesses, etc.' },
        { id: 'communication_attempts', label: 'Attempts to Communicate with Counsel', type: 'textarea' },
        { id: 'defendant_concerns', label: 'Defendant Statement (in their own words)', type: 'textarea', required: true },
      ];

    case 'pitchess':
      return [
        ...common,
        { id: 'officer_name', label: 'Officer Name(s)', type: 'text', required: true },
        { id: 'officer_badge', label: 'Badge Number(s)', type: 'text' },
        { id: 'officer_agency', label: 'Agency / Department', type: 'text', required: true, placeholder: 'e.g. Los Angeles Police Department' },
        { id: 'incident_date', label: 'Date of Incident', type: 'date', required: true },
        { id: 'misconduct_type', label: 'Type of Misconduct at Issue', type: 'textarea', required: true, placeholder: 'e.g. use of force, false arrest, planting evidence, dishonesty in reports, etc.' },
        { id: 'good_cause', label: 'Good Cause Statement', type: 'textarea', required: true, placeholder: 'Explain why the personnel records are material to the defense.' },
        { id: 'defense_theory', label: 'Defense Theory', type: 'textarea' },
      ];

    default:
      return common;
  }
}

export function IntakeForm({ motionType, caseData, onMotionCreated }: IntakeFormProps) {
  const { isExampleMode, apiKey } = useMode();
  const fields = getFields(motionType, caseData);

  const initialValues: Record<string, string> = {
    defendant_name: caseData.defendant_name,
    case_number: caseData.case_number,
    department: caseData.department || '',
  };

  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [running, setRunning] = useState(false);
  const [agentLog, setAgentLog] = useState<AgentLogEntry[]>([]);

  const handleChange = (id: string, value: string) => {
    setValues((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isExampleMode) {
      toast({
        title: 'Example mode',
        description: 'Switch to live mode in Settings to draft real motions.',
      });
      // In example mode, redirect to the example motion
      onMotionCreated('example-motion-001');
      return;
    }

    setRunning(true);
    setAgentLog([]);

    try {
      const processedIntake = { ...values };
      if (values.exhibits) {
        (processedIntake as any).exhibits = values.exhibits.split('\n').filter(Boolean);
      }
      if (values.charges) {
        (processedIntake as any).charges = values.charges.split('\n').filter(Boolean);
      } else {
        processedIntake.charges = caseData.charges.join(', ');
      }

      const response = await fetch('/api/ai/draft-motion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intakeData: processedIntake, motionType, apiKey }),
      });

      if (!response.body) throw new Error('No response stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let finalResult: any = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value);
        const lines = text.split('\n');
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6);
          try {
            const event = JSON.parse(jsonStr);
            if (event.type === 'result') {
              finalResult = event;
            } else {
              setAgentLog((prev) => {
                const existing = prev.find((e) => e.agent === event.agent && e.status === 'started');
                if (existing && event.status !== 'started') {
                  return prev.map((e) =>
                    e.agent === event.agent && e.status === 'started' ? event : e
                  );
                }
                return [...prev, event];
              });
            }
          } catch {}
        }
      }

      if (!finalResult) throw new Error('Motion pipeline did not return a result.');

      // Save motion to Supabase
      const { data: motion, error } = await supabase
        .from('motions')
        .insert([
          {
            case_id: caseData.id,
            motion_type: motionType,
            intake_data: processedIntake,
            draft_sections: finalResult.draft,
            citations: finalResult.citations,
            agent_log: agentLog,
            status: 'draft',
          },
        ])
        .select()
        .single();

      if (error) throw error;
      onMotionCreated(motion.id);
    } catch (err: any) {
      setRunning(false);
      toast({ title: 'Error drafting motion', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <div className="flex gap-6">
      <div className="flex-1">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold text-slate-800 text-lg mb-1">
            {MOTION_TITLES[motionType] || motionType}
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            Fill in the intake information below. All required fields must be completed before the
            AI pipeline can begin.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {fields.map((field) => (
              <div key={field.id} className="space-y-1.5">
                <Label htmlFor={field.id}>
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </Label>
                {field.type === 'textarea' ? (
                  <Textarea
                    id={field.id}
                    placeholder={field.placeholder}
                    value={values[field.id] || ''}
                    onChange={(e) => handleChange(field.id, e.target.value)}
                    required={field.required}
                    rows={4}
                  />
                ) : (
                  <Input
                    id={field.id}
                    type={field.type}
                    placeholder={field.placeholder}
                    value={values[field.id] || ''}
                    onChange={(e) => handleChange(field.id, e.target.value)}
                    required={field.required}
                  />
                )}
              </div>
            ))}

            <div className="pt-2">
              <Button
                type="submit"
                disabled={running}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white gap-2 h-11"
              >
                {running ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    AI Agents Running...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Draft Motion with AI
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {running && (
        <div className="w-80 flex-shrink-0">
          <AgentActivityFeed entries={agentLog} isRunning={running} />
        </div>
      )}
    </div>
  );
}
