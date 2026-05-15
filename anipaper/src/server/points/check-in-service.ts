import { DAILY_CHECK_IN_POINTS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { addPoints } from "./point-service";

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function checkIn(userId: string, date = new Date()) {
  const dateKey = toDateKey(date);
  const existing = await prisma.checkIn.findUnique({
    where: {
      userId_date: {
        userId,
        date: dateKey,
      },
    },
  });

  if (existing) {
    throw new Error("ALREADY_CHECKED_IN");
  }

  await prisma.checkIn.create({
    data: {
      userId,
      date: dateKey,
    },
  });

  await addPoints({
    userId,
    amount: DAILY_CHECK_IN_POINTS,
    type: "CHECK_IN",
    reason: `Daily check-in ${dateKey}`,
  });

  return { pointsAwarded: DAILY_CHECK_IN_POINTS };
}
