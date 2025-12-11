import { prisma } from "../../lib/prisma";

interface RegisterTelegramUserParams {
  telegramId: string;
  username?: string | null;
  firstName?: string | null;
  lastName?: string | null;
}

export async function registerTelegramUser(
  params: RegisterTelegramUserParams
) {
  const { telegramId, username, firstName, lastName } = params;

  const existing = await prisma.user.findUnique({
    where: { telegramId },
  });

  if (existing) {
    return existing;
  }

  const name =
    username ||
    [firstName, lastName].filter(Boolean).join(" ") ||
    `tg_${telegramId}`;

  const user = await prisma.user.create({
    data: {
      telegramId,
      username: name,
      isActive: true,
      role: "VIEWER",
    },
  });

  return user;
}