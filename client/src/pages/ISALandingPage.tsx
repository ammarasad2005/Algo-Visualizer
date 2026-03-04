import React from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';

const SEARCH_ALGORITHMS = [
  {
    id: 'a-star',
    name: 'A* Search',
    description: 'Optimal pathfinding using f(n) = g(n) + h(n). Complete and optimal with admissible heuristics.',
    difficulty: 'Intermediate',
    tags: ['Optimal', 'Complete', 'Grid'],
  },
  {
    id: 'greedy-best-first',
    name: 'Greedy Best-First',
    description: 'Uses only h(n) for faster but potentially suboptimal paths.',
    difficulty: 'Beginner',
    tags: ['Greedy', 'Fast', 'Suboptimal'],
  },
  {
    id: 'weighted-a-star',
    name: 'Weighted A*',
    description: 'f(n) = g(n) + ε·h(n). Trade optimality for speed with adjustable ε weight.',
    difficulty: 'Intermediate',
    tags: ['ε-optimal', 'Grid'],
  },
  {
    id: 'beam-search',
    name: 'Beam Search',
    description: 'Memory-bounded search keeping only the best W nodes at each depth.',
    difficulty: 'Intermediate',
    tags: ['Memory-bounded', 'Incomplete'],
  },
  {
    id: 'hill-climbing',
    name: 'Hill Climbing',
    description: 'Local search moving to the best neighbor. Simple but can get stuck in local optima.',
    difficulty: 'Beginner',
    tags: ['Local Search', 'Incomplete'],
  },
  {
    id: 'simulated-annealing',
    name: 'Simulated Annealing',
    description: 'Probabilistically accepts worse solutions to escape local optima. Based on thermodynamics.',
    difficulty: 'Advanced',
    tags: ['Local Search', 'Probabilistic'],
  },
];

const DIFF_COLOR: Record<string, string> = {
  Beginner: 'badge-success',
  Intermediate: 'badge-warning',
  Advanced: 'badge-error',
};

const ISALandingPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-alt to-purple-500 flex items-center justify-center">
            <Search size={24} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold text-text-primary">Informed Search Algorithms</h1>
        </div>
        <p className="text-text-secondary text-lg max-w-2xl mx-auto">
          Algorithms that use domain knowledge (heuristics) to guide the search toward the goal
          more efficiently than uninformed strategies.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
        {SEARCH_ALGORITHMS.map(algo => (
          <Link
            key={algo.id}
            to={`/informed-search/${algo.id}`}
            className="group card hover:border-accent-alt/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent-alt/10"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-text-primary group-hover:text-accent-alt transition-colors text-sm">
                    {algo.name}
                  </h3>
                  <span className={`badge ${DIFF_COLOR[algo.difficulty] ?? 'badge-accent'}`}>
                    {algo.difficulty}
                  </span>
                </div>
                <p className="text-text-secondary text-xs mb-3">{algo.description}</p>
                <div className="flex flex-wrap gap-1">
                  {algo.tags.map(tag => (
                    <span key={tag} className="badge bg-surface text-text-secondary border border-border text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <ArrowRight
                size={15}
                className="text-text-secondary group-hover:text-accent-alt group-hover:translate-x-1 transition-all mt-1 flex-shrink-0"
              />
            </div>
          </Link>
        ))}
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold text-text-primary mb-4">Available Heuristics</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { name: 'Manhattan Distance', formula: 'h = |Δr| + |Δc|', use: '4-directional grids' },
            { name: 'Euclidean Distance', formula: 'h = √(Δr² + Δc²)', use: 'Any direction' },
            { name: 'Chebyshev Distance', formula: 'h = max(|Δr|, |Δc|)', use: '8-directional (unit diagonal)' },
            { name: 'Octile Distance', formula: 'h = max + (√2-1)·min', use: '8-directional (√2 diagonal)' },
            { name: 'Diagonal Distance', formula: 'h = max(|Δr|, |Δc|)', use: '8-directional' },
            { name: 'Custom (Monaco)', formula: 'user-defined', use: 'Any problem' },
          ].map(h => (
            <div key={h.name} className="bg-background/50 rounded-lg p-3 border border-border/50">
              <div className="font-medium text-text-primary text-xs mb-1">{h.name}</div>
              <code className="text-accent text-xs">{h.formula}</code>
              <div className="text-text-secondary text-xs mt-1">{h.use}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ISALandingPage;
