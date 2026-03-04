import React, { useState, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Play, Settings2, BarChart3, Code2 } from 'lucide-react';
import type { GAConfig, GAStateSnapshot } from '../types/algorithm.types';
import { useGAEngine } from '../hooks/useGAEngine';
import { usePlayback } from '../hooks/usePlayback';
import { useAlgorithmStore } from '../store/algorithmStore';
import { usePlaybackStore } from '../store/playbackStore';
import PlaybackControls from '../components/visualization/shared/PlaybackControls';
import MetricsDisplay from '../components/visualization/shared/MetricsDisplay';
import ChromosomeStripView from '../components/visualization/ga/ChromosomeStripView';
import PopulationScatterPlot from '../components/visualization/ga/PopulationScatterPlot';
import FitnessChart from '../components/visualization/ga/FitnessChart';
import Tabs from '../components/common/Tabs';
import Slider from '../components/common/Slider';
import Select from '../components/common/Select';
import Button from '../components/common/Button';
import CollapsibleSection from '../components/common/CollapsibleSection';

// ─── Default configs per problem ─────────────────────────────────────────────

const DEFAULT_CONFIGS: Record<string, Partial<GAConfig>> = {
  onemax: {
    problemType: 'onemax',
    chromosomeLength: 30,
    maxGenerations: 100,
    populationSize: 50,
  },
  'function-optimization': {
    problemType: 'function-optimization',
    chromosomeLength: 10,
    maxGenerations: 150,
    populationSize: 80,
    functionName: 'rastrigin',
    searchRange: { min: -5.12, max: 5.12 },
  },
  tsp: {
    problemType: 'tsp',
    chromosomeLength: 20,
    maxGenerations: 200,
    populationSize: 100,
    crossoverMethod: 'order-ox',
    mutationMethod: 'swap',
  },
  knapsack: {
    problemType: 'knapsack',
    chromosomeLength: 20,
    maxGenerations: 100,
    populationSize: 60,
  },
};

// ─── GA Visualization Page ───────────────────────────────────────────────────

