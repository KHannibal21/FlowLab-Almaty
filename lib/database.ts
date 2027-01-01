/**
 * FlowLab Almaty — локальная БД на SQLite.
 */

import * as SQLite from 'expo-sqlite';

import { CLUSTER_RADIUS_METERS } from '@/constants/config';
import {
  AIAnalysisResult,
  CategoryId,
  ProblemCluster,
  Report,
  ReportStatus,
} from '@/types';

let dbInstance: SQLite.SQLiteDatabase | null = null;

const SCHEMA = `
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS app_metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    categoryId TEXT NOT NULL,
    description TEXT,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    imageUri TEXT,
    createdAt TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    isDemo INTEGER NOT NULL DEFAULT 0,
    authorId TEXT NOT NULL DEFAULT 'local-user'
  );

  CREATE INDEX IF NOT EXISTS idx_reports_createdAt ON reports(createdAt);
  CREATE INDEX IF NOT EXISTS idx_reports_categoryId ON reports(categoryId);
  CREATE INDEX IF NOT EXISTS idx_reports_authorId ON reports(authorId);
  CREATE INDEX IF NOT EXISTS idx_reports_isDemo ON reports(isDemo);

  CREATE TABLE IF NOT EXISTS problem_clusters (
    id TEXT PRIMARY KEY,
    categoryId TEXT NOT NULL,
    centerLatitude REAL NOT NULL,
    centerLongitude REAL NOT NULL,
    reportsCount INTEGER NOT NULL,
    uniqueAuthorsCount INTEGER NOT NULL,
    priorityScore REAL NOT NULL,
    lastUpdated TEXT NOT NULL,
    radiusMeters REAL NOT NULL,
    isProblem INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS cluster_reports (
    clusterId TEXT NOT NULL,
    reportId TEXT NOT NULL,
    PRIMARY KEY (clusterId, reportId),
    FOREIGN KEY (clusterId) REFERENCES problem_clusters(id) ON DELETE CASCADE,
    FOREIGN KEY (reportId) REFERENCES reports(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS ai_analysis (
    id TEXT PRIMARY KEY,
    clusterId TEXT NOT NULL UNIQUE,
    summary TEXT NOT NULL,
    possibleCauses TEXT NOT NULL,
    recommendations TEXT NOT NULL,
    confidence TEXT NOT NULL,
    limitations TEXT NOT NULL,
    model TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (clusterId) REFERENCES problem_clusters(id) ON DELETE CASCADE
  );
`;

function makeId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync('flowlab.db');
    await dbInstance.execAsync(SCHEMA);
  }
  return dbInstance;
}

/* ------------------------------- Reports -------------------------------- */

interface ReportRow {
  id: string;
  categoryId: string;
  description: string | null;
  latitude: number;
  longitude: number;
  imageUri: string | null;
  createdAt: string;
  status: string;
  isDemo: number;
  authorId: string;
}

function rowToReport(row: ReportRow): Report {
  return {
    id: row.id,
    categoryId: row.categoryId as CategoryId,
    description: row.description,
    latitude: row.latitude,
    longitude: row.longitude,
    imageUri: row.imageUri,
    createdAt: row.createdAt,
    status: row.status as ReportStatus,
    isDemo: row.isDemo === 1,
    authorId: row.authorId,
  };
}

export async function fetchAllReports(): Promise<Report[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<ReportRow>(
    'SELECT * FROM reports ORDER BY createdAt DESC',
  );
  return rows.map(rowToReport);
}

export async function insertReport(report: Omit<Report, 'id'>): Promise<Report> {
  const db = await getDb();
  const id = makeId('rpt');
  await db.runAsync(
    `INSERT INTO reports (id, categoryId, description, latitude, longitude, imageUri, createdAt, status, isDemo, authorId)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      report.categoryId,
      report.description,
      report.latitude,
      report.longitude,
      report.imageUri,
      report.createdAt,
      report.status,
      report.isDemo ? 1 : 0,
      report.authorId,
    ],
  );
  return { ...report, id };
}

export async function deleteReport(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM reports WHERE id = ?', [id]);
}

export async function clearDemoReports(): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM reports WHERE isDemo = 1');
}

export async function reportsCount(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM reports');
  return row?.c ?? 0;
}

export async function bulkInsertReports(reports: Omit<Report, 'id'>[]): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    for (const report of reports) {
      const id = makeId('rpt');
      await db.runAsync(
        `INSERT INTO reports (id, categoryId, description, latitude, longitude, imageUri, createdAt, status, isDemo, authorId)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          report.categoryId,
          report.description,
          report.latitude,
          report.longitude,
          report.imageUri,
          report.createdAt,
          report.status,
          report.isDemo ? 1 : 0,
          report.authorId,
        ],
      );
    }
  });
}

