import { PageHeading } from '@/components/layout/page-heading';
import { requireWorkspaceContext } from '@/lib/supabase/server';
import { getActiveBusinessProfile } from '@/lib/supabase/active-profile';
import { ProspectsBoard } from '@/components/prospects/prospects-board';

export default async function ProspectsPage() {
  const { supabase, workspaceId } = await requireWorkspaceContext();
  const { activeProfile: profile } = await getActiveBusinessProfile(supabase, workspaceId);

  const [{ data: prospects }, { data: segments }] = profile
    ? await Promise.all([
        supabase
          .from('prospects')
          .select('*')
          .eq('workspace_id', workspaceId)
          .eq('business_profile_id', profile.id)
          .is('archived_at', null)
          .order('updated_at', { ascending: false }),
        supabase
          .from('audience_segments')
          .select('*')
          .eq('workspace_id', workspaceId)
          .eq('business_profile_id', profile.id)
          .order('created_at', { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <div className="space-y-6">
      <PageHeading tone="mint">
        <h1 className="text-slate-900">Prospects Pipeline</h1>
        <p className="mt-1 text-sm text-slate-600">
          Track manually recorded outreach stages from New to Contacted, Replied, and Meeting Booked.
        </p>
      </PageHeading>

      <ProspectsBoard
        key={profile?.id ?? 'none'}
        initialProspects={prospects ?? []}
        segments={segments ?? []}
      />
    </div>
  );
}
