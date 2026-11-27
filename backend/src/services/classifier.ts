import { generateWithRetry } from './ollama';

export const PREDEFINED_CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Education",
  "Health",
  "Travel",
  "Gaming",
  "Subscriptions",
  "Others"
];

const GAMING_KEYWORDS = [
  "google play",
  "play store",
  "steam",
  "epic games",
  "bgmi",
  "uc purchase",
  "free fire",
  "valorant points",
  "supercell",
  "in-app purchases"
];

function keywordFallback(text: string): string | null {
  const lowerText = text.toLowerCase();

  for (const keyword of GAMING_KEYWORDS) {
    if (lowerText.includes(keyword)) {
      return "Gaming";
    }
  }

  return null;
}

function parseAIResponse(responseText: string) {
  try {
    const parsed = JSON.parse(responseText);

    if (!PREDEFINED_CATEGORIES.includes(parsed.category)) {
      parsed.category = "Others";
    }
    
    return {
      category: parsed.category || "Others",
      merchant: parsed.merchant || "Unknown",
      confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 50
    };
  } catch (error) {
    console.warn("[Classifier] Failed to parse AI JSON response:", responseText);
    return null;
  }
}

export async function categorizeTransaction(emailBody: string) {

  const keywordCategory = keywordFallback(emailBody);
  if (keywordCategory) {
    return {
      category: keywordCategory,
      merchant: "Unknown (Keyword Matched)",
      confidence: 100,
      executionTimeMs: 0,
      modelUsed: "Rule-Based"
    };
  }

  const prompt = `
    You are an AI trained to categorize financial transactions based on receipt/email text.
    Carefully read the following email text:
    
    ---
    ${emailBody.substring(0, 2500)}
    ---

    Your task is to:
    1. Extract the merchant name.
    2. Choose exactly ONE category from this list: ${PREDEFINED_CATEGORIES.join(", ")}. Do not invent categories.
    3. Provide a confidence score (0-100).
    
    Return ONLY valid JSON matching this format exactly:
    {
      "category": "Food",
      "merchant": "Swiggy",
      "confidence": 92
    }
  `;

  try {
    const { text, executionTimeMs, modelUsed } = await generateWithRetry(prompt);
    
    const result = parseAIResponse(text);
    if (!result) {
      throw new Error("Invalid JSON structure from AI");
    }

    return {
      ...result,
      executionTimeMs,
      modelUsed
    };

  } catch (error) {
    console.error("[Classifier] AI Classification Failed, falling back to Others.");
    return {
      category: "Others",
      merchant: "Unknown",
      confidence: 0,
      executionTimeMs: 0,
      modelUsed: "Fallback"
    };
  }
}
