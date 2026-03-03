/**
 * Algorithm types — re-exports from shared and extends with frontend-specific types
 */

export type {
  Point2D,
  Point3D,
  GAPhase,
  SelectionMethod,
  CrossoverMethod,
  MutationMethod,
  ReplacementMethod,
  GAProblemType,
  FunctionName,
  Individual,
  GeneHighlight,
  GAConfig,
  GAStateSnapshot,
  SearchPhase,
  SearchAlgorithmType,
  SearchProblemType,
  HeuristicFunction,
  SearchNode,
  GridCell,
  GraphNode,
  GraphEdge,
  GraphData,
  SearchConfig,
  SearchStateSnapshot,
} from '../../../shared/types/algorithm.types';

// ─── Frontend-specific types ─────────────────────────────────────────────────

export type ViewMode = 'scatter' | 'chromosome' | 'landscape3d' | 'network' | 'tree';
export type SearchViewMode = 'grid' | 'graph' | 'tree' | 'heatmap';
export type PlaybackState = 'idle' | 'playing' | 'paused' | 'complete';

export interface PlaybackConfig {
  speed: number; // 0.25 to 20
  state: PlaybackState;
  currentStep: number;
  totalSteps: number;
}

export type AlgorithmType = 'ga' | 'search';

export interface AlgorithmPreset {
  id: string;
  name: string;
  description: string;
  category: 'ga' | 'search';
  algorithmId: string;
  config: Record<string, unknown>;
}
