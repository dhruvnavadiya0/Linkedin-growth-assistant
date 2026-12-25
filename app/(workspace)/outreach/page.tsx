import { PageHeading } from '@/components/layout/page-heading';
import { requireWorkspaceContext } from '@/lib/supabase/server';
import { getActiveBusinessProfile } from '@/lib/supabase/active-profile';
import { OutreachAssistant } from '@/components/outreach/outreach-assistant';

export default async function OutreachPage() {
  const { supabase, workspaceId } = await requireWorkspaceContext();
  const { activeProfile: profile } = await getActiveBusinessProfile(supabase, workspaceId);

  const [{ data: segments }, { data: prospects }, { data: drafts }] = profile
    ? await Promise.all([
        supabase
          .from('audience_segments')
          .select('*')
          .eq('workspace_id', workspaceId)
          .eq('business_profile_id', profile.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('prospects')
          .select('*')
          .eq('workspace_id', workspaceId)
          .eq('business_profile_id', profile.id)
          .is('archived_at', null)
          .order('updated_at', { ascending: false }),
        supabase
          .from('drafts')
          .select('*')
          .eq('workspace_id', workspaceId)
          .eq('business_profile_id', profile.id)
          .neq('kind', 'post')
          .order('created_at', { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  return (
    <div className="space-y-6">
      <PageHeading tone="gold">
        <h1 className="text-slate-900">Outreach Assistant</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add prospect details manually, generate a grounded 4-step message sequence, approve each draft, and copy for manual sending.
        </p>
      </PageHeading>

      <OutreachAssistant
        key={profile?.id ?? 'none'}
        profile={profile}
        segments={segments ?? []}
        initialProspects={prospects ?? []}
        initialDrafts={drafts ?? []}
      />
    </div>
  );
}
