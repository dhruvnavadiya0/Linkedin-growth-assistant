import { GoogleGenAI } from '@google/genai';
import { AiProviderError, toSanitizedAiError } from './errors';

export interface GeminiJsonRequest {
  systemPrompt: string;
  userPrompt: string;
  responseSchema: Record<string, unknown>;
  timeoutMs?: number;
}

export async function callGeminiJson(req: GeminiJsonRequest): Promise<{
  rawText: string;
  model: string;
}> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AiProviderError(
      'AI service is not properly configured on the server.',
      503
    );
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const ai = new GoogleGenAI({ apiKey });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), req.timeoutMs ?? 45_000);

  try {
    const response = await ai.models.generateContent({
      model,
      contents: req.userPrompt,
      config: {
        systemInstruction: req.systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: req.responseSchema,
        temperature: 0.4,
        maxOutputTokens: 4096,
        abortSignal: controller.signal,
      },
    });

    const rawText = response.text ?? '';
    if (!rawText.trim()) {
      throw new AiProviderError(
        'AI returned an empty response. Please try again.',
        502
      );
    }

    return { rawText, model };
  } catch (err) {
    console.error('[Gemini] generation failed:', err);
    throw toSanitizedAiError(err);
  } finally {
    clearTimeout(timer);
  }
}
