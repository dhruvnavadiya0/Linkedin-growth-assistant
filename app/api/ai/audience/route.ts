import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { enforceAiRateLimit } from '@/lib/ai/rate-limit';
import { toSanitizedAiError } from '@/lib/ai/errors';
import { generateStructured } from '@/lib/ai/provider';
import { audienceStrategyOutputSchema } from '@/lib/ai/schemas';
import { audienceStrategyJsonSchema } from '@/lib/ai/json-schemas';
import { buildAudiencePrompt } from '@/lib/ai/prompts';
import { apiError } from '@/lib/utils';

export const maxDuration = 60;

const requestSchema = z.object({
  businessProfileId: z.string().uuid(),
  focusBrief: z.string().trim().max(1000).optional().default(''),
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

    const { data: profile, error: profileError } = await supabase
      .from('business_profiles')
      .select('*')
      .eq('id', parsed.data.businessProfileId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (profileError) {
      return apiError('Failed to load business profile', 500);
    }
    if (!profile) {
      return apiError('Business profile not found', 404);
    }

    const { systemPrompt, userPrompt } = buildAudiencePrompt(
      profile,
      parsed.data.focusBrief
    );

    const aiResult = await generateStructured({
      systemPrompt,
      userPrompt,
      jsonSchema: audienceStrategyJsonSchema,
      zodSchema: audienceStrategyOutputSchema,
    });

    const { data: strategy, error: stratError } = await supabase
      .from('audience_strategies')
      .insert({
        workspace_id: workspaceId,
        business_profile_id: profile.id,
        input_snapshot: {
          name: profile.name,
          services: profile.services,
          target_customer: profile.target_customer,
          geography: profile.geography,
          focusBrief: parsed.data.focusBrief,
        },
        provider: aiResult.provider,
        model: aiResult.model,
      })
      .select('*')
      .single();

    if (stratError || !strategy) {
      return apiError('Failed to persist audience strategy', 500);
    }

    const segmentRows = aiResult.data.segments.map((seg) => ({
      workspace_id: workspaceId,
      business_profile_id: profile.id,
      strategy_id: strategy.id,
      name: seg.name,
      job_titles: seg.jobTitles,
      industries: seg.industries,
      company_sizes: seg.companySizes,
      search_keywords: seg.searchKeywords,
      search_queries: seg.searchQueries,
      pain_points: seg.painPoints,
      research_questions: seg.researchQuestions,
    }));

    const { data: segments, error: segError } = await supabase
      .from('audience_segments')
      .insert(segmentRows)
      .select('*');

    if (segError || !segments) {
      return apiError('Failed to persist audience segments', 500);
    }

    return NextResponse.json(
      {
        strategy,
        segments,
        provider: aiResult.provider,
        model: aiResult.model,
      },
      { status: 201 }
    );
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
