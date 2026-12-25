import { PageHeading } from '@/components/layout/page-heading';
import { requireWorkspaceContext } from '@/lib/supabase/server';
import { AudienceFinder } from '@/components/audiences/audience-finder';

export default async function AudiencesPage() {
  const { supabase, workspaceId } = await requireWorkspaceContext();

  const { data: profiles } = await supabase
    .from('business_profiles')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true })
    .limit(1);

  const profile = profiles?.[0] ?? null;

  const [{ data: strategies }, { data: segments }] = profile
    ? await Promise.all([
        supabase
          .from('audience_strategies')
          .select('*')
          .eq('workspace_id', workspaceId)
          .eq('business_profile_id', profile.id)
          .order('created_at', { ascending: false }),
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
        <h1 className="text-slate-900">
          Audience Finder
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Generate target roles, industries, and manual LinkedIn search criteria. Pain points are hypotheses to verify manually.
        </p>
      </PageHeading>

      <AudienceFinder
        profile={profile}
        initialStrategies={strategies ?? []}
        initialSegments={segments ?? []}
      />
    </div>
  );
}
