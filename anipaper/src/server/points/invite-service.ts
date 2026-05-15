import { INVITE_REWARD_POINTS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { addPoints } from "./point-service";

export function createInviteUrl(appUrl: string, inviteCode: string) {
  const url = new URL(appUrl);
  url.searchParams.set("invite", inviteCode);
  return url.toString();
}

export async function applyInviteReward(inviterId: string, invitedUserId: string) {
  const invited = await prisma.user.findUnique({ where: { id: invitedUserId } });
  if (!invited || invited.invitedById !== inviterId) return;

  await addPoints({
    userId: inviterId,
    amount: INVITE_REWARD_POINTS,
    type: "INVITE_REWARD",
    reason: `Invite reward for ${invitedUserId}`,
    relatedUserId: invitedUserId,
  });
}
