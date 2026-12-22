import { describe, expect, it } from 'vitest';
import { computeDashboardMetrics, formatRate } from '@/lib/domain/metrics';
import type { Database } from '@/lib/db/database.types';

type Prospect = Database['public']['Tables']['prospects']['Row'];
type FollowUpTask = Database['public']['Tables']['follow_up_tasks']['Row'];

function makeProspect(overrides: Partial<Prospect>): Prospect {
  return {
    id: 'p-1',
    workspace_id: 'w-1',
    business_profile_id: 'bp-1',
    audience_segment_id: null,
    full_name: 'Demo Prospect',
    job_title: 'Founder',
    company: 'Demo Co',
    profile_url: null,
    supplied_notes: '',
    status: 'new',
    first_contacted_at: null,
    first_replied_at: null,
    first_meeting_booked_at: null,
    archived_at: null,
    created_at: '2026-12-20T00:00:00Z',
    updated_at: '2026-12-20T00:00:00Z',
    ...overrides,
  };
}

describe('Dashboard metrics calculations', () => {
  it('handles zero denominators safely', () => {
    expect(formatRate(0, 0)).toBe('—');
    const metrics = computeDashboardMetrics({
      prospects: [],
      tasks: [],
      days: 14,
      now: new Date('2026-12-22T12:00:00Z'),
    });
    expect(metrics.totalProspects).toBe(0);
    expect(metrics.cohortReplyRateDisplay).toBe('—');
    expect(metrics.cohortMeetingRateDisplay).toBe('—');
    expect(metrics.activitySeries).toHaveLength(14);
  });

  it('computes stage distribution, ever-reached counts, and follow-up due counts', () => {
    const now = new Date('2026-12-22T12:00:00Z');
    const prospects: Prospect[] = [
      makeProspect({ id: '1', status: 'new' }),
      makeProspect({
        id: '2',
        status: 'contacted',
        first_contacted_at: '2026-12-20T10:00:00Z',
      }),
      makeProspect({
        id: '3',
        status: 'replied',
        first_contacted_at: '2026-12-19T10:00:00Z',
        first_replied_at: '2026-12-21T10:00:00Z',
      }),
      makeProspect({
        id: '4',
        status: 'meeting_booked',
        first_contacted_at: '2026-12-18T10:00:00Z',
        first_replied_at: '2026-12-19T10:00:00Z',
        first_meeting_booked_at: '2026-12-22T08:00:00Z',
      }),
    ];

    const tasks: FollowUpTask[] = [
      {
        id: 't1',
        workspace_id: 'w-1',
        prospect_id: '2',
        due_at: '2026-12-21T10:00:00Z',
        note: 'Overdue',
        completed_at: null,
        created_at: '',
        updated_at: '',
      },
      {
        id: 't2',
        workspace_id: 'w-1',
        prospect_id: '3',
        due_at: '2026-12-25T10:00:00Z',
        note: 'Upcoming',
        completed_at: null,
        created_at: '',
        updated_at: '',
      },
    ];

    const metrics = computeDashboardMetrics({ prospects, tasks, days: 14, now });
    expect(metrics.totalProspects).toBe(4);
    expect(metrics.everContacted).toBe(3);
    expect(metrics.everReplied).toBe(2);
    expect(metrics.everMeetingBooked).toBe(1);
    expect(metrics.cohortReplyRateDisplay).toBe('67%');
    expect(metrics.cohortMeetingRateDisplay).toBe('33%');
    expect(metrics.dueFollowUpsCount).toBe(1);
    expect(metrics.upcomingFollowUpsCount).toBe(1);
  });
});
