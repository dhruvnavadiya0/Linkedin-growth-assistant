export interface OllamaChatRequest {
  systemPrompt: string;
  userPrompt: string;
  jsonSchema: Record<string, unknown>;
  timeoutMs?: number;
}

export async function callOllamaJson(req: OllamaChatRequest): Promise<{
  rawText: string;
  model: string;
}> {
  const baseUrl = (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');
  const model = process.env.OLLAMA_MODEL || 'qwen2.5:3b';
  const timeoutMs = req.timeoutMs ?? 60_000;

  const response = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify({
      model,
      stream: false,
      format: req.jsonSchema,
      options: {
        temperature: 0.4,
        num_predict: 1600,
      },
      messages: [
        { role: 'system', content: req.systemPrompt },
        { role: 'user', content: req.userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Ollama error (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await response.json()) as {
    message?: { content?: string };
    model?: string;
  };

  const rawText = data.message?.content ?? '';
  if (!rawText.trim()) {
    throw new Error('Ollama returned an empty response');
  }

  return { rawText, model: data.model ?? model };
}
