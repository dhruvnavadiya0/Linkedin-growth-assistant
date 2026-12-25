import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { enforceAiRateLimit } from '@/lib/ai/rate-limit';
import { toSanitizedAiError } from '@/lib/ai/errors';
import { generateStructured } from '@/lib/ai/provider';
import { fullPostOutputSchema } from '@/lib/ai/schemas';
import { fullPostJsonSchema } from '@/lib/ai/json-schemas';
import { buildFullPostPrompt } from '@/lib/ai/prompts';
import { apiError } from '@/lib/utils';

export const maxDuration = 60;

const requestSchema = z.object({
  businessProfileId: z.string().uuid(),
  contentIdeaId: z.string().uuid(),
  length: z.enum(['short', 'medium', 'long']).default('medium'),
  toneOverride: z.string().trim().max(80).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid request parameters', 400, parsed.error.flatten().fieldErrors);
    }

    const { supabase, workspaceId } = await requireWorkspaceContext();

    const rateLimited = enforceAiRateLimit(request, workspaceId);
    if (rateLimited) return rateLimited;

    const [{ data: profile }, { data: idea }] = await Promise.all([
      supabase
        .from('business_profiles')
        .select('*')
        .eq('id', parsed.data.businessProfileId)
        .eq('workspace_id', workspaceId)
        .maybeSingle(),
      supabase
        .from('content_ideas')
        .select('*')
        .eq('id', parsed.data.contentIdeaId)
        .eq('workspace_id', workspaceId)
        .eq('business_profile_id', parsed.data.businessProfileId)
        .maybeSingle(),
    ]);

    if (!profile) return apiError('Business profile not found', 404);
    if (!idea) return apiError('Content idea not found', 404);

    const { systemPrompt, userPrompt } = buildFullPostPrompt(
      profile,
      idea,
      parsed.data.length,
      parsed.data.toneOverride
    );

    const aiResult = await generateStructured({
      systemPrompt,
      userPrompt,
      jsonSchema: fullPostJsonSchema,
      zodSchema: fullPostOutputSchema,
    });

    const { data: draft, error } = await supabase
      .from('drafts')
      .insert({
        workspace_id: workspaceId,
        business_profile_id: profile.id,
        content_idea_id: idea.id,
        prospect_id: null,
        kind: 'post',
        title: aiResult.data.title,
        body: aiResult.data.body,
        revision: 1,
        status: 'draft',
        provider: aiResult.provider,
        model: aiResult.model,
        source_snapshot: {
          ideaTitle: idea.title,
          length: parsed.data.length,
          tone: parsed.data.toneOverride || profile.tone,
        },
      })
      .select('*')
      .single();

    if (error || !draft) {
      return apiError('Failed to save post draft', 500);
    }

    return NextResponse.json({ draft }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    const safe = toSanitizedAiError(err);
    const headers = safe.retryAfterSeconds
      ? { 'Retry-After': String(safe.retryAfterSeconds) }
      : undefined;
    return NextResponse.json({ error: safe.message }, { status: safe.status, headers });
  }
}
