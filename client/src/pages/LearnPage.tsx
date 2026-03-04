import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, Clock, BarChart } from 'lucide-react';

const TUTORIALS = [
  {
    id: 'ga-intro',
    title: 'Introduction to Genetic Algorithms',
    description: 'What is optimization? Biological inspiration, GA terminology, the standard GA loop.',
    difficulty: 'Beginner',
    estimatedTime: '15 min',
  },
  {
    id: 'ga-operators',
    title: 'Selection, Crossover & Mutation',
    description: 'Detailed comparison of all selection/crossover/mutation operators with interactive demos.',
    difficulty: 'Intermediate',
    estimatedTime: '25 min',
  },
  {
    id: 'ga-tuning',
    title: 'Tuning GA Parameters',
    description: 'Population size, mutation rate, crossover rate sensitivity analysis.',
    difficulty: 'Intermediate',
    estimatedTime: '20 min',
  },
  {
    id: 'ga-advanced',
    title: 'Advanced GAs: NSGA-II, Island Models',
    description: 'Multi-objective optimization, island models, adaptive GAs, No Free Lunch Theorem.',
    difficulty: 'Advanced',
    estimatedTime: '35 min',
  },
  {
    id: 'search-intro',
    title: 'Introduction to Informed Search',
    description: 'Search problems, state space, uninformed vs informed search.',
    difficulty: 'Beginner',
    estimatedTime: '15 min',
  },
  {
    id: 'a-star-mastery',
    title: 'Mastering A* Search',
    description: 'Admissibility, consistency, optimality proof, heuristic design.',
    difficulty: 'Intermediate',
    estimatedTime: '30 min',
  },
  {
    id: 'beyond-a-star',
    title: 'Beyond A*: IDA*, Beam Search & SA',
    description: 'IDA*, weighted A*, beam search, simulated annealing theory.',
    difficulty: 'Advanced',
    estimatedTime: '40 min',
  },
];

const DIFF_COLOR: Record<string, string> = {
  Beginner: 'badge-success',
  Intermediate: 'badge-warning',
  Advanced: 'badge-error',
};

const LearnPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <BookOpen size={28} className="text-accent" />
          <h1 className="text-4xl font-bold text-text-primary">Learn</h1>
        </div>
        <p className="text-text-secondary text-lg max-w-xl mx-auto">
          Seven tutorials from beginner to advanced with inline visualizations, formulas, and quizzes.
        </p>
      </div>

      <div className="space-y-4">
        {TUTORIALS.map((tutorial, i) => (
          <Link
            key={tutorial.id}
            to={`/learn/${tutorial.id}`}
            className="group card hover:border-accent/50 transition-all duration-200 flex items-start gap-4"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent/20 to-accent-alt/20 border border-border flex items-center justify-center text-sm font-bold text-accent flex-shrink-0">
              {String(i + 1).padStart(2, '0')}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-text-primary group-hover:text-accent transition-colors">
                  {tutorial.title}
                </h3>
                <span className={`badge ${DIFF_COLOR[tutorial.difficulty]}`}>
                  {tutorial.difficulty}
                </span>
              </div>
              <p className="text-text-secondary text-sm">{tutorial.description}</p>
              <div className="flex items-center gap-3 mt-2 text-xs text-text-secondary">
                <span className="flex items-center gap-1">
                  <Clock size={11} />
                  {tutorial.estimatedTime}
                </span>
              </div>
            </div>
            <ArrowRight
              size={16}
              className="text-text-secondary group-hover:text-accent group-hover:translate-x-1 transition-all flex-shrink-0 mt-3"
            />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default LearnPage;
