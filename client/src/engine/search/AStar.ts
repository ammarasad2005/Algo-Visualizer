/**
 * A* Search Algorithm Implementation
 *
 * A* finds the optimal path from start to goal using the evaluation function:
 * f(n) = g(n) + h(n)
 * where g(n) = cost from start to n, h(n) = admissible heuristic estimate to goal.
 *
 * Time Complexity: O(E log V) where E = edges, V = vertices
 * Space Complexity: O(V)
 *
 * @see Hart, Nilsson, Raphael (1968). "A formal basis for the heuristic determination..."
 * @see Russell & Norvig, Ch. 3
 */

import { PriorityQueue } from './PriorityQueue';
import { HeuristicFn } from './heuristics';
import type { SearchStateSnapshot, SearchNode, GridCell } from '../../types/algorithm.types';

export interface AStarConfig {
  grid: GridCell[][];
  startRow: number;
  startCol: number;
  goalRow: number;
  goalCol: number;
  heuristic: HeuristicFn;
  allowDiagonal: boolean;
  weight?: number; // for Weighted A*
  beamWidth?: number; // for Beam Search
}

export type SearchStepResult = {
  snapshot: SearchStateSnapshot;
  done: boolean;
};

function makeNodeId(row: number, col: number): string {
  return `${row},${col}`;
}

function makeNode(cell: GridCell, g: number, h: number, parent: string | null): SearchNode {
  return {
    id: makeNodeId(cell.row, cell.col),
    row: cell.row,
    col: cell.col,
    g,
    h,
    f: g + h,
    parent,
    isWall: cell.isWall,
    weight: cell.weight,
  };
}

function reconstructPath(
  cameFrom: Map<string, string | null>,
  currentId: string,
  nodeMap: Map<string, SearchNode>
): SearchNode[] {
  const path: SearchNode[] = [];
  let id: string | null = currentId;
  while (id !== null) {
    const node = nodeMap.get(id);
    if (node) path.unshift(node);
    id = cameFrom.get(id) ?? null;
  }
  return path;
}

/**
 * A* Search generator — yields one SearchStateSnapshot per step.
 *
 * @param config - algorithm configuration
 * @yields SearchStateSnapshot for each step
 */
