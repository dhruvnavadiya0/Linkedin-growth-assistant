import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { ACTIVE_PROFILE_COOKIE } from '@/lib/supabase/active-profile';
import { apiError } from '@/lib/utils';

const schema = z.object({
  profileId: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid profileId', 400);
    }

    const { supabase, workspaceId } = await requireWorkspaceContext();
    const { data: profile } = await supabase
      .from('business_profiles')
      .select('id, name')
      .eq('id', parsed.data.profileId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (!profile) {
      return apiError('Business profile not found', 404);
    }

    const res = NextResponse.json({ profile });
    res.cookies.set(ACTIVE_PROFILE_COOKIE, profile.id, {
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
    return apiError('Failed to switch business profile', 500);
  }
}
