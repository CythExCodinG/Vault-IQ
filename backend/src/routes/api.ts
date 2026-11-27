import express from "express";
import { syncTransactions } from "../controllers/sync.controller";
import { getTransactions, getDashboardStats, createTransaction, deleteTransaction } from "../controllers/transaction.controller";
import { registerUser, checkGoogleLinked } from "../controllers/auth.controller";
import { getGoals, createGoal, updateGoal, deleteGoal, getGoalsOverview, getGlobalStrategy } from "../controllers/goals.controller";
import { getPredictions } from "../controllers/prediction.controller";
import { getUserProfile, updateMonthlyIncome, updateCurrency } from "../controllers/user.controller";
import { getDashboardInsights } from "../controllers/insights.controller";
import { processUncategorizedTransactions } from "../workers/transactionWorker";
import { verifyAdmin } from "../middleware/adminAuth";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";
const router = express.Router();

router.post("/register", registerUser);
router.get("/account/google-linked", checkGoogleLinked);
router.get("/user/profile", getUserProfile);
router.put("/user/income", updateMonthlyIncome);
router.put("/user/currency", updateCurrency);

router.post("/sync", syncTransactions);

router.get("/transactions", getTransactions);
router.post("/transactions", createTransaction);
router.delete("/transactions/:id", deleteTransaction);
router.get("/dashboard/stats", getDashboardStats);

router.get("/goals", getGoals);
router.post("/goals", createGoal);
router.put("/goals/:id", updateGoal);
router.delete("/goals/:id", deleteGoal);
router.get("/goals/overview", getGoalsOverview);
router.get("/goals/strategy", getGlobalStrategy);

router.get("/predictions", getPredictions);

router.get("/insights/financial", getDashboardInsights);

router.post("/admin/login", (req, res) => {
  const { password } = req.body;
  if (password === (process.env.ADMIN_PASSWORD || 'admin123')) {
    const token = jwt.sign({ role: 'ADMIN' }, process.env.AUTH_SECRET || 'fallback_secret', { expiresIn: '12h' });
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Invalid admin credentials' });
  }
});

router.get("/admin/stats", verifyAdmin, async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalTransactions = await prisma.transaction.count();
    const totalGoals = await prisma.savingsGoal.count();
    
    res.json({
      users: totalUsers,
      transactions: totalTransactions,
      goals: totalGoals,
      systemHealth: "100%",
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

router.post("/admin/categorize-transactions", verifyAdmin, async (req, res) => {
  try {
    const result = await processUncategorizedTransactions();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Worker failed" });
  }
});

export default router;
