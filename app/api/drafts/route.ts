import { NextRequest, NextResponse } from 'next/server';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { apiError } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const { supabase, workspaceId } = await requireWorkspaceContext();
    const kind = request.nextUrl.searchParams.get('kind');
    const status = request.nextUrl.searchParams.get('status');
    const prospectId = request.nextUrl.searchParams.get('prospectId');

    let query = supabase
      .from('drafts')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('updated_at', { ascending: false });

    if (kind && ['post', 'connection_note', 'opening_message', 'follow_up_1', 'follow_up_2'].includes(kind)) {
      query = query.eq('kind', kind as 'post' | 'connection_note' | 'opening_message' | 'follow_up_1' | 'follow_up_2');
    }
    if (status && ['draft', 'approved', 'rejected'].includes(status)) {
      query = query.eq('status', status as 'draft' | 'approved' | 'rejected');
    }
    if (prospectId) {
      query = query.eq('prospect_id', prospectId);
    }

    const { data, error } = await query;
    if (error) {
      return apiError('Failed to load drafts', 500);
    }

    return NextResponse.json({ drafts: data ?? [] });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}
