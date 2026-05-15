import { describe, expect, it } from "vitest";
import { isAdminEmail } from "./admin-guard";

describe("isAdminEmail", () => {
  it("matches emails case-insensitively", () => {
    expect(isAdminEmail("Admin@Example.com", ["admin@example.com"])).toBe(true);
  });
});
