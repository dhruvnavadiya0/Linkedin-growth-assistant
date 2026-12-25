import { cookies } from 'next/headers';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/db/database.types';

export const ACTIVE_PROFILE_COOKIE = 'ps_active_profile_id';

export type BusinessProfileRow = Database['public']['Tables']['business_profiles']['Row'];

export async function getWorkspaceProfiles(
  supabase: SupabaseClient<Database>,
  workspaceId: string
): Promise<BusinessProfileRow[]> {
  const { data } = await supabase
    .from('business_profiles')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true });
  return data ?? [];
}

export async function getActiveBusinessProfile(
  supabase: SupabaseClient<Database>,
  workspaceId: string
): Promise<{ activeProfile: BusinessProfileRow | null; profiles: BusinessProfileRow[] }> {
  const profiles = await getWorkspaceProfiles(supabase, workspaceId);
  if (profiles.length === 0) {
    return { activeProfile: null, profiles: [] };
  }

  const cookieStore = await cookies();
  const cookieId = cookieStore.get(ACTIVE_PROFILE_COOKIE)?.value;

  if (cookieId) {
    const matched = profiles.find((p) => p.id === cookieId);
    if (matched) return { activeProfile: matched, profiles };
  }

  // Default to Auraa Media Studio if present, otherwise first profile
  const auraa = profiles.find((p) => p.name.toLowerCase() === 'auraa media studio');
  return { activeProfile: auraa ?? profiles[0], profiles };
}
