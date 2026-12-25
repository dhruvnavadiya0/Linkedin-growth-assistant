import { PageHeading } from '@/components/layout/page-heading';
import { requireWorkspaceContext } from '@/lib/supabase/server';
import { DraftLibrary } from '@/components/content/draft-library';

export default async function DraftsPage() {
  const { supabase, workspaceId } = await requireWorkspaceContext();

  const { data: drafts } = await supabase
    .from('drafts')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('updated_at', { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeading tone="peach">
        <h1 className="text-slate-900">
          Draft Library
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Browse, filter, approve, and copy saved posts and outreach messages.
        </p>
      </PageHeading>

      <DraftLibrary initialDrafts={drafts ?? []} />
    </div>
  );
}
