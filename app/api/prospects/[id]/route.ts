import { NextRequest, NextResponse } from 'next/server';
import type { Database } from '@/lib/db/database.types';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { updateProspectSchema } from '@/lib/domain/prospects';
import { apiError } from '@/lib/utils';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { supabase, workspaceId } = await requireWorkspaceContext();

    const [{ data: prospect }, { data: drafts }, { data: events }, { data: tasks }] =
      await Promise.all([
        supabase
          .from('prospects')
          .select('*')
          .eq('id', id)
          .eq('workspace_id', workspaceId)
          .maybeSingle(),
        supabase
          .from('drafts')
          .select('*')
          .eq('prospect_id', id)
          .eq('workspace_id', workspaceId)
          .order('created_at', { ascending: false }),
        supabase
          .from('prospect_events')
          .select('*')
          .eq('prospect_id', id)
          .eq('workspace_id', workspaceId)
          .order('occurred_at', { ascending: false }),
        supabase
          .from('follow_up_tasks')
          .select('*')
          .eq('prospect_id', id)
          .eq('workspace_id', workspaceId)
          .order('due_at', { ascending: true }),
      ]);

    if (!prospect) {
      return apiError('Prospect not found', 404);
    }

    return NextResponse.json({
      prospect,
      drafts: drafts ?? [],
      events: events ?? [],
      tasks: tasks ?? [],
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = updateProspectSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid prospect update', 400, parsed.error.flatten().fieldErrors);
    }

    const { supabase, workspaceId } = await requireWorkspaceContext();

    const updatePayload: Database['public']['Tables']['prospects']['Update'] = {};
    if (parsed.data.fullName !== undefined) updatePayload.full_name = parsed.data.fullName;
    if (parsed.data.jobTitle !== undefined) updatePayload.job_title = parsed.data.jobTitle;
    if (parsed.data.company !== undefined) updatePayload.company = parsed.data.company;
    if (parsed.data.profileUrl !== undefined) updatePayload.profile_url = parsed.data.profileUrl;
    if (parsed.data.suppliedNotes !== undefined)
      updatePayload.supplied_notes = parsed.data.suppliedNotes;
    if (parsed.data.audienceSegmentId !== undefined)
      updatePayload.audience_segment_id = parsed.data.audienceSegmentId;

    const { data, error } = await supabase
      .from('prospects')
      .update(updatePayload)
      .eq('id', id)
      .eq('workspace_id', workspaceId)
      .select('*')
      .maybeSingle();

    if (error) {
      return apiError('Failed to update prospect', 500);
    }
    if (!data) {
      return apiError('Prospect not found', 404);
    }

    return NextResponse.json({ prospect: data });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}
