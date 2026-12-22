import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { apiError } from '@/lib/utils';

const statusSchema = z.object({
  nextStatus: z.enum(['new', 'contacted', 'replied', 'meeting_booked', 'closed']),
  note: z.string().trim().max(500).optional().nullable(),
  occurredAt: z.string().datetime().optional(),
  isCorrection: z.boolean().optional().default(false),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = statusSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid status transition payload', 400, parsed.error.flatten());
    }

    const { supabase } = await requireWorkspaceContext();

    const { data, error } = await supabase.rpc('transition_prospect_status', {
      p_prospect_id: id,
      p_next_status: parsed.data.nextStatus,
      p_note: parsed.data.note ?? null,
      p_occurred_at: parsed.data.occurredAt,
      p_is_correction: parsed.data.isCorrection,
    });

    if (error) {
      if (error.code === 'P0002') return apiError('Prospect not found', 404);
      if (error.code === '42501') return apiError('Forbidden', 403);
      if (error.code === '22023') return apiError(error.message, 400);
      return apiError('Failed to transition prospect status', 500);
    }

    return NextResponse.json({ prospect: data });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}
