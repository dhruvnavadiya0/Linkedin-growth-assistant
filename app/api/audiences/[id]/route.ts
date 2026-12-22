import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { apiError } from '@/lib/utils';

const updateSegmentSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  job_titles: z.array(z.string().trim().min(1)).max(10).optional(),
  industries: z.array(z.string().trim().min(1)).max(10).optional(),
  search_keywords: z.array(z.string().trim().min(1)).max(12).optional(),
  search_queries: z.array(z.string().trim().min(1)).max(10).optional(),
  pain_points: z.array(z.string().trim().min(1)).max(10).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = updateSegmentSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid segment update', 400, parsed.error.flatten().fieldErrors);
    }

    const { supabase, workspaceId } = await requireWorkspaceContext();

    const { data, error } = await supabase
      .from('audience_segments')
      .update(parsed.data)
      .eq('id', id)
      .eq('workspace_id', workspaceId)
      .select('*')
      .maybeSingle();

    if (error) {
      return apiError('Failed to update segment', 500);
    }
    if (!data) {
      return apiError('Segment not found', 404);
    }

    return NextResponse.json({ segment: data });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}
