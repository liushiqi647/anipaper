import { PointLedgerType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function addPoints(input: {
  userId: string;
  amount: number;
  type: "CHECK_IN" | "INVITE_REWARD" | "ADMIN_ADJUSTMENT";
  reason: string;
  relatedUserId?: string;
}) {
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: input.userId },
      data: { points: { increment: input.amount } },
    });

    await tx.pointLedger.create({
      data: {
        userId: input.userId,
        amount: input.amount,
        type: input.type as PointLedgerType,
        reason: input.reason,
        relatedUserId: input.relatedUserId,
      },
    });
  });
}

export async function spendPoints(input: {
  userId: string;
  amount: number;
  reason: string;
  wallpaperId?: string;
}) {
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: input.userId } });
    if (!user || user.points < input.amount) {
      throw new Error("INSUFFICIENT_POINTS");
    }

    await tx.user.update({
      where: { id: input.userId },
      data: { points: { decrement: input.amount } },
    });

    await tx.pointLedger.create({
      data: {
        userId: input.userId,
        amount: -input.amount,
        type: PointLedgerType.DOWNLOAD,
        reason: input.reason,
        wallpaperId: input.wallpaperId,
      },
    });
  });
}
