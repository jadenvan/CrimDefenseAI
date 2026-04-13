'use client';

import { Brain, Scale, Gavel, Calendar, Users, Search } from 'lucide-react';

interface MotionType {
  id: string;
  name: string;
  code: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

const MOTION_TYPES: MotionType[] = [
  {
    id: 'pc_1001_36',
    name: 'Mental Health Diversion',
    code: 'PC 1001.36',
    description:
      'Diversion program for defendants with qualifying mental health disorders. Allows charges to be dismissed upon successful completion of treatment.',
    icon: <Brain className="w-5 h-5" />,
    color: 'bg-purple-100 text-purple-600',
  },
  {
    id: 'humphrey',
    name: 'Bail Reduction / OR Release',
    code: 'In re Humphrey',
    description:
      'Motion to reduce bail or release defendant on own recognizance based on ability to pay and public safety factors.',
    icon: <Scale className="w-5 h-5" />,
    color: 'bg-blue-100 text-blue-600',
  },
  {
    id: 'pc_995',
    name: 'Motion to Dismiss',
    code: 'PC 995',
    description:
      'Motion to set aside the information or indictment on the grounds of insufficient evidence at the preliminary hearing.',
    icon: <Gavel className="w-5 h-5" />,
    color: 'bg-red-100 text-red-600',
  },
  {
    id: 'pc_1050',
    name: 'Motion to Continue',
    code: 'PC 1050',
    description:
      'Formal motion requesting a continuance of the trial or hearing date. Requires showing of good cause.',
    icon: <Calendar className="w-5 h-5" />,
    color: 'bg-green-100 text-green-600',
  },
  {
    id: 'marsden',
    name: 'Substitute Counsel',
    code: 'Marsden Motion',
    description:
      'Motion to replace appointed counsel based on irreconcilable conflict, inadequate representation, or breakdown in attorney-client relationship.',
    icon: <Users className="w-5 h-5" />,
    color: 'bg-orange-100 text-orange-600',
  },
  {
    id: 'pitchess',
    name: 'Pitchess Motion',
    code: 'Evid. Code § 1043',
    description:
      "Motion to discover complaints of officer misconduct from the arresting officer's personnel file.",
    icon: <Search className="w-5 h-5" />,
    color: 'bg-slate-100 text-slate-600',
  },
];

interface MotionTypeSelectorProps {
  onSelect: (motionType: string) => void;
}

export function MotionTypeSelector({ onSelect }: MotionTypeSelectorProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-semibold text-slate-800 text-lg">Select Motion Type</h2>
        <p className="text-slate-500 text-sm mt-1">
          Choose the motion to draft. You will be guided through an intake form, and AI agents will
          draft the complete motion.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MOTION_TYPES.map((motion) => (
          <button
            key={motion.id}
            onClick={() => onSelect(motion.id)}
            className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all group"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${motion.color}`}>
                {motion.icon}
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 text-sm">{motion.name}</h3>
                <p className="text-xs text-blue-600 font-mono mt-0.5">{motion.code}</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">{motion.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
