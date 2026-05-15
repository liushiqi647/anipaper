import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => {
  const tx = {
    user: { update: vi.fn(), findUnique: vi.fn() },
    pointLedger: { create: vi.fn() },
  };
  return {
    prisma: {
      $transaction: vi.fn(async (fn: (t: typeof tx) => Promise<unknown>) => fn(tx)),
      user: tx.user,
      pointLedger: tx.pointLedger,
    },
  };
});

import { addPoints, spendPoints } from "./point-service";

describe("point-service", () => {
  it("spendPoints throws INSUFFICIENT_POINTS when balance is too low", async () => {
    const { prisma } = await import("@/lib/prisma");
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({ id: "u1", points: 1 } as never);
    await expect(spendPoints({ userId: "u1", amount: 10, reason: "x" })).rejects.toThrow("INSUFFICIENT_POINTS");
  });

  it("addPoints writes ledger and increases points", async () => {
    const { prisma } = await import("@/lib/prisma");
    vi.mocked(prisma.user.update).mockResolvedValueOnce({} as never);
    vi.mocked(prisma.pointLedger.create).mockResolvedValueOnce({} as never);
    await addPoints({ userId: "u1", amount: 5, type: "CHECK_IN", reason: "daily" });
    expect(prisma.user.update).toHaveBeenCalled();
    expect(prisma.pointLedger.create).toHaveBeenCalled();
  });
});
