import { NextRequest, NextResponse } from 'next/server';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { apiError } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const businessProfileId = request.nextUrl.searchParams.get('businessProfileId');
    const { supabase, workspaceId } = await requireWorkspaceContext();

    let stratQuery = supabase
      .from('audience_strategies')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false });

    let segQuery = supabase
      .from('audience_segments')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false });

    if (businessProfileId) {
      stratQuery = stratQuery.eq('business_profile_id', businessProfileId);
      segQuery = segQuery.eq('business_profile_id', businessProfileId);
    }

    const [{ data: strategies, error: sErr }, { data: segments, error: segErr }] =
      await Promise.all([stratQuery, segQuery]);

    if (sErr || segErr) {
      return apiError('Failed to load audience strategies', 500);
    }

    return NextResponse.json({
      strategies: strategies ?? [],
      segments: segments ?? [],
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}
