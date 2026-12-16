import { HttpError } from "../lib/http-error.js";
import { prisma } from "../lib/prisma.js";
import { rupeesToPaise, type IncomeFrequency } from "./money.service.js";
import type { ProfileInput } from "../validation/profile.schema.js";

export type PublicProfile = {
  name: string;
  currency: string;
  monthlyIncomePaise: number;
  monthlyExpensePaise: number;
  incomeFrequency: IncomeFrequency;
};

type ProfileRecord = {
  name: string;
  financialProfile: {
    currency: string;
    monthlyIncomePaise: number;
    monthlyExpensePaise: number;
    incomeFrequency: string;
  } | null;
};

function toPublicProfile(record: ProfileRecord): PublicProfile | null {
  const profile = record.financialProfile;
  if (!profile) return null;

  return {
    name: record.name,
    currency: profile.currency,
    monthlyIncomePaise: profile.monthlyIncomePaise,
    monthlyExpensePaise: profile.monthlyExpensePaise,
    incomeFrequency: profile.incomeFrequency as IncomeFrequency,
  };
}

// Every read and write is filtered by the id that came out of the JWT. No
// route accepts a user id from the client, so one account cannot reach
// another's rows even by guessing ids.
async function readUserWithProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { financialProfile: true },
  });
  if (!user) {
    throw new HttpError("Account not found.", 404);
  }
  return user;
}

/** Null means the account has not finished profile setup yet. */
export async function getProfile(userId: string): Promise<PublicProfile | null> {
  return toPublicProfile(await readUserWithProfile(userId));
}

export async function updateProfile(userId: string, input: ProfileInput): Promise<PublicProfile> {
  const monthlyIncomePaise = rupeesToPaise(input.monthlyIncome);
  const monthlyExpensePaise = rupeesToPaise(input.monthlyExpense);

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) {
      throw new HttpError("Account not found.", 404);
    }

    await tx.user.update({ where: { id: userId }, data: { name: input.name } });
    await tx.financialProfile.upsert({
      where: { userId },
      create: {
        userId,
        monthlyIncomePaise,
        monthlyExpensePaise,
        incomeFrequency: input.incomeFrequency,
      },
      update: { monthlyIncomePaise, monthlyExpensePaise, incomeFrequency: input.incomeFrequency },
    });
  });

  const profile = await getProfile(userId);
  if (!profile) {
    throw new HttpError("Account not found.", 404);
  }
  return profile;
}
