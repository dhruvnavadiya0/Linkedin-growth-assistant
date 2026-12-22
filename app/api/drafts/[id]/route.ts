import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { apiError } from '@/lib/utils';

const patchSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('edit'),
    expectedRevision: z.number().int().min(1),
    title: z.string().trim().max(200).nullable().optional(),
    body: z.string().trim().min(1, 'Draft body cannot be empty').max(5000),
  }),
  z.object({
    action: z.literal('approve'),
    expectedRevision: z.number().int().min(1),
  }),
  z.object({
    action: z.literal('reject'),
    expectedRevision: z.number().int().min(1),
  }),
]);

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid draft update', 400, parsed.error.flatten());
    }

    const { supabase } = await requireWorkspaceContext();

    if (parsed.data.action === 'edit') {
      const { data, error } = await supabase.rpc('update_draft_body', {
        p_draft_id: id,
        p_expected_revision: parsed.data.expectedRevision,
        p_title: parsed.data.title ?? null,
        p_body: parsed.data.body,
      });

      if (error) {
        if (error.code === '40001') return apiError('Draft was modified elsewhere. Reload and retry.', 409);
        if (error.code === 'P0002') return apiError('Draft not found', 404);
        if (error.code === '42501') return apiError('Forbidden', 403);
        return apiError('Failed to update draft', 500);
      }

      return NextResponse.json({ draft: data });
    }

    if (parsed.data.action === 'approve') {
      const { data, error } = await supabase.rpc('approve_draft', {
        p_draft_id: id,
        p_expected_revision: parsed.data.expectedRevision,
      });

      if (error) {
        if (error.code === '40001') return apiError('Draft revision mismatch. Reload and retry.', 409);
        if (error.code === 'P0002') return apiError('Draft not found', 404);
        if (error.code === '42501') return apiError('Forbidden', 403);
        return apiError('Failed to approve draft', 500);
      }

      return NextResponse.json({ draft: data });
    }

    const { data, error } = await supabase.rpc('reject_draft', {
      p_draft_id: id,
      p_expected_revision: parsed.data.expectedRevision,
    });

    if (error) {
      if (error.code === '40001') return apiError('Draft revision mismatch. Reload and retry.', 409);
      if (error.code === 'P0002') return apiError('Draft not found', 404);
      if (error.code === '42501') return apiError('Forbidden', 403);
      return apiError('Failed to reject draft', 500);
    }

    return NextResponse.json({ draft: data });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}