const GAVisualizationPage: React.FC = () => {
  const { algorithmId = 'onemax' } = useParams<{ algorithmId: string }>();
  const { gaSnapshots, gaCurrentStep, gaStatus } = useAlgorithmStore();
  const { speed, setSpeed } = usePlaybackStore();

  const [config, setConfig] = useState<GAConfig>({
    problemType: 'onemax',
    populationSize: 50,
    chromosomeLength: 30,
    maxGenerations: 100,
    crossoverRate: 0.8,
    mutationRate: 0.02,
    elitismCount: 2,
    selectionMethod: 'tournament',
    tournamentSize: 3,
    crossoverMethod: 'single-point',
    mutationMethod: 'bit-flip',
    replacementMethod: 'generational',
    randomSeed: 42,
    ...DEFAULT_CONFIGS[algorithmId],
  });

  const [activeTab, setActiveTab] = useState('scatter');
  const [activePanel, setActivePanel] = useState<'controls' | 'info' | 'pseudocode'>('controls');

  const { run, isRunning } = useGAEngine();
  const { setGACurrentStep } = useAlgorithmStore();

  const currentSnapshot: GAStateSnapshot | undefined = gaSnapshots[gaCurrentStep];

  const handleStep = useCallback(
    (step: number) => {
      setGACurrentStep(step);
    },
    [setGACurrentStep]
  );

  const { state, currentStep, play, pause, reset, stepBack, stepForward, skipToStart, skipToEnd, scrub } =
    usePlayback({
      totalSteps: gaSnapshots.length,
      onStep: handleStep,
    });

  const handleRunAlgorithm = useCallback(() => {
    reset();
    run(config);
  }, [run, config, reset]);

  const metrics = useMemo(() => {
    if (!currentSnapshot) return [];
    return [
      {
        label: 'Generation',
        value: currentSnapshot.generation,
        color: '#4cc9f0',
      },
      {
        label: 'Best Fitness',
        value: currentSnapshot.bestFitness.toFixed(4),
        color: '#4ade80',
      },
      {
        label: 'Avg Fitness',
        value: currentSnapshot.averageFitness.toFixed(4),
        color: '#fbbf24',
      },
      {
        label: 'Diversity',
        value: currentSnapshot.diversityMetric.toFixed(4),
        color: '#f72585',
      },
    ];
  }, [currentSnapshot]);

  const vizTabs = [
    { id: 'scatter', label: 'Scatter Plot' },
    { id: 'chromosome', label: 'Chromosomes' },
    { id: 'fitness', label: 'Fitness Chart' },
  ];

  const panelTabs = [
    { id: 'controls', label: 'Controls', icon: <Settings2 size={13} /> },
    { id: 'info', label: 'Info', icon: <BarChart3 size={13} /> },
    { id: 'pseudocode', label: 'Pseudocode', icon: <Code2 size={13} /> },
  ];

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)] overflow-hidden">
      {/* Left Panel - Controls */}
      <div className="w-full lg:w-72 xl:w-80 flex-shrink-0 border-r border-border overflow-y-auto bg-surface/50">
        <div className="p-3 border-b border-border">
          <Tabs
            tabs={panelTabs}
            activeTab={activePanel}
            onTabChange={id => setActivePanel(id as typeof activePanel)}
          />
        </div>

        <div className="p-3 space-y-3">
          {activePanel === 'controls' && (
            <>
              <Button
                variant="primary"
                className="w-full"
                onClick={handleRunAlgorithm}
                loading={isRunning}
                leftIcon={<Play size={14} />}
              >
                {isRunning ? 'Running...' : 'Run Algorithm'}
              </Button>

              <CollapsibleSection title="Population">
                <div className="space-y-3">
                  <Slider
                    label="Population Size"
                    min={10}
                    max={300}
                    step={5}
                    value={config.populationSize}
                    onChange={v => setConfig(c => ({ ...c, populationSize: v }))}
                  />
                  <Slider
                    label="Chromosome Length"
                    min={5}
                    max={100}
                    step={1}
                    value={config.chromosomeLength}
                    onChange={v => setConfig(c => ({ ...c, chromosomeLength: v }))}
                  />
                  <Slider
                    label="Max Generations"
                    min={10}
                    max={1000}
                    step={10}
                    value={config.maxGenerations}
                    onChange={v => setConfig(c => ({ ...c, maxGenerations: v }))}
                  />
                  <Slider
                    label="Elitism Count"
                    min={0}
                    max={10}
                    step={1}
                    value={config.elitismCount}
                    onChange={v => setConfig(c => ({ ...c, elitismCount: v }))}
                  />
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Operators">
                <div className="space-y-3">
                  <Select
                    label="Selection"
                    value={config.selectionMethod}
                    options={[
                      { value: 'tournament', label: 'Tournament' },
                      { value: 'roulette', label: 'Roulette Wheel' },
                      { value: 'rank', label: 'Rank-based' },
                      { value: 'sus', label: 'SUS' },
                      { value: 'random', label: 'Random' },
                    ]}
                    onChange={v => setConfig(c => ({ ...c, selectionMethod: v }))}
                  />
                  {config.selectionMethod === 'tournament' && (
                    <Slider
                      label="Tournament Size"
                      min={2}
                      max={10}
                      step={1}
                      value={config.tournamentSize ?? 3}
                      onChange={v => setConfig(c => ({ ...c, tournamentSize: v }))}
                    />
                  )}
                  <Select
                    label="Crossover"
                    value={config.crossoverMethod}
                    options={[
                      { value: 'single-point', label: 'Single-point' },
                      { value: 'two-point', label: 'Two-point' },
                      { value: 'uniform', label: 'Uniform' },
                      { value: 'order-ox', label: 'Order (OX)' },
                      { value: 'pmx', label: 'PMX' },
                      { value: 'blend', label: 'BLX-α' },
                      { value: 'sbx', label: 'SBX' },
                    ]}
                    onChange={v => setConfig(c => ({ ...c, crossoverMethod: v }))}
                  />
                  <Select
                    label="Mutation"
                    value={config.mutationMethod}
                    options={[
                      { value: 'bit-flip', label: 'Bit-flip' },
                      { value: 'swap', label: 'Swap' },
                      { value: 'insertion', label: 'Insertion' },
                      { value: 'inversion', label: 'Inversion' },
                      { value: 'gaussian', label: 'Gaussian' },
                      { value: 'creep', label: 'Creep' },
                    ]}
                    onChange={v => setConfig(c => ({ ...c, mutationMethod: v }))}
                  />
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Rates">
                <div className="space-y-3">
                  <Slider
                    label="Crossover Rate"
                    min={0}
                    max={1}
                    step={0.01}
                    value={config.crossoverRate}
                    onChange={v => setConfig(c => ({ ...c, crossoverRate: v }))}
                    formatValue={v => `${(v * 100).toFixed(0)}%`}
                  />
                  <Slider
                    label="Mutation Rate"
                    min={0}
                    max={0.5}
                    step={0.001}
                    value={config.mutationRate}
                    onChange={v => setConfig(c => ({ ...c, mutationRate: v }))}
                    formatValue={v => `${(v * 100).toFixed(1)}%`}
                  />
                </div>
              </CollapsibleSection>

              {algorithmId === 'function-optimization' && (
                <CollapsibleSection title="Function">
                  <Select
                    label="Fitness Function"
                    value={config.functionName ?? 'sphere'}
                    options={[
                      { value: 'sphere', label: 'Sphere' },
                      { value: 'rastrigin', label: 'Rastrigin' },
                      { value: 'ackley', label: 'Ackley' },
                      { value: 'rosenbrock', label: 'Rosenbrock' },
                      { value: 'schwefel', label: 'Schwefel' },
                      { value: 'griewank', label: 'Griewank' },
                    ]}
                    onChange={v => setConfig(c => ({ ...c, functionName: v as GAConfig['functionName'] }))}
                  />
                </CollapsibleSection>
              )}
            </>
          )}

          {activePanel === 'info' && currentSnapshot && (
            <div className="space-y-3">
              <div className="text-xs text-text-secondary bg-background/50 rounded-lg p-3 border border-border/50">
                <strong className="text-accent">Phase:</strong>{' '}
                <span className="capitalize">{currentSnapshot.phase}</span>
                <br />
                <strong className="text-accent">Generation:</strong>{' '}
                {currentSnapshot.generation} / {config.maxGenerations}
                <br />
                <strong className="text-accent">Population:</strong>{' '}
                {currentSnapshot.population.length} individuals
              </div>
              <MetricsDisplay metrics={metrics} />
              <FitnessChart
                fitnessHistory={currentSnapshot.fitnessHistory}
                diversityHistory={currentSnapshot.diversityHistory}
              />
            </div>
          )}

          {activePanel === 'pseudocode' && (
            <div className="pseudocode text-text-secondary space-y-0.5">
              {[
                'INITIALIZE population(P)',
                'EVALUATE fitness(P)',
                'WHILE gen < maxGen DO',
                '  SELECT parents from P',
                '  FOR each parent pair DO',
                '    IF rand() < crossoverRate:',
                '      offspring ← CROSSOVER(p1, p2)',
                '    ELSE: offspring ← clone(p1)',
                '    offspring ← MUTATE(offspring)',
                '  END FOR',
                '  P ← REPLACE(P, offspring)',
                '  EVALUATE fitness(P)',
                '  gen ← gen + 1',
                'END WHILE',
              ].map((line, i) => (
                <div
                  key={i}
                  className={`pseudocode-line ${
                    currentSnapshot && i === getActivePseudocodeLine(currentSnapshot.phase)
                      ? 'active'
                      : ''
                  }`}
                >
                  {line}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Center - Visualization */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="p-3 border-b border-border flex items-center justify-between">
          <Tabs tabs={vizTabs} activeTab={activeTab} onTabChange={setActiveTab} />
          <div className="text-xs text-text-secondary">
            {gaStatus === 'running' ? (
              <span className="text-accent">Computing...</span>
            ) : gaSnapshots.length > 0 ? (
              <span>{gaSnapshots.length} steps recorded</span>
            ) : (
              <span>Configure and run to start</span>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-hidden p-3">
          {!currentSnapshot ? (
            <div className="h-full flex items-center justify-center text-text-secondary">
              <div className="text-center space-y-2">
                <div className="text-4xl">🧬</div>
                <p>Click "Run Algorithm" to start the visualization</p>
              </div>
            </div>
          ) : (
            <div className="h-full">
              {activeTab === 'scatter' && (
                <PopulationScatterPlot
                  population={currentSnapshot.population}
                  className="w-full h-full"
                />
              )}
              {activeTab === 'chromosome' && (
                <ChromosomeStripView
                  population={currentSnapshot.population}
                  highlightedGenes={currentSnapshot.highlightedGenes}
                  className="w-full h-full"
                />
              )}
              {activeTab === 'fitness' && (
                <div className="h-full flex flex-col justify-center">
                  <FitnessChart
                    fitnessHistory={currentSnapshot.fitnessHistory}
                    diversityHistory={currentSnapshot.diversityHistory}
                  />
                  <MetricsDisplay metrics={metrics} className="mt-4" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Playback Controls */}
        <div className="p-3 border-t border-border">
          <PlaybackControls
            state={gaSnapshots.length === 0 ? 'idle' : state}
            currentStep={currentStep}
            totalSteps={gaSnapshots.length}
            speed={speed}
            onPlay={play}
            onPause={pause}
            onReset={() => { reset(); }}
            onStepBack={stepBack}
            onStepForward={stepForward}
            onSkipToStart={skipToStart}
            onSkipToEnd={skipToEnd}
            onSpeedChange={setSpeed}
            onScrub={scrub}
          />
        </div>
      </div>
    </div>
  );
};

function getActivePseudocodeLine(phase: string): number {
  const map: Record<string, number> = {
    initialization: 0,
    evaluation: 1,
    selection: 3,
    crossover: 6,
    mutation: 8,
    replacement: 10,
    complete: 13,
  };
  return map[phase] ?? -1;
}

export default GAVisualizationPage;
