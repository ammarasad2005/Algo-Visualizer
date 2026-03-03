/**
 * Crossover operators for Genetic Algorithms.
 *
 * Crossover combines two parent chromosomes to produce offspring.
 * Different operators preserve different structural properties.
 */

import type { CrossoverMethod } from '../../../types/algorithm.types';
import { SeededRandom } from '../../common/SeededRandom';

// ─── Binary / Real-valued crossovers ─────────────────────────────────────────

/**
 * Single-point crossover: split at one point and exchange tails
 */
export function singlePointCrossover(
  parentA: number[],
  parentB: number[],
  rng: SeededRandom
): [number[], number[]] {
  const len = parentA.length;
  const point = rng.randomInt(1, len);
  return [
    [...parentA.slice(0, point), ...parentB.slice(point)],
    [...parentB.slice(0, point), ...parentA.slice(point)],
  ];
}

/**
 * Two-point crossover: swap segment between two cut points
 */
export function twoPointCrossover(
  parentA: number[],
  parentB: number[],
  rng: SeededRandom
): [number[], number[]] {
  const len = parentA.length;
  let p1 = rng.randomInt(1, len - 1);
  let p2 = rng.randomInt(1, len);
  if (p1 > p2) [p1, p2] = [p2, p1];
  return [
    [...parentA.slice(0, p1), ...parentB.slice(p1, p2), ...parentA.slice(p2)],
    [...parentB.slice(0, p1), ...parentA.slice(p1, p2), ...parentB.slice(p2)],
  ];
}

/**
 * Uniform crossover: each gene independently swapped with probability 0.5
 */
export function uniformCrossover(
  parentA: number[],
  parentB: number[],
  rng: SeededRandom
): [number[], number[]] {
  const childA = parentA.map((g, i) => (rng.random() < 0.5 ? g : parentB[i]));
  const childB = parentA.map((g, i) => (rng.random() < 0.5 ? parentB[i] : g));
  return [childA, childB];
}

// ─── Permutation crossovers (for TSP) ────────────────────────────────────────

/**
 * Order Crossover (OX): preserves relative order of cities
 */
export function orderCrossover(
  parentA: number[],
  parentB: number[],
  rng: SeededRandom
): [number[], number[]] {
  const len = parentA.length;
  let p1 = rng.randomInt(0, len - 1);
  let p2 = rng.randomInt(p1 + 1, len);
  const fillFromB = (a: number[], b: number[], start: number, end: number): number[] => {
    const segment = new Set(a.slice(start, end));
    const fill = b.filter(g => !segment.has(g));
    const child = [...a.slice(start, end)];
    // Place fill genes in order after segment
    const result = Array(len).fill(0);
    let fi = 0;
    for (let i = 0; i < len; i++) {
      if (i >= start && i < end) {
        result[i] = a[i];
      } else {
        result[i] = fill[fi++] ?? 0;
      }
    }
    return result;
  };
  return [fillFromB(parentA, parentB, p1, p2), fillFromB(parentB, parentA, p1, p2)];
}

/**
 * Partially Mapped Crossover (PMX)
 */
export function pmxCrossover(
  parentA: number[],
  parentB: number[],
  rng: SeededRandom
): [number[], number[]] {
  const len = parentA.length;
  let p1 = rng.randomInt(0, len - 1);
  let p2 = rng.randomInt(p1, len);
  const createChild = (p: number[], q: number[]): number[] => {
    const child = Array(len).fill(-1);
    // Copy middle segment
    for (let i = p1; i < p2; i++) child[i] = p[i];
    // Fill remaining with mapping
    for (let i = p1; i < p2; i++) {
      let val = q[i];
      if (!child.includes(val)) {
        let pos = i;
        while (pos >= p1 && pos < p2) {
          const pPos = q.indexOf(p[pos]);
          pos = pPos;
        }
        if (pos >= 0 && pos < len) child[pos] = val;
      }
    }
    // Fill remaining
    let qi = 0;
    for (let i = 0; i < len; i++) {
      if (child[i] === -1) {
        while (child.includes(q[qi])) qi++;
        child[i] = q[qi++];
      }
    }
    return child;
  };
  return [createChild(parentA, parentB), createChild(parentB, parentA)];
}

/**
 * Blend Crossover BLX-α: for real-valued genes
 */
export function blendCrossover(
  parentA: number[],
  parentB: number[],
  rng: SeededRandom,
  alpha: number = 0.5
): [number[], number[]] {
  const childA = parentA.map((a, i) => {
    const b = parentB[i];
    const min = Math.min(a, b) - alpha * Math.abs(a - b);
    const max = Math.max(a, b) + alpha * Math.abs(a - b);
    return rng.randomFloat(min, max);
  });
  const childB = parentA.map((a, i) => {
    const b = parentB[i];
    const min = Math.min(a, b) - alpha * Math.abs(a - b);
    const max = Math.max(a, b) + alpha * Math.abs(a - b);
    return rng.randomFloat(min, max);
  });
  return [childA, childB];
}

/**
 * Simulated Binary Crossover (SBX): for real-valued genes
 */
export function sbxCrossover(
  parentA: number[],
  parentB: number[],
  rng: SeededRandom,
  eta: number = 20
): [number[], number[]] {
  const childA: number[] = [];
  const childB: number[] = [];
  for (let i = 0; i < parentA.length; i++) {
    const y1 = Math.min(parentA[i], parentB[i]);
    const y2 = Math.max(parentA[i], parentB[i]);
    const u = rng.random();
    let beta: number;
    if (u <= 0.5) {
      beta = Math.pow(2 * u, 1 / (eta + 1));
    } else {
      beta = Math.pow(1 / (2 * (1 - u)), 1 / (eta + 1));
    }
    childA.push(0.5 * ((y1 + y2) - beta * (y2 - y1)));
    childB.push(0.5 * ((y1 + y2) + beta * (y2 - y1)));
  }
  return [childA, childB];
}

// ─── Dispatcher ──────────────────────────────────────────────────────────────

export function crossover(
  parentA: number[],
  parentB: number[],
  method: CrossoverMethod,
  rng: SeededRandom
): [number[], number[]] {
  switch (method) {
    case 'single-point': return singlePointCrossover(parentA, parentB, rng);
    case 'two-point': return twoPointCrossover(parentA, parentB, rng);
    case 'uniform': return uniformCrossover(parentA, parentB, rng);
    case 'order-ox': return orderCrossover(parentA, parentB, rng);
    case 'pmx': return pmxCrossover(parentA, parentB, rng);
    // Cycle crossover (CX): preserves absolute position. Simplified to two-point for non-permutation chromosomes.
    // For permutation encoding (TSP), a full CX implementation preserving absolute positions would be used.
    case 'cycle': return twoPointCrossover(parentA, parentB, rng);
    case 'blend': return blendCrossover(parentA, parentB, rng);
    case 'sbx': return sbxCrossover(parentA, parentB, rng);
    default: return singlePointCrossover(parentA, parentB, rng);
  }
}
