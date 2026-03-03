/**
 * Genetic Algorithm Engine
 *
 * Implements the standard GA loop:
 * 1. Initialize population
 * 2. Evaluate fitness
 * 3. Select parents
 * 4. Apply crossover
 * 5. Apply mutation
 * 6. Replace population
 * 7. Repeat until termination
 *
 * Time Complexity per generation: O(P * L) where P=population, L=chromosome length
 * Space Complexity: O(P * L)
 *
 * @see Holland, J.H. (1975). Adaptation in Natural and Artificial Systems
 */

import type { Individual, GAStateSnapshot, GAConfig } from '../../types/algorithm.types';
import { SeededRandom } from '../common/SeededRandom';
import { selectParent } from './selection';
import { crossover } from './crossover';
import { mutate } from './mutation';
import {
  onemaxFitness,
  tspFitness,
  sphereFitness,
  rastriginFitness,
  ackleyFitness,
  rosenbrockFitness,
  schwefelFitness,
  griewankFitness,
  knapsackFitness,
} from './fitness';
import type { Point2D } from '../../types/algorithm.types';

let _idCounter = 0;
function genId(): string {
  return `ind_${++_idCounter}`;
}

function computeFitness(genes: number[], config: GAConfig): number {
  const { problemType, functionName, cities, searchRange } = config;
  switch (problemType) {
    case 'onemax': return onemaxFitness(genes);
    case 'tsp':
      return cities ? tspFitness(genes, cities) : onemaxFitness(genes);
    case 'function-optimization': {
      const scaled = searchRange
        ? genes.map(g => searchRange.min + g * (searchRange.max - searchRange.min))
        : genes;
      switch (functionName) {
        case 'rastrigin': return rastriginFitness(scaled);
        case 'ackley': return ackleyFitness(scaled);
        case 'rosenbrock': return rosenbrockFitness(scaled);
        case 'schwefel': return schwefelFitness(scaled);
        case 'griewank': return griewankFitness(scaled);
        case 'sphere':
        default: return sphereFitness(scaled);
      }
    }
    case 'knapsack': {
      const items = Array.from({ length: genes.length }, (_, i) => ({
        weight: 10 + (i % 5) * 3,
        value: 20 + (i % 7) * 5,
      }));
      return knapsackFitness(genes, items, genes.length * 15);
    }
    case 'custom':
    default: return onemaxFitness(genes);
  }
}

function initIndividual(config: GAConfig, rng: SeededRandom): Individual {
  const { chromosomeLength, problemType } = config;
  let genes: number[];
  if (problemType === 'tsp' && config.cities) {
    // Permutation encoding
    genes = Array.from({ length: config.cities.length }, (_, i) => i);
    rng.shuffle(genes);
  } else if (problemType === 'onemax' || problemType === 'knapsack') {
    // Binary encoding
    genes = Array.from({ length: chromosomeLength }, () => Math.round(rng.random()));
  } else {
    // Real-valued encoding [0, 1]
    genes = Array.from({ length: chromosomeLength }, () => rng.random());
  }
  return {
    id: genId(),
    genes,
    fitness: 0,
    age: 0,
  };
}

function calculateDiversity(population: Individual[]): number {
  if (population.length < 2) return 0;
  const n = population.length;
  const len = population[0].genes.length;
  let totalDiff = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      let diff = 0;
      for (let k = 0; k < len; k++) {
        diff += Math.abs(population[i].genes[k] - population[j].genes[k]);
      }
      totalDiff += diff / len;
    }
  }
  return totalDiff / ((n * (n - 1)) / 2);
}

/**
 * Main GA generator — yields one GAStateSnapshot per phase step.
 *
 * @param config - GA configuration
 * @yields GAStateSnapshot for each algorithmic step
 */
