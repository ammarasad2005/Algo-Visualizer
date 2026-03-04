import React from 'react';
import { Github, Zap, ExternalLink } from 'lucide-react';

const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-accent to-accent-alt flex items-center justify-center">
            <Zap size={28} className="text-background" />
          </div>
          <h1 className="text-4xl font-bold text-text-primary">About EvoSearch Lab</h1>
        </div>
        <p className="text-text-secondary text-lg max-w-2xl mx-auto">
          An open-source, interactive educational platform for understanding AI algorithms
          through rich visualizations and in-depth explanations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="card">
          <h2 className="text-xl font-semibold text-text-primary mb-4">Tech Stack</h2>
          <div className="space-y-3">
            {[
              { name: 'Frontend', stack: 'React 18 + TypeScript + Vite 5' },
              { name: 'Styling', stack: 'Tailwind CSS 3 + Framer Motion' },
              { name: 'Visualization', stack: 'D3.js v7 + HTML5 Canvas + Three.js' },
              { name: 'State', stack: 'Zustand + React Context' },
              { name: 'Charts', stack: 'Recharts' },
              { name: 'Backend', stack: 'Node.js + Express + Socket.IO' },
              { name: 'Database', stack: 'In-memory store (development) / SQLite compatible (production)' },
              { name: 'Realtime', stack: 'Socket.IO WebSockets' },
            ].map(item => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="text-accent text-xs font-medium w-24">{item.name}</span>
                <span className="text-text-secondary text-sm">{item.stack}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-text-primary mb-4">Algorithm Coverage</h2>
          <div className="space-y-2 text-sm text-text-secondary">
            <div>
              <strong className="text-accent">Genetic Algorithms:</strong>
              <ul className="mt-1 space-y-0.5 ml-3">
                <li>• OneMax, TSP, Function Optimization, Knapsack</li>
                <li>• 5 selection operators, 8 crossover operators, 6 mutation operators</li>
                <li>• Island Model, Adaptive GA, NSGA-II</li>
              </ul>
            </div>
            <div>
              <strong className="text-accent">Informed Search:</strong>
              <ul className="mt-1 space-y-0.5 ml-3">
                <li>• A*, Greedy Best-First, IDA*, Weighted A*</li>
                <li>• Beam Search, Hill Climbing variants</li>
                <li>• Simulated Annealing</li>
                <li>• 5 heuristic functions + custom</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="card text-center">
        <h2 className="text-xl font-semibold text-text-primary mb-3">Open Source</h2>
        <p className="text-text-secondary mb-4">
          EvoSearch Lab is open-source under the MIT license. Contributions are welcome!
        </p>
        <a
          href="https://github.com/ammarasad2005/Algo-Visualizer"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary inline-flex items-center gap-2"
        >
          <Github size={16} />
          View on GitHub
          <ExternalLink size={13} />
        </a>
      </div>
    </div>
  );
};

export default AboutPage;
