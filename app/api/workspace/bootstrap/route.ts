import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { apiError } from '@/lib/utils';

const bootstrapSchema = z.object({
  workspaceName: z.string().trim().min(2).max(120).default('My Prospect Studio'),
  timezone: z.string().trim().min(2).max(60).default('Asia/Kolkata'),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return apiError('Authentication required', 401);
    }

    const { data: existing } = await supabase
      .from('workspace_members')
      .select('workspace_id')
      .eq('user_id', user.id)
      .limit(1);

    if (existing && existing.length > 0) {
      return NextResponse.json({ workspaceId: existing[0].workspace_id, created: false });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = bootstrapSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid workspace parameters', 400, parsed.error.flatten().fieldErrors);
    }

    const { data, error } = await supabase.rpc('create_workspace_with_owner', {
      p_name: parsed.data.workspaceName,
      p_timezone: parsed.data.timezone,
    });

    if (error || !data) {
      return apiError('Failed to create workspace', 500);
    }

    return NextResponse.json({ workspaceId: data.id, workspace: data, created: true }, { status: 201 });
  } catch {
    return apiError('Unexpected server error', 500);
  }
}
