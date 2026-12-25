import { PageHeading } from '@/components/layout/page-heading';
import { requireWorkspaceContext } from '@/lib/supabase/server';
import { getActiveBusinessProfile } from '@/lib/supabase/active-profile';
import { DraftLibrary } from '@/components/content/draft-library';

export default async function DraftsPage() {
  const { supabase, workspaceId } = await requireWorkspaceContext();
  const { activeProfile: profile } = await getActiveBusinessProfile(supabase, workspaceId);

  const { data: drafts } = profile
    ? await supabase
        .from('drafts')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('business_profile_id', profile.id)
        .order('updated_at', { ascending: false })
    : { data: [] };

  return (
    <div className="space-y-6">
      <PageHeading tone="peach">
        <h1 className="text-slate-900">Draft Library</h1>
        <p className="mt-1 text-sm text-slate-600">
          Browse, filter, approve, and copy saved posts and outreach messages.
        </p>
      </PageHeading>

      <DraftLibrary key={profile?.id ?? 'none'} initialDrafts={drafts ?? []} />
    </div>
  );
}
