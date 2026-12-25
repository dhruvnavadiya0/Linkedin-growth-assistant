import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { getBusinessExampleById } from '@/lib/domain/business-examples';
import { seedDemoBusiness } from '@/lib/supabase/seed-demo';
import { ACTIVE_PROFILE_COOKIE } from '@/lib/supabase/active-profile';
import { apiError } from '@/lib/utils';

const resetSchema = z.object({
  exampleId: z.string().trim().min(1),
  confirm: z.literal(true),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Explicit confirmation ({ exampleId, confirm: true }) is required.', 400);
    }

    const example = getBusinessExampleById(parsed.data.exampleId);
    if (!example) {
      return apiError('Only built-in fictional demo businesses can be reset.', 404);
    }

    const { supabase, workspaceId } = await requireWorkspaceContext();

    // Only reset the matching fictional demo profile inside the caller's workspace
    const { data: existing } = await supabase
      .from('business_profiles')
      .select('id')
      .eq('workspace_id', workspaceId)
      .eq('name', example.name)
      .maybeSingle();

    const { profile } = await seedDemoBusiness(supabase, workspaceId, example, {
      replaceProfileId: existing?.id,
      forceReseed: true,
    });

    const res = NextResponse.json({
      profile,
      reset: true,
      message: `Reset "${example.name}" back to its default fictional demo data.`,
    });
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
    return apiError(
      err instanceof Error ? err.message : 'Failed to reset demo data',
      500
    );
  }
}
