import { supabase } from './supabase';
import { exampleMetrics } from './example-metrics';

interface AnalyticsEvent {
  id?: string;
  event_type: string;
  case_id?: string | null;
  metadata: Record<string, any>;
  elapsed_ms?: number;
  created_at?: string;
}

const memoryEvents: AnalyticsEvent[] = [];

function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  return url !== '' && !url.includes('placeholder');
}

export async function trackEvent(
  eventType: string,
  metadata: Record<string, any> = {},
  elapsedMs?: number,
  caseId?: string
) {
  const event: AnalyticsEvent = {
    event_type: eventType,
    case_id: caseId || null,
    metadata,
    elapsed_ms: elapsedMs,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    try {
      await supabase.from('analytics_events').insert({
        event_type: event.event_type,
        case_id: event.case_id,
        metadata: event.metadata,
        elapsed_ms: event.elapsed_ms,
      });
    } catch {
      memoryEvents.push(event);
    }
  } else {
    memoryEvents.push(event);
  }
}

export async function getMetrics() {
  if (!isSupabaseConfigured()) {
    return exampleMetrics;
  }

  try {
    const { data: events, error } = await supabase
      .from('analytics_events')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500);

    if (error || !events || events.length === 0) {
      return exampleMetrics;
    }

    const motions = events.filter((e) => e.event_type === 'motion_drafted');
    const categorized = events.filter((e) => e.event_type === 'discovery_categorized');
    const gaps = events.filter((e) => e.event_type === 'gap_analysis_run');
    const letters = events.filter((e) => e.event_type === 'demand_letter_generated');

    const avgMotionTime =
      motions.length > 0
        ? motions.reduce((sum, e) => sum + (e.elapsed_ms || 0), 0) / motions.length
        : 34000;
    const avgCatTime =
      categorized.length > 0
        ? categorized.reduce((sum, e) => sum + (e.elapsed_ms || 0), 0) / categorized.length
        : 3200;

    const totalVerified = motions.reduce(
      (sum, e) => sum + (e.metadata?.verified_count || 0),
      0
    );
    const totalCitations = motions.reduce(
      (sum, e) => sum + (e.metadata?.citation_count || 0),
      0
    );

    const manualMotionMs = 14400000;
    const manualCatMs = 900000;
    const motionTimeSaved = motions.length * (manualMotionMs - avgMotionTime);
    const catTimeSaved = categorized.length * (manualCatMs - avgCatTime);
    const timeSavedHours = Math.round((motionTimeSaved + catTimeSaved) / 3600000);

    return {
      total_motions_drafted: motions.length,
      total_discovery_categorized: categorized.length,
      total_gap_analyses: gaps.length,
      total_demand_letters: letters.length,
      avg_motion_draft_time_ms: Math.round(avgMotionTime),
      avg_manual_motion_time_ms: manualMotionMs,
      avg_categorization_time_ms: Math.round(avgCatTime),
      avg_manual_categorization_time_ms: manualCatMs,
      time_saved_hours: timeSavedHours,
      citation_accuracy: totalCitations > 0 ? totalVerified / totalCitations : 0,
      recent_events: events.slice(0, 10),
    };
  } catch {
    return exampleMetrics;
  }
}

export async function getRecentEvents(limit: number = 10) {
  if (!isSupabaseConfigured()) {
    return exampleMetrics.recent_events.slice(0, limit);
  }

  try {
    const { data, error } = await supabase
      .from('analytics_events')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error || !data) return exampleMetrics.recent_events.slice(0, limit);
    return data;
  } catch {
    return exampleMetrics.recent_events.slice(0, limit);
  }
}
