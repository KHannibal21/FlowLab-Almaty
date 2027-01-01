/**
 * Кластеризация сообщений.
 * Радиус-жадный алгоритм + совместимость категорий + priority score.
 */

import { CATEGORIES_MAP } from '@/constants/categories';
import { CLUSTER_RADIUS_METERS, MIN_REPORTS_FOR_PROBLEM } from '@/constants/config';
import { CategoryId, ProblemCluster, Report } from '@/types';
import { haversineMeters } from '@/utils/geo';

const COMPAT_GROUPS: Record<CategoryId, CategoryId[]> = {
  regular_jam: ['regular_jam', 'blocked_lane', 'hard_turn'],
  wrong_parking: ['wrong_parking'],
  blocked_lane: ['blocked_lane', 'regular_jam', 'hard_turn', 'road_works', 'accident'],
  public_stop: ['public_stop'],
  hard_turn: ['hard_turn', 'regular_jam', 'blocked_lane'],
  road_works: ['road_works', 'blocked_lane'],
  accident: ['accident', 'blocked_lane'],
  other: ['other'],
};

function areCategoriesCompatible(a: CategoryId, b: CategoryId): boolean {
  if (a === b) return true;
  return COMPAT_GROUPS[a]?.includes(b) ?? false;
}

function recencyFactor(lastUpdatedMs: number): number {
  const days = (Date.now() - lastUpdatedMs) / 86_400_000;
  if (days <= 1) return 1;
  if (days <= 7) return 0.85;
  if (days <= 30) return 0.6;
  if (days <= 90) return 0.35;
  return 0.2;
}

interface WorkingCluster {
  id: string;
  primaryCategoryId: CategoryId;
  sumLat: number;
  sumLon: number;
  count: number;
  reportIds: string[];
  authors: Set<string>;
  categoryCounts: Map<CategoryId, number>;
  lastUpdatedMs: number;
}

export function buildClusters(reports: Report[]): ProblemCluster[] {
  if (reports.length === 0) return [];

  const sorted = [...reports].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  const clusters: WorkingCluster[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const r = sorted[i];
    let best: WorkingCluster | null = null;
    let bestDist = Infinity;

    for (const c of clusters) {
      if (!areCategoriesCompatible(c.primaryCategoryId, r.categoryId)) continue;
      const d = haversineMeters(r.latitude, r.longitude, c.sumLat / c.count, c.sumLon / c.count);
      if (d <= CLUSTER_RADIUS_METERS && d < bestDist) {
        best = c;
        bestDist = d;
      }
    }

    if (best) {
      best.sumLat += r.latitude;
      best.sumLon += r.longitude;
      best.count += 1;
      best.reportIds.push(r.id);
      best.authors.add(r.authorId);
      best.categoryCounts.set(
        r.categoryId,
        (best.categoryCounts.get(r.categoryId) ?? 0) + 1,
      );
      const t = new Date(r.createdAt).getTime();
      if (t > best.lastUpdatedMs) best.lastUpdatedMs = t;

      // Refresh primary category
      let topId = best.primaryCategoryId;
      let topScore = -1;
      best.categoryCounts.forEach((cnt, id) => {
        const w = CATEGORIES_MAP.get(id)?.weight ?? 1;
        const score = cnt * w;
        if (score > topScore) {
          topScore = score;
          topId = id;
        }
      });
      best.primaryCategoryId = topId;
    } else {
      clusters.push({
        id: '',
        primaryCategoryId: r.categoryId,
        sumLat: r.latitude,
        sumLon: r.longitude,
        count: 1,
        reportIds: [r.id],
        authors: new Set([r.authorId]),
        categoryCounts: new Map([[r.categoryId, 1]]),
        lastUpdatedMs: new Date(r.createdAt).getTime(),
      });
    }
  }

  return clusters.map((c, idx) => {
    const lat = c.sumLat / c.count;
    const lon = c.sumLon / c.count;
    const weight = CATEGORIES_MAP.get(c.primaryCategoryId)?.weight ?? 1;
    const recency = recencyFactor(c.lastUpdatedMs);
    const priority = Number((c.count * recency * weight).toFixed(2));

    const safeLat = lat.toFixed(5).replace('.', '_');
    const safeLon = lon.toFixed(5).replace('.', '_');

    return {
      id: `cluster_${c.primaryCategoryId}_${safeLat}_${safeLon}_${idx}`,
      categoryId: c.primaryCategoryId,
      centerLatitude: lat,
      centerLongitude: lon,
      reportsCount: c.count,
      uniqueAuthorsCount: c.authors.size,
      priorityScore: priority,
      lastUpdated: new Date(c.lastUpdatedMs).toISOString(),
      radiusMeters: CLUSTER_RADIUS_METERS,
      isProblem: c.count >= MIN_REPORTS_FOR_PROBLEM,
      reportIds: c.reportIds,
    };
  });
}