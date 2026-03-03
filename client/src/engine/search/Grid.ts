/**
 * Grid data structure for pathfinding algorithms.
 * Represents a 2D grid with walls, weights, start, and goal cells.
 *
 * Time Complexity: O(rows*cols) construction
 * Space Complexity: O(rows*cols)
 */

import type { GridCell } from '../../types/algorithm.types';

export class Grid {
  readonly rows: number;
  readonly cols: number;
  private cells: GridCell[][];

  constructor(rows: number, cols: number) {
    this.rows = rows;
    this.cols = cols;
    this.cells = this.createEmpty();
  }

  private createEmpty(): GridCell[][] {
    return Array.from({ length: this.rows }, (_, r) =>
      Array.from({ length: this.cols }, (_, c) => ({
        row: r,
        col: c,
        isWall: false,
        isStart: false,
        isGoal: false,
        weight: 1,
        g: Infinity,
        h: 0,
        f: Infinity,
        status: 'unvisited' as const,
      }))
    );
  }

  getCell(row: number, col: number): GridCell | null {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) return null;
    return this.cells[row][col];
  }

  setWall(row: number, col: number, isWall: boolean): void {
    const cell = this.getCell(row, col);
    if (cell) cell.isWall = isWall;
  }

  setWeight(row: number, col: number, weight: number): void {
    const cell = this.getCell(row, col);
    if (cell) cell.weight = Math.max(1, weight);
  }

  setStart(row: number, col: number): void {
    // Clear previous start
    this.cells.forEach(row => row.forEach(c => (c.isStart = false)));
    const cell = this.getCell(row, col);
    if (cell) {
      cell.isStart = true;
      cell.isWall = false;
    }
  }

  setGoal(row: number, col: number): void {
    // Clear previous goal
    this.cells.forEach(row => row.forEach(c => (c.isGoal = false)));
    const cell = this.getCell(row, col);
    if (cell) {
      cell.isGoal = true;
      cell.isWall = false;
    }
  }

  reset(): void {
    this.cells.forEach(row =>
      row.forEach(c => {
        c.g = Infinity;
        c.h = 0;
        c.f = Infinity;
        c.status = 'unvisited';
      })
    );
  }

  getNeighbors(
    row: number,
    col: number,
    allowDiagonal: boolean = false
  ): GridCell[] {
    const neighbors: GridCell[] = [];
    const dirs = allowDiagonal
      ? [
          [-1, 0], [1, 0], [0, -1], [0, 1],
          [-1, -1], [-1, 1], [1, -1], [1, 1],
        ]
      : [[-1, 0], [1, 0], [0, -1], [0, 1]];

    for (const [dr, dc] of dirs) {
      const cell = this.getCell(row + dr, col + dc);
      if (cell && !cell.isWall) neighbors.push(cell);
    }
    return neighbors;
  }

  clone(): GridCell[][] {
    return this.cells.map(row => row.map(cell => ({ ...cell })));
  }

  getStartCell(): GridCell | undefined {
    for (const row of this.cells) {
      for (const cell of row) {
        if (cell.isStart) return cell;
      }
    }
    return undefined;
  }

  getGoalCell(): GridCell | undefined {
    for (const row of this.cells) {
      for (const cell of row) {
        if (cell.isGoal) return cell;
      }
    }
    return undefined;
  }

  /**
   * Load walls and weights from arrays
   */
  loadConfig(config: {
    walls?: Array<{ row: number; col: number }>;
    weights?: Array<{ row: number; col: number; cost: number }>;
    start?: { row: number; col: number };
    goal?: { row: number; col: number };
  }): void {
    config.walls?.forEach(({ row, col }) => this.setWall(row, col, true));
    config.weights?.forEach(({ row, col, cost }) => this.setWeight(row, col, cost));
    if (config.start) this.setStart(config.start.row, config.start.col);
    if (config.goal) this.setGoal(config.goal.row, config.goal.col);
  }
}
