/**
 * FlowLab Almaty — Domain types.
 * Single source of truth для всех сущностей приложения.
 */

export type ReportStatus = 'new' | 'in_review' | 'confirmed' | 'archived';

export type CategoryId =
  | 'regular_jam'
  | 'wrong_parking'
  | 'blocked_lane'
  | 'public_stop'
  | 'hard_turn'
  | 'road_works'
  | 'accident'
  | 'other';

export interface Category {
  id: CategoryId;
  nameKey: string;
  icon: string;
  color: string;
  weight: number;
  emoji: string;
}

export interface Report {
  id: string;
  categoryId: CategoryId;
  description: string | null;
  latitude: number;
  longitude: number;
  imageUri: string | null;
  createdAt: string;
  status: ReportStatus;
  isDemo: boolean;
  authorId: string;
}

export interface NewReport {
  categoryId: CategoryId;
  description?: string;
  latitude: number;
  longitude: number;
  imageUri?: string;
}

export interface ProblemCluster {
  id: string;
  categoryId: CategoryId;
  centerLatitude: number;
  centerLongitude: number;
  reportsCount: number;
  uniqueAuthorsCount: number;
  priorityScore: number;
  lastUpdated: string;
  radiusMeters: number;
  isProblem: boolean;
  reportIds: string[];
}

export type AIConfidence = 'low' | 'medium' | 'high';

export interface AIAnalysisResult {
  clusterId: string;
  summary: string;
  possibleCauses: string[];
  recommendations: string[];
  confidence: AIConfidence;
  limitations: string;
  model: string;
  createdAt: string;
}

export interface AIError {
  code: 'offline' | 'no_key' | 'timeout' | 'network' | 'parse' | 'all_models_failed';
  message: string;
  lastAttempt?: string;
}

export interface TimePattern {
  peakHours: number[];
  peakDays: number[];
  totalReports: number;
}

export interface DailyCount {
  date: string;
  count: number;
}

export interface HourlyCount {
  hour: number;
  count: number;
}

export interface CategoryDistribution {
  categoryId: CategoryId;
  count: number;
  percentage: number;
}

export interface AppLocale {
  code: 'kk' | 'ru' | 'en';
  label: string;
  flag: string;
}

export interface ToastPayload {
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}