export const DISCOVERY_CATEGORIES: Record<string, { label: string; icon: string }> = {
  police_report: { label: 'Police/Arrest Reports', icon: 'FileText' },
  body_camera: { label: 'Body Camera/Dashcam', icon: 'Video' },
  witness_statements: { label: 'Witness Statements', icon: 'Users' },
  lab_results: { label: 'Lab Results/Forensics', icon: 'FlaskConical' },
  medical_records: { label: 'Medical Records', icon: 'Heart' },
  phone_records: { label: 'Phone/Digital Records', icon: 'Smartphone' },
  surveillance: { label: 'Surveillance Footage', icon: 'Camera' },
  booking_records: { label: 'Booking Records', icon: 'ClipboardList' },
  dispatch_records: { label: '911/Dispatch Records', icon: 'Phone' },
  expert_reports: { label: 'Expert Reports', icon: 'GraduationCap' },
  prior_records: { label: 'Prior Records (RAP)', icon: 'History' },
  search_warrant: { label: 'Search Warrant/Affidavit', icon: 'Search' },
  probation_records: { label: 'Probation/Parole Records', icon: 'Shield' },
  charging_documents: { label: 'Complaint/Information', icon: 'Gavel' },
  plea_offers: { label: 'Plea Offers/Correspondence', icon: 'Mail' },
  photos_evidence: { label: 'Photos/Physical Evidence', icon: 'Image' },
  financial_records: { label: 'Financial Records', icon: 'DollarSign' },
  other: { label: 'Other/Uncategorized', icon: 'Folder' },
};

export const CHARGE_DISCOVERY_MAP: Record<string, { critical: string[]; recommended: string[]; optional: string[] }> = {
  'PC 11358': {
    critical: ['police_report', 'search_warrant', 'photos_evidence', 'charging_documents'],
    recommended: ['surveillance', 'phone_records', 'financial_records', 'expert_reports'],
    optional: ['witness_statements', 'prior_records'],
  },
  'HS 11359': {
    critical: ['police_report', 'search_warrant', 'lab_results', 'photos_evidence', 'charging_documents'],
    recommended: ['phone_records', 'financial_records', 'surveillance', 'expert_reports'],
    optional: ['witness_statements', 'prior_records', 'booking_records'],
  },
  'VC 23152': {
    critical: ['police_report', 'lab_results', 'body_camera', 'charging_documents'],
    recommended: ['dispatch_records', 'medical_records', 'expert_reports'],
    optional: ['surveillance', 'witness_statements'],
  },
  'PC 245': {
    critical: ['police_report', 'witness_statements', 'medical_records', 'photos_evidence', 'charging_documents'],
    recommended: ['body_camera', 'surveillance', 'dispatch_records'],
    optional: ['phone_records', 'prior_records'],
  },
  'PC 459': {
    critical: ['police_report', 'photos_evidence', 'charging_documents'],
    recommended: ['surveillance', 'witness_statements', 'phone_records'],
    optional: ['prior_records', 'booking_records'],
  },
  'PC 211': {
    critical: ['police_report', 'witness_statements', 'surveillance', 'photos_evidence', 'charging_documents'],
    recommended: ['body_camera', 'dispatch_records', 'medical_records'],
    optional: ['phone_records', 'prior_records'],
  },
  'PC 187': {
    critical: ['police_report', 'witness_statements', 'lab_results', 'medical_records', 'photos_evidence', 'charging_documents', 'dispatch_records'],
    recommended: ['body_camera', 'surveillance', 'phone_records', 'expert_reports', 'search_warrant', 'financial_records'],
    optional: ['prior_records', 'probation_records'],
  },
};

export function computeGapAnalysis(charges: string[], haveCategories: string[]) {
  const required: Record<string, 'critical' | 'recommended'> = {};
  for (const charge of charges) {
    const map = CHARGE_DISCOVERY_MAP[charge];
    if (!map) continue;
    for (const cat of map.critical) {
      if (!required[cat]) required[cat] = 'critical';
    }
    for (const cat of map.recommended) {
      if (!required[cat]) required[cat] = 'recommended';
    }
  }

  const missing_critical: string[] = [];
  const missing_recommended: string[] = [];
  for (const [cat, level] of Object.entries(required)) {
    if (!haveCategories.includes(cat)) {
      if (level === 'critical') missing_critical.push(cat);
      else missing_recommended.push(cat);
    }
  }
  return { have: haveCategories, missing_critical, missing_recommended };
}
