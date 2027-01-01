/**
 * FlowLab Almaty — глобальное состояние приложения.
 */

import { create } from 'zustand';

import {
  fetchAllReports,
  fetchClusters,
  initDatabase,
  insertReport,
  deleteReport as dbDeleteReport,
  saveClusters,
  clearDemoReports as dbClearDemo,
  bulkInsertReports,
  getAIAnalysis,
  saveAIAnalysis,
  clearAICache,
  wipeAllData,
  reportsCount,
  hasSeededDemoData,
  markDemoDataSeeded,
} from '@/lib/database';
import { buildClusters } from '@/services/clusteringService';
import { analyzeClusterWithAI, AIError } from '@/services/aiService';
import { isOnline } from '@/services/connectivityService';
import { buildDemoReports } from '@/data/demo';
import { ProblemCluster, Report, AIAnalysisResult } from '@/types';

interface FlowState {
  ready: boolean;
  reports: Report[];
  clusters: ProblemCluster[];
  aiResults: Map<string, AIAnalysisResult>;

  bootstrap: () => Promise<void>;
  addReport: (data: Omit<Report, 'id'>) => Promise<Report>;
  removeReport: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
  runAIForCluster: (clusterId: string) => Promise<AIAnalysisResult>;
  resetDemoData: () => Promise<void>;
  clearCache: () => Promise<void>;
  wipeAll: () => Promise<void>;
}

async function recomputeAndSave(reports: Report[]): Promise<ProblemCluster[]> {
  const clusters = buildClusters(reports);
  await saveClusters(clusters);
  return clusters;
}

let bootstrapPromise: Promise<void> | null = null;

export const useFlowStore = create<FlowState>((set, get) => ({
  ready: false,
  reports: [],
  clusters: [],
  aiResults: new Map(),

  async bootstrap() {
    if (get().ready) return;
    if (bootstrapPromise) return bootstrapPromise;

    bootstrapPromise = (async () => {
      try {
        await initDatabase();
        const [count, demoDataInitialized] = await Promise.all([
          reportsCount(),
          hasSeededDemoData(),
        ]);

        if (!demoDataInitialized) {
          if (count === 0) {
            await bulkInsertReports(buildDemoReports());
          }
          await markDemoDataSeeded();
        }

        const reports = await fetchAllReports();
        const clusters = await recomputeAndSave(reports);
        set({ reports, clusters, ready: true });
      } catch (err) {
        console.error('[FlowStore] bootstrap failed:', err);
        set({ ready: true });
      } finally {
        bootstrapPromise = null;
      }
    })();

    return bootstrapPromise;
  },

  async addReport(data) {
    const report = await insertReport(data);
    const reports = await fetchAllReports();
    const clusters = await recomputeAndSave(reports);
    set({ reports, clusters });
    return report;
  },

  async removeReport(id) {
    await dbDeleteReport(id);
    const reports = await fetchAllReports();
    const clusters = await recomputeAndSave(reports);
    set({ reports, clusters });
  },

  async refresh() {
    const reports = await fetchAllReports();
    const clusters = await fetchClusters();
    set({ reports, clusters });
  },

  async runAIForCluster(clusterId) {
    const cached = await getAIAnalysis(clusterId);
    if (cached) {
      const map = new Map(get().aiResults);
      map.set(clusterId, cached);
      set({ aiResults: map });
      return cached;
    }

    const online = await isOnline();
    if (!online) {
      throw { code: 'offline', message: 'offline' } as AIError;
    }

    const cluster = get().clusters.find((c) => c.id === clusterId);
    if (!cluster) {
      throw { code: 'network', message: 'cluster not found' } as AIError;
    }

    const reports = get().reports.filter((r) => cluster.reportIds.includes(r.id));
    const result = await analyzeClusterWithAI(cluster, reports);
    await saveAIAnalysis(result);

    const map = new Map(get().aiResults);
    map.set(clusterId, result);
    set({ aiResults: map });

    return result;
  },

  async resetDemoData() {
    await dbClearDemo();
    const demo = buildDemoReports();
    await bulkInsertReports(demo);
    const reports = await fetchAllReports();
    const clusters = await recomputeAndSave(reports);
    set({ reports, clusters });
  },

  async clearCache() {
    await clearAICache();
    set({ aiResults: new Map() });
  },

  async wipeAll() {
    await wipeAllData();
    set({ reports: [], clusters: [], aiResults: new Map(), ready: true });
  },
}));