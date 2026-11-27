import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { getSession } from "@auth/express";
import { authConfig } from "../routes/auth";

export async function getTransactions(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    const transactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: 'desc' }
    });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
}

export async function getDashboardStats(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    const transactions = await prisma.transaction.findMany({
      where: {
        userId
      }
    });

    const totalSpend = transactions.reduce((sum: number, t: any) => sum + t.amount, 0);

    const categorySpend: Record<string, number> = {};
    const dailySpendMap: Record<string, number> = {};
    const monthlySpendMap: Record<string, number> = {};
    const yearlySpendMap: Record<string, number> = {};

    transactions.forEach(t => {
      categorySpend[t.category] = (categorySpend[t.category] || 0) + t.amount;

      const date = new Date(t.date);

      const dayName = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
      dailySpendMap[dayName] = (dailySpendMap[dayName] || 0) + t.amount;

      const monthName = new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit' }).format(date);
      monthlySpendMap[monthName] = (monthlySpendMap[monthName] || 0) + t.amount;

      const yearName = date.getFullYear().toString();
      yearlySpendMap[yearName] = (yearlySpendMap[yearName] || 0) + t.amount;
    });

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dailySpend = days.map(day => ({
      name: day,
      spend: dailySpendMap[day] || 0
    }));

    const monthlySpend = Object.keys(monthlySpendMap).map(key => ({
      name: key,
      spend: monthlySpendMap[key]
    }));

    const yearlySpend = Object.keys(yearlySpendMap).map(key => ({
      name: key,
      spend: yearlySpendMap[key]
    })).sort((a, b) => a.name.localeCompare(b.name));

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { monthlyIncome: true }
    });

    const goals = await prisma.savingsGoal.findMany({
      where: { userId }
    });

    const activeGoalsCount = goals.filter(g => g.status !== 'COMPLETED').length;
    const totalSavings = goals.reduce((sum, g) => sum + g.currentAmount, 0);

    res.json({
      totalSpend,
      categorySpend,
      dailySpend,
      monthlySpend,
      yearlySpend,
      recentCount: transactions.length,
      monthlyIncome: user?.monthlyIncome || 0,
      activeGoalsCount,
      totalSavings
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch dashboard stats" });
  }
}

export async function createTransaction(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    const { merchant, amount, category, date, paymentType } = req.body;

    if (!merchant || !amount || !category || !date) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const transaction = await prisma.transaction.create({
      data: {
        userId,
        merchant,
        amount: parseFloat(amount),
        category,
        date: new Date(date),
        paymentType,
      }
    });

    res.status(201).json({ message: "Transaction added successfully", transaction });
  } catch (error) {
    console.error("Failed to create transaction:", error);
    res.status(500).json({ error: "Failed to add transaction" });
  }
}

export async function deleteTransaction(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;
    const { id } = req.params;

    await prisma.transaction.deleteMany({
      where: {
        id: String(id),
        userId, // Ensure they only delete their own transaction
      }
    });

    res.json({ message: "Transaction deleted successfully" });
  } catch (error) {
    console.error("Failed to delete transaction:", error);
    res.status(500).json({ error: "Failed to delete transaction" });
  }
}
