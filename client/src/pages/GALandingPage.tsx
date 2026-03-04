import React from 'react';
import { Link } from 'react-router-dom';
import { Dna, ArrowRight } from 'lucide-react';

const GA_ALGORITHMS = [
  {
    id: 'onemax',
    name: 'OneMax Problem',
    description: 'Classic binary optimization: maximize number of 1s in a chromosome.',
    difficulty: 'Beginner',
    tags: ['Binary', 'Toy Problem'],
  },
  {
    id: 'function-optimization',
    name: 'Function Optimization',
    description: 'Optimize Sphere, Rastrigin, Ackley, Rosenbrock functions on 2D/3D landscapes.',
    difficulty: 'Intermediate',
    tags: ['Real-valued', 'Landscape'],
  },
  {
    id: 'tsp',
    name: 'Traveling Salesman (TSP)',
    description: 'Find the shortest tour through all cities using permutation encoding.',
    difficulty: 'Advanced',
    tags: ['Permutation', 'Combinatorial'],
  },
  {
    id: 'knapsack',
    name: 'Knapsack Problem',
    description: 'Maximize item values under a weight constraint with binary encoding.',
    difficulty: 'Intermediate',
    tags: ['Binary', 'Combinatorial'],
  },
];

const DIFF_COLOR: Record<string, string> = {
  Beginner: 'badge-success',
  Intermediate: 'badge-warning',
  Advanced: 'badge-error',
};

const GALandingPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-cyan-400 flex items-center justify-center">
            <Dna size={24} className="text-background" />
          </div>
          <h1 className="text-4xl font-bold text-text-primary">Genetic Algorithms</h1>
        </div>
        <p className="text-text-secondary text-lg max-w-2xl mx-auto">
          Evolutionary computation inspired by natural selection. Explore selection,
          crossover, and mutation operators across multiple problem domains.
        </p>
      </div>

      {/* Algorithm Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {GA_ALGORITHMS.map(algo => (
          <Link
            key={algo.id}
            to={`/genetic-algorithms/${algo.id}`}
            className="group card hover:border-accent/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-text-primary group-hover:text-accent transition-colors">
                    {algo.name}
                  </h3>
                  <span className={`badge ${DIFF_COLOR[algo.difficulty] ?? 'badge-accent'}`}>
                    {algo.difficulty}
                  </span>
                </div>
                <p className="text-text-secondary text-sm mb-3">{algo.description}</p>
                <div className="flex flex-wrap gap-1">
                  {algo.tags.map(tag => (
                    <span key={tag} className="badge bg-surface text-text-secondary border border-border text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <ArrowRight
                size={18}
                className="text-text-secondary group-hover:text-accent group-hover:translate-x-1 transition-all mt-1 flex-shrink-0"
              />
            </div>
          </Link>
        ))}
      </div>

      {/* Operators Overview */}
      <div className="card">
        <h2 className="text-xl font-semibold text-text-primary mb-4">Available Operators</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <h3 className="text-sm font-medium text-accent mb-2">Selection</h3>
            <ul className="text-text-secondary text-sm space-y-1">
              {['Roulette Wheel', 'Tournament (k=2,3,5)', 'Rank-based', 'SUS', 'Elitism'].map(s => (
                <li key={s} className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium text-accent mb-2">Crossover</h3>
            <ul className="text-text-secondary text-sm space-y-1">
              {['Single-point', 'Two-point', 'Uniform', 'Order (OX)', 'PMX', 'BLX-α', 'SBX'].map(s => (
                <li key={s} className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-alt inline-block" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium text-accent mb-2">Mutation</h3>
            <ul className="text-text-secondary text-sm space-y-1">
              {['Bit-flip', 'Swap', 'Insertion', 'Inversion', 'Gaussian', 'Creep'].map(s => (
                <li key={s} className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-success inline-block" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GALandingPage;
