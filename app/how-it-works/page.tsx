import { AgentGraph } from '@/components/pipeline/AgentGraph';

export default function HowItWorksPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">How CrimDefense AI Works</h1>
        <p className="text-slate-500 mt-2 text-lg">
          Two AI-powered pipelines work together to handle discovery management and motion drafting.
        </p>
      </div>

      <section>
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Discovery Pipeline</h2>
        <p className="text-slate-600 mb-6">
          Upload or sync discovery documents from Gmail. Claude automatically categorizes each file,
          generates a summary, and identifies what is missing based on the charges. A formal demand
          letter can be generated in one click.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Motion Drafting Pipeline</h2>
        <p className="text-slate-600 mb-6">
          Four AI agents collaborate in sequence to produce a court-ready motion. The Fact Organizer
          structures intake data into procedural history, background, and legal elements. The Research
          Agent identifies the governing statute and supporting case law. The Drafting Agent produces
          the full motion in proper California court format. The Citation Verifier checks every case
          citation against the CourtListener database.
        </p>
      </section>

      <AgentGraph completedNodes={[]} />

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-800 mb-2">Privacy & Security</h3>
          <p className="text-slate-600 text-sm">
            Your API key is stored only in your browser's local storage and is sent directly to
            Anthropic. Case data is stored in your own Supabase project. CrimDefense AI never
            stores your API key on any server.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-800 mb-2">Gmail Integration</h3>
          <p className="text-slate-600 text-sm">
            Gmail access is read-only. The app searches for emails related to the case number or
            defendant name and imports attachments. It never sends email on your behalf. Access
            can be revoked at any time from your Google account settings.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-800 mb-2">Citation Verification</h3>
          <p className="text-slate-600 text-sm">
            Every case citation in a generated motion is cross-referenced against CourtListener,
            which indexes millions of federal and state court opinions. Citations that cannot be
            verified are flagged so you can review them before filing.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-800 mb-2">Output Quality</h3>
          <p className="text-slate-600 text-sm">
            Motions are drafted according to California Style Manual citation format and Los Angeles
            County Superior Court formatting standards. Downloads are provided as DOCX files
            compatible with Microsoft Word and Google Docs for final editing before filing.
          </p>
        </div>
      </section>
    </div>
  );
}
