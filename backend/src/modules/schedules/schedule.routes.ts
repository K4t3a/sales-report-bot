import { Router } from "express";
import { prisma } from "../../lib/prisma";
import { findAndPrepareDueSchedules } from "./schedule.service";
import { ScheduleFrequency } from "@prisma/client";

const router = Router();

router.post("/run-due", async (_req, res) => {
  try {
    const data = await findAndPrepareDueSchedules();
    res.json(data);
  } catch (error) {
    console.error("run-due error", error);
    res.status(500).json({ message: "Ошибка обработки расписаний" });
  }
});

router.get("/", async (_req, res) => {
  try {
    const schedules = await prisma.schedule.findMany({
      include: {
        report: true,
        recipients: {
          include: { user: true },
        },
      },
      orderBy: { id: "asc" },
    });

    const dto = schedules.map((s) => ({
      id: s.id,
      hour: s.hour,
      minute: s.minute,
      frequency: s.frequency,
      isActive: s.isActive,
      report: s.report
        ? { id: s.report.id, name: s.report.name }
        : null,
      recipients: s.recipients.map((r) => ({
        id: r.user.id,
        username: r.user.username,
        telegramId: r.user.telegramId,
      })),
    }));

    res.json(dto);
  } catch (e) {
    console.error("get schedules error", e);
    res.status(500).json({ message: "Ошибка загрузки расписаний" });
  }
});


router.post("/", async (req, res) => {
  try {
    
    const {
      reportId,
      hour,
      minute,
      frequency,
      recipientIds,
    } = (req.body ?? {}) as {
      reportId?: number;
      hour?: number;
      minute?: number;
      frequency?: ScheduleFrequency;        
      recipientIds?: number[];
    };

    if (
      !reportId ||
      typeof hour !== "number" ||
      typeof minute !== "number" ||
      !frequency
    ) {
      return res.status(400).json({
        message: "reportId, frequency, hour и minute обязательны",
      });
    }

    const schedule = await prisma.schedule.create({
      data: {
        reportId,
        hour,
        minute,
        frequency,            
        isActive: true,
      },
    });

    const ids =
      Array.isArray(recipientIds) && recipientIds.length > 0
        ? recipientIds
        : [];

    if (ids.length > 0) {
      await prisma.scheduleRecipient.createMany({
        data: ids.map((userId) => ({
          scheduleId: schedule.id,
          userId,
        })),
      });
    }

    const created = await prisma.schedule.findUnique({
      where: { id: schedule.id },
      include: {
        report: true,
        recipients: { include: { user: true } },
      },
    });

    if (!created) {
      return res
        .status(500)
        .json({ message: "Не удалось загрузить созданное расписание" });
    }

    res.status(201).json({
      id: created.id,
      hour: created.hour,
      minute: created.minute,
      frequency: created.frequency,
      isActive: created.isActive,
      report: created.report
        ? { id: created.report.id, name: created.report.name }
        : null,
      recipients: created.recipients.map((r) => ({
        id: r.user.id,
        username: r.user.username,
        telegramId: r.user.telegramId,
      })),
    });
  } catch (err) {
    console.error("create schedule error", err);
    res.status(500).json({ message: "Ошибка создания расписания" });
  }
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isFinite(id)) {
    return res.status(400).json({ message: "Некорректный id расписания" });
  }

  try {
    await prisma.scheduleRecipient.deleteMany({
      where: { scheduleId: id },
    });

    await prisma.schedule.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (err: any) {
    console.error("delete schedule error", err);
    if (err?.code === "P2025") {
      res.status(404).json({ message: "Расписание не найдено" });
    } else {
      res.status(500).json({ message: "Ошибка удаления расписания" });
    }
  }
});

export default router;
