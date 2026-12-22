import { createServerClient, type CookieOptions } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import type { Database, WorkspaceRole } from '@/lib/db/database.types';

export async function createClient(): Promise<SupabaseClient<Database>> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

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
  userId: string | null;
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

  let query = supabase
    .from('workspaces')
    .select('id, name');

  if (requestedWorkspaceId) {
    query = query.eq('id', requestedWorkspaceId);
  }

  const { data: workspaces, error: wsError } = await query
    .order('created_at', { ascending: true })
    .limit(1);

  if (wsError) {
    console.error('[requireWorkspaceContext] workspaces query failed:', wsError);
    throw new AuthError(
      `Failed to load workspace: ${wsError.message} (${wsError.code ?? 'unknown'})`,
      500
    );
  }

  let workspace = workspaces?.[0];

  if (!workspace && !requestedWorkspaceId) {
    const { data: created, error: createError } = await supabase
      .from('workspaces')
      .insert({ name: 'BrightBridge Automation', timezone: 'Asia/Kolkata' })
      .select('id, name')
      .single();

    if (createError || !created) {
      throw new AuthError(
        `Failed to initialize workspace: ${createError?.message ?? 'unknown'}`,
        500
      );
    }
    workspace = created;
  }

  if (!workspace) {
    throw new AuthError('Workspace not found', 404);
  }

  return {
    supabase,
    userId: null,
    userEmail: null,
    workspaceId: workspace.id,
    role: 'owner',
  };
}
