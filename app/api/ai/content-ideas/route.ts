import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/ai/rate-limit';
import { generateStructured } from '@/lib/ai/provider';
import { contentIdeasOutputSchema } from '@/lib/ai/schemas';
import { contentIdeasJsonSchema } from '@/lib/ai/json-schemas';
import { buildContentIdeasPrompt } from '@/lib/ai/prompts';
import { apiError } from '@/lib/utils';

export const maxDuration = 60;

const requestSchema = z.object({
  businessProfileId: z.string().uuid(),
  audienceSegmentId: z.string().uuid().optional().nullable(),
  topicFocus: z.string().trim().max(500).optional().default(''),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid request parameters', 400, parsed.error.flatten().fieldErrors);
    }

    const { supabase, workspaceId, userId } = await requireWorkspaceContext();

    const rate = checkRateLimit(`ai:${workspaceId}:${userId}`, 10, 60_000);
    if (!rate.allowed) {
      return apiError(`Rate limit exceeded. Try again in ${rate.retryAfterSeconds}s.`, 429);
    }

    const { data: profile } = await supabase
      .from('business_profiles')
      .select('*')
      .eq('id', parsed.data.businessProfileId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (!profile) {
      return apiError('Business profile not found', 404);
    }

    let segment = null;
    if (parsed.data.audienceSegmentId) {
      const { data: segData } = await supabase
        .from('audience_segments')
        .select('*')
        .eq('id', parsed.data.audienceSegmentId)
        .eq('workspace_id', workspaceId)
        .eq('business_profile_id', profile.id)
        .maybeSingle();

      if (!segData) {
        return apiError('Audience segment not found for this business profile', 404);
      }
      segment = segData;
    }

    const { systemPrompt, userPrompt } = buildContentIdeasPrompt(
      profile,
      segment,
      parsed.data.topicFocus
    );

    const aiResult = await generateStructured({
      systemPrompt,
      userPrompt,
      jsonSchema: contentIdeasJsonSchema,
      zodSchema: contentIdeasOutputSchema,
    });

    const rows = aiResult.data.ideas.map((idea) => ({
      workspace_id: workspaceId,
      business_profile_id: profile.id,
      audience_segment_id: segment?.id ?? null,
      title: idea.title,
      hook: idea.hook,
      angle: idea.angle,
      cta: idea.cta,
    }));

    const { data: savedIdeas, error } = await supabase
      .from('content_ideas')
      .insert(rows)
      .select('*');

    if (error || !savedIdeas) {
      return apiError('Failed to save content ideas', 500);
    }

    return NextResponse.json(
      {
        ideas: savedIdeas,
        provider: aiResult.provider,
        model: aiResult.model,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError(err instanceof Error ? err.message : 'Failed to generate ideas', 500);
  }
}
