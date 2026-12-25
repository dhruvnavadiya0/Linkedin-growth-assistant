import { NextRequest, NextResponse } from 'next/server';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { getActiveBusinessProfile } from '@/lib/supabase/active-profile';
import { createProspectSchema } from '@/lib/domain/prospects';
import { apiError } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const { supabase, workspaceId } = await requireWorkspaceContext();
    let businessProfileId = request.nextUrl.searchParams.get('businessProfileId');
    if (!businessProfileId) {
      const { activeProfile } = await getActiveBusinessProfile(supabase, workspaceId);
      businessProfileId = activeProfile?.id ?? null;
    }
    const status = request.nextUrl.searchParams.get('status');
    const search = request.nextUrl.searchParams.get('q');

    let query = supabase
      .from('prospects')
      .select('*')
      .eq('workspace_id', workspaceId)
      .is('archived_at', null)
      .order('updated_at', { ascending: false });

    if (businessProfileId) {
      query = query.eq('business_profile_id', businessProfileId);
    }
    if (status && ['new', 'contacted', 'replied', 'meeting_booked', 'closed'].includes(status)) {
      query = query.eq('status', status as 'new' | 'contacted' | 'replied' | 'meeting_booked' | 'closed');
    }
    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      query = query.or(`full_name.ilike.${term},company.ilike.${term},job_title.ilike.${term}`);
    }

    const { data, error } = await query;
    if (error) {
      return apiError('Failed to load prospects', 500);
    }

    return NextResponse.json({ prospects: data ?? [] });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = createProspectSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.flatten().fieldErrors);
    }

    const { supabase, workspaceId, userId } = await requireWorkspaceContext();

    // Verify business profile belongs to this workspace
    const { data: profile } = await supabase
      .from('business_profiles')
      .select('id')
      .eq('id', parsed.data.businessProfileId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (!profile) {
      return apiError('Business profile not found in this workspace', 404);
    }

    if (parsed.data.audienceSegmentId) {
      const { data: segment } = await supabase
        .from('audience_segments')
        .select('id')
        .eq('id', parsed.data.audienceSegmentId)
        .eq('workspace_id', workspaceId)
        .eq('business_profile_id', profile.id)
        .maybeSingle();

      if (!segment) {
        return apiError('Audience segment not found for this business profile', 404);
      }
    }

    const { data: prospect, error } = await supabase
      .from('prospects')
      .insert({
        workspace_id: workspaceId,
        business_profile_id: parsed.data.businessProfileId,
        audience_segment_id: parsed.data.audienceSegmentId ?? null,
        full_name: parsed.data.fullName,
        job_title: parsed.data.jobTitle,
        company: parsed.data.company,
        profile_url: parsed.data.profileUrl ?? null,
        supplied_notes: parsed.data.suppliedNotes,
        status: 'new',
      })
      .select('*')
      .single();

    if (error || !prospect) {
      return apiError('Failed to create prospect', 500);
    }

    await supabase.from('prospect_events').insert({
      workspace_id: workspaceId,
      prospect_id: prospect.id,
      actor_user_id: userId,
      event_type: 'created',
      previous_status: null,
      next_status: 'new',
      note: 'Prospect added manually',
    });

    return NextResponse.json({ prospect }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}
