import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Play, Settings2, BarChart3, Code2, PenLine } from 'lucide-react';
import type { SearchConfig, SearchStateSnapshot, GridCell } from '../types/algorithm.types';
import { useSearchEngine } from '../hooks/useSearchEngine';
import { usePlayback } from '../hooks/usePlayback';
import { useAlgorithmStore } from '../store/algorithmStore';
import { usePlaybackStore } from '../store/playbackStore';
import PlaybackControls from '../components/visualization/shared/PlaybackControls';
import MetricsDisplay from '../components/visualization/shared/MetricsDisplay';
import GridCanvasRenderer from '../components/visualization/search/GridCanvasRenderer';
import Tabs from '../components/common/Tabs';
import Slider from '../components/common/Slider';
import Select from '../components/common/Select';
import Button from '../components/common/Button';
import CollapsibleSection from '../components/common/CollapsibleSection';
import { Grid } from '../engine/search/Grid';

const ALGORITHM_NAMES: Record<string, string> = {
  'a-star': 'A* Search',
  'greedy-best-first': 'Greedy Best-First',
  'weighted-a-star': 'Weighted A*',
  'beam-search': 'Beam Search',
  'hill-climbing': 'Hill Climbing',
  'simulated-annealing': 'Simulated Annealing',
  'ida-star': 'IDA*',
};

