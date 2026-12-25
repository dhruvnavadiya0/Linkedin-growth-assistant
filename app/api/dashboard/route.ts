import { NextRequest, NextResponse } from 'next/server';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { getActiveBusinessProfile } from '@/lib/supabase/active-profile';
import { computeDashboardMetrics } from '@/lib/domain/metrics';
import { apiError } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const { supabase, workspaceId } = await requireWorkspaceContext();
    const daysParam = Number(request.nextUrl.searchParams.get('days') ?? '14');
    const days = [7, 14, 30].includes(daysParam) ? daysParam : 14;
    let businessProfileId = request.nextUrl.searchParams.get('businessProfileId');

    if (!businessProfileId) {
      const { activeProfile } = await getActiveBusinessProfile(supabase, workspaceId);
      businessProfileId = activeProfile?.id ?? null;
    }

    let prospectQuery = supabase
      .from('prospects')
      .select('*')
      .eq('workspace_id', workspaceId)
      .is('archived_at', null);

    if (businessProfileId) {
      prospectQuery = prospectQuery.eq('business_profile_id', businessProfileId);
    }

    const { data: prospects, error: pErr } = await prospectQuery;
    if (pErr) {
      return apiError('Failed to compute dashboard metrics', 500);
    }

    const prospectIds = (prospects ?? []).map((p) => p.id);
    const { data: tasks, error: tErr } =
      prospectIds.length > 0
        ? await supabase
            .from('follow_up_tasks')
            .select('*')
            .eq('workspace_id', workspaceId)
            .in('prospect_id', prospectIds)
        : { data: [], error: null };

    if (tErr) {
      return apiError('Failed to compute dashboard metrics', 500);
    }

    const metrics = computeDashboardMetrics({
      prospects: prospects ?? [],
      tasks: tasks ?? [],
      days,
    });

    return NextResponse.json({ metrics, days });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}
