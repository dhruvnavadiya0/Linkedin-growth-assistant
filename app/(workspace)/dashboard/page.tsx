import Link from 'next/link';
import { PenLine, Target } from 'lucide-react';
import { Coast } from '@/components/dashboard/coast';
import { requireWorkspaceContext } from '@/lib/supabase/server';
import { getActiveBusinessProfile } from '@/lib/supabase/active-profile';
import { computeDashboardMetrics } from '@/lib/domain/metrics';
import { DashboardOverview } from '@/components/dashboard/dashboard-overview';

export default async function DashboardPage() {
  const { supabase, workspaceId } = await requireWorkspaceContext();
  const { activeProfile } = await getActiveBusinessProfile(supabase, workspaceId);

  const { data: prospects } = activeProfile
    ? await supabase
        .from('prospects')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('business_profile_id', activeProfile.id)
        .is('archived_at', null)
    : { data: [] };

  const prospectIds = (prospects ?? []).map((p) => p.id);
  const { data: tasks } =
    prospectIds.length > 0
      ? await supabase
          .from('follow_up_tasks')
          .select('*, prospects(full_name, company, status)')
          .eq('workspace_id', workspaceId)
          .in('prospect_id', prospectIds)
          .order('due_at', { ascending: true })
      : { data: [] };

  const metrics = computeDashboardMetrics({
    prospects: prospects ?? [],
    tasks: tasks ?? [],
    days: 14,
  });

  return (
    <div className="space-y-5">
      <section className="relative isolate overflow-hidden rounded-2xl bg-[#ffebcf] px-5 py-6 sm:px-7 sm:py-7">
        <Coast />
        <div className="relative">
          <h1 className="overview-title text-slate-900">Growth <em className="font-normal">overview</em></h1>
          <p className="mt-1.5 text-sm text-slate-600 sm:max-w-[54%]">
            {activeProfile
              ? `Tracking LinkedIn outreach, replies, and meetings for ${activeProfile.name}.`
              : 'Track your LinkedIn outreach, replies, and meetings.'}
          </p>
          <div className="mt-5 flex max-md:flex-col max-md:items-start gap-3 text-[13px] font-semibold">
            <Link href="/audiences" className="flex items-center gap-2 rounded-lg bg-[#382749] px-4 py-2.5 text-white hover:bg-indigo-700">
              <Target size={17}/> Find audiences
            </Link>
            <Link href="/content" className="flex items-center gap-2 rounded-lg border border-[#d7bea4] bg-[#fffdf8] px-4 py-2.5 text-slate-900 hover:bg-slate-50">
              <PenLine size={16}/> Draft LinkedIn post
            </Link>
          </div>
        </div>
      </section>
      <DashboardOverview
        key={activeProfile?.id ?? 'none'}
        initialMetrics={metrics}
        initialTasks={(tasks ?? []) as never}
        hasProfile={Boolean(activeProfile)}
      />
    </div>
  );
}
