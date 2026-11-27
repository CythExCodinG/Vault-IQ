import { generateWithRetry } from './ollama';

export async function generateGlobalStrategy(summaryData: any, currency: string = "INR") {
  const prompt = `
    You are an expert AI financial planner named VaultIQ.
    Analyze the user's overall financial summary for the current month and provide a global savings strategy.
    
    IMPORTANT: Do NOT perform any mathematical calculations. The backend has already processed the data.
    Do NOT predict dates or completion timelines. Focus strictly on behavioral insights, overspending warnings, and actionable saving strategies based on the provided numbers.
    If the user has large goals (like Home, Vehicle, or Medical) that might take years to achieve with cash, suggest a realistic EMI/Loan plan. Estimate the extra interest cost and the monthly EMI required, so they can decide whether to save or borrow.
    
    IMPORTANT: Always use ${currency} for all currency formatting. Do not use dollars ($) unless the currency is USD.
    
    Financial Summary:
    ${JSON.stringify(summaryData, null, 2)}
    
    Provide actionable intelligence.
    Return ONLY a valid JSON object using the following exact schema structure.
    You MUST substitute your own analysis based on the user's ACTUAL real data from the Financial Summary:
    {
      "delayingFactors": [
        "(Example: 'You are spending ₹X on Y, which is delaying your goals.') Use actual numbers."
      ],
      "strategies": [
        "(Example: 'Reduce Y spending by ₹Z to achieve your goals faster.') Use actual numbers."
      ],
      "emiPlans": [
        "(Example: 'For your actual goal [Name] of ₹[Amount], an EMI loan at 8.5% would cost ~₹[EMI]/mo, plus ₹[Interest] total interest.') Use their actual goal names and amounts."
      ],
      "insights": "A brief paragraph summarizing their overall financial health and goal progress based on their actual numbers."
    }
  `;

  try {
    const { text, executionTimeMs, modelUsed } = await generateWithRetry(prompt);
    
    const parsed = JSON.parse(text);
    return {
      delayingFactors: Array.isArray(parsed.delayingFactors) ? parsed.delayingFactors : [],
      strategies: Array.isArray(parsed.strategies) ? parsed.strategies : [],
      emiPlans: Array.isArray(parsed.emiPlans) ? parsed.emiPlans : [],
      insights: parsed.insights || "Keep tracking your expenses to get better insights.",
      executionTimeMs,
      modelUsed
    };
  } catch (error) {
    console.error("[Goal Intelligence] AI Analysis Failed:", error);
    return {
      delayingFactors: ["We couldn't analyze your expenses right now."],
      strategies: ["Try to save a consistent amount each month."],
      emiPlans: [],
      insights: "AI analysis is currently unavailable.",
      executionTimeMs: 0,
      modelUsed: "Fallback"
    };
  }
}
