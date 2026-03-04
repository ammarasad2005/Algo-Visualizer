/**
 * Beam Search Algorithm
 *
 * Beam search keeps only the best `beamWidth` nodes at each depth level.
 * It is a memory-bounded heuristic search, not complete or optimal.
 *
 * Time Complexity: O(b * W * d) where b=branching, W=beam width, d=depth
 * Space Complexity: O(W * d)
 */

import type { SearchStateSnapshot, SearchNode, GridCell } from '../../types/algorithm.types';
import { HeuristicFn } from './heuristics';

export interface BeamSearchConfig {
  grid: GridCell[][];
  startRow: number;
  startCol: number;
  goalRow: number;
  goalCol: number;
  heuristic: HeuristicFn;
  beamWidth: number;
  allowDiagonal: boolean;
}

function nodeId(r: number, c: number) {
  return `${r},${c}`;
}

export function* beamSearch(config: BeamSearchConfig): Generator<{ snapshot: SearchStateSnapshot; done: boolean }> {
  const { grid, startRow, startCol, goalRow, goalCol, heuristic, beamWidth, allowDiagonal } = config;

  const dirs = allowDiagonal
    ? [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]
    : [[-1,0],[1,0],[0,-1],[0,1]];

  const startCell = grid[startRow]?.[startCol];
  const goalCell = grid[goalRow]?.[goalCol];
  if (!startCell || !goalCell) return;

  const visited = new Set<string>();
  const cameFrom = new Map<string, string | null>();
  const nodeMap = new Map<string, SearchNode>();

  const makeNode = (r: number, c: number, g: number, parent: string | null): SearchNode => {
    const h = heuristic(r, c, goalRow, goalCol);
    return { id: nodeId(r, c), row: r, col: c, g, h, f: g + h, parent, isWall: false, weight: grid[r][c].weight };
  };

  const startNode = makeNode(startRow, startCol, 0, null);
  nodeMap.set(startNode.id, startNode);
  cameFrom.set(startNode.id, null);

  let beam: SearchNode[] = [startNode];
  let step = 0;
  let nodesExpanded = 0;

  const reconstructPath = (id: string): SearchNode[] => {
    const path: SearchNode[] = [];
    let cur: string | null = id;
    while (cur !== null) {
      const n = nodeMap.get(cur);
      if (n) path.unshift(n);
      cur = cameFrom.get(cur) ?? null;
    }
    return path;
  };

  const makeSnapshot = (
    current: SearchNode | null,
    phase: SearchStateSnapshot['phase'],
    path: SearchNode[]
  ): SearchStateSnapshot => ({
    step,
    phase,
    currentNode: current,
    openSet: beam,
    closedSet: Array.from(visited).map(id => nodeMap.get(id)!).filter(Boolean),
    path,
    frontierNodes: beam,
    evaluatedNeighbors: [],
    startNode: nodeMap.get(nodeId(startRow, startCol))!,
    goalNode: makeNode(goalRow, goalCol, 0, null),
    nodesExpanded,
    nodesGenerated: nodeMap.size,
    maxOpenSetSize: beamWidth,
    currentPathCost: path.length > 0 ? path[path.length - 1].g : 0,
    optimalPathCost: null,
    heuristicName: 'heuristic',
    metadata: { algorithmName: `Beam Search (W=${beamWidth})`, heuristicFunction: 'manhattan', beamWidth },
  });

  yield { snapshot: makeSnapshot(null, 'initialization', []), done: false };

  while (beam.length > 0) {
    const nextBeam: SearchNode[] = [];

    for (const current of beam) {
      step++;
      nodesExpanded++;
      visited.add(current.id);

      if (current.row === goalRow && current.col === goalCol) {
        const path = reconstructPath(current.id);
        yield { snapshot: makeSnapshot(current, 'path-found', path), done: true };
        return;
      }

      yield { snapshot: makeSnapshot(current, 'expanding', []), done: false };

      for (const [dr, dc] of dirs) {
        const nr = current.row + dr;
        const nc = current.col + dc;
        if (nr < 0 || nr >= grid.length || nc < 0 || nc >= (grid[0]?.length ?? 0)) continue;
        const cell = grid[nr][nc];
        if (!cell || cell.isWall) continue;
        const id = nodeId(nr, nc);
        if (visited.has(id)) continue;
        const moveCost = (dr !== 0 && dc !== 0) ? Math.SQRT2 * cell.weight : cell.weight;
        const g = current.g + moveCost;
        if (!nodeMap.has(id) || g < (nodeMap.get(id)?.g ?? Infinity)) {
          const node = makeNode(nr, nc, g, current.id);
          nodeMap.set(id, node);
          cameFrom.set(id, current.id);
          nextBeam.push(node);
        }
      }
    }

    // Keep only the best beamWidth nodes by h value
    nextBeam.sort((a, b) => a.h - b.h);
    beam = nextBeam.slice(0, beamWidth);
    step++;
    yield { snapshot: makeSnapshot(null, 'updating', []), done: false };
  }

  yield { snapshot: makeSnapshot(null, 'no-path', []), done: true };
}
