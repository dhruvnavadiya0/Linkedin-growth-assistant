import { createClient } from '@/lib/supabase/server';
import { getActiveBusinessProfile } from '@/lib/supabase/active-profile';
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

  const { data: workspaces, error: wsError } = await supabase
    .from('workspaces')
    .select('id, name')
    .order('created_at', { ascending: true })
    .limit(1);

  if (wsError) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-lg rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900 space-y-2">
          <h2 className="font-semibold">Database setup or permission error</h2>
          <p className="font-mono text-xs">{wsError.message} ({wsError.code})</p>
          <p className="text-xs text-rose-800">
            Make sure you ran <code>supabase/migrations/202612220001_initial_schema.sql</code>,{' '}
            <code>202612220002_rpc_and_transitions.sql</code>,{' '}
            <code>202612220003_no_login_mode.sql</code>, and <code>supabase/seed.sql</code> in your Supabase SQL Editor.
          </p>
        </div>
      </div>
    );
  }

  let activeWorkspace: { id: string; name: string } | undefined = workspaces?.[0];

  if (!activeWorkspace) {
    const { data: created } = await supabase
      .from('workspaces')
      .insert({ name: 'Prospect Studio', timezone: 'Asia/Kolkata' })
      .select('id, name')
      .single();
    activeWorkspace = created ?? undefined;
  }

  const workspaceId = activeWorkspace?.id;
  const workspaceName = activeWorkspace?.name ?? 'Prospect Studio';

  let activeProfileId: string | null = null;
  let activeProfileName: string | null = null;
  let profileOptions: Array<{ id: string; name: string }> = [];

  if (workspaceId) {
    const { activeProfile, profiles } = await getActiveBusinessProfile(supabase, workspaceId);
    activeProfileId = activeProfile?.id ?? null;
    activeProfileName = activeProfile?.name ?? null;
    profileOptions = profiles.map((p) => ({ id: p.id, name: p.name }));
  }

  return (
    <WorkspaceShell
      workspaceName={workspaceName}
      activeProfileId={activeProfileId}
      activeProfileName={activeProfileName}
      profiles={profileOptions}
    >
      {children}
    </WorkspaceShell>
  );
}