/* ------------------------------ Clusters -------------------------------- */

interface ClusterRow {
  id: string;
  categoryId: string;
  centerLatitude: number;
  centerLongitude: number;
  reportsCount: number;
  uniqueAuthorsCount: number;
  priorityScore: number;
  lastUpdated: string;
  radiusMeters: number;
  isProblem: number;
}

interface LinkRow {
  clusterId: string;
  reportId: string;
}

export async function fetchClusters(): Promise<ProblemCluster[]> {
  const db = await getDb();
  const clusters = await db.getAllAsync<ClusterRow>(
    'SELECT * FROM problem_clusters ORDER BY priorityScore DESC',
  );
  const links = await db.getAllAsync<LinkRow>('SELECT clusterId, reportId FROM cluster_reports');

  const byCluster = new Map<string, string[]>();
  for (const link of links) {
    const arr = byCluster.get(link.clusterId) ?? [];
    arr.push(link.reportId);
    byCluster.set(link.clusterId, arr);
  }

  return clusters.map((row) => ({
    id: row.id,
    categoryId: row.categoryId as CategoryId,
    centerLatitude: row.centerLatitude,
    centerLongitude: row.centerLongitude,
    reportsCount: row.reportsCount,
    uniqueAuthorsCount: row.uniqueAuthorsCount,
    priorityScore: row.priorityScore,
    lastUpdated: row.lastUpdated,
    radiusMeters: row.radiusMeters ?? CLUSTER_RADIUS_METERS,
    isProblem: row.isProblem === 1,
    reportIds: byCluster.get(row.id) ?? [],
  }));
}

export async function saveClusters(clusters: ProblemCluster[]): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM cluster_reports');
    await db.runAsync('DELETE FROM problem_clusters');

    for (const c of clusters) {
      await db.runAsync(
        `INSERT INTO problem_clusters (id, categoryId, centerLatitude, centerLongitude,
           reportsCount, uniqueAuthorsCount, priorityScore, lastUpdated, radiusMeters, isProblem)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          c.id,
          c.categoryId,
          c.centerLatitude,
          c.centerLongitude,
          c.reportsCount,
          c.uniqueAuthorsCount,
          c.priorityScore,
          c.lastUpdated,
          c.radiusMeters,
          c.isProblem ? 1 : 0,
        ],
      );
      for (const rid of c.reportIds) {
        await db.runAsync('INSERT OR IGNORE INTO cluster_reports (clusterId, reportId) VALUES (?, ?)', [
          c.id,
          rid,
        ]);
      }
    }
  });
}

/* ------------------------------ AI cache -------------------------------- */

interface AIRow {
  id: string;
  clusterId: string;
  summary: string;
  possibleCauses: string;
  recommendations: string;
  confidence: string;
  limitations: string;
  model: string;
  createdAt: string;
}

export async function getAIAnalysis(clusterId: string): Promise<AIAnalysisResult | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<AIRow>('SELECT * FROM ai_analysis WHERE clusterId = ?', [
    clusterId,
  ]);
  if (!row) return null;
  return {
    clusterId: row.clusterId,
    summary: row.summary,
    possibleCauses: safeJsonArray(row.possibleCauses),
    recommendations: safeJsonArray(row.recommendations),
    confidence: row.confidence as AIAnalysisResult['confidence'],
    limitations: row.limitations,
    model: row.model,
    createdAt: row.createdAt,
  };
}

export async function saveAIAnalysis(result: AIAnalysisResult): Promise<void> {
  const db = await getDb();
  const id = makeId('ai');
  await db.runAsync(
    `INSERT OR REPLACE INTO ai_analysis
      (id, clusterId, summary, possibleCauses, recommendations, confidence, limitations, model, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      result.clusterId,
      result.summary,
      JSON.stringify(result.possibleCauses),
      JSON.stringify(result.recommendations),
      result.confidence,
      result.limitations,
      result.model,
      result.createdAt,
    ],
  );
}

export async function clearAICache(): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM ai_analysis');
}

function safeJsonArray(text: string): string[] {
  try {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

/* --------------------------------- Wipe --------------------------------- */

export async function wipeAllData(): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM ai_analysis');
    await db.runAsync('DELETE FROM cluster_reports');
    await db.runAsync('DELETE FROM problem_clusters');
    await db.runAsync('DELETE FROM reports');
  });
}

export async function initDatabase(): Promise<void> {
  await getDb();
}

export async function hasSeededDemoData(): Promise<boolean> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM app_metadata WHERE key = 'demo_data_initialized'",
  );
  return row?.value === 'true';
}

export async function markDemoDataSeeded(): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    "INSERT OR REPLACE INTO app_metadata (key, value) VALUES ('demo_data_initialized', 'true')",
  );
}