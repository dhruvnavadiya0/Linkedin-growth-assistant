import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/utils';
import { WorkspaceShell } from '@/components/layout/workspace-shell';

export const dynamic = 'force-dynamic';

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          <h2 className="font-semibold">Supabase environment not configured</h2>
          <p className="mt-1">
            Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to{' '}
            <code className="font-mono">.env.local</code> and restart the server.
          </p>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  let { data: memberships } = await supabase
    .from('workspace_members')
    .select('workspace_id, workspaces(name)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1);

  if (!memberships || memberships.length === 0) {
    await supabase.rpc('create_workspace_with_owner', {
      p_name: 'My Prospect Studio',
      p_timezone: 'Asia/Kolkata',
    });

    const refreshed = await supabase
      .from('workspace_members')
      .select('workspace_id, workspaces(name)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .limit(1);
    memberships = refreshed.data;
  }

  const activeMembership = memberships?.[0];
  const workspaceId = activeMembership?.workspace_id;
  const workspaceName =
    (activeMembership?.workspaces as { name?: string } | null)?.name ??
    'Prospect Studio';

  let activeProfileName: string | null = null;
  if (workspaceId) {
    const { data: profiles } = await supabase
      .from('business_profiles')
      .select('name')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: true })
      .limit(1);
    activeProfileName = profiles?.[0]?.name ?? null;
  }

  return (
    <WorkspaceShell
      userEmail={user.email ?? null}
      workspaceName={workspaceName}
      activeProfileName={activeProfileName}
    >
      {children}
    </WorkspaceShell>
  );
}
