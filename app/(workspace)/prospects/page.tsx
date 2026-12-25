import { PageHeading } from '@/components/layout/page-heading';
import { requireWorkspaceContext } from '@/lib/supabase/server';
import { ProspectsBoard } from '@/components/prospects/prospects-board';

export default async function ProspectsPage() {
  const { supabase, workspaceId } = await requireWorkspaceContext();

  const [{ data: prospects }, { data: segments }] = await Promise.all([
    supabase
      .from('prospects')
      .select('*')
      .eq('workspace_id', workspaceId)
      .is('archived_at', null)
      .order('updated_at', { ascending: false }),
    supabase
      .from('audience_segments')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeading tone="mint">
        <h1 className="text-slate-900">
          Prospects Pipeline
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Track manually recorded outreach stages from New to Contacted, Replied, and Meeting Booked.
        </p>
      </PageHeading>

      <ProspectsBoard
        initialProspects={prospects ?? []}
        segments={segments ?? []}
      />
    </div>
  );
}
