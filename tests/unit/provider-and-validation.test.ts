import { describe, expect, it, vi, beforeEach } from 'vitest';
import { z } from 'zod';
import { businessProfileInputSchema } from '@/lib/domain/business-profile';
import { BUSINESS_PROFILE_EXAMPLES } from '@/lib/domain/business-examples';
import { safeOptionalUrlSchema, createProspectSchema } from '@/lib/domain/prospects';
import { formatRate } from '@/lib/domain/metrics';

vi.mock('@/lib/ai/gemini', () => ({
  callGeminiJson: vi.fn(),
}));

import { callGeminiJson } from '@/lib/ai/gemini';
import { generateStructured } from '@/lib/ai/provider';
import { toSanitizedAiError } from '@/lib/ai/errors';

const mockedGemini = vi.mocked(callGeminiJson);

describe('Business profile & demo datasets validation', () => {
  it('validates all 6 fictional business examples against DB/Zod constraints', () => {
    expect(BUSINESS_PROFILE_EXAMPLES.length).toBe(6);
    const auraa = BUSINESS_PROFILE_EXAMPLES.find((b) => b.name === 'Auraa Media Studio');
    expect(auraa).toBeDefined();

    for (const ex of BUSINESS_PROFILE_EXAMPLES) {
      const parsed = businessProfileInputSchema.safeParse({
        name: ex.name,
        description: ex.description,
        services: ex.services,
        target_customer: ex.target_customer,
        geography: ex.geography,
        tone: ex.tone,
        cta: ex.cta,
      });
      expect(parsed.success, `Failed validation for ${ex.name}`).toBe(true);

      // Verify internal demo indices are in bounds
      expect(ex.demoData.segments.length).toBeGreaterThanOrEqual(2);
      expect(ex.demoData.prospects.length).toBeGreaterThanOrEqual(4);
      for (const p of ex.demoData.prospects) {
        expect(p.segmentIndex).toBeGreaterThanOrEqual(0);
        expect(p.segmentIndex).toBeLessThan(ex.demoData.segments.length);
      }
      for (const f of ex.demoData.followUps) {
        expect(f.prospectIndex).toBeGreaterThanOrEqual(0);
        expect(f.prospectIndex).toBeLessThan(ex.demoData.prospects.length);
      }
    }
  });

  it('rejects tone longer than 60 characters', () => {
    const res = businessProfileInputSchema.safeParse({
      name: 'Test Co',
      description: 'Valid description for testing.',
      services: 'Consulting',
      target_customer: 'Founders',
      tone: 'x'.repeat(61),
    });
    expect(res.success).toBe(false);
  });
});

describe('Prospect URL validation (inert text safety)', () => {
  it('accepts empty, null, http, and https URLs', () => {
    expect(safeOptionalUrlSchema.safeParse('').success).toBe(true);
    expect(safeOptionalUrlSchema.safeParse(null).success).toBe(true);
    expect(
      safeOptionalUrlSchema.safeParse('https://linkedin.com/in/example-demo').success
    ).toBe(true);
  });

  it('rejects javascript: and malformed URLs', () => {
    expect(safeOptionalUrlSchema.safeParse('javascript:alert(1)').success).toBe(false);
    expect(safeOptionalUrlSchema.safeParse('not-a-url').success).toBe(false);
  });

  it('rejects invalid prospect payloads', () => {
    const res = createProspectSchema.safeParse({
      businessProfileId: 'not-a-uuid',
      fullName: 'A',
      jobTitle: '',
      company: '',
    });
    expect(res.success).toBe(false);
  });
});

describe('Metrics edge cases', () => {
  it('never returns NaN or Infinity', () => {
    expect(formatRate(0, 0)).toBe('—');
    expect(formatRate(Number.NaN, 5)).toBe('—');
    expect(formatRate(5, Number.POSITIVE_INFINITY)).toBe('—');
    expect(formatRate(2, 4)).toBe('50%');
  });
});

describe('Mocked Gemini provider retry & error handling', () => {
  const schema = z.object({ title: z.string().min(2) });

  beforeEach(() => {
    mockedGemini.mockReset();
  });

  it('returns validated JSON on first try', async () => {
    mockedGemini.mockResolvedValueOnce({
      rawText: '{"title":"Valid post"}',
      model: 'gemini-2.5-flash',
    });

    const result = await generateStructured({
      systemPrompt: 'test',
      userPrompt: 'test',
      jsonSchema: { type: 'object' },
      zodSchema: schema,
    });

    expect(result.provider).toBe('gemini');
    expect(result.data.title).toBe('Valid post');
    expect(mockedGemini).toHaveBeenCalledTimes(1);
  });

  it('retries once when first response is invalid JSON and recovers', async () => {
    mockedGemini
      .mockResolvedValueOnce({ rawText: 'not json', model: 'gemini-2.5-flash' })
      .mockResolvedValueOnce({ rawText: '{"title":"Recovered"}', model: 'gemini-2.5-flash' });

    const result = await generateStructured({
      systemPrompt: 'test',
      userPrompt: 'test',
      jsonSchema: { type: 'object' },
      zodSchema: schema,
    });

    expect(result.data.title).toBe('Recovered');
    expect(mockedGemini).toHaveBeenCalledTimes(2);
  });

  it('throws clear error when provider fails validation twice', async () => {
    mockedGemini
      .mockResolvedValueOnce({ rawText: '{}', model: 'gemini-2.5-flash' })
      .mockResolvedValueOnce({ rawText: '{}', model: 'gemini-2.5-flash' });

    await expect(
      generateStructured({
        systemPrompt: 'test',
        userPrompt: 'test',
        jsonSchema: { type: 'object' },
        zodSchema: schema,
      })
    ).rejects.toThrow(/AI returned an unexpected format/);
  });

  it('sanitizes 429, 503, timeout, auth, and raw provider errors', () => {
    const e429 = toSanitizedAiError({ status: 429, message: 'RESOURCE_EXHAUSTED secret-detail' });
    expect(e429.status).toBe(429);
    expect(e429.retryAfterSeconds).toBeGreaterThan(0);
    expect(e429.message).not.toContain('secret-detail');

    const e503 = toSanitizedAiError({ status: 503, message: 'UNAVAILABLE internal-host' });
    expect(e503.status).toBe(503);
    expect(e503.message).not.toContain('internal-host');

    const abortErr = new Error('The operation was aborted');
    abortErr.name = 'AbortError';
    const eTimeout = toSanitizedAiError(abortErr);
    expect(eTimeout.status).toBe(504);

    const eAuth = toSanitizedAiError({ status: 403, message: 'API_KEY invalid AIza...' });
    expect(eAuth.status).toBe(503);
    expect(eAuth.message).not.toContain('AIza');

    const eUnknown = toSanitizedAiError(new Error('raw stack dump'));
    expect(eUnknown.status).toBe(500);
    expect(eUnknown.message).not.toContain('raw stack dump');
  });

  it('surfaces network/API provider errors cleanly', async () => {
    mockedGemini.mockRejectedValueOnce(new Error('Gemini request timed out after 45s'));

    await expect(
      generateStructured({
        systemPrompt: 'test',
        userPrompt: 'test',
        jsonSchema: { type: 'object' },
        zodSchema: schema,
      })
    ).rejects.toThrow(/timed out/);
  });
});
