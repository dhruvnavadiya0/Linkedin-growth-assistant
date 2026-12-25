import type { Database, ProspectStatus } from '@/lib/db/database.types';

type Prospect = Database['public']['Tables']['prospects']['Row'];
type FollowUpTask = Database['public']['Tables']['follow_up_tasks']['Row'];

export interface DashboardMetrics {
  totalProspects: number;
  currentStageCounts: Record<ProspectStatus, number>;
  everContacted: number;
  everReplied: number;
  everMeetingBooked: number;
  cohortContactedCount: number;
  cohortReplyRateDisplay: string;
  cohortMeetingRateDisplay: string;
  dueFollowUpsCount: number;
  upcomingFollowUpsCount: number;
  activitySeries: Array<{
    date: string;
    contacted: number;
    replied: number;
    meeting_booked: number;
  }>;
}

export function formatKolkataDateKey(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function formatRate(numerator: number, denominator: number): string {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) {
    return '—';
  }
  const pct = Math.round((numerator / denominator) * 100);
  return Number.isFinite(pct) ? `${pct}%` : '—';
}

export function computeDashboardMetrics(params: {
  prospects: Prospect[];
  tasks: FollowUpTask[];
  days?: number;
  now?: Date;
}): DashboardMetrics {
  const now = params.now ?? new Date();
  const days = params.days ?? 14;
  const activeProspects = params.prospects.filter((p) => !p.archived_at);

  const currentStageCounts: Record<ProspectStatus, number> = {
    new: 0,
    contacted: 0,
    replied: 0,
    meeting_booked: 0,
    closed: 0,
  };

  let everContacted = 0;
  let everReplied = 0;
  let everMeetingBooked = 0;

  const cutoffMs = now.getTime() - days * 24 * 60 * 60 * 1000;
  let cohortContactedCount = 0;
  let cohortRepliedCount = 0;
  let cohortMeetingCount = 0;

  // Build date buckets in Asia/Kolkata
  const seriesMap = new Map<
    string,
    { date: string; contacted: number; replied: number; meeting_booked: number }
  >();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = formatKolkataDateKey(d);
    seriesMap.set(key, { date: key, contacted: 0, replied: 0, meeting_booked: 0 });
  }

  for (const p of activeProspects) {
    currentStageCounts[p.status] = (currentStageCounts[p.status] ?? 0) + 1;

    if (p.first_contacted_at) {
      everContacted++;
      const cKey = formatKolkataDateKey(p.first_contacted_at);
      const bucket = seriesMap.get(cKey);
      if (bucket) bucket.contacted++;

      if (new Date(p.first_contacted_at).getTime() >= cutoffMs) {
        cohortContactedCount++;
        if (p.first_replied_at) cohortRepliedCount++;
        if (p.first_meeting_booked_at) cohortMeetingCount++;
      }
    }

    if (p.first_replied_at) {
      everReplied++;
      const rKey = formatKolkataDateKey(p.first_replied_at);
      const bucket = seriesMap.get(rKey);
      if (bucket) bucket.replied++;
    }

    if (p.first_meeting_booked_at) {
      everMeetingBooked++;
      const mKey = formatKolkataDateKey(p.first_meeting_booked_at);
      const bucket = seriesMap.get(mKey);
      if (bucket) bucket.meeting_booked++;
    }
  }

  let dueFollowUpsCount = 0;
  let upcomingFollowUpsCount = 0;
  const nowMs = now.getTime();
  for (const t of params.tasks) {
    if (t.completed_at) continue;
    if (new Date(t.due_at).getTime() <= nowMs) {
      dueFollowUpsCount++;
    } else {
      upcomingFollowUpsCount++;
    }
  }

  return {
    totalProspects: activeProspects.length,
    currentStageCounts,
    everContacted,
    everReplied,
    everMeetingBooked,
    cohortContactedCount,
    cohortReplyRateDisplay: formatRate(cohortRepliedCount, cohortContactedCount),
    cohortMeetingRateDisplay: formatRate(cohortMeetingCount, cohortContactedCount),
    dueFollowUpsCount,
    upcomingFollowUpsCount,
    activitySeries: Array.from(seriesMap.values()),
  };
}
