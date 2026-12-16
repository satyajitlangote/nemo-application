import { PrismaClient } from "@prisma/client";

// One client for the whole process; Prisma pools connections for us.
export const prisma = new PrismaClient();
