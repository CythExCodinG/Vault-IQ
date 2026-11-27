import * as dotenv from 'dotenv';
dotenv.config();

import { prisma } from '../src/lib/prisma';

const categories = ['Food & Dining', 'Transportation', 'Entertainment', 'Shopping', 'Utilities', 'Housing', 'Health', 'Travel'];
const merchants = {
  'Food & Dining': ['McDonalds', 'Subway', 'Local Grocery', 'Starbucks', 'Dominos', 'Uber Eats', 'DoorDash'],
  'Transportation': ['Uber', 'Lyft', 'Public Transit', 'Gas Station', 'Train Ticket'],
  'Entertainment': ['Netflix', 'Spotify', 'Cinema', 'Steam', 'Hulu', 'Disney+'],
  'Shopping': ['Amazon', 'Walmart', 'Target', 'Best Buy', 'Apple Store', 'Nike'],
  'Utilities': ['Electric Bill', 'Water Bill', 'Internet Provider', 'Phone Bill'],
  'Housing': ['Rent', 'Mortgage', 'Home Depot', 'IKEA'],
  'Health': ['Pharmacy', 'Doctor Visit', 'Gym Membership', 'Dentist'],
  'Travel': ['Delta Airlines', 'Airbnb', 'Hotel', 'Expedia']
};

function randomDate(start: Date, end: Date) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function main() {
  console.log('Seeding transactions...');
  
  // Find a user to assign transactions to
  let user = await prisma.user.findUnique({
    where: { email: 'cytherohit01@gmail.com' }
  });

  if (!user) {
    console.log('User cytherohit01@gmail.com not found. Creating test user...');
    user = await prisma.user.create({
      data: {
        name: 'Rohit',
        email: 'cytherohit01@gmail.com',
        monthlyIncome: 6000,
      }
    });
  }

  console.log(`Injecting data for User: ${user.email} (ID: ${user.id})`);

  // Generate 200 transactions over the last 12 months
  const endDate = new Date();
  const startDate = new Date();
  startDate.setFullYear(startDate.getFullYear() - 1);

  const transactions = [];

  for (let i = 0; i < 200; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const merchantList = merchants[category as keyof typeof merchants];
    const merchant = merchantList[Math.floor(Math.random() * merchantList.length)];
    
    // Weighted amounts based on category to make it realistic
    let baseAmount = 10;
    let multiplier = 1;

    if (category === 'Housing') { baseAmount = 500; multiplier = 1500; }
    else if (category === 'Travel') { baseAmount = 100; multiplier = 400; }
    else if (category === 'Utilities') { baseAmount = 40; multiplier = 100; }
    else if (category === 'Shopping') { baseAmount = 20; multiplier = 150; }
    else { baseAmount = 5; multiplier = 40; }

    const amount = parseFloat((Math.random() * multiplier + baseAmount).toFixed(2));
    const date = randomDate(startDate, endDate);
    const paymentType = Math.random() > 0.5 ? 'CREDIT_CARD' : 'DEBIT_CARD';

    transactions.push({
      userId: user.id,
      merchant,
      amount,
      category,
      date,
      paymentType,
      confidence: Math.floor(Math.random() * 20) + 80, // 80-100% confidence
    });
  }

  // Sort by date so it looks nice in logs if needed
  transactions.sort((a, b) => b.date.getTime() - a.date.getTime());

  await prisma.transaction.createMany({
    data: transactions
  });

  console.log(`✅ Successfully seeded ${transactions.length} realistic transactions for ${user.email}!`);
  console.log(`Check your VaultIQ dashboard to see the full potential.`);
}

main()
  .catch(e => {
    console.error('Error seeding transactions:', e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
