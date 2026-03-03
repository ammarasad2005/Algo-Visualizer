/**
 * In-memory database store for EvoSearch Lab
 * Provides persistence-like interface without native dependencies
 */

import type { Logger } from 'winston';

export interface Preset {
  id: string;
  name: string;
  description?: string;
  category: 'ga' | 'search';
  algorithm_id: string;
  configuration: string;
  is_built_in: boolean;
  created_at: string;
  updated_at: string;
}

export interface SharedConfig {
  id: string;
  preset_id?: string;
  algorithm_id: string;
  configuration: string;
  initial_state?: string;
  random_seed?: number;
  view_count: number;
  created_at: string;
  expires_at?: string;
}

const store = {
  presets: new Map<string, Preset>(),
  sharedConfigs: new Map<string, SharedConfig>(),
};

const BUILT_IN_PRESETS: Preset[] = [
  {
    id: 'preset_ga_onemax',
    name: 'OneMax Beginner',
    description: 'Simple binary optimization with small population',
    category: 'ga',
    algorithm_id: 'onemax',
    configuration: JSON.stringify({ problemType: 'onemax', populationSize: 30, chromosomeLength: 20, maxGenerations: 50, crossoverRate: 0.8, mutationRate: 0.02, elitismCount: 2, selectionMethod: 'tournament', randomSeed: 42 }),
    is_built_in: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'preset_search_simple',
    name: 'Simple Grid (A*)',
    description: 'Basic A* pathfinding on a small grid',
    category: 'search',
    algorithm_id: 'a-star',
    configuration: JSON.stringify({ algorithmType: 'a-star', problemType: 'grid', gridWidth: 20, gridHeight: 15, heuristicFunction: 'manhattan' }),
    is_built_in: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export async function initDatabase(logger: Logger): Promise<void> {
  logger.info('Initializing in-memory data store');
  for (const preset of BUILT_IN_PRESETS) {
    store.presets.set(preset.id, preset);
  }
  logger.info(`Seeded ${BUILT_IN_PRESETS.length} built-in presets`);
}

export const db = {
  presets: {
    getAll(category?: string, algorithmId?: string): Preset[] {
      let presets = Array.from(store.presets.values());
      if (category) presets = presets.filter((p) => p.category === category);
      if (algorithmId) presets = presets.filter((p) => p.algorithm_id === algorithmId);
      return presets.sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    getById(id: string): Preset | undefined {
      return store.presets.get(id);
    },
    create(preset: Omit<Preset, 'created_at' | 'updated_at'>): Preset {
      const now = new Date().toISOString();
      const full: Preset = { ...preset, created_at: now, updated_at: now };
      store.presets.set(preset.id, full);
      return full;
    },
    delete(id: string): boolean {
      return store.presets.delete(id);
    },
  },
  sharedConfigs: {
    getById(id: string): SharedConfig | undefined {
      return store.sharedConfigs.get(id);
    },
    create(config: SharedConfig): SharedConfig {
      store.sharedConfigs.set(config.id, config);
      return config;
    },
    incrementViewCount(id: string): void {
      const c = store.sharedConfigs.get(id);
      if (c) c.view_count++;
    },
  },
};
