import "dotenv/config";
import { prisma } from './src/lib/prisma';

async function main() {
  const t = await prisma.transaction.findFirst({
    where: { amount: 1843.22 }
  });
  if (t) {
    console.log("Transaction ID:", t.id);
    console.log("Merchant:", t.merchant);
    console.log("Amount:", t.amount);
    console.log("Original Text Snippet:");
    console.log(t.originalText?.substring(0, 1000));
  } else {
    console.log("No transaction found with amount 1843");
    const all = await prisma.transaction.findMany();
    console.log("Amounts in DB:", all.map(x => x.amount));
  }
}

main().finally(() => prisma.$disconnect());
