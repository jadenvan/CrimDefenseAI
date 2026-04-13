const CHARGE_DISCOVERY_MAP: Record<string, { critical: string[]; recommended: string[]; optional: string[] }> = {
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

export function runGapAnalysis(
  charges: string[],
  receivedCategories: string[]
): { missing_critical: string[]; missing_recommended: string[]; coverage_percentage: number } {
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
  let totalRequired = 0;
  let totalHave = 0;

  for (const [cat, level] of Object.entries(required)) {
    totalRequired++;
    if (receivedCategories.includes(cat)) {
      totalHave++;
    } else if (level === 'critical') {
      missing_critical.push(cat);
    } else {
      missing_recommended.push(cat);
    }
  }

  const coverage_percentage = totalRequired > 0 ? Math.round((totalHave / totalRequired) * 100) : 100;

  return { missing_critical, missing_recommended, coverage_percentage };
}
