import * as dotenv from 'dotenv';
dotenv.config();

import { prisma } from '../lib/prisma';
import { categorizeTransaction } from '../services/classifier';

export async function processUncategorizedTransactions() {
  console.log("==========================================");
  console.log("[Worker] Starting AI Categorization Pipeline");
  console.log("==========================================");

  const transactions = await prisma.transaction.findMany({
    where: {
      OR: [
        { confidence: null },
        { confidence: { lt: 50 } },
        { category: "OTHER" }
      ],
      originalText: { not: null }
    },
    take: 50 // Process in batches
  });

  if (transactions.length === 0) {
    console.log("[Worker] No transactions require categorization.");
    return { processed: 0 };
  }

  console.log(`[Worker] Found ${transactions.length} transactions to process.`);
  let successCount = 0;

  for (const t of transactions) {
    if (!t.originalText) continue;

    console.log(`\n-> Processing Transaction ID: ${t.id} (Merchant: ${t.merchant})`);

    const { category, merchant, confidence, executionTimeMs, modelUsed } = await categorizeTransaction(t.originalText);

    await prisma.transaction.update({
      where: { id: t.id },
      data: {
        category,
        merchant: merchant !== "Unknown" ? merchant : t.merchant,
        confidence
      }
    });

    console.log(`   [Result] Category: ${category} | Merchant: ${merchant} | Confidence: ${confidence}%`);
    console.log(`   [Stats]  Model: ${modelUsed} | Time: ${executionTimeMs}ms`);

    successCount++;

    if (modelUsed !== "Rule-Based") {
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  console.log("==========================================");
  console.log(`[Worker] Finished. Successfully processed: ${successCount}`);
  console.log("==========================================");

  return { processed: successCount };
}

if (require.main === module) {
  processUncategorizedTransactions()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("[Worker] Fatal error:", error);
      process.exit(1);
    });
}
