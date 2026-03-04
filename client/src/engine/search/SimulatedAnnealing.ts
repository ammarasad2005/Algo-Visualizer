/**
 * Simulated Annealing for pathfinding/optimization
 *
 * SA escapes local optima by accepting worse solutions with probability
 * P = exp(-ΔE / T) where T decreases over time.
 *
 * Time Complexity: O(max_iterations)
 * Space Complexity: O(1)
 *
 * @see Kirkpatrick, Gelatt, Vecchi (1983). "Optimization by Simulated Annealing"
 */

import type { SearchStateSnapshot, SearchNode, GridCell } from '../../types/algorithm.types';
import { HeuristicFn } from './heuristics';
import { SeededRandom } from '../common/SeededRandom';

export interface SimulatedAnnealingConfig {
  grid: GridCell[][];
  startRow: number;
  startCol: number;
  goalRow: number;
  goalCol: number;
  heuristic: HeuristicFn;
  initialTemperature: number;
  coolingRate: number;
  allowDiagonal: boolean;
  seed: number;
}

function nodeId(r: number, c: number) {
  return `${r},${c}`;
}

export function* simulatedAnnealing(
  config: SimulatedAnnealingConfig
): Generator<{ snapshot: SearchStateSnapshot; done: boolean }> {
  const {
    grid, startRow, startCol, goalRow, goalCol,
    heuristic, initialTemperature, coolingRate, allowDiagonal, seed,
  } = config;

  const rng = new SeededRandom(seed);
  const dirs = allowDiagonal
    ? [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]
    : [[-1,0],[1,0],[0,-1],[0,1]];

  let temperature = initialTemperature;
  let currentRow = startRow;
  let currentCol = startCol;
  let step = 0;
  const visited: string[] = [nodeId(currentRow, currentCol)];
  const nodeMap = new Map<string, SearchNode>();

  const makeNode = (r: number, c: number): SearchNode => {
    const h = heuristic(r, c, goalRow, goalCol);
    return { id: nodeId(r, c), row: r, col: c, g: step, h, f: step + h, parent: null, isWall: false, weight: 1 };
  };

  nodeMap.set(nodeId(startRow, startCol), makeNode(startRow, startCol));

  const makeSnapshot = (
    r: number, c: number, phase: SearchStateSnapshot['phase']
  ): SearchStateSnapshot => {
    const current = nodeMap.get(nodeId(r, c)) ?? makeNode(r, c);
    return {
      step,
      phase,
      currentNode: current,
      openSet: [],
      closedSet: [],
      path: visited.map(id => nodeMap.get(id) ?? makeNode(
        parseInt(id.split(',')[0]),
        parseInt(id.split(',')[1])
      )),
      frontierNodes: [],
      evaluatedNeighbors: [],
      startNode: nodeMap.get(nodeId(startRow, startCol))!,
      goalNode: makeNode(goalRow, goalCol),
      nodesExpanded: step,
      nodesGenerated: nodeMap.size,
      maxOpenSetSize: 0,
      currentPathCost: step,
      optimalPathCost: null,
      heuristicName: 'heuristic',
      metadata: {
        algorithmName: 'Simulated Annealing',
        heuristicFunction: 'euclidean',
        temperature,
      },
    };
  };

  yield { snapshot: makeSnapshot(startRow, startCol, 'initialization'), done: false };

  while (temperature > 0.01 && step < 10000) {
    // Check if at goal
    if (currentRow === goalRow && currentCol === goalCol) {
      yield { snapshot: makeSnapshot(currentRow, currentCol, 'path-found'), done: true };
      return;
    }

    // Get valid neighbors
    const neighbors: Array<[number, number]> = [];
    for (const [dr, dc] of dirs) {
      const nr = currentRow + dr;
      const nc = currentCol + dc;
      if (nr < 0 || nr >= grid.length || nc < 0 || nc >= (grid[0]?.length ?? 0)) continue;
      if (!grid[nr][nc] || grid[nr][nc].isWall) continue;
      neighbors.push([nr, nc]);
    }

    if (neighbors.length === 0) break;

    // Pick a random neighbor
    const [nr, nc] = rng.pick(neighbors);
    const currentH = heuristic(currentRow, currentCol, goalRow, goalCol);
    const neighborH = heuristic(nr, nc, goalRow, goalCol);
    const deltaE = neighborH - currentH;

    // Accept if better or with probability exp(-ΔE/T)
    if (deltaE < 0 || rng.random() < Math.exp(-deltaE / temperature)) {
      currentRow = nr;
      currentCol = nc;
      const id = nodeId(nr, nc);
      if (!nodeMap.has(id)) nodeMap.set(id, makeNode(nr, nc));
      visited.push(id);
    }

    temperature *= coolingRate;
    step++;

    yield { snapshot: makeSnapshot(currentRow, currentCol, 'selecting'), done: false };
  }

  // Final state
  const reached = currentRow === goalRow && currentCol === goalCol;
  yield {
    snapshot: makeSnapshot(currentRow, currentCol, reached ? 'path-found' : 'no-path'),
    done: true,
  };
}
