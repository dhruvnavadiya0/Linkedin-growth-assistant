import { z } from 'zod';
import { callGeminiJson } from './gemini';
import { AiProviderError } from './errors';

export type ConfiguredProvider = 'gemini';

export function getConfiguredProvider(): ConfiguredProvider {
  return 'gemini';
}

export interface GenerateStructuredOptions<T extends z.ZodTypeAny> {
  systemPrompt: string;
  userPrompt: string;
  jsonSchema: Record<string, unknown>;
  zodSchema: T;
  timeoutMs?: number;
}

export interface StructuredResult<T> {
  data: T;
  provider: ConfiguredProvider;
  model: string;
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error('Model output was not valid JSON');
  }
}

export async function generateStructured<T extends z.ZodTypeAny>(
  opts: GenerateStructuredOptions<T>
): Promise<StructuredResult<z.infer<T>>> {
  const provider = getConfiguredProvider();
  let lastError: Error | null = null;

  // Bounded 1 retry on invalid JSON/schema mismatch
  for (let attempt = 0; attempt < 2; attempt++) {
    const promptWithRetryNote =
      attempt === 0
        ? opts.userPrompt
        : `${opts.userPrompt}\n\nIMPORTANT: Your previous response failed JSON schema validation (${lastError?.message ?? 'invalid format'}). Return strictly valid JSON matching the schema.`;

    const raw = await callGeminiJson({
      systemPrompt: opts.systemPrompt,
      userPrompt: promptWithRetryNote,
      responseSchema: opts.jsonSchema,
      timeoutMs: opts.timeoutMs,
    });

    try {
      const parsedJson = extractJson(raw.rawText);
      const validated = opts.zodSchema.safeParse(parsedJson);
      if (validated.success) {
        return {
          data: validated.data,
          provider,
          model: raw.model,
        };
      }
      lastError = new Error(validated.error.issues[0]?.message ?? 'Schema validation failed');
    } catch (err) {
      lastError = err instanceof Error ? err : new Error('Invalid JSON response');
    }
  }

  console.error('[AI] Output validation failed after retry:', lastError?.message);
  throw new AiProviderError(
    'AI returned an unexpected format. Please try again.',
    502
  );
}
