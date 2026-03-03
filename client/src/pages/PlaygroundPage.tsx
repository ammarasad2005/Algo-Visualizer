import React, { useState } from 'react';
import { FlaskConical, Play } from 'lucide-react';
import Button from '../components/common/Button';
import Select from '../components/common/Select';

const TEMPLATE_FITNESS_FN = `// Custom fitness function
// genes: number[] — chromosome genes
// Return a non-negative fitness value (higher = better)

function fitness(genes) {
  // Example: count genes above 0.5
  return genes.filter(g => g > 0.5).length;
}
`;

const TEMPLATE_HEURISTIC = `// Custom heuristic function
// r1, c1: current node row/col
// r2, c2: goal node row/col
// Return a non-negative estimate (admissible = never overestimate)

function heuristic(r1, c1, r2, c2) {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2);
}
`;

const PlaygroundPage: React.FC = () => {
  const [mode, setMode] = useState<'ga' | 'search'>('ga');
  const [code, setCode] = useState(TEMPLATE_FITNESS_FN);
  const [output, setOutput] = useState('');

  const handleRun = () => {
    try {
      // Safe evaluation (in production use a proper sandbox)
      const fn = new Function('genes', code + '\nreturn fitness(genes);');
      const testGenes = [0.1, 0.9, 0.5, 0.8, 0.3, 0.7, 0.2, 0.6, 0.4, 1.0];
      const result = fn(testGenes);
      setOutput(`Test result for genes [${testGenes.map(g => g.toFixed(1)).join(', ')}]:\nfitness = ${result}`);
    } catch (err) {
      setOutput(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <FlaskConical size={28} className="text-accent" />
        <h1 className="text-3xl font-bold text-text-primary">Playground</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-2">
                <button
                  onClick={() => { setMode('ga'); setCode(TEMPLATE_FITNESS_FN); }}
                  className={`px-3 py-1.5 rounded-lg text-sm ${mode === 'ga' ? 'bg-accent text-background' : 'text-text-secondary hover:text-text-primary'}`}
                >
                  Custom Fitness Function
                </button>
                <button
                  onClick={() => { setMode('search'); setCode(TEMPLATE_HEURISTIC); }}
                  className={`px-3 py-1.5 rounded-lg text-sm ${mode === 'search' ? 'bg-accent text-background' : 'text-text-secondary hover:text-text-primary'}`}
                >
                  Custom Heuristic
                </button>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={handleRun}
                leftIcon={<Play size={13} />}
              >
                Test
              </Button>
            </div>
            <textarea
              value={code}
              onChange={e => setCode(e.target.value)}
              className="w-full h-64 font-mono text-sm bg-background/50 border border-border rounded-lg p-3 text-text-primary resize-none focus:outline-none focus:border-accent"
              spellCheck={false}
              aria-label="Code editor"
            />
          </div>

          {output && (
            <div className="card bg-background/80">
              <div className="label mb-2">Output</div>
              <pre className="font-mono text-sm text-accent whitespace-pre-wrap">{output}</pre>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card">
            <h2 className="text-sm font-semibold text-text-primary mb-3">Templates</h2>
            <div className="space-y-2">
              {[
                { name: 'OneMax Fitness', code: TEMPLATE_FITNESS_FN },
                { name: 'Manhattan Heuristic', code: TEMPLATE_HEURISTIC },
              ].map(t => (
                <button
                  key={t.name}
                  onClick={() => setCode(t.code)}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors border border-border"
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="text-sm font-semibold text-text-primary mb-3">Documentation</h2>
            <div className="text-xs text-text-secondary space-y-2">
              <p><strong className="text-accent">Fitness function:</strong> receives <code className="text-accent">genes: number[]</code>, returns a non-negative number.</p>
              <p><strong className="text-accent">Heuristic:</strong> receives <code className="text-accent">(r1, c1, r2, c2)</code> coordinates, returns estimated cost.</p>
              <p className="text-warning">⚠️ Custom code runs in the browser sandbox. Do not include harmful code.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaygroundPage;
