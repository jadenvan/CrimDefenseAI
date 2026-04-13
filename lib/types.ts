export interface Case {
  id: string;
  user_id?: string;
  defendant_name: string;
  case_number: string;
  charges: string[];
  county: string;
  courthouse?: string;
  department?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface DiscoveryItem {
  id: string;
  case_id: string;
  file_name: string;
  file_url?: string;
  category: string;
  subcategory?: string;
  ai_summary?: string;
  extracted_text?: string;
  source: 'upload' | 'gmail';
  gmail_message_id?: string;
  confidence?: number;
  created_at: string;
}

export interface GapAnalysisItem {
  category: string;
  label: string;
  status: 'have' | 'missing_critical' | 'missing_recommended' | 'not_applicable';
  file_count?: number;
  reason?: string;
}

export interface Motion {
  id: string;
  case_id: string;
  motion_type: string;
  intake_data: Record<string, any>;
  draft_content?: string;
  draft_sections?: Record<string, string>;
  citations?: CitationResult[];
  agent_log?: AgentLogEntry[];
  status: 'draft' | 'final';
  docx_url?: string;
  created_at: string;
  updated_at: string;
}

export interface CitationResult {
  citation_text: string;
  exists?: boolean;
  courtlistener_url?: string | null;
  holding_matches?: boolean;
  confidence: number;
  status: 'verified' | 'exists_check_holding' | 'not_found';
  note?: string;
}

export interface AgentLogEntry {
  agent: 'fact_organizer' | 'research_agent' | 'drafting_agent' | 'citation_verifier';
  status: 'started' | 'processing' | 'complete' | 'error';
  message: string;
  elapsed_ms?: number;
  timestamp?: string;
  output_summary?: string;
}

export type MotionType = 'pc_1001_36' | 'humphrey' | 'pc_995' | 'pc_1050' | 'marsden' | 'pitchess';

export type DiscoveryCategory =
  | 'police_report' | 'body_camera' | 'witness_statements' | 'lab_results'
  | 'medical_records' | 'phone_records' | 'surveillance' | 'booking_records'
  | 'dispatch_records' | 'expert_reports' | 'prior_records' | 'search_warrant'
  | 'probation_records' | 'charging_documents' | 'plea_offers' | 'photos_evidence'
  | 'financial_records' | 'other';
