import { requireWorkspaceContext } from '@/lib/supabase/server';
import { computeDashboardMetrics } from '@/lib/domain/metrics';
import { DashboardOverview } from '@/components/dashboard/dashboard-overview';

export default async function DashboardPage() {
  const { supabase, workspaceId } = await requireWorkspaceContext();

  const [{ data: profiles }, { data: prospects }, { data: tasks }] = await Promise.all([
    supabase
      .from('business_profiles')
      .select('id')
      .eq('workspace_id', workspaceId)
      .limit(1),
    supabase
      .from('prospects')
      .select('*')
      .eq('workspace_id', workspaceId)
      .is('archived_at', null),
    supabase
      .from('follow_up_tasks')
      .select('*, prospects(full_name, company, status)')
      .eq('workspace_id', workspaceId)
      .order('due_at', { ascending: true }),
  ]);

  const metrics = computeDashboardMetrics({
    prospects: prospects ?? [],
    tasks: tasks ?? [],
    days: 14,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Workspace Overview
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Derived from your manually recorded prospect stages and follow-up tasks.
        </p>
      </div>

      <DashboardOverview
        initialMetrics={metrics}
        initialTasks={(tasks ?? []) as never}
        hasProfile={(profiles?.length ?? 0) > 0}
      />
    </div>
  );
}
