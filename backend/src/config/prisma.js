import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import env from "./env.js";

// adapter
const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
});

// client instance
const prisma = new PrismaClient({
  adapter,
});

export default prisma;
