import { GoogleGenAI } from '@google/genai';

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
    throw new Error('GEMINI_API_KEY is not configured on the server.');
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
      throw new Error('Gemini returned an empty response');
    }

    return { rawText, model };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(`Gemini request timed out after ${Math.round((req.timeoutMs ?? 45_000) / 1000)}s`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
