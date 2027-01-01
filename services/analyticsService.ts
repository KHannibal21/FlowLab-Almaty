/** Аналитика — распределение, динамика, временные паттерны. */

import { CategoryDistribution, DailyCount, HourlyCount, ProblemCluster, Report, TimePattern } from '@/types';
import { getDateKey, getDayOfWeek, getHour } from '@/utils/date';

export function getCategoryDistribution(reports: Report[]): CategoryDistribution[] {
  const total = reports.length;
  if (total === 0) return [];

  const counts = new Map<string, number>();
  for (const r of reports) {
    counts.set(r.categoryId, (counts.get(r.categoryId) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([categoryId, count]) => ({
      categoryId: categoryId as CategoryDistribution['categoryId'],
      count,
      percentage: (count / total) * 100,
    }))
    .sort((a, b) => b.count - a.count);
}

export function getDailyCounts(reports: Report[], days = 14): DailyCount[] {
  const byDate = new Map<string, number>();
  for (const r of reports) {
    const key = getDateKey(r.createdAt);
    if (!key) continue;
    byDate.set(key, (byDate.get(key) ?? 0) + 1);
  }

  const result: DailyCount[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    result.push({ date: key, count: byDate.get(key) ?? 0 });
  }
  return result;
}

export function getHourlyCounts(reports: Report[]): HourlyCount[] {
  const byHour = Array.from({ length: 24 }, () => 0);
  for (const r of reports) {
    byHour[getHour(r.createdAt)] += 1;
  }
  return byHour.map((count, hour) => ({ hour, count }));
}

export function getTimePattern(reports: Report[]): TimePattern {
  const hourCounts = Array.from({ length: 24 }, () => 0);
  const dayCounts = Array.from({ length: 7 }, () => 0);

  for (const r of reports) {
    hourCounts[getHour(r.createdAt)] += 1;
    dayCounts[getDayOfWeek(r.createdAt)] += 1;
  }

  const hourThreshold = Math.max(1, reports.length / 24);
  const dayThreshold = Math.max(1, reports.length / 7);

  return {
    peakHours: hourCounts
      .map((c, h) => ({ h, c }))
      .filter((x) => x.c >= hourThreshold)
      .sort((a, b) => b.c - a.c)
      .slice(0, 4)
      .map((x) => x.h),
    peakDays: dayCounts
      .map((c, d) => ({ d, c }))
      .filter((x) => x.c >= dayThreshold)
      .sort((a, b) => b.c - a.c)
      .slice(0, 3)
      .map((x) => x.d),
    totalReports: reports.length,
  };
}

export function getRepeatedReportsCount(reports: Report[]): number {
  return reports.length - reports.filter((r) => !r.isDemo || r.status !== 'archived').length;
}

export function getTopZones(clusters: ProblemCluster[], limit = 5): ProblemCluster[] {
  return clusters.filter((c) => c.isProblem).slice(0, limit);
}