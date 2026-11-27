import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { getSession } from "@auth/express";
import { authConfig } from "../routes/auth";
import { generateDashboardInsights } from "../services/gemini.service";

let insightsCache: any = null;
let insightsCacheTime: number = 0;
const CACHE_TTL = 1000 * 60 * 60; // 1 hour cache

export async function getDashboardInsights(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    const forceRefresh = req.query.refresh === 'true';

    if (!forceRefresh && insightsCache && Date.now() - insightsCacheTime < CACHE_TTL) {
      return res.json(insightsCache);
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const income = user?.monthlyIncome || 0;
    const userCurrency = user?.currency || "INR";

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        date: { gte: firstDayOfMonth }
      }
    });

    const categorySpend: Record<string, number> = {};
    let totalSpend = 0;
    transactions.forEach(t => {
      categorySpend[t.category] = (categorySpend[t.category] || 0) + t.amount;
      totalSpend += t.amount;
    });

    const goals = await prisma.savingsGoal.findMany({
      where: { userId, status: { not: 'COMPLETED' } }
    });

    const goalsData = goals.map(g => ({
      name: g.name,
      targetAmount: g.targetAmount,
      currentAmount: g.currentAmount,
      deadline: g.deadline,
      priority: g.priority
    }));

    const aiInsights = await generateDashboardInsights({
      income,
      totalSpend,
      categorySpend,
      goals: goalsData
    }, userCurrency);

    const insightsArray = Array.isArray(aiInsights) ? aiInsights : [];

    const isFallback = insightsArray.some((i: any) => i.icon === "warning" && i.message?.includes("unavailable"));

    if (insightsArray.length > 0 && !isFallback) {
      insightsCache = insightsArray;
      insightsCacheTime = Date.now();
    }

    res.json(insightsArray);
  } catch (error) {
    console.error("Failed to fetch dashboard insights:", error);
    res.status(500).json({ error: "Failed to fetch dashboard insights" });
  }
}
