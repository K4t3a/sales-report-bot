import { Router } from "express";
import { prisma } from "../../lib/prisma";
import { registerTelegramUser } from "./user.service";

const router = Router();

interface TelegramRegisterBody {
  telegramId?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
}

router.post("/telegram-register", async (req, res) => {
  try {
    const body = req.body as TelegramRegisterBody;

    if (!body.telegramId) {
      res.status(400).json({ message: "telegramId is required" });
      return;
    }

    const user = await registerTelegramUser({
      telegramId: body.telegramId,
      username: body.username,
      firstName: body.firstName,
      lastName: body.lastName,
    });

    res.json({
      id: user.id,
      username: user.username,
    });
  } catch (error) {
    console.error("telegram-register error", error);
    res
      .status(500)
      .json({ message: "Ошибка регистрации Telegram-пользователя" });
  }
});

router.post("/telegram-bind", async (req, res) => {
  try {
    const { code, telegramId, username, firstName, lastName } = req.body as {
      code?: string;
      telegramId?: string;
      username?: string;
      firstName?: string;
      lastName?: string;
    };

    if (!code || !telegramId) {
      res
        .status(400)
        .json({ message: "code и telegramId обязательны для привязки" });
      return;
    }

  
    const userToBind = await prisma.user.findUnique({
      where: { username: code },
    });

    if (!userToBind) {
      res.status(404).json({
        message:
          "Пользователь с таким кодом не найден. Проверьте код или обратитесь к администратору.",
      });
      return;
    }

    const existingTelegram = await prisma.user.findUnique({
      where: { telegramId },
    });

    if (existingTelegram && existingTelegram.id !== userToBind.id) {
      res.status(409).json({
        message: `Этот Telegram уже привязан к пользователю "${existingTelegram.username}". Сначала отвяжите его или обратитесь к администратору.`,
      });
      return;
    }

    
    const updated = await prisma.user.update({
      where: { id: userToBind.id },
      data: {
        telegramId,
        username: userToBind.username || username || code,
      },
    });

    res.json({
      id: updated.id,
      username: updated.username,
      telegramId: updated.telegramId,
    });
  } catch (err: any) {
    console.error("telegram-bind error", err);
    res.status(500).json({ message: "Внутренняя ошибка при привязке Telegram" });
  }
});

router.get("/telegram", async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        isActive: true,
        telegramId: {
          not: null,
        },
      },
      select: {
        id: true,
        username: true,
        telegramId: true,
      },
      orderBy: { id: "asc" },
    });

    res.json(users);
  } catch (err) {
    console.error("get telegram users error", err);
    res.status(500).json({ message: "Ошибка получения пользователей" });
  }
});

export default router;
