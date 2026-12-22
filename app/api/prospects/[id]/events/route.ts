import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { apiError } from '@/lib/utils';

const createEventSchema = z.object({
  eventType: z.enum(['note_added', 'follow_up_logged']).default('note_added'),
  note: z.string().trim().min(1, 'Note is required').max(1000),
  occurredAt: z.string().datetime().optional(),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { supabase, workspaceId } = await requireWorkspaceContext();

    const { data, error } = await supabase
      .from('prospect_events')
      .select('*')
      .eq('prospect_id', id)
      .eq('workspace_id', workspaceId)
      .order('occurred_at', { ascending: false });

    if (error) {
      return apiError('Failed to load prospect events', 500);
    }

    return NextResponse.json({ events: data ?? [] });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid event payload', 400, parsed.error.flatten());
    }

    const { supabase, workspaceId, userId } = await requireWorkspaceContext();

    const { data: prospect } = await supabase
      .from('prospects')
      .select('id, status')
      .eq('id', id)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (!prospect) {
      return apiError('Prospect not found', 404);
    }

    const { data: event, error } = await supabase
      .from('prospect_events')
      .insert({
        workspace_id: workspaceId,
        prospect_id: id,
        actor_user_id: userId,
        event_type: parsed.data.eventType,
        previous_status: prospect.status,
        next_status: prospect.status,
        occurred_at: parsed.data.occurredAt ?? new Date().toISOString(),
        note: parsed.data.note,
      })
      .select('*')
      .single();

    if (error || !event) {
      return apiError('Failed to record interaction event', 500);
    }

    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}
