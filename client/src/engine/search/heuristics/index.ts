/**
 * Heuristic functions for informed search algorithms.
 * All heuristics operate on grid (row, col) coordinates.
 *
 * @see Russell & Norvig, Artificial Intelligence: A Modern Approach
 */

export type HeuristicFn = (
  r1: number,
  c1: number,
  r2: number,
  c2: number
) => number;

/**
 * Manhattan distance: sum of absolute differences (4-directional grids)
 * Admissible and consistent for 4-directional movement.
 * @example manhattan(0,0,3,4) === 7
 */
export const manhattan: HeuristicFn = (r1, c1, r2, c2) => {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2);
};

/**
 * Euclidean distance: straight-line distance
 * Admissible but not consistent for grid movement.
 * @example euclidean(0,0,3,4) ≈ 5
 */
export const euclidean: HeuristicFn = (r1, c1, r2, c2) => {
  const dr = r1 - r2;
  const dc = c1 - c2;
  return Math.sqrt(dr * dr + dc * dc);
};

/**
 * Chebyshev distance: max of absolute differences (8-directional grids, uniform diagonal cost)
 * @example chebyshev(0,0,3,4) === 4
 */
export const chebyshev: HeuristicFn = (r1, c1, r2, c2) => {
  return Math.max(Math.abs(r1 - r2), Math.abs(c1 - c2));
};

/**
 * Octile distance: for 8-directional grids where diagonal cost = √2
 * Admissible and consistent.
 * @example octile(0,0,3,4) ≈ 4.414
 */
export const octile: HeuristicFn = (r1, c1, r2, c2) => {
  const dr = Math.abs(r1 - r2);
  const dc = Math.abs(c1 - c2);
  return Math.max(dr, dc) + (Math.SQRT2 - 1) * Math.min(dr, dc);
};

/**
 * Diagonal distance: for 8-directional grids with unit diagonal cost
 * @example diagonal(0,0,3,4) === 4
 */
export const diagonal: HeuristicFn = (r1, c1, r2, c2) => {
  const dr = Math.abs(r1 - r2);
  const dc = Math.abs(c1 - c2);
  return Math.max(dr, dc);
};

/**
 * Zero heuristic — equivalent to Dijkstra's (admissible but uninformed)
 */
export const zero: HeuristicFn = () => 0;

/** Map of heuristic names to functions */
export const HEURISTICS: Record<string, HeuristicFn> = {
  manhattan,
  euclidean,
  chebyshev,
  octile,
  diagonal,
  zero,
};

/**
 * Get a heuristic function by name
 * @param name - heuristic function name
 * @param customFn - optional custom function string
 */
export function getHeuristic(name: string, customFn?: string): HeuristicFn {
  if (name === 'custom' && customFn) {
    try {
      // eslint-disable-next-line no-new-func
      return new Function('r1', 'c1', 'r2', 'c2', customFn) as HeuristicFn;
    } catch {
      console.warn('Invalid custom heuristic, falling back to manhattan');
      return manhattan;
    }
  }
  return HEURISTICS[name] ?? manhattan;
}
