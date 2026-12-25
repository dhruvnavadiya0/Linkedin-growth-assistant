import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/db/database.types';
import type { BusinessProfileExample } from '@/lib/domain/business-examples';

type BusinessProfileRow = Database['public']['Tables']['business_profiles']['Row'];

function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function daysFromNowIso(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

export async function seedDemoBusiness(
  supabase: SupabaseClient<Database>,
  workspaceId: string,
  example: BusinessProfileExample,
  options?: { replaceProfileId?: string; forceReseed?: boolean }
): Promise<{ profile: BusinessProfileRow; seeded: boolean }> {
  // 1. Check if replacing a specific profile (e.g. ClearPath FinOps -> Auraa Media Studio)
  let profile: BusinessProfileRow | null = null;

  if (options?.replaceProfileId) {
    const { data: updated } = await supabase
      .from('business_profiles')
      .update({
        name: example.name,
        description: example.description,
        services: example.services,
        target_customer: example.target_customer,
        geography: example.geography,
        tone: example.tone,
        cta: example.cta,
      })
      .eq('id', options.replaceProfileId)
      .eq('workspace_id', workspaceId)
      .select('*')
      .maybeSingle();

    if (updated) {
      profile = updated;
      // Clean old demo children for the replaced profile
      await Promise.all([
        supabase.from('drafts').delete().eq('business_profile_id', updated.id).eq('workspace_id', workspaceId),
        supabase.from('prospects').delete().eq('business_profile_id', updated.id).eq('workspace_id', workspaceId),
        supabase.from('content_ideas').delete().eq('business_profile_id', updated.id).eq('workspace_id', workspaceId),
        supabase.from('audience_strategies').delete().eq('business_profile_id', updated.id).eq('workspace_id', workspaceId),
      ]);
    }
  }

  // 2. Otherwise check if this demo business already exists by name
  if (!profile) {
    const { data: existing } = await supabase
      .from('business_profiles')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('name', example.name)
      .maybeSingle();

    if (existing) {
      profile = existing;
      if (!options?.forceReseed) {
        const { count } = await supabase
          .from('prospects')
          .select('id', { count: 'exact', head: true })
          .eq('workspace_id', workspaceId)
          .eq('business_profile_id', existing.id);

        if ((count ?? 0) > 0) {
          return { profile: existing, seeded: false };
        }
      }
    }
  }

  // 3. Create profile if it doesn't exist yet
  if (!profile) {
    const { data: created, error } = await supabase
      .from('business_profiles')
      .insert({
        workspace_id: workspaceId,
        name: example.name,
        description: example.description,
        services: example.services,
        target_customer: example.target_customer,
        geography: example.geography,
        tone: example.tone,
        cta: example.cta,
      })
      .select('*')
      .single();

    if (error || !created) {
      throw new Error(`Failed to create demo profile: ${error?.message ?? 'unknown'}`);
    }
    profile = created;
  }

  const demo = example.demoData;

  // 4. Insert audience strategy & segments
  const { data: strategy } = await supabase
    .from('audience_strategies')
    .insert({
      workspace_id: workspaceId,
      business_profile_id: profile.id,
      input_snapshot: {
        name: example.name,
        target_customer: example.target_customer,
        geography: example.geography,
      },
      provider: 'seed',
      model: 'demo-v1',
    })
    .select('id')
    .single();

  let segmentIds: string[] = [];
  if (strategy) {
    const { data: segments } = await supabase
      .from('audience_segments')
      .insert(
        demo.segments.map((s) => ({
          workspace_id: workspaceId,
          business_profile_id: profile!.id,
          strategy_id: strategy.id,
          ...s,
        }))
      )
      .select('id');
    segmentIds = (segments ?? []).map((s) => s.id);
  }

  // 5. Insert content ideas
  const { data: ideas } = await supabase
    .from('content_ideas')
    .insert(
      demo.ideas.map((idea) => ({
        workspace_id: workspaceId,
        business_profile_id: profile!.id,
        audience_segment_id: segmentIds[0] ?? null,
        ...idea,
      }))
    )
    .select('id');
  const ideaIds = (ideas ?? []).map((i) => i.id);

  // 6. Insert prospects with consistent first-reached timestamps
  const prospectRows = demo.prospects.map((p) => {
    const contactedAt =
      p.contactedDaysAgo !== undefined ? daysAgoIso(p.contactedDaysAgo) : null;
    const repliedAt =
      p.repliedDaysAgo !== undefined ? daysAgoIso(p.repliedDaysAgo) : null;
    const meetingAt =
      p.meetingDaysAgo !== undefined ? daysAgoIso(p.meetingDaysAgo) : null;

    return {
      workspace_id: workspaceId,
      business_profile_id: profile!.id,
      audience_segment_id: segmentIds[p.segmentIndex] ?? segmentIds[0] ?? null,
      full_name: p.full_name,
      job_title: p.job_title,
      company: p.company,
      supplied_notes: p.supplied_notes,
      status: p.status,
      first_contacted_at: contactedAt,
      first_replied_at: repliedAt,
      first_meeting_booked_at: meetingAt,
    };
  });

  const { data: prospects } = await supabase
    .from('prospects')
    .insert(prospectRows)
    .select('id');
  const prospectIds = (prospects ?? []).map((p) => p.id);

  // 7. Insert append-only prospect_events matching each prospect's progression
  const events: Database['public']['Tables']['prospect_events']['Insert'][] = [];
  demo.prospects.forEach((p, idx) => {
    const pid = prospectIds[idx];
    if (!pid) return;
    if (p.contactedDaysAgo !== undefined) {
      events.push({
        workspace_id: workspaceId,
        prospect_id: pid,
        actor_user_id: null,
        event_type: 'status_changed',
        previous_status: 'new',
        next_status: 'contacted',
        occurred_at: daysAgoIso(p.contactedDaysAgo),
        note: p.status === 'contacted' ? (p.eventNote ?? 'Sent manual outreach') : 'Sent manual connection note',
      });
    }
    if (p.repliedDaysAgo !== undefined) {
      events.push({
        workspace_id: workspaceId,
        prospect_id: pid,
        actor_user_id: null,
        event_type: 'status_changed',
        previous_status: 'contacted',
        next_status: 'replied',
        occurred_at: daysAgoIso(p.repliedDaysAgo),
        note: p.status === 'replied' ? (p.eventNote ?? 'Prospect replied') : 'Prospect replied with interest',
      });
    }
    if (p.meetingDaysAgo !== undefined) {
      events.push({
        workspace_id: workspaceId,
        prospect_id: pid,
        actor_user_id: null,
        event_type: 'status_changed',
        previous_status: 'replied',
        next_status: 'meeting_booked',
        occurred_at: daysAgoIso(p.meetingDaysAgo),
        note: p.eventNote ?? 'Booked consultation',
      });
    }
    if (p.status === 'closed') {
      events.push({
        workspace_id: workspaceId,
        prospect_id: pid,
        actor_user_id: null,
        event_type: 'status_changed',
        previous_status: 'new',
        next_status: 'closed',
        occurred_at: daysAgoIso(1),
        note: 'Not looking right now (fictional demo)',
      });
    }
  });
  if (events.length > 0) {
    await supabase.from('prospect_events').insert(events);
  }

  // 8. Insert sample post & outreach drafts
  const draftRows: Database['public']['Tables']['drafts']['Insert'][] = [
    {
      workspace_id: workspaceId,
      business_profile_id: profile.id,
      content_idea_id: ideaIds[demo.samplePost.ideaIndex] ?? ideaIds[0] ?? null,
      prospect_id: null,
      kind: 'post',
      title: demo.samplePost.title,
      body: demo.samplePost.body,
      revision: 1,
      status: 'approved',
      approved_revision: 1,
      approved_by: null,
      approved_at: daysAgoIso(1),
      provider: 'seed',
      model: 'demo-v1',
    },
  ];

  const targetOutreachProspectId = prospectIds[demo.sampleOutreach.prospectIndex];
  if (targetOutreachProspectId) {
    draftRows.push(
      {
        workspace_id: workspaceId,
        business_profile_id: profile.id,
        content_idea_id: null,
        prospect_id: targetOutreachProspectId,
        kind: 'connection_note',
        title: null,
        body: demo.sampleOutreach.connection_note,
        revision: 1,
        status: 'draft',
        provider: 'seed',
        model: 'demo-v1',
      },
      {
        workspace_id: workspaceId,
        business_profile_id: profile.id,
        content_idea_id: null,
        prospect_id: targetOutreachProspectId,
        kind: 'opening_message',
        title: null,
        body: demo.sampleOutreach.opening_message,
        revision: 1,
        status: 'draft',
        provider: 'seed',
        model: 'demo-v1',
      }
    );
  }
  await supabase.from('drafts').insert(draftRows);

  // 9. Insert follow-up tasks
  const taskRows = demo.followUps
    .map((f) => {
      const pid = prospectIds[f.prospectIndex];
      if (!pid) return null;
      return {
        workspace_id: workspaceId,
        prospect_id: pid,
        due_at: daysFromNowIso(f.dueInDays),
        note: f.note,
      };
    })
    .filter((t): t is NonNullable<typeof t> => t !== null);

  if (taskRows.length > 0) {
    await supabase.from('follow_up_tasks').insert(taskRows);
  }

  return { profile, seeded: true };
}
