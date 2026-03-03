/**
 * Mutation operators for Genetic Algorithms.
 *
 * Mutation introduces small random changes to maintain diversity.
 * Different operators are suited to different encodings.
 */

import type { MutationMethod } from '../../../types/algorithm.types';
import { SeededRandom } from '../../common/SeededRandom';

/**
 * Bit-flip mutation: flip each bit with probability mutationRate
 * Suited to binary chromosomes
 */
export function bitFlipMutation(
  genes: number[],
  mutationRate: number,
  rng: SeededRandom
): number[] {
  return genes.map(g => (rng.random() < mutationRate ? 1 - Math.round(g) : g));
}

/**
 * Swap mutation: randomly swap two genes
 * Suited to permutation encoding (TSP)
 */
export function swapMutation(
  genes: number[],
  mutationRate: number,
  rng: SeededRandom
): number[] {
  if (rng.random() >= mutationRate) return [...genes];
  const result = [...genes];
  const i = rng.randomInt(0, genes.length);
  const j = rng.randomInt(0, genes.length);
  [result[i], result[j]] = [result[j], result[i]];
  return result;
}

/**
 * Insertion mutation: move a random gene to a random position
 */
export function insertionMutation(
  genes: number[],
  mutationRate: number,
  rng: SeededRandom
): number[] {
  if (rng.random() >= mutationRate) return [...genes];
  const result = [...genes];
  const from = rng.randomInt(0, genes.length);
  const to = rng.randomInt(0, genes.length);
  const [removed] = result.splice(from, 1);
  result.splice(to, 0, removed);
  return result;
}

/**
 * Inversion mutation: reverse a random subsegment
 */
export function inversionMutation(
  genes: number[],
  mutationRate: number,
  rng: SeededRandom
): number[] {
  if (rng.random() >= mutationRate) return [...genes];
  const result = [...genes];
  let i = rng.randomInt(0, genes.length - 1);
  let j = rng.randomInt(i + 1, genes.length);
  while (i < j) {
    [result[i], result[j]] = [result[j], result[i]];
    i++;
    j--;
  }
  return result;
}

/**
 * Gaussian perturbation: add Gaussian noise to real-valued genes
 */
export function gaussianMutation(
  genes: number[],
  mutationRate: number,
  rng: SeededRandom,
  stddev: number = 0.1
): number[] {
  return genes.map(g => (rng.random() < mutationRate ? g + rng.gaussian(0, stddev) : g));
}

/**
 * Creep mutation: add small uniform noise to real-valued genes
 */
export function creepMutation(
  genes: number[],
  mutationRate: number,
  rng: SeededRandom,
  step: number = 0.05
): number[] {
  return genes.map(g => (rng.random() < mutationRate ? g + rng.randomFloat(-step, step) : g));
}

// ─── Dispatcher ──────────────────────────────────────────────────────────────

export function mutate(
  genes: number[],
  method: MutationMethod,
  mutationRate: number,
  rng: SeededRandom
): number[] {
  switch (method) {
    case 'bit-flip': return bitFlipMutation(genes, mutationRate, rng);
    case 'swap': return swapMutation(genes, mutationRate, rng);
    case 'insertion': return insertionMutation(genes, mutationRate, rng);
    case 'inversion': return inversionMutation(genes, mutationRate, rng);
    case 'gaussian': return gaussianMutation(genes, mutationRate, rng);
    case 'creep': return creepMutation(genes, mutationRate, rng);
    default: return bitFlipMutation(genes, mutationRate, rng);
  }
}
