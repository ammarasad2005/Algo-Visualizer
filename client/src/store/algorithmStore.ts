/**
 * Algorithm Store — manages algorithm execution state
 */

import { create } from 'zustand';
import type { GAStateSnapshot, SearchStateSnapshot, GAConfig, SearchConfig } from '../types/algorithm.types';

type AlgorithmStatus = 'idle' | 'running' | 'paused' | 'complete' | 'error';

interface AlgorithmStoreState {
  // GA state
  gaConfig: GAConfig | null;
  gaSnapshots: GAStateSnapshot[];
  gaCurrentStep: number;
  gaStatus: AlgorithmStatus;
  gaError: string | null;

  // Search state
  searchConfig: SearchConfig | null;
  searchSnapshots: SearchStateSnapshot[];
  searchCurrentStep: number;
  searchStatus: AlgorithmStatus;
  searchError: string | null;

  // GA actions
  setGAConfig: (config: GAConfig) => void;
  setGASnapshots: (snapshots: GAStateSnapshot[]) => void;
  setGACurrentStep: (step: number) => void;
  setGAStatus: (status: AlgorithmStatus) => void;
  setGAError: (error: string | null) => void;
  resetGA: () => void;

  // Search actions
  setSearchConfig: (config: SearchConfig) => void;
  setSearchSnapshots: (snapshots: SearchStateSnapshot[]) => void;
  setSearchCurrentStep: (step: number) => void;
  setSearchStatus: (status: AlgorithmStatus) => void;
  setSearchError: (error: string | null) => void;
  resetSearch: () => void;
}

export const useAlgorithmStore = create<AlgorithmStoreState>()(set => ({
  gaConfig: null,
  gaSnapshots: [],
  gaCurrentStep: 0,
  gaStatus: 'idle',
  gaError: null,

  searchConfig: null,
  searchSnapshots: [],
  searchCurrentStep: 0,
  searchStatus: 'idle',
  searchError: null,

  setGAConfig: gaConfig => set({ gaConfig }),
  setGASnapshots: gaSnapshots => set({ gaSnapshots }),
  setGACurrentStep: gaCurrentStep => set({ gaCurrentStep }),
  setGAStatus: gaStatus => set({ gaStatus }),
  setGAError: gaError => set({ gaError }),
  resetGA: () =>
    set({ gaSnapshots: [], gaCurrentStep: 0, gaStatus: 'idle', gaError: null }),

  setSearchConfig: searchConfig => set({ searchConfig }),
  setSearchSnapshots: searchSnapshots => set({ searchSnapshots }),
  setSearchCurrentStep: searchCurrentStep => set({ searchCurrentStep }),
  setSearchStatus: searchStatus => set({ searchStatus }),
  setSearchError: searchError => set({ searchError }),
  resetSearch: () =>
    set({ searchSnapshots: [], searchCurrentStep: 0, searchStatus: 'idle', searchError: null }),
}));
