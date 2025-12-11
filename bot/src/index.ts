import dotenv from "dotenv";
dotenv.config();

import { Telegraf, Markup } from "telegraf";
import {
  bindTelegramUserByCode,
  fetchTodaySalesReport,
  fetchDueSchedules,
  fetchReportsList,
  runReportById,
  SalesReportSummary,
  DueScheduleDto,
} from "./api";

const token = process.env.BOT_TOKEN;

if (!token) {
  console.error("[bot] BOT_TOKEN is not set in .env");
  process.exit(1);
}

console.log("[bot] starting. BACKEND_BASE_URL =", process.env.BACKEND_BASE_URL);

const bot = new Telegraf(token);

const pendingCodeByChat = new Map<number, boolean>();

function formatSummaryText(summary: SalesReportSummary): string {
  const lines = [
    "Отчёт по продажам за сегодня:",
    "",
    `Выручка: ${summary.totalRevenue.toFixed(2)}`,
    `Количество заказов: ${summary.totalOrders}`,
    `Количество единиц: ${summary.totalQuantity}`,
    `Средний чек: ${summary.averageCheck.toFixed(2)}`,
  ];
  return lines.join("\n");
}

function formatNamedReportText(
  reportName: string,
  summary: SalesReportSummary
): string {
  const lines = [
    `Отчёт: ${reportName}`,
    "",
    `Выручка: ${summary.totalRevenue.toFixed(2)}`,
    `Количество заказов: ${summary.totalOrders}`,
    `Количество единиц: ${summary.totalQuantity}`,
    `Средний чек: ${summary.averageCheck.toFixed(2)}`,
  ];
  return lines.join("\n");
}

function formatScheduledSummaryText(
  reportName: string,
  summary: SalesReportSummary
): string {
  const lines = [
    `Плановый отчёт: ${reportName}`,
    "",
    `Выручка: ${summary.totalRevenue.toFixed(2)}`,
    `Количество заказов: ${summary.totalOrders}`,
    `Количество единиц: ${summary.totalQuantity}`,
    `Средний чек: ${summary.averageCheck.toFixed(2)}`,
  ];
  return lines.join("\n");
}

function startSchedulePolling() {
  const intervalMs = 60_000;

  const poll = async () => {
    try {
      console.log("[bot] polling schedules...");
      const schedules: DueScheduleDto[] = await fetchDueSchedules();
      console.log("[bot] got schedules:", schedules.length);

      if (!schedules.length) return;

      for (const s of schedules) {
        const text = formatScheduledSummaryText(s.reportName, s.summary);
        const csvWithBom = "\uFEFF" + s.csv;
        const buffer = Buffer.from(csvWithBom, "utf8");

        for (const r of s.recipients) {
          try {
            console.log(
              `[bot] sending scheduled report scheduleId=${s.scheduleId} to telegramId=${r.telegramId}`
            );
            await bot.telegram.sendMessage(r.telegramId, text);
            await bot.telegram.sendDocument(r.telegramId, {
              source: buffer,
              filename: `sales-report-${s.scheduleId}.csv`,
            });
          } catch (err) {
            console.error("[bot] send scheduled report error", err);
          }
        }
      }
    } catch (err) {
      console.error("[bot] schedule polling error", err);
    }
  };

  void poll();
  setInterval(poll, intervalMs);
}

bot.start(async (ctx) => {
  const from = ctx.from;
  const chat = ctx.chat;

  if (!from || !chat) {
    await ctx.reply("Не удалось получить данные пользователя.");
    return;
  }

  pendingCodeByChat.set(chat.id, true);

  await ctx.reply(
    "Здравствуйте! Для привязки Telegram введите ваш код/логин, выданный администратором."
  );
});


bot.on("text", async (ctx, next) => {
  const chat = ctx.chat;
  const from = ctx.from;

  if (!chat || !from) {
    return next();
  }

  if (!pendingCodeByChat.get(chat.id)) {
    return next(); 
  }

  const code = ctx.message.text.trim();
  if (!code) {
    await ctx.reply("Код не может быть пустым. Попробуйте ещё раз.");
    return; 
  }

  try {
    const result = await bindTelegramUserByCode({
      code,
      telegramId: String(from.id),
      username: from.username ?? undefined,
      firstName: from.first_name ?? undefined,
      lastName: from.last_name ?? undefined,
    });

    pendingCodeByChat.delete(chat.id);

    await ctx.reply(
      `Telegram успешно привязан.\nВы вошли как: ${result.username}.\n\nДля просмотра доступных отчётов используйте команду /reports.`
    );
    return;
  } catch (err: any) {
    console.error("bind code error", err);
    const msg =
      err?.response?.data?.message ??
      "Не удалось привязать Telegram. Проверьте код и попробуйте ещё раз.";
    await ctx.reply(msg);
    return;
  }
});

bot.command("ping", async (ctx) => {
  await ctx.reply("pong");
});

bot.command("today", async (ctx) => {
  try {
    const report = await fetchTodaySalesReport();
    const summaryText = formatSummaryText(report.summary);
    await ctx.reply(summaryText);

    const csvWithBom = "\uFEFF" + report.csv;
    const buffer = Buffer.from(csvWithBom, "utf8");

    await ctx.replyWithDocument({
      source: buffer,
      filename: "sales-report-today.csv",
    });
  } catch (err) {
    console.error("today command error", err);
    await ctx.reply("Не удалось получить отчёт. Попробуйте позже.");
  }
});

bot.command("reports", async (ctx) => {
  try {
    const reports = await fetchReportsList();

    if (!reports.length) {
      await ctx.reply("Доступных отчётов пока нет.");
      return;
    }

    const buttons = reports.map((r) => [
      Markup.button.callback(r.name, `report_${r.id}`),
    ]);

    await ctx.reply(
      "Выберите отчёт, который нужно сформировать:",
      Markup.inlineKeyboard(buttons)
    );
  } catch (err) {
    console.error("/reports error", err);
    await ctx.reply("Не удалось получить список отчётов. Попробуйте позже.");
  }
});

bot.action(/^report_(\d+)$/, async (ctx) => {
  try {
    const match = ctx.match as RegExpMatchArray;
    const reportId = Number(match[1]);

    await ctx.answerCbQuery();
    await ctx.reply("Формирую отчёт, подождите...");

    const result = await runReportById(reportId);

    const text = formatNamedReportText(result.reportName, result.summary);
    await ctx.reply(text);

    const csvWithBom = "\uFEFF" + result.csv;
    const buffer = Buffer.from(csvWithBom, "utf8");

    await ctx.replyWithDocument({
      source: buffer,
      filename: `report-${reportId}.csv`,
    });
  } catch (err) {
    console.error("run report by id error", err);
    await ctx.reply(
      "Не удалось сформировать отчёт. Попробуйте выбрать другой или повторить позже."
    );
  }
});


bot.launch();
console.log("[bot] Bot launched");
startSchedulePolling();

process.once("SIGINT", () => {
  bot.stop("SIGINT");
});
process.once("SIGTERM", () => {
  bot.stop("SIGTERM");
});
