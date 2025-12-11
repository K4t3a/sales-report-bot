import { prisma } from "../../lib/prisma";
import type { DeliveryStatus } from "@prisma/client";
import {
  generateSalesReport,
  buildCsvWithSummary,
  type SalesReportSummary,
  type ReportPeriodKey,
} from "../reports/report.service";

export interface DueRecipientDto {
  userId: number;
  telegramId: string;
}

export interface DueScheduleDto {
  scheduleId: number;
  reportName: string;
  summary: SalesReportSummary;
  csv: string; 
  recipients: DueRecipientDto[];
}


function mapPeriodTypeToKey(periodType: string): ReportPeriodKey {
  if (periodType === "DAY") return "today";
  if (periodType === "WEEK") return "last7days";
  if (periodType === "MONTH") return "last7days"; 
  return "today";
}


export async function findAndPrepareDueSchedules(): Promise<DueScheduleDto[]> {
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const currentWeekday = now.getDay(); 


  const minuteStart = new Date(now);
  minuteStart.setSeconds(0, 0);

  
  const schedules = await prisma.schedule.findMany({
    where: {
      isActive: true,
      hour: currentHour,
      minute: currentMinute,
    },
    include: {
      report: true,
      recipients: {
        include: {
          user: true,
        },
      },
    },
  });

  if (!schedules.length) {
    return [];
  }

  const results: DueScheduleDto[] = [];

  for (const s of schedules) {
    
    if (s.frequency === "WEEKLY" && s.weekday != null && s.weekday !== currentWeekday) {
      continue;
    }

    
    const alreadySent = await prisma.deliveryLog.findFirst({
      where: {
        scheduleId: s.id,
        sentAt: { gte: minuteStart },
        status: "SUCCESS" as DeliveryStatus,
      },
    });

    if (alreadySent) {
      continue;
    }

    
    const recipients: DueRecipientDto[] = s.recipients
      .filter((link) => link.user.isActive && link.user.telegramId)
      .map((link) => ({
        userId: link.userId,
        telegramId: link.user.telegramId as string,
      }));

    if (!recipients.length) {
      
      continue;
    }

    
    const periodKey = mapPeriodTypeToKey(s.report.periodType as string);

    const reportResult = await generateSalesReport(periodKey);
    const fullCsv = buildCsvWithSummary(
      s.report.name,
      reportResult.summary,
      reportResult.csv
    );

    results.push({
      scheduleId: s.id,
      reportName: s.report.name,
      summary: reportResult.summary,
      csv: fullCsv,
      recipients,
    });

    
    await prisma.deliveryLog.createMany({
      data: recipients.map((r) => ({
        reportId: s.reportId,
        userId: r.userId,
        scheduleId: s.id,
        status: "SUCCESS" as DeliveryStatus,
      })),
    });
  }

  return results;
}
