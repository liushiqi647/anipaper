import { adminEmails } from "@/lib/env";
import { requireCurrentUser } from "./current-user";

export function isAdminEmail(email: string, admins = adminEmails) {
  return admins.includes(email.trim().toLowerCase());
}

export async function requireAdminUser() {
  const user = await requireCurrentUser();
  if (!isAdminEmail(user.email)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}
