import { describe, expect, it } from "vitest";
import { parseAdminEmails } from "./env";

describe("parseAdminEmails", () => {
  it("trims and removes empty email entries", () => {
    expect(parseAdminEmails("a@example.com, b@example.com,")).toEqual([
      "a@example.com",
      "b@example.com",
    ]);
  });
});