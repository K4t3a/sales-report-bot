import { prisma } from "../../lib/prisma";

export type ReportPeriodKey = "today" | "yesterday" | "last7days";

export interface SalesReportSummary {
  totalRevenue: number;
  totalOrders: number;
  totalQuantity: number;
  averageCheck: number;
}

export interface SalesReportResult {
  from: string;
  to: string;
  summary: SalesReportSummary;
  csv: string;
}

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

export function getDateRangeForPeriod(
  period: ReportPeriodKey,
  now: Date = new Date()
): { from: Date; to: Date } {
  let from: Date;
  let to: Date;

  switch (period) {
    case "today": {
      from = startOfDay(now);
      to = endOfDay(now);
      break;
    }
    case "yesterday": {
      const y = addDays(now, -1);
      from = startOfDay(y);
      to = endOfDay(y);
      break;
    }
    case "last7days": {
      const fromRaw = addDays(now, -6);
      from = startOfDay(fromRaw);
      to = endOfDay(now);
      break;
    }
    default: {
      from = startOfDay(now);
      to = endOfDay(now);
    }
  }

  return { from, to };
}

export async function generateSalesReport(
  period: ReportPeriodKey
): Promise<SalesReportResult> {
  const now = new Date();
  const { from, to } = getDateRangeForPeriod(period, now);

  const sales = await prisma.saleDemo.findMany({
    where: {
      saleDate: {
        gte: from,
        lte: to,
      },
    },
    orderBy: { saleDate: "asc" },
  });

  let totalRevenue = 0;
  const totalOrders = sales.length;
  let totalQuantity = 0;

  type Row = {
    date: string;
    customer: string;
    product: string;
    quantity: number;
    price: number;
    sum: number;
  };

  const rows: Row[] = sales.map((s) => {
    const sum = s.price * s.quantity;
    totalRevenue += sum;
    totalQuantity += s.quantity;

    const dateStr = s.saleDate.toISOString().slice(0, 10);

    return {
      date: dateStr,
      customer: s.customer,
      product: s.product,
      quantity: s.quantity,
      price: s.price,
      sum,
    };
  });

  const averageCheck =
    totalOrders > 0 ? Number((totalRevenue / totalOrders).toFixed(2)) : 0;

  const header = "date;customer;product;quantity;price;sum";
  const lines = rows.map(
    (r) =>
      `${r.date};${r.customer};${r.product};${r.quantity};${r.price
        .toFixed(2)
        .replace(".", ",")};${r.sum.toFixed(2).replace(".", ",")}`
  );

  const csvTable = [header, ...lines].join("\n");

  return {
    from: from.toISOString(),
    to: to.toISOString(),
    summary: {
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalOrders,
      totalQuantity,
      averageCheck,
    },
    csv: csvTable,
  };
}

export function buildCsvWithSummary(
  reportName: string,
  summary: SalesReportSummary,
  detailCsv: string
): string {
  const summaryLines = [
    `Отчёт;${reportName}`,
    `Выручка;${summary.totalRevenue.toFixed(2)}`,
    `Количество заказов;${summary.totalOrders}`,
    `Количество единиц;${summary.totalQuantity}`,
    `Средний чек;${summary.averageCheck.toFixed(2)}`,
    "",
  ];

  return summaryLines.join("\n") + "\n" + detailCsv;
}

export type SaleRow = {
  price: number;
  quantity: number;
};

export function buildSummaryFromRows(rows: SaleRow[]) {
  const totalRevenue = rows.reduce(
    (sum, row) => sum + row.price * row.quantity,
    0
  );

  const totalOrders = rows.length;

  const totalQuantity = rows.reduce(
    (sum, row) => sum + row.quantity,
    0
  );

  const averageCheck =
    totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return {
    totalRevenue,
    totalOrders,
    totalQuantity,
    averageCheck,
  };
}
