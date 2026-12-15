import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../libs/database/src/generated/client.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const users = [
  { email: 'alice@example.com', name: 'Alice' },
  { email: 'bob@example.com', name: 'Bob' },
  { email: 'carol@example.com', name: 'Carol' },
];

for (const user of users) {
  await prisma.user.upsert({
    where: { email: user.email },
    update: {},
    create: user,
  });
}

console.log(`Seeded ${users.length} users`);
await prisma.$disconnect();
