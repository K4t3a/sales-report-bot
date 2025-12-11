import { Router } from "express";
import { prisma } from "../../lib/prisma";

const router = Router();


function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/**
 * GET /api/analytics/sales-by-day?days=7
 *
 * Возвращает серию по дням:
 * [
 *   { date: "2025-12-01", totalRevenue: 32000, totalOrders: 3, totalQuantity: 7 },
 *   ...
 * ]
 */
router.get("/sales-by-day", async (req, res) => {
  try {
    const daysParam = Number(req.query.days ?? 7);
    const days =
      Number.isFinite(daysParam) && daysParam > 0 && daysParam <= 90
        ? Math.floor(daysParam)
        : 7;

    const now = new Date();
    const from = startOfDay(addDays(now, -(days - 1)));
    const to = endOfDay(now);

    const sales = await prisma.saleDemo.findMany({
      where: {
        saleDate: {
          gte: from,
          lte: to,
        },
      },
      orderBy: { saleDate: "asc" },
    });

   
    type Agg = {
      totalRevenue: number;
      totalOrders: number;
      totalQuantity: number;
    };

    const byDate = new Map<string, Agg>();

    for (const s of sales) {
      const dateStr = s.saleDate.toISOString().slice(0, 10); 
      const sum = s.price * s.quantity;

      const existing = byDate.get(dateStr) ?? {
        totalRevenue: 0,
        totalOrders: 0,
        totalQuantity: 0,
      };

      existing.totalRevenue += sum;
      existing.totalOrders += 1;
      existing.totalQuantity += s.quantity;

      byDate.set(dateStr, existing);
    }

    
    const points: {
      date: string;
      totalRevenue: number;
      totalOrders: number;
      totalQuantity: number;
    }[] = [];

    for (let i = 0; i < days; i++) {
      const d = addDays(from, i);
      const key = d.toISOString().slice(0, 10);
      const agg = byDate.get(key);

      points.push({
        date: key,
        totalRevenue: agg?.totalRevenue ?? 0,
        totalOrders: agg?.totalOrders ?? 0,
        totalQuantity: agg?.totalQuantity ?? 0,
      });
    }

    res.json({
      from: from.toISOString(),
      to: to.toISOString(),
      days,
      points,
    });
  } catch (err) {
    console.error("GET /api/analytics/sales-by-day error", err);
    res.status(500).json({ message: "Ошибка аналитики продаж" });
  }
});

export default router;
