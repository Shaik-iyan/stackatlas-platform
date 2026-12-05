import "dotenv/config";
import {PrismaClient} from "@prisma/client";
import {PrismaPg} from "@prisma/adapter-pg";

//adapter
const adapter =new PrismaPg({
    connectionString:process.env.DATABASE_URL
});
//client instance
const prisma=new PrismaClient({
    adapter
});
export default prisma;