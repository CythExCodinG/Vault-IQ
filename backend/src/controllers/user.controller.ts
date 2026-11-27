import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { getSession } from "@auth/express";
import { authConfig } from "../routes/auth";

export async function getUserProfile(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        monthlyIncome: true,
        currency: true,
        createdAt: true
      }
    });

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch user profile" });
  }
}

export async function updateMonthlyIncome(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    const { monthlyIncome } = req.body;

    if (monthlyIncome === undefined || isNaN(Number(monthlyIncome))) {
      return res.status(400).json({ error: "Valid monthly income is required" });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { monthlyIncome: parseFloat(monthlyIncome) },
      select: { monthlyIncome: true }
    });

    res.json(user);
  } catch (error) {
    console.error("Failed to update income:", error);
    res.status(500).json({ error: "Failed to update monthly income" });
  }
}

export async function updateCurrency(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    const { currency } = req.body;

    if (!currency || typeof currency !== 'string') {
      return res.status(400).json({ error: "Valid currency code is required" });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { currency },
      select: { currency: true }
    });

    res.json(user);
  } catch (error) {
    console.error("Failed to update currency:", error);
    res.status(500).json({ error: "Failed to update currency" });
  }
}
