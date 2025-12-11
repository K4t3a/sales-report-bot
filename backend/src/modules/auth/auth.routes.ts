
import { Router } from "express";
import { prisma } from "../../lib/prisma";
import jwt from "jsonwebtoken";

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body as {
      username?: string;
      password?: string;
    };

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Укажите логин и пароль" });
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user || !user.isActive || user.role !== "ADMIN") {
      return res
        .status(401)
        .json({ message: "Неверный логин или пароль" });
    }

    const isValid = user.passwordHash === password;

    if (!isValid) {
      return res
        .status(401)
        .json({ message: "Неверный логин или пароль" });
    }

    const payload = {
      id: user.id,
      username: user.username,
      role: user.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: "8h",
    });

    res.json({
      token,
      user: payload,
    });
  } catch (err) {
    console.error("POST /api/auth/login error", err);
    res.status(500).json({ message: "Ошибка авторизации" });
  }
});

export default router;
