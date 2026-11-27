import { Request, Response } from "express";
import { fetchRecentTransactions } from "../services/gmail.service";
import { parseReceiptWithGemini, extractWithRegex } from "../services/gemini.service";
import { prisma } from "../lib/prisma";
import { getSession } from "@auth/express";
import { authConfig } from "../routes/auth";
import { scrubPii } from "../services/security";

export async function syncTransactions(req: Request, res: Response) {
  try {
    console.log("Sync requested! Cookies:", req.headers.cookie);

    const session = await getSession(req, authConfig);
    console.log("Extracted session:", session);
    if (!session?.user?.id) {
      console.log("Unauthorized sync attempt");
      return res.status(401).json({ error: "Unauthorized" });
    }
    const userId = session.user.id;
    console.log("Syncing for userId:", userId);

    const emails = await fetchRecentTransactions(userId);

    if (emails.length === 0) {
      return res.json({ message: "No new transactions found", count: 0 });
    }

    let parsedCount = 0;

    const isBulkSync = emails.length > 10;

    for (const email of emails) {
      let parsedData = null;

      const scrubbedBody = scrubPii(email.body);

      if (!isBulkSync) {
        parsedData = await parseReceiptWithGemini(scrubbedBody);

        await new Promise(resolve => setTimeout(resolve, 4000));
      } else {
        parsedData = extractWithRegex(scrubbedBody);
      }

      if (parsedData && parsedData.merchant && parsedData.amount) {
        await prisma.transaction.create({
          data: {
            userId,
            merchant: parsedData.merchant,
            amount: parseFloat(parsedData.amount),
            date: email.date,
            category: parsedData.category || "OTHER",
            paymentType: parsedData.paymentType,
            emailId: email.id,
            originalText: scrubbedBody.substring(0, 1000)
          }
        });
        parsedCount++;
      }
    }

    await prisma.syncLog.create({
      data: {
        userId,
        status: "SUCCESS",
        emailsParsed: parsedCount
      }
    });

    res.json({
      message: `Successfully synced ${parsedCount} transactions`,
      count: parsedCount
    });

  } catch (error: any) {
    console.error("Sync Error:", error);
    res.status(500).json({ error: "Failed to sync transactions", details: error.message });
  }
}
