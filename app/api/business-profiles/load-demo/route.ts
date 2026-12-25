import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { getBusinessExampleById } from '@/lib/domain/business-examples';
import { seedDemoBusiness } from '@/lib/supabase/seed-demo';
import { ACTIVE_PROFILE_COOKIE } from '@/lib/supabase/active-profile';
import { apiError } from '@/lib/utils';

const schema = z.object({
  exampleId: z.string().trim().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid exampleId', 400);
    }

    const example = getBusinessExampleById(parsed.data.exampleId);
    if (!example) {
      return apiError('Demo business example not found', 404);
    }

    const { supabase, workspaceId } = await requireWorkspaceContext();
    const { profile, seeded } = await seedDemoBusiness(supabase, workspaceId, example);

    const res = NextResponse.json({ profile, seeded });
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
    return apiError(err instanceof Error ? err.message : 'Failed to load demo business', 500);
  }
}
