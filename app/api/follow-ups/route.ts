import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { apiError } from '@/lib/utils';

const createTaskSchema = z.object({
  prospectId: z.string().uuid(),
  dueAt: z.string().datetime(),
  note: z.string().trim().max(500).optional().nullable(),
});

const patchTaskSchema = z.object({
  id: z.string().uuid(),
  completed: z.boolean(),
});

export async function GET() {
  try {
    const { supabase, workspaceId } = await requireWorkspaceContext();

    const { data, error } = await supabase
      .from('follow_up_tasks')
      .select('*, prospects(full_name, company, status)')
      .eq('workspace_id', workspaceId)
      .order('due_at', { ascending: true });

    if (error) {
      return apiError('Failed to load follow-up tasks', 500);
    }

    return NextResponse.json({ tasks: data ?? [] });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = createTaskSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid follow-up task', 400, parsed.error.flatten());
    }

    const { supabase, workspaceId } = await requireWorkspaceContext();

    const { data: prospect } = await supabase
      .from('prospects')
      .select('id')
      .eq('id', parsed.data.prospectId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (!prospect) {
      return apiError('Prospect not found in this workspace', 404);
    }

    const { data: task, error } = await supabase
      .from('follow_up_tasks')
      .insert({
        workspace_id: workspaceId,
        prospect_id: parsed.data.prospectId,
        due_at: parsed.data.dueAt,
        note: parsed.data.note ?? null,
      })
      .select('*')
      .single();

    if (error || !task) {
      return apiError('Failed to create follow-up task', 500);
    }

    return NextResponse.json({ task }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = patchTaskSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid follow-up update', 400, parsed.error.flatten());
    }

    const { supabase, workspaceId } = await requireWorkspaceContext();

    const { data: task, error } = await supabase
      .from('follow_up_tasks')
      .update({
        completed_at: parsed.data.completed ? new Date().toISOString() : null,
      })
      .eq('id', parsed.data.id)
      .eq('workspace_id', workspaceId)
      .select('*')
      .maybeSingle();

    if (error) {
      return apiError('Failed to update follow-up task', 500);
    }
    if (!task) {
      return apiError('Follow-up task not found', 404);
    }

    return NextResponse.json({ task });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}
