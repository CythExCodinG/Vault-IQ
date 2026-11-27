import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { getSession } from "@auth/express";
import { authConfig } from "../routes/auth";
import { generateFinancialPrediction } from "../services/gemini.service";

let predictionsCache: any = null;
let predictionsCacheTime: number = 0;
const CACHE_TTL = 1000 * 60 * 60; // 1 hour cache

export async function getPredictions(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    const forceRefresh = req.query.refresh === 'true';

    if (!forceRefresh && predictionsCache && Date.now() - predictionsCacheTime < CACHE_TTL) {
      return res.json(predictionsCache);
    }

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: firstDayOfMonth
        }
      }
    });

    if (transactions.length === 0) {
       return res.json({
         analysis: "No transactions found for the current month. Start adding or syncing transactions to get AI predictions.",
         prediction: "Unable to predict next month's spending due to lack of data.",
         recommendations: ["Link your Google Account", "Add manual transactions"],
         predictedTotal: 0
       });
    }

    const categorySpend: Record<string, number> = {};
    transactions.forEach(t => {
      categorySpend[t.category] = (categorySpend[t.category] || 0) + t.amount;
    });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const userCurrency = user?.currency || "INR";

    const aiPrediction = await generateFinancialPrediction(categorySpend, userCurrency);

    if (!aiPrediction) {
      return res.status(500).json({ error: "Failed to generate AI predictions" });
    }

    await prisma.insight.create({
      data: {
        userId,
        type: "PREDICTION",
        content: JSON.stringify(aiPrediction),
        month: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(now)
      }
    });

    if (aiPrediction) {
      predictionsCache = aiPrediction;
      predictionsCacheTime = Date.now();
    }

    res.json(aiPrediction);
  } catch (error) {
    console.error("Failed to get predictions:", error);
    res.status(500).json({ error: "Failed to get predictions" });
  }
}
