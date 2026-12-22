import { NextRequest, NextResponse } from 'next/server';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { businessProfileUpdateSchema } from '@/lib/domain/business-profile';
import { apiError } from '@/lib/utils';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const requestedWorkspaceId = request.nextUrl.searchParams.get('workspaceId');
    const { supabase, workspaceId } = await requireWorkspaceContext(requestedWorkspaceId);

    const { data, error } = await supabase
      .from('business_profiles')
      .select('*')
      .eq('id', id)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (error) {
      return apiError('Failed to load business profile', 500);
    }
    if (!data) {
      return apiError('Business profile not found', 404);
    }

    return NextResponse.json({ profile: data });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return apiError('Invalid JSON request body', 400);
    }

    const requestedWorkspaceId =
      typeof (body as Record<string, unknown>).workspaceId === 'string'
        ? ((body as Record<string, unknown>).workspaceId as string)
        : null;

    const { supabase, workspaceId } = await requireWorkspaceContext(requestedWorkspaceId);

    const parsed = businessProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.flatten().fieldErrors);
    }

    const { data, error } = await supabase
      .from('business_profiles')
      .update(parsed.data)
      .eq('id', id)
      .eq('workspace_id', workspaceId)
      .select('*')
      .maybeSingle();

    if (error) {
      return apiError('Failed to update business profile', 500);
    }
    if (!data) {
      return apiError('Business profile not found', 404);
    }

    return NextResponse.json({ profile: data });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}
