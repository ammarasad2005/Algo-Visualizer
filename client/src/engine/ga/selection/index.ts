/**
 * Selection operators for Genetic Algorithms.
 *
 * Selection determines which individuals become parents for the next generation.
 * Higher fitness individuals have higher probability of selection.
 */

import type { Individual, SelectionMethod } from '../../../types/algorithm.types';
import { SeededRandom } from '../../common/SeededRandom';

// ─── Roulette Wheel (Fitness Proportionate) ──────────────────────────────────

/**
 * Roulette wheel selection: P(i) = fi / Σfj
 * @param population - sorted or unsorted population
 * @param rng - seeded random number generator
 * @returns selected individual
 */
export function rouletteSelect(population: Individual[], rng: SeededRandom): Individual {
  const totalFitness = population.reduce((sum, ind) => sum + Math.max(0, ind.fitness), 0);
  if (totalFitness === 0) return rng.pick(population);
  let threshold = rng.random() * totalFitness;
  for (const ind of population) {
    threshold -= Math.max(0, ind.fitness);
    if (threshold <= 0) return ind;
  }
  return population[population.length - 1];
}

// ─── Tournament ───────────────────────────────────────────────────────────────

/**
 * Tournament selection: randomly select k individuals, return best
 * @param population - population to select from
 * @param k - tournament size
 * @param rng - seeded random number generator
 */
export function tournamentSelect(
  population: Individual[],
  k: number,
  rng: SeededRandom
): Individual {
  let best: Individual | null = null;
  for (let i = 0; i < k; i++) {
    const candidate = rng.pick(population);
    if (!best || candidate.fitness > best.fitness) best = candidate;
  }
  return best ?? population[0];
}

// ─── Rank-Based ───────────────────────────────────────────────────────────────

/**
 * Rank selection: assign selection probability proportional to rank (not raw fitness)
 * Avoids premature convergence from highly dominant individuals
 */
export function rankSelect(population: Individual[], rng: SeededRandom): Individual {
  const sorted = [...population].sort((a, b) => a.fitness - b.fitness);
  const n = sorted.length;
  const totalRank = (n * (n + 1)) / 2;
  let threshold = rng.random() * totalRank;
  for (let i = 0; i < sorted.length; i++) {
    threshold -= i + 1;
    if (threshold <= 0) return sorted[i];
  }
  return sorted[sorted.length - 1];
}

// ─── Stochastic Universal Sampling ───────────────────────────────────────────

/**
 * SUS: like roulette but with multiple equally-spaced pointers
 * Provides less variance than roulette wheel
 * @param population - population to select from
 * @param n - number of individuals to select
 * @param rng - seeded RNG
 */
export function susSelect(population: Individual[], n: number, rng: SeededRandom): Individual[] {
  const totalFitness = population.reduce((sum, ind) => sum + Math.max(0, ind.fitness), 0);
  if (totalFitness === 0) return Array.from({ length: n }, () => rng.pick(population));
  const pointerSpacing = totalFitness / n;
  const start = rng.random() * pointerSpacing;
  const pointers = Array.from({ length: n }, (_, i) => start + i * pointerSpacing);
  const selected: Individual[] = [];
  let cumFitness = 0;
  let j = 0;
  for (const ind of population) {
    cumFitness += Math.max(0, ind.fitness);
    while (j < pointers.length && pointers[j] <= cumFitness) {
      selected.push(ind);
      j++;
    }
  }
  return selected;
}

// ─── Dispatcher ──────────────────────────────────────────────────────────────

export function selectParent(
  population: Individual[],
  method: SelectionMethod,
  rng: SeededRandom,
  tournamentSize: number = 3
): Individual {
  switch (method) {
    case 'roulette': return rouletteSelect(population, rng);
    case 'tournament': return tournamentSelect(population, tournamentSize, rng);
    case 'rank': return rankSelect(population, rng);
    case 'sus': return susSelect(population, 1, rng)[0] ?? rng.pick(population);
    case 'random': return rng.pick(population);
    default: return tournamentSelect(population, 3, rng);
  }
}
