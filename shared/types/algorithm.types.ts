/**
 * Shared algorithm types for EvoSearch Lab
 * Used by both frontend and backend
 */

// ─── Common ─────────────────────────────────────────────────────────────────

export interface Point2D {
  x: number;
  y: number;
}

export interface Point3D extends Point2D {
  z: number;
}

// ─── Genetic Algorithm ───────────────────────────────────────────────────────

export type GAPhase =
  | 'initialization'
  | 'evaluation'
  | 'selection'
  | 'crossover'
  | 'mutation'
  | 'replacement'
  | 'complete';

export type SelectionMethod = 'roulette' | 'tournament' | 'rank' | 'sus' | 'random';
export type CrossoverMethod =
  | 'single-point'
  | 'two-point'
  | 'uniform'
  | 'order-ox'
  | 'pmx'
  | 'cycle'
  | 'blend'
  | 'sbx';
export type MutationMethod =
  | 'bit-flip'
  | 'swap'
  | 'insertion'
  | 'inversion'
  | 'gaussian'
  | 'creep';
export type ReplacementMethod = 'generational' | 'steady-state' | 'mu-plus-lambda' | 'mu-comma-lambda';
export type GAProblemType = 'onemax' | 'tsp' | 'function-optimization' | 'knapsack' | 'custom';
export type FunctionName =
  | 'sphere'
  | 'rastrigin'
  | 'ackley'
  | 'rosenbrock'
  | 'schwefel'
  | 'griewank'
  | 'custom';

export interface Individual {
  id: string;
  genes: number[];
  fitness: number;
  normalizedFitness?: number;
  rank?: number;
  crowdingDistance?: number;
  age: number;
}

export interface GeneHighlight {
  geneIndex: number;
  type: 'crossover-point' | 'mutated' | 'selected' | 'elite';
  color?: string;
}

export interface GAConfig {
  problemType: GAProblemType;
  populationSize: number;
  chromosomeLength: number;
  maxGenerations: number;
  crossoverRate: number;
  mutationRate: number;
  elitismCount: number;
  selectionMethod: SelectionMethod;
  tournamentSize?: number;
  crossoverMethod: CrossoverMethod;
  mutationMethod: MutationMethod;
  replacementMethod: ReplacementMethod;
  fitnessFunction?: string;
  randomSeed?: number;
  targetFitness?: number;
  cities?: Array<{ x: number; y: number; name?: string }>;
  functionName?: FunctionName;
  searchRange?: { min: number; max: number };
}

export interface GAStateSnapshot {
  generation: number;
  phase: GAPhase;
  population: Individual[];
  selectedParents: [Individual, Individual][];
  offspring: Individual[];
  mutatedOffspring: Individual[];
  bestIndividual: Individual;
  worstIndividual: Individual;
  averageFitness: number;
  bestFitness: number;
  worstFitness: number;
  fitnessHistory: number[];
  diversityMetric: number;
  diversityHistory: number[];
  selectionPressure: number;
  highlightedGenes: GeneHighlight[];
  fitnessLandscapePositions: Point2D[];
  metadata: {
    selectionMethod: SelectionMethod;
    crossoverMethod: CrossoverMethod;
    mutationMethod: MutationMethod;
    crossoverRate: number;
    mutationRate: number;
    populationSize: number;
    elitismCount: number;
  };
}

// ─── Search Algorithms ───────────────────────────────────────────────────────

export type SearchPhase =
  | 'initialization'
  | 'selecting'
  | 'expanding'
  | 'evaluating-neighbors'
  | 'updating'
  | 'path-found'
  | 'no-path';

export type SearchAlgorithmType =
  | 'a-star'
  | 'greedy-best-first'
  | 'ida-star'
  | 'weighted-a-star'
  | 'beam-search'
  | 'hill-climbing'
  | 'steepest-ascent'
  | 'stochastic-hill-climbing'
  | 'random-restart-hill-climbing'
  | 'simulated-annealing';

export type SearchProblemType = 'grid' | 'graph' | '8-puzzle' | '15-puzzle' | 'custom';
export type HeuristicFunction =
  | 'manhattan'
  | 'euclidean'
  | 'chebyshev'
  | 'octile'
  | 'diagonal'
  | 'custom';

export interface SearchNode {
  id: string;
  row: number;
  col: number;
  g: number;
  h: number;
  f: number;
  parent: string | null;
  isWall: boolean;
  weight: number;
  state?: number[];
}

export interface GridCell {
  row: number;
  col: number;
  isWall: boolean;
  isStart: boolean;
  isGoal: boolean;
  weight: number;
  g: number;
  h: number;
  f: number;
  status: 'unvisited' | 'open' | 'closed' | 'path' | 'current';
}

export interface GraphNode {
  id: string;
  x: number;
  y: number;
  label?: string;
}

export interface GraphEdge {
  source: string;
  target: string;
  weight: number;
  directed: boolean;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface SearchConfig {
  algorithmType: SearchAlgorithmType;
  problemType: SearchProblemType;
  gridWidth?: number;
  gridHeight?: number;
  startPosition?: { row: number; col: number };
  goalPosition?: { row: number; col: number };
  walls?: Array<{ row: number; col: number }>;
  weights?: Array<{ row: number; col: number; cost: number }>;
  allowDiagonal?: boolean;
  graph?: GraphData;
  heuristicFunction?: HeuristicFunction;
  customHeuristic?: string;
  weight?: number;
  beamWidth?: number;
  initialTemperature?: number;
  coolingRate?: number;
  numRestarts?: number;
  randomSeed?: number;
}

export interface SearchStateSnapshot {
  step: number;
  phase: SearchPhase;
  currentNode: SearchNode | null;
  openSet: SearchNode[];
  closedSet: SearchNode[];
  path: SearchNode[];
  frontierNodes: SearchNode[];
  evaluatedNeighbors: SearchNode[];
  grid?: GridCell[][];
  graph?: GraphData;
  startNode: SearchNode;
  goalNode: SearchNode;
  nodesExpanded: number;
  nodesGenerated: number;
  maxOpenSetSize: number;
  currentPathCost: number;
  optimalPathCost: number | null;
  heuristicName: string;
  metadata: {
    algorithmName: string;
    heuristicFunction: HeuristicFunction;
    weight?: number;
    beamWidth?: number;
    depthLimit?: number;
    temperature?: number;
  };
}