export function* geneticAlgorithm(config: GAConfig): Generator<{ snapshot: GAStateSnapshot; done: boolean }> {
  const {
    populationSize,
    maxGenerations,
    crossoverRate,
    mutationRate,
    elitismCount,
    selectionMethod,
    crossoverMethod,
    mutationMethod,
    tournamentSize = 3,
    targetFitness,
  } = config;

  const rng = new SeededRandom(config.randomSeed ?? 42);

  // 1. Initialize population
  let population: Individual[] = Array.from({ length: populationSize }, () =>
    initIndividual(config, rng)
  );

  // 2. Initial evaluation
  population.forEach(ind => {
    ind.fitness = computeFitness(ind.genes, config);
  });
  population.sort((a, b) => b.fitness - a.fitness);

  const fitnessHistory: number[] = [];
  const diversityHistory: number[] = [];

  const makeSnapshot = (
    generation: number,
    phase: GAStateSnapshot['phase'],
    selectedParents: [Individual, Individual][],
    offspring: Individual[],
    mutatedOffspring: Individual[]
  ): GAStateSnapshot => {
    const fitnesses = population.map(i => i.fitness);
    const best = population[0];
    const worst = population[population.length - 1];
    const avgFitness = fitnesses.reduce((a, b) => a + b, 0) / fitnesses.length;
    const diversity = calculateDiversity(population);

    // 2D positions for scatter plot (first 2 genes as x,y)
    const landscapePositions: Point2D[] = population.map(ind => ({
      x: ind.genes[0] ?? 0,
      y: ind.genes[1] ?? 0,
    }));

    return {
      generation,
      phase,
      population: population.map(ind => ({ ...ind })),
      selectedParents,
      offspring: offspring.map(ind => ({ ...ind })),
      mutatedOffspring: mutatedOffspring.map(ind => ({ ...ind })),
      bestIndividual: { ...best },
      worstIndividual: { ...worst },
      averageFitness: avgFitness,
      bestFitness: best.fitness,
      worstFitness: worst.fitness,
      fitnessHistory: [...fitnessHistory],
      diversityMetric: diversity,
      diversityHistory: [...diversityHistory],
      selectionPressure: best.fitness / (avgFitness || 1),
      highlightedGenes: [],
      fitnessLandscapePositions: landscapePositions,
      metadata: {
        selectionMethod,
        crossoverMethod,
        mutationMethod,
        crossoverRate,
        mutationRate,
        populationSize,
        elitismCount,
      },
    };
  };

  // Yield initialization snapshot
  yield {
    snapshot: makeSnapshot(0, 'initialization', [], [], []),
    done: false,
  };

  for (let gen = 1; gen <= maxGenerations; gen++) {
    // Evaluate fitness
    population.forEach(ind => {
      ind.fitness = computeFitness(ind.genes, config);
      ind.age++;
    });
    population.sort((a, b) => b.fitness - a.fitness);
    fitnessHistory.push(population[0].fitness);
    diversityHistory.push(calculateDiversity(population));

    yield {
      snapshot: makeSnapshot(gen, 'evaluation', [], [], []),
      done: false,
    };

    // Check termination
    if (targetFitness !== undefined && population[0].fitness >= targetFitness) {
      yield {
        snapshot: makeSnapshot(gen, 'complete', [], [], []),
        done: true,
      };
      return;
    }

    // Elitism — preserve best individuals
    const elites = population.slice(0, elitismCount).map(ind => ({ ...ind, genes: [...ind.genes] }));

    // Selection phase — select parents
    const selectedParents: [Individual, Individual][] = [];
    const numOffspring = populationSize - elitismCount;
    const pairs = Math.ceil(numOffspring / 2);

    for (let i = 0; i < pairs; i++) {
      const parentA = selectParent(population, selectionMethod, rng, tournamentSize);
      const parentB = selectParent(population, selectionMethod, rng, tournamentSize);
      selectedParents.push([parentA, parentB]);
    }

    yield {
      snapshot: makeSnapshot(gen, 'selection', selectedParents, [], []),
      done: false,
    };

    // Crossover phase
    const offspring: Individual[] = [];
    for (const [parentA, parentB] of selectedParents) {
      if (offspring.length >= numOffspring) break;
      if (rng.random() < crossoverRate) {
        const [genesA, genesB] = crossover(parentA.genes, parentB.genes, crossoverMethod, rng);
        offspring.push({ id: genId(), genes: genesA, fitness: 0, age: 0 });
        if (offspring.length < numOffspring) {
          offspring.push({ id: genId(), genes: genesB, fitness: 0, age: 0 });
        }
      } else {
        offspring.push({ id: genId(), genes: [...parentA.genes], fitness: 0, age: 0 });
        if (offspring.length < numOffspring) {
          offspring.push({ id: genId(), genes: [...parentB.genes], fitness: 0, age: 0 });
        }
      }
    }

    yield {
      snapshot: makeSnapshot(gen, 'crossover', selectedParents, offspring, []),
      done: false,
    };

    // Mutation phase
    const mutatedOffspring = offspring.map(ind => ({
      ...ind,
      id: genId(),
      genes: mutate(ind.genes, mutationMethod, mutationRate, rng),
    }));

    yield {
      snapshot: makeSnapshot(gen, 'mutation', selectedParents, offspring, mutatedOffspring),
      done: false,
    };

    // Replacement phase
    mutatedOffspring.forEach(ind => {
      ind.fitness = computeFitness(ind.genes, config);
    });

    population = [...elites, ...mutatedOffspring].slice(0, populationSize);
    population.sort((a, b) => b.fitness - a.fitness);

    yield {
      snapshot: makeSnapshot(gen, 'replacement', [], [], []),
      done: gen === maxGenerations,
    };

    if (gen === maxGenerations) {
      yield {
        snapshot: makeSnapshot(gen, 'complete', [], [], []),
        done: true,
      };
      return;
    }
  }
}
