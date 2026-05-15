import { describe, expect, it } from "vitest";
import { createOtpCode, hashOtpCode, verifyOtpHash } from "./otp-service";

describe("otp-service", () => {
  it("creates a six digit numeric code", () => {
    expect(createOtpCode()).toMatch(/^\d{6}$/);
  });

  it("verifies hashes for the same code", async () => {
    const hash = await hashOtpCode("123456");
    await expect(verifyOtpHash("123456", hash)).resolves.toBe(true);
    await expect(verifyOtpHash("654321", hash)).resolves.toBe(false);
  });
});
