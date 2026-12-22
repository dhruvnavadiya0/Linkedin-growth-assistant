import { createServerClient, type CookieOptions } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import type { Database, WorkspaceRole } from '@/lib/db/database.types';

export async function createClient(): Promise<SupabaseClient<Database>> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      'Supabase environment variables are missing. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.'
    );
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where setting cookies is a no-op.
        }
      },
    },
  }) as unknown as SupabaseClient<Database>;
}

export interface WorkspaceContext {
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
  userEmail: string | null;
  workspaceId: string;
          role: WorkspaceRole;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function requireWorkspaceContext(
  requestedWorkspaceId?: string | null
): Promise<WorkspaceContext> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new AuthError('Authentication required', 401);
  }

  let query = supabase
    .from('workspace_members')
    .select('workspace_id, role')
    .eq('user_id', user.id);

  if (requestedWorkspaceId) {
    query = query.eq('workspace_id', requestedWorkspaceId);
  }

  const { data: memberships, error: memberError } = await query
    .order('created_at', { ascending: true })
    .limit(1);

  if (memberError) {
    throw new AuthError('Failed to verify workspace membership', 500);
  }

  const membership = memberships?.[0];
  if (!membership) {
    throw new AuthError(
      requestedWorkspaceId
        ? 'Forbidden: you do not have access to this workspace'
        : 'No workspace found for this account',
      requestedWorkspaceId ? 403 : 404
    );
  }

  return {
    supabase,
    userId: user.id,
    userEmail: user.email ?? null,
    workspaceId: membership.workspace_id,
    role: membership.role as WorkspaceRole,
  };
}
