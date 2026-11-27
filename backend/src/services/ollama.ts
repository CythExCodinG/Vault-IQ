export function extractJson(text: string): any {
  let cleanText = text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();

  try {
    return JSON.parse(cleanText);
  } catch (e) {
    const codeBlockMatch = cleanText.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (codeBlockMatch) {
      try {
        return JSON.parse(codeBlockMatch[1].trim());
      } catch (innerError) { }
    }

    const firstBrace = cleanText.indexOf('{');
    const lastBrace = cleanText.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const candidate = cleanText.substring(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(candidate);
      } catch (innerError) { }
    }

    // Try finding the first '[' and last ']'
    const firstBracket = cleanText.indexOf('[');
    const lastBracket = cleanText.lastIndexOf(']');
    if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
      const candidate = cleanText.substring(firstBracket, lastBracket + 1);
      try {
        return JSON.parse(candidate);
      } catch (innerError) { }
    }

    throw new Error(`Failed to extract valid JSON from text: ${cleanText.substring(0, 100)}...`);
  }
}

export async function generateWithOllama(prompt: string, model: string = "llama3", signal?: AbortSignal) {
  const start = Date.now();

  try {
    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        prompt,
        stream: false
      }),
      signal
    });

    const executionTimeMs = Date.now() - start;

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.response || "";

    const parsedData = extractJson(text);

    return {
      text: JSON.stringify(parsedData),
      executionTimeMs,
      modelUsed: model
    };

  } catch (error) {
    console.error(`Ollama failed with model ${model}:`, error);
    throw error;
  }
}

export async function generateWithRetry(prompt: string) {
  const modelsToTry = [
    process.env.OLLAMA_MODEL || "deepseek-r1",
    "deepseek-r1:7b",
    "llama3",
    "mistral"
  ];

  for (const model of modelsToTry) {
    try {
      console.log(`[AI Pipeline] Attempting generation with model: ${model}`);
      const result = await generateWithOllama(prompt, model);
      return result;
    } catch (error) {
      console.warn(`[AI Pipeline] Model ${model} failed, trying next...`);
    }
  }

  throw new Error("All fallback models failed.");
}
