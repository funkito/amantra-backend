/**
 * Seed helper for the first admin account.
 * Usage example:
 * ADMIN_NAME="Admin Amantra" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="secret123" npm run seed:admin
 */
import { prisma } from '../config/prisma.js';
import { hashPassword } from '../lib/password.js';

async function main() {
  const adminName = process.env.ADMIN_NAME?.trim() || 'Administrador Amantra';
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();

  if (!adminEmail || !adminPassword || adminPassword.length < 8) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) are required');
  }

  const passwordHash = await hashPassword(adminPassword);

  const user = await prisma.user.upsert({
    where: {
      email: adminEmail,
    },
    update: {
      name: adminName,
      passwordHash,
      role: 'admin',
      isActive: true,
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: 'admin',
      isActive: true,
    },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  console.log('Admin user ready:', user);
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
