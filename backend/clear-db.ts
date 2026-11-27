import "dotenv/config";
import { prisma } from './src/lib/prisma';

async function main() {
  const result = await prisma.transaction.deleteMany({});
  console.log(`Deleted ${result.count} transactions.`);
}

main().finally(() => prisma.$disconnect());
