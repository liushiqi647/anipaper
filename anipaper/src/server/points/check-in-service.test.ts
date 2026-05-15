import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    checkIn: { findUnique: vi.fn(), create: vi.fn() },
  },
}));

vi.mock("./point-service", () => ({ addPoints: vi.fn() }));

import { checkIn } from "./check-in-service";

describe("check-in-service", () => {
  it("throws ALREADY_CHECKED_IN for same user/date", async () => {
    const { prisma } = await import("@/lib/prisma");
    vi.mocked(prisma.checkIn.findUnique).mockResolvedValueOnce({ id: "x" } as never);
    await expect(checkIn("u1", new Date("2026-05-15T00:00:00.000Z"))).rejects.toThrow("ALREADY_CHECKED_IN");
  });
});
