import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { getSession } from "@auth/express";
import { authConfig } from "../routes/auth";

export async function getGoals(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    const goals = await prisma.savingsGoal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    res.json(goals);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch goals" });
  }
}

export async function createGoal(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    const { name, targetAmount, deadline, category, priority } = req.body;

    if (!name || !targetAmount) {
      return res.status(400).json({ error: "Name and target amount are required" });
    }

    const goal = await prisma.savingsGoal.create({
      data: {
        userId,
        name,
        targetAmount: parseFloat(targetAmount),
        deadline: deadline ? new Date(deadline) : null,
        category: category || "OTHER",
        priority: priority || "MEDIUM",
      }
    });

    res.status(201).json({ message: "Goal created successfully", goal });
  } catch (error) {
    console.error("Failed to create goal:", error);
    res.status(500).json({ error: "Failed to create goal" });
  }
}

export async function updateGoal(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;
    const id = req.params.id as string;

    const existingGoal = await prisma.savingsGoal.findUnique({ where: { id } });
    if (!existingGoal || existingGoal.userId !== userId) {
      return res.status(404).json({ error: "Goal not found" });
    }

    const { name, targetAmount, deadline, category, priority, status, currentAmount } = req.body;

    const goal = await prisma.savingsGoal.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(targetAmount && { targetAmount: parseFloat(targetAmount) }),
        ...(deadline !== undefined && { deadline: deadline ? new Date(deadline) : null }),
        ...(category && { category }),
        ...(priority && { priority }),
        ...(status && { status }),
        ...(currentAmount !== undefined && { currentAmount: parseFloat(currentAmount) })
      }
    });

    res.json({ message: "Goal updated successfully", goal });
  } catch (error) {
    console.error("Failed to update goal:", error);
    res.status(500).json({ error: "Failed to update goal" });
  }
}

export async function deleteGoal(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;
    const id = req.params.id as string;

    const existingGoal = await prisma.savingsGoal.findUnique({ where: { id } });
    if (!existingGoal || existingGoal.userId !== userId) {
      return res.status(404).json({ error: "Goal not found" });
    }

    await prisma.savingsGoal.delete({ where: { id } });
    res.json({ message: "Goal deleted successfully" });
  } catch (error) {
    console.error("Failed to delete goal:", error);
    res.status(500).json({ error: "Failed to delete goal" });
  }
}

export async function getGoalsOverview(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const income = user?.monthlyIncome || 0;

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const transactions = await prisma.transaction.findMany({
      where: { userId, date: { gte: firstDayOfMonth } }
    });

    let expenses = 0;
    const categorySpend: Record<string, number> = {};
    transactions.forEach(t => {
      expenses += t.amount;
      categorySpend[t.category] = (categorySpend[t.category] || 0) + t.amount;
    });

    const remaining = income - expenses;
    const suggestedSavings = Math.max(0, Math.min(income * 0.20, remaining));

    const goals = await prisma.savingsGoal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    const activeGoals = goals.map(goal => {
      const remainingTarget = goal.targetAmount - goal.currentAmount;
      const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) || 0;
      
      let predictedCompletionDate = "Uncertain";
      
      if (goal.status === 'COMPLETED' || remainingTarget <= 0) {
        predictedCompletionDate = "Completed";
      } else if (remaining > 0) {
        const activeCount = goals.filter(g => g.status !== 'COMPLETED').length || 1;
        const capacityPerGoal = remaining / activeCount;
        
        if (capacityPerGoal > 0) {
          const monthsToComplete = remainingTarget / capacityPerGoal;
          const predictedDate = new Date();
          predictedDate.setMonth(predictedDate.getMonth() + monthsToComplete);
          predictedCompletionDate = predictedDate.toLocaleDateString(undefined, { year: 'numeric', month: 'long' });
        } else {
          predictedCompletionDate = "Never (No free cash flow)";
        }
      } else {
        predictedCompletionDate = "Never (No free cash flow)";
      }

      let requiredMonthlySaving = 0;
      let isPossibleToHitDeadline = true;

      if (goal.deadline && remainingTarget > 0 && goal.status !== 'COMPLETED') {
        const monthsLeft = (goal.deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30.44);
        const safeMonths = Math.max(1, Math.ceil(monthsLeft));
        requiredMonthlySaving = remainingTarget / safeMonths;

        if (requiredMonthlySaving > remaining) {
          isPossibleToHitDeadline = false;
        }
      }

      return {
        ...goal,
        progress,
        predictedCompletionDate,
        requiredMonthlySaving,
        isPossibleToHitDeadline
      };
    });

    res.json({
      income,
      expenses,
      remaining,
      suggestedSavings,
      categorySpend,
      goals: activeGoals
    });

  } catch (error) {
    console.error("Failed to fetch goals overview:", error);
    res.status(500).json({ error: "Failed to fetch goals overview" });
  }
}

export async function getGlobalStrategy(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const income = user?.monthlyIncome || 0;
    const userCurrency = user?.currency || "INR";

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const transactions = await prisma.transaction.findMany({
      where: { userId, date: { gte: firstDayOfMonth } }
    });

    let expenses = 0;
    const categorySpend: Record<string, number> = {};
    transactions.forEach(t => {
      expenses += t.amount;
      categorySpend[t.category] = (categorySpend[t.category] || 0) + t.amount;
    });

    const remaining = income - expenses;
    const goals = await prisma.savingsGoal.findMany({ where: { userId, status: { not: 'COMPLETED' } } });

    const summaryData = {
      income,
      expenses,
      remaining,
      categorySpend,
      activeGoalsCount: goals.length,
      goals: goals.map(g => ({ name: g.name, remainingTarget: g.targetAmount - g.currentAmount }))
    };

    const { generateGlobalStrategy } = await import("../services/goalIntelligence");
    const strategy = await generateGlobalStrategy(summaryData, userCurrency);

    res.json(strategy);
  } catch (error) {
    console.error("Failed to generate global strategy:", error);
    res.status(500).json({ error: "Failed to generate global strategy" });
  }
}
