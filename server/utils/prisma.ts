import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "#shared/generated/client";

const createPrismaClient = () =>
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

// Reuse the client across hot reloads in development
const globalWithPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

const prisma = globalWithPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalWithPrisma.prisma = prisma;
}

export default prisma;
