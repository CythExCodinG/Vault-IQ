
import { generateWithRetry, generateWithOllama } from './ollama';

export function extractWithRegex(emailBody: string) {
  try {

    if (!/order|receipt|invoice|paid|payment|transaction/i.test(emailBody)) {
      return null;
    }

    let merchant = "Unknown Merchant";
    if (/amazon/i.test(emailBody)) merchant = "Amazon";
    else if (/swiggy/i.test(emailBody)) merchant = "Swiggy";
    else if (/zomato/i.test(emailBody)) merchant = "Zomato";
    else if (/uber/i.test(emailBody)) merchant = "Uber";
    else if (/ola/i.test(emailBody)) merchant = "Ola";

    const amountMatch = emailBody.match(/(?:Total|Amount|Paid|Price)\s*[:\-]?\s*(?:rs\.?|inr|\$|₹)?\s*([\d,]+\.?\d*)/i);
    const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : 0;

    if (amount > 0) {
      return { merchant, amount, category: "OTHER", paymentType: "Unknown" };
    }
  } catch (fallbackErr) {
    console.error("Regex fallback failed:", fallbackErr);
  }
  return null;
}

export async function parseReceiptWithGemini(emailBody: string) {
  const prompt = `
    Analyze the following email receipt and extract transaction details.
    Return ONLY a JSON object with the following schema:
    {
      "merchant": "Name of the merchant (e.g., Swiggy, Uber, Amazon)",
      "amount": numeric value (only the number, e.g., 250.50),
      "category": "One of: FOOD_DELIVERY, TRANSPORT, ECOMMERCE, BILLS, OTHER",
      "paymentType": "e.g., UPI, Credit Card, Wallet, Cash"
    }
    
    If you cannot find the information, use null.
    
    Email content:
    ${emailBody.substring(0, 3000)} // truncate to avoid token limits
  `;

  try {
    const model = process.env.OLLAMA_MODEL || "llama3";
    const result = await generateWithOllama(prompt, model);
    if (result.text) {
      const parsed = JSON.parse(result.text);
      if (parsed && parsed.merchant && parsed.amount) {
        return parsed;
      }
    }
  } catch (error) {
    console.error("Ollama API Error, falling back to regex:", error);
  }

  return extractWithRegex(emailBody);
}

export async function generateFinancialPrediction(categoryData: any, currency: string = "INR") {
  const prompt = `
    You are an expert AI financial advisor named VaultIQ.
    Analyze the following category spending data for the current month.
    
    Category Spending Data:
    ${JSON.stringify(categoryData, null, 2)}
    
    IMPORTANT: Always use ${currency} for all currency formatting. Never use dollars ($) unless the currency is USD.
    
    Provide a comprehensive financial prediction and analysis in JSON format with the following schema:
    {
      "analysis": "A brief paragraph analyzing their spending habits this month.",
      "prediction": "A brief paragraph predicting next month's spending based on the current data.",
      "recommendations": [
        "Actionable tip 1",
        "Actionable tip 2",
        "Actionable tip 3"
      ],
      "predictedTotal": numeric value (your estimate for next month's total spend)
    }
  `;

  try {
    const { text } = await generateWithRetry(prompt);
    const parsed = JSON.parse(text);
    return {
      analysis: parsed.analysis || "Analysis unavailable.",
      prediction: parsed.prediction || "Prediction unavailable.",
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : ["Continue tracking your spending."],
      predictedTotal: typeof parsed.predictedTotal === 'number' ? parsed.predictedTotal : 0
    };
  } catch (error) {
    console.error("Ollama API Error for predictions:", error);
    return null;
  }
}

export async function generateDashboardInsights(financialData: any, currency: string = "INR") {
  const prompt = `
    You are VaultIQ, an expert AI financial advisor.
    Analyze the following holistic financial data for the current month:
    
    ${JSON.stringify(financialData, null, 2)}
    
    IMPORTANT: Always use ${currency} for all currency formatting in your insights.
    
    Return a JSON array of exactly 3 actionable, highly specific insights. 
    Examples: 
    - "You are spending too much on FOOD_DELIVERY compared to your income."
    - "You can save ₹2000 more this month based on your remaining balance."
    - "Your 'Vacation' goal requires 15% of your monthly income."
    - "Reduce ENTERTAINMENT spending to reach your goals faster."
    
    Output format must be a JSON array of objects, e.g.:
    [
      {
        "type": "WARNING", // or SUCCESS, INFO
        "message": "The insight message here",
        "icon": "restaurant" // a material symbols icon name that fits
      }
    ]
  `;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 seconds timeout

  try {
    const model = process.env.OLLAMA_MODEL || "llama3.1:8b-instruct-q3_K_M";
    const result = await generateWithOllama(prompt, model, controller.signal);
    clearTimeout(timeoutId);
    if (result.text) {
      return JSON.parse(result.text);
    }
  } catch (error) {
    console.error("Ollama API Error for dashboard insights:", error);
  }

  return [
    {
      type: "INFO",
      message: "Sync more transactions to get personalized AI insights.",
      icon: "sync"
    },
    {
      type: "SUCCESS",
      message: "You are on track with your goals this month.",
      icon: "check_circle"
    },
    {
      type: "WARNING",
      message: "Ollama model is currently unavailable. Please check your local connection.",
      icon: "warning"
    }
  ];
}