const ISAVisualizationPage: React.FC = () => {
  const { algorithmId = 'a-star' } = useParams<{ algorithmId: string }>();
  const { searchSnapshots, searchCurrentStep, searchStatus } = useAlgorithmStore();
  const { speed, setSpeed } = usePlaybackStore();
  const { setSearchCurrentStep } = useAlgorithmStore();

  const [config, setConfig] = useState<SearchConfig>({
    algorithmType: algorithmId as SearchConfig['algorithmType'],
    problemType: 'grid',
    gridWidth: 25,
    gridHeight: 20,
    startPosition: { row: 1, col: 1 },
    goalPosition: { row: 18, col: 23 },
    heuristicFunction: 'manhattan',
    allowDiagonal: false,
    weight: 2,
    beamWidth: 10,
    initialTemperature: 100,
    coolingRate: 0.995,
    randomSeed: 42,
  });

  const [activePanel, setActivePanel] = useState<'controls' | 'info' | 'pseudocode'>('controls');
  const [showValues, setShowValues] = useState(false);

  const { run, isRunning } = useSearchEngine();

  const currentSnapshot: SearchStateSnapshot | undefined = searchSnapshots[searchCurrentStep];

  // Build initial grid for display before running
  const initialGrid = useMemo(() => {
    const g = new Grid(config.gridHeight ?? 20, config.gridWidth ?? 25);
    g.loadConfig({
      walls: config.walls,
      start: config.startPosition ?? { row: 1, col: 1 },
      goal: config.goalPosition ?? { row: (config.gridHeight ?? 20) - 2, col: (config.gridWidth ?? 25) - 2 },
    });
    return g.clone();
  }, [config]);

  const gridToDisplay: GridCell[][] | undefined = currentSnapshot?.grid ?? initialGrid;

  const handleStep = useCallback(
    (step: number) => {
      setSearchCurrentStep(step);
    },
    [setSearchCurrentStep]
  );

  const { state, currentStep, play, pause, reset, stepBack, stepForward, skipToStart, skipToEnd, scrub } =
    usePlayback({
      totalSteps: searchSnapshots.length,
      onStep: handleStep,
    });

  const handleRun = useCallback(() => {
    reset();
    run({ ...config, algorithmType: algorithmId as SearchConfig['algorithmType'] });
  }, [run, config, algorithmId, reset]);

  const metrics = useMemo(() => {
    if (!currentSnapshot) return [];
    return [
      { label: 'Step', value: currentSnapshot.step, color: '#4cc9f0' },
      { label: 'Phase', value: currentSnapshot.phase, color: '#f72585' },
      { label: 'Nodes Expanded', value: currentSnapshot.nodesExpanded, color: '#4ade80' },
      { label: 'Open Set Size', value: currentSnapshot.openSet.length, color: '#fbbf24' },
      {
        label: 'Path Cost',
        value:
          currentSnapshot.currentPathCost > 0
            ? currentSnapshot.currentPathCost.toFixed(2)
            : '--',
        color: '#06d6a0',
      },
    ];
  }, [currentSnapshot]);

  const SEARCH_PSEUDOCODE = [
    'OPEN ← {start}; CLOSED ← {}',
    'WHILE OPEN ≠ ∅ DO',
    '  n ← node in OPEN with min f(n)',
    '  IF n = goal: RETURN path',
    '  REMOVE n from OPEN',
    '  ADD n to CLOSED',
    '  FOR each neighbor m of n DO',
    '    g_new ← g(n) + cost(n,m)',
    '    IF m ∈ CLOSED AND g_new ≥ g(m): continue',
    '    IF m ∉ OPEN OR g_new < g(m):',
    '      g(m) ← g_new',
    '      f(m) ← g(m) + h(m)',
    '      parent(m) ← n',
    '      ADD m to OPEN',
    '  END FOR',
    'END WHILE',
    'RETURN failure',
  ];

  const activeLineMap: Record<string, number> = {
    initialization: 0,
    selecting: 2,
    expanding: 5,
    'evaluating-neighbors': 7,
    updating: 11,
    'path-found': 3,
    'no-path': 16,
  };

  const panelTabs = [
    { id: 'controls', label: 'Controls', icon: <Settings2 size={13} /> },
    { id: 'info', label: 'Info', icon: <BarChart3 size={13} /> },
    { id: 'pseudocode', label: 'Pseudocode', icon: <Code2 size={13} /> },
  ];

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)] overflow-hidden">
      {/* Left Panel */}
      <div className="w-full lg:w-72 xl:w-80 flex-shrink-0 border-r border-border overflow-y-auto bg-surface/50">
        <div className="p-3 border-b border-border">
          <div className="text-sm font-semibold text-text-primary mb-2">
            {ALGORITHM_NAMES[algorithmId] ?? algorithmId}
          </div>
          <Tabs
            tabs={panelTabs}
            activeTab={activePanel}
            onTabChange={id => setActivePanel(id as typeof activePanel)}
          />
        </div>

        <div className="p-3 space-y-3">
          {activePanel === 'controls' && (
            <>
              <Button variant="primary" className="w-full" onClick={handleRun} loading={isRunning} leftIcon={<Play size={14} />}>
                {isRunning ? 'Running...' : 'Run Algorithm'}
              </Button>

              <CollapsibleSection title="Grid Settings">
                <div className="space-y-3">
                  <Slider label="Grid Width" min={10} max={60} step={1} value={config.gridWidth ?? 25} onChange={v => setConfig(c => ({ ...c, gridWidth: v }))} />
                  <Slider label="Grid Height" min={10} max={50} step={1} value={config.gridHeight ?? 20} onChange={v => setConfig(c => ({ ...c, gridHeight: v }))} />
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Heuristic">
                <Select
                  label="Heuristic Function"
                  value={config.heuristicFunction ?? 'manhattan'}
                  options={[
                    { value: 'manhattan', label: 'Manhattan' },
                    { value: 'euclidean', label: 'Euclidean' },
                    { value: 'chebyshev', label: 'Chebyshev' },
                    { value: 'octile', label: 'Octile' },
                    { value: 'diagonal', label: 'Diagonal' },
                  ]}
                  onChange={v => setConfig(c => ({ ...c, heuristicFunction: v as SearchConfig['heuristicFunction'] }))}
                />
              </CollapsibleSection>

              {algorithmId === 'weighted-a-star' && (
                <CollapsibleSection title="Weight ε">
                  <Slider
                    label="Epsilon (ε)"
                    min={1}
                    max={10}
                    step={0.1}
                    value={config.weight ?? 2}
                    onChange={v => setConfig(c => ({ ...c, weight: v }))}
                    formatValue={v => `${v.toFixed(1)}×`}
                  />
                </CollapsibleSection>
              )}

              {algorithmId === 'beam-search' && (
                <CollapsibleSection title="Beam Width">
                  <Slider
                    label="Beam Width"
                    min={1}
                    max={100}
                    step={1}
                    value={config.beamWidth ?? 10}
                    onChange={v => setConfig(c => ({ ...c, beamWidth: v }))}
                  />
                </CollapsibleSection>
              )}

              {algorithmId === 'simulated-annealing' && (
                <CollapsibleSection title="SA Parameters">
                  <div className="space-y-3">
                    <Slider label="Initial Temperature" min={10} max={1000} step={10} value={config.initialTemperature ?? 100} onChange={v => setConfig(c => ({ ...c, initialTemperature: v }))} />
                    <Slider label="Cooling Rate" min={0.9} max={0.999} step={0.001} value={config.coolingRate ?? 0.995} onChange={v => setConfig(c => ({ ...c, coolingRate: v }))} formatValue={v => v.toFixed(3)} />
                  </div>
                </CollapsibleSection>
              )}
            </>
          )}

          {activePanel === 'info' && (
            <div className="space-y-3">
              {currentSnapshot ? (
                <>
                  <div className="text-xs text-text-secondary bg-background/50 rounded-lg p-3 border border-border/50">
                    <strong className="text-accent">Phase:</strong> <span className="capitalize">{currentSnapshot.phase}</span><br />
                    <strong className="text-accent">Algorithm:</strong> {ALGORITHM_NAMES[algorithmId]}<br />
                    <strong className="text-accent">Heuristic:</strong> {currentSnapshot.heuristicName}
                  </div>
                  <MetricsDisplay metrics={metrics} />
                </>
              ) : (
                <p className="text-text-secondary text-sm text-center py-4">Run the algorithm to see info</p>
              )}
            </div>
          )}

          {activePanel === 'pseudocode' && (
            <div className="pseudocode text-text-secondary space-y-0.5">
              {SEARCH_PSEUDOCODE.map((line, i) => (
                <div
                  key={i}
                  className={`pseudocode-line ${
                    currentSnapshot &&
                    i === activeLineMap[currentSnapshot.phase]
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

      {/* Center - Grid */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="p-3 border-b border-border flex items-center justify-between">
          <div className="text-sm font-medium text-text-primary">
            {ALGORITHM_NAMES[algorithmId] ?? 'Search'} — Grid View
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer">
              <input
                type="checkbox"
                checked={showValues}
                onChange={e => setShowValues(e.target.checked)}
                className="w-3 h-3"
              />
              Show f/g/h values
            </label>
            <div className="text-xs text-text-secondary">
              {searchStatus === 'running' ? (
                <span className="text-accent">Computing...</span>
              ) : searchSnapshots.length > 0 ? (
                <span>{searchSnapshots.length} steps</span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-hidden p-3">
          {gridToDisplay ? (
            <GridCanvasRenderer
              grid={gridToDisplay}
              currentNode={currentSnapshot?.currentNode}
              openSet={currentSnapshot?.openSet ?? []}
              closedSet={currentSnapshot?.closedSet ?? []}
              path={currentSnapshot?.path ?? []}
              showValues={showValues}
              className="w-full h-full"
            />
          ) : (
            <div className="h-full flex items-center justify-center text-text-secondary">
              <div className="text-center space-y-2">
                <div className="text-4xl">🔍</div>
                <p>Click "Run Algorithm" to start visualization</p>
              </div>
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="px-3 py-2 border-t border-border flex items-center gap-4 overflow-x-auto no-scrollbar">
          {[
            { color: '#06d6a0', label: 'Start' },
            { color: '#ffd60a', label: 'Goal' },
            { color: '#4cc9f080', label: 'Open' },
            { color: '#7209b740', label: 'Closed' },
            { color: '#f72585', label: 'Current' },
            { color: '#4ade80', label: 'Path' },
            { color: '#374151', label: 'Wall' },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-1 flex-shrink-0">
              <div className="w-3 h-3 rounded-sm" style={{ background: item.color }} />
              <span className="text-xs text-text-secondary">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Playback */}
        <div className="p-3 border-t border-border">
          <PlaybackControls
            state={searchSnapshots.length === 0 ? 'idle' : state}
            currentStep={currentStep}
            totalSteps={searchSnapshots.length}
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

export default ISAVisualizationPage;
