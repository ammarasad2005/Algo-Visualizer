import React from 'react';
import { GitCompare } from 'lucide-react';

const ComparisonPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <GitCompare size={32} className="text-accent" />
          <h1 className="text-4xl font-bold text-text-primary">Algorithm Comparison</h1>
        </div>
        <p className="text-text-secondary text-lg max-w-2xl mx-auto">
          Run two algorithms side-by-side with synchronized playback to compare their behavior,
          node expansions, and path quality.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {['A* Search', 'Greedy Best-First'].map((name, i) => (
          <div key={i} className="card">
            <h2 className="text-lg font-semibold text-text-primary mb-4">{name}</h2>
            <div className="h-64 bg-background/50 rounded-lg flex items-center justify-center border border-border/50 text-text-secondary">
              Algorithm visualization will appear here
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 card">
        <h2 className="text-lg font-semibold text-text-primary mb-4">Performance Comparison</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Nodes Expanded', a: '--', b: '--' },
            { label: 'Path Length', a: '--', b: '--' },
            { label: 'Path Cost', a: '--', b: '--' },
            { label: 'Max Open Set', a: '--', b: '--' },
          ].map(m => (
            <div key={m.label} className="text-center">
              <div className="text-xs text-text-secondary mb-1">{m.label}</div>
              <div className="flex gap-2 justify-center">
                <span className="text-accent font-bold">{m.a}</span>
                <span className="text-text-secondary">/</span>
                <span className="text-accent-alt font-bold">{m.b}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ComparisonPage;
