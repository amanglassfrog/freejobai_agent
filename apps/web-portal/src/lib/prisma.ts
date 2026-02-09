import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

const createPrismaClient = () => {
    const databaseUrl = process.env.DATABASE_URL?.replace(/['"]/g, '');

    if (!databaseUrl) {
        console.error("CRITICAL ERROR: DATABASE_URL is missing!");
        return new PrismaClient();
    }

    const pool = new pg.Pool({ connectionString: databaseUrl });
    const adapter = new PrismaPg(pool);

    console.log(`Prisma (PG Adapter) initializing with URL length: ${databaseUrl.length}`);
    return new PrismaClient({ adapter });
};

export const prisma = globalForPrisma.prisma || createPrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
