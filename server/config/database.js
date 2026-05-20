// ─── Prisma Client Singleton ─────────────────────────────────
// Ensures a single Prisma Client instance across the application.
// Prevents connection pool exhaustion during hot-reloads in development.

import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// ─── Connection Health Check ─────────────────────────────────
export async function connectDatabase() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully (Supabase PostgreSQL)');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('💡 Check your DATABASE_URL in .env file');
    console.error('💡 Make sure your Supabase project is active');
    return false;
  }
}

// ─── Graceful Shutdown ───────────────────────────────────────
export async function disconnectDatabase() {
  await prisma.$disconnect();
  console.log('📦 Database disconnected');
}

export default prisma;
