/**
 * useSearchEngine — runs search algorithms and collects snapshots
 */

import { useCallback, useState } from 'react';
import type { SearchConfig, SearchStateSnapshot } from '../types/algorithm.types';
import { aStarSearch, weightedAStarSearch } from '../engine/search/AStar';
import { beamSearch } from '../engine/search/BeamSearch';
import { simulatedAnnealing } from '../engine/search/SimulatedAnnealing';
import { getHeuristic } from '../engine/search/heuristics';
import { Grid } from '../engine/search/Grid';
import { useAlgorithmStore } from '../store/algorithmStore';

/**
 * Hook for running search algorithms and collecting snapshots
 */
export function useSearchEngine() {
  const { setSearchSnapshots, setSearchStatus, setSearchError, setSearchCurrentStep } =
    useAlgorithmStore();
  const [isRunning, setIsRunning] = useState(false);

  const run = useCallback(
    (config: SearchConfig) => {
      setIsRunning(true);
      setSearchStatus('running');
      setSearchError(null);
      setSearchCurrentStep(0);

      try {
        // Build grid
        const rows = config.gridHeight ?? 20;
        const cols = config.gridWidth ?? 20;
        const grid = new Grid(rows, cols);
        grid.loadConfig({
          walls: config.walls,
          weights: config.weights,
          start: config.startPosition ?? { row: 1, col: 1 },
          goal: config.goalPosition ?? { row: rows - 2, col: cols - 2 },
        });
        const gridData = grid.clone();
        const startCell = grid.getStartCell() ?? gridData[1][1];
        const goalCell = grid.getGoalCell() ?? gridData[rows - 2][cols - 2];

        const heuristic = getHeuristic(
          config.heuristicFunction ?? 'manhattan',
          config.customHeuristic
        );

        const commonConfig = {
          grid: gridData,
          startRow: startCell.row,
          startCol: startCell.col,
          goalRow: goalCell.row,
          goalCol: goalCell.col,
          heuristic,
          allowDiagonal: config.allowDiagonal ?? false,
        };

        let gen: Generator<{ snapshot: SearchStateSnapshot; done: boolean }>;

        switch (config.algorithmType) {
          case 'weighted-a-star':
            gen = weightedAStarSearch({ ...commonConfig, weight: config.weight ?? 2 });
            break;
          case 'greedy-best-first':
            gen = aStarSearch({ ...commonConfig, weight: 1000 });
            break;
          case 'beam-search':
            gen = beamSearch({ ...commonConfig, beamWidth: config.beamWidth ?? 10 });
            break;
          case 'simulated-annealing':
            gen = simulatedAnnealing({
              ...commonConfig,
              initialTemperature: config.initialTemperature ?? 100,
              coolingRate: config.coolingRate ?? 0.995,
              seed: config.randomSeed ?? 42,
            });
            break;
          case 'a-star':
          default:
            gen = aStarSearch({ ...commonConfig, weight: 1 });
            break;
        }

        const snapshots: SearchStateSnapshot[] = [];
        const MAX_SNAPSHOTS = 10000;
        let count = 0;

        const collectNext = () => {
          if (count >= MAX_SNAPSHOTS) {
            setSearchSnapshots(snapshots);
            setSearchStatus('complete');
            setIsRunning(false);
            return;
          }

          const result = gen.next();
          count++;

          if (result.done || !result.value) {
            setSearchSnapshots(snapshots);
            setSearchStatus('complete');
            setIsRunning(false);
            return;
          }

          snapshots.push(result.value.snapshot);

          if (result.value.done) {
            setSearchSnapshots(snapshots);
            setSearchStatus('complete');
            setIsRunning(false);
            return;
          }

          if (count % 200 === 0) {
            setTimeout(collectNext, 0);
          } else {
            collectNext();
          }
        };

        collectNext();
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        setSearchError(msg);
        setSearchStatus('error');
        setIsRunning(false);
      }
    },
    [setSearchSnapshots, setSearchStatus, setSearchError, setSearchCurrentStep]
  );

  return { run, isRunning };
}