export function* aStarSearch(config: AStarConfig): Generator<SearchStepResult> {
  const {
    grid,
    startRow,
    startCol,
    goalRow,
    goalCol,
    heuristic,
    allowDiagonal,
    weight = 1,
  } = config;

  const openQueue = new PriorityQueue<SearchNode>();
  const openSet = new Map<string, SearchNode>();
  const closedSet = new Map<string, SearchNode>();
  const cameFrom = new Map<string, string | null>();
  const nodeMap = new Map<string, SearchNode>();

  const startCell = grid[startRow]?.[startCol];
  const goalCell = grid[goalRow]?.[goalCol];
  if (!startCell || !goalCell) return;

  const startH = heuristic(startRow, startCol, goalRow, goalCol);
  const startNode = makeNode(startCell, 0, startH, null);

  openQueue.enqueue(startNode, startNode.f);
  openSet.set(startNode.id, startNode);
  nodeMap.set(startNode.id, startNode);
  cameFrom.set(startNode.id, null);

  let step = 0;
  let nodesExpanded = 0;
  let nodesGenerated = 1;
  let maxOpenSetSize = 1;

  // Directions for neighbors
  const dirs = allowDiagonal
    ? [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]
    : [[-1,0],[1,0],[0,-1],[0,1]];

  const isDiagonal = (dr: number, dc: number) => dr !== 0 && dc !== 0;

  const makeSnapshot = (
    currentNode: SearchNode | null,
    phase: SearchStateSnapshot['phase'],
    path: SearchNode[],
    evaluatedNeighbors: SearchNode[]
  ): SearchStateSnapshot => ({
    step,
    phase,
    currentNode,
    openSet: Array.from(openSet.values()),
    closedSet: Array.from(closedSet.values()),
    path,
    frontierNodes: Array.from(openSet.values()),
    evaluatedNeighbors,
    startNode: nodeMap.get(makeNodeId(startRow, startCol))!,
    goalNode: { ...makeNode(goalCell, 0, 0, null) },
    nodesExpanded,
    nodesGenerated,
    maxOpenSetSize,
    currentPathCost: path.length > 0 ? path[path.length - 1].g : 0,
    optimalPathCost: null,
    heuristicName: 'heuristic',
    metadata: {
      algorithmName: weight > 1 ? `Weighted A* (ε=${weight})` : 'A*',
      heuristicFunction: 'manhattan',
      weight,
    },
  });

  // Yield initial state
  yield {
    snapshot: makeSnapshot(null, 'initialization', [], []),
    done: false,
  };

  while (!openQueue.isEmpty()) {
    const current = openQueue.dequeue()!;
    const currentId = current.id;

    // Already processed via a better path
    if (closedSet.has(currentId)) continue;

    openSet.delete(currentId);
    closedSet.set(currentId, current);
    nodesExpanded++;
    step++;

    // Goal test
    if (current.row === goalRow && current.col === goalCol) {
      const path = reconstructPath(cameFrom, currentId, nodeMap);
      const finalSnapshot = makeSnapshot(current, 'path-found', path, []);
      finalSnapshot.optimalPathCost = current.g;
      yield { snapshot: finalSnapshot, done: true };
      return;
    }

    // Yield "selecting" snapshot
    yield {
      snapshot: makeSnapshot(current, 'selecting', [], []),
      done: false,
    };

    const evaluatedNeighbors: SearchNode[] = [];

    // Expand neighbors
    for (const [dr, dc] of dirs) {
      const nr = current.row + dr;
      const nc = current.col + dc;
      if (nr < 0 || nr >= grid.length || nc < 0 || nc >= grid[0].length) continue;
      const cell = grid[nr][nc];
      if (!cell || cell.isWall) continue;

      const neighborId = makeNodeId(nr, nc);
      if (closedSet.has(neighborId)) continue;

      const moveCost = isDiagonal(dr, dc) ? Math.SQRT2 * cell.weight : cell.weight;
      const tentativeG = current.g + moveCost;
      const existing = openSet.get(neighborId);

      if (!existing || tentativeG < existing.g) {
        const h = heuristic(nr, nc, goalRow, goalCol);
        const f = tentativeG + weight * h;
        const neighborNode: SearchNode = {
          id: neighborId,
          row: nr,
          col: nc,
          g: tentativeG,
          h,
          f,
          parent: currentId,
          isWall: false,
          weight: cell.weight,
        };
        nodeMap.set(neighborId, neighborNode);
        cameFrom.set(neighborId, currentId);
        openSet.set(neighborId, neighborNode);
        openQueue.enqueue(neighborNode, f);
        nodesGenerated++;
        evaluatedNeighbors.push(neighborNode);
        maxOpenSetSize = Math.max(maxOpenSetSize, openSet.size);
      }
    }

    step++;
    yield {
      snapshot: makeSnapshot(current, 'expanding', [], evaluatedNeighbors),
      done: false,
    };
  }

  // No path found
  yield {
    snapshot: makeSnapshot(null, 'no-path', [], []),
    done: true,
  };
}

/**
 * Greedy Best-First Search — f(n) = h(n)
 * Not guaranteed to find optimal path, but usually faster.
 */
export function* greedyBestFirstSearch(config: AStarConfig): Generator<SearchStepResult> {
  yield* aStarSearch({ ...config, weight: Infinity });
}

/**
 * Weighted A* — f(n) = g(n) + ε·h(n)
 * Finds ε-optimal paths (within ε factor of optimal).
 */
export function* weightedAStarSearch(config: AStarConfig): Generator<SearchStepResult> {
  yield* aStarSearch(config);
}
