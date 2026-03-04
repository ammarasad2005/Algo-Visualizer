/**
 * Shared API types for EvoSearch Lab
 */

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  pageSize: number;
}

export interface Preset {
  id: string;
  name: string;
  description?: string;
  category: 'ga' | 'search';
  algorithmId: string;
  configuration: Record<string, unknown>;
  isBuiltIn: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SharedConfig {
  id: string;
  presetId?: string;
  algorithmId: string;
  configuration: Record<string, unknown>;
  initialState?: Record<string, unknown>;
  randomSeed?: number;
  viewCount: number;
  createdAt: string;
  expiresAt?: string;
}

export interface AlgorithmSummary {
  algorithmId: string;
  totalSteps: number;
  totalTime: number;
  bestResult: number;
  finalState: Record<string, unknown>;
}

export interface HealthResponse {
  status: 'ok' | 'error';
  version: string;
  uptime: number;
  timestamp: string;
}
