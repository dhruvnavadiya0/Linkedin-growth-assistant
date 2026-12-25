import { NextRequest, NextResponse } from 'next/server';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { businessProfileInputSchema } from '@/lib/domain/business-profile';
import { ACTIVE_PROFILE_COOKIE } from '@/lib/supabase/active-profile';
import { apiError } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const requestedWorkspaceId = request.nextUrl.searchParams.get('workspaceId');
    const { supabase, workspaceId } = await requireWorkspaceContext(requestedWorkspaceId);

    const { data, error } = await supabase
      .from('business_profiles')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: true });

    if (error) {
      return apiError('Failed to load business profiles', 500);
    }

    return NextResponse.json({ workspaceId, profiles: data ?? [] });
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
    if (!body || typeof body !== 'object') {
      return apiError('Invalid JSON request body', 400);
    }

    const requestedWorkspaceId =
      typeof (body as Record<string, unknown>).workspaceId === 'string'
        ? ((body as Record<string, unknown>).workspaceId as string)
        : null;

    const { supabase, workspaceId } = await requireWorkspaceContext(requestedWorkspaceId);

    const parsed = businessProfileInputSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.flatten().fieldErrors);
    }

    const { data, error } = await supabase
      .from('business_profiles')
      .insert({
        workspace_id: workspaceId,
        name: parsed.data.name,
        description: parsed.data.description,
        services: parsed.data.services,
        target_customer: parsed.data.target_customer,
        geography: parsed.data.geography ?? null,
        tone: parsed.data.tone,
        cta: parsed.data.cta ?? null,
      })
      .select('*')
      .single();

    if (error || !data) {
      return apiError('Failed to create business profile', 500);
    }

    const res = NextResponse.json({ profile: data }, { status: 201 });
    res.cookies.set(ACTIVE_PROFILE_COOKIE, data.id, {
      httpOnly: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    });
    return res;
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError('Unexpected server error', 500);
  }
}
