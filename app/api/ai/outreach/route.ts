import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireWorkspaceContext } from '@/lib/supabase/server';
import { enforceAiRateLimit } from '@/lib/ai/rate-limit';
import { toSanitizedAiError } from '@/lib/ai/errors';
import { generateStructured } from '@/lib/ai/provider';
import { outreachSequenceOutputSchema } from '@/lib/ai/schemas';
import { outreachSequenceJsonSchema } from '@/lib/ai/json-schemas';
import { buildOutreachPrompt } from '@/lib/ai/prompts';
import { apiError } from '@/lib/utils';

export const maxDuration = 60;

const requestSchema = z.object({
  prospectId: z.string().uuid(),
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

    const { data: prospect } = await supabase
      .from('prospects')
      .select('*')
      .eq('id', parsed.data.prospectId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (!prospect) {
      return apiError('Prospect not found', 404);
    }

    const [{ data: profile }, segmentRes] = await Promise.all([
      supabase
        .from('business_profiles')
        .select('*')
        .eq('id', prospect.business_profile_id)
        .eq('workspace_id', workspaceId)
        .maybeSingle(),
      prospect.audience_segment_id
        ? supabase
            .from('audience_segments')
            .select('*')
            .eq('id', prospect.audience_segment_id)
            .eq('workspace_id', workspaceId)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

    if (!profile) {
      return apiError('Business profile not found', 404);
    }

    const { systemPrompt, userPrompt } = buildOutreachPrompt(
      profile,
      segmentRes.data,
      {
        fullName: prospect.full_name,
        jobTitle: prospect.job_title,
        company: prospect.company,
        suppliedNotes: prospect.supplied_notes,
      }
    );

    const aiResult = await generateStructured({
      systemPrompt,
      userPrompt,
      jsonSchema: outreachSequenceJsonSchema,
      zodSchema: outreachSequenceOutputSchema,
    });

    const rows = aiResult.data.messages.map((m) => ({
      workspace_id: workspaceId,
      business_profile_id: profile.id,
      content_idea_id: null,
      prospect_id: prospect.id,
      kind: m.kind,
      title: null,
      body: m.body,
      revision: 1,
      status: 'draft' as const,
      provider: aiResult.provider,
      model: aiResult.model,
      source_snapshot: {
        prospectName: prospect.full_name,
        jobTitle: prospect.job_title,
        company: prospect.company,
        suppliedNotes: prospect.supplied_notes,
      },
    }));

    const { data: savedDrafts, error } = await supabase
      .from('drafts')
      .insert(rows)
      .select('*');

    if (error || !savedDrafts) {
      return apiError('Failed to save outreach drafts', 500);
    }

    return NextResponse.json(
      {
        drafts: savedDrafts,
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
