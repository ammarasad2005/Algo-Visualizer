/**
 * Fitness functions for Genetic Algorithm problems.
 *
 * All fitness functions return a non-negative value (higher = better).
 * For minimization problems, fitness = 1 / (1 + objective).
 */

import type { Individual } from '../../../types/algorithm.types';
import type { FunctionName } from '../../../types/algorithm.types';

// ─── OneMax ─────────────────────────────────────────────────────────────────

/**
 * OneMax: count the number of 1-bits
 * @param genes - binary array
 * @returns number of 1s
 */
export function onemaxFitness(genes: number[]): number {
  return genes.reduce((sum, g) => sum + (g > 0.5 ? 1 : 0), 0);
}

// ─── TSP ─────────────────────────────────────────────────────────────────────

/**
 * TSP fitness: inverse of total tour distance
 * @param genes - permutation of city indices
 * @param cities - array of city coordinates
 */
export function tspFitness(
  genes: number[],
  cities: Array<{ x: number; y: number }>
): number {
  let totalDist = 0;
  for (let i = 0; i < genes.length; i++) {
    const from = cities[Math.round(genes[i]) % cities.length];
    const to = cities[Math.round(genes[(i + 1) % genes.length]) % cities.length];
    const dx = from.x - to.x;
    const dy = from.y - to.y;
    totalDist += Math.sqrt(dx * dx + dy * dy);
  }
  return totalDist > 0 ? 10000 / totalDist : 0;
}

// ─── Function Optimization ───────────────────────────────────────────────────

/**
 * Sphere function: f(x) = Σ xi²  (minimum at origin = 0)
 */
export function sphereFitness(genes: number[]): number {
  const val = genes.reduce((s, g) => s + g * g, 0);
  return 1 / (1 + val);
}

/**
 * Rastrigin function: f(x) = 10n + Σ[xi² - 10cos(2πxi)]
 * f(x) = 0 at global minimum (all zeros)
 */
export function rastriginFitness(genes: number[]): number {
  const n = genes.length;
  const val = 10 * n + genes.reduce((s, x) => s + x * x - 10 * Math.cos(2 * Math.PI * x), 0);
  return 1 / (1 + Math.max(0, val));
}

/**
 * Ackley function: f(x) = -20exp(-0.2√(Σx²/n)) - exp(Σcos(2πxi)/n) + 20 + e
 */
export function ackleyFitness(genes: number[]): number {
  const n = genes.length;
  const sumSq = genes.reduce((s, x) => s + x * x, 0);
  const sumCos = genes.reduce((s, x) => s + Math.cos(2 * Math.PI * x), 0);
  const val =
    -20 * Math.exp(-0.2 * Math.sqrt(sumSq / n)) -
    Math.exp(sumCos / n) +
    20 +
    Math.E;
  return 1 / (1 + Math.max(0, val));
}

/**
 * Rosenbrock function: f(x) = Σ[100(x_{i+1} - xi²)² + (1-xi)²]
 */
export function rosenbrockFitness(genes: number[]): number {
  let val = 0;
  for (let i = 0; i < genes.length - 1; i++) {
    const xi = genes[i];
    const xn = genes[i + 1];
    val += 100 * Math.pow(xn - xi * xi, 2) + Math.pow(1 - xi, 2);
  }
  return 1 / (1 + val);
}

/**
 * Schwefel function: f(x) = 418.9829n - Σ[xi·sin(√|xi|)]
 */
export function schwefelFitness(genes: number[]): number {
  const n = genes.length;
  const sum = genes.reduce((s, x) => s + x * Math.sin(Math.sqrt(Math.abs(x))), 0);
  const val = Math.abs(418.9829 * n - sum);
  return 1 / (1 + val);
}

/**
 * Griewank function: f(x) = Σ(xi²/4000) - Π cos(xi/√i) + 1
 */
export function griewankFitness(genes: number[]): number {
  const sum = genes.reduce((s, x) => s + (x * x) / 4000, 0);
  const prod = genes.reduce((p, x, i) => p * Math.cos(x / Math.sqrt(i + 1)), 1);
  const val = sum - prod + 1;
  return 1 / (1 + Math.max(0, val));
}

// ─── Knapsack ────────────────────────────────────────────────────────────────

export interface KnapsackItem {
  weight: number;
  value: number;
}

/**
 * Knapsack fitness: maximize value subject to weight constraint
 * @param genes - binary array (1 = include item)
 * @param items - list of items with weight/value
 * @param capacity - max weight capacity
 */
export function knapsackFitness(
  genes: number[],
  items: KnapsackItem[],
  capacity: number
): number {
  let totalWeight = 0;
  let totalValue = 0;
  for (let i = 0; i < genes.length && i < items.length; i++) {
    if (genes[i] > 0.5) {
      totalWeight += items[i].weight;
      totalValue += items[i].value;
    }
  }
  if (totalWeight > capacity) {
    // Penalty for exceeding capacity
    return Math.max(0, totalValue - (totalWeight - capacity) * 10);
  }
  return totalValue;
}

// ─── Registry ────────────────────────────────────────────────────────────────

export type FitnessFn = (genes: number[], context?: unknown) => number;

export function getFitnessFunction(
  functionName: FunctionName,
  context?: { cities?: Array<{ x: number; y: number }>; items?: KnapsackItem[]; capacity?: number }
): FitnessFn {
  switch (functionName) {
    case 'sphere': return sphereFitness;
    case 'rastrigin': return rastriginFitness;
    case 'ackley': return ackleyFitness;
    case 'rosenbrock': return rosenbrockFitness;
    case 'schwefel': return schwefelFitness;
    case 'griewank': return griewankFitness;
    default: return sphereFitness;
  }
}
