/**
 * useGAEngine — runs the Genetic Algorithm in the main thread
 * (for production, would use a Web Worker)
 */

import { useCallback, useRef, useState } from 'react';
import type { GAConfig, GAStateSnapshot } from '../types/algorithm.types';
import { geneticAlgorithm } from '../engine/ga/GeneticAlgorithm';
import { useAlgorithmStore } from '../store/algorithmStore';

/**
 * Hook for running GA and collecting snapshots
 */
export function useGAEngine() {
  const { setGASnapshots, setGAStatus, setGAError, setGACurrentStep } = useAlgorithmStore();
  const [isRunning, setIsRunning] = useState(false);

  const run = useCallback((config: GAConfig) => {
    setIsRunning(true);
    setGAStatus('running');
    setGAError(null);
    setGACurrentStep(0);

    try {
      const snapshots: GAStateSnapshot[] = [];
      const gen = geneticAlgorithm(config);

      // Collect all snapshots (up to 5000 for memory efficiency)
      let count = 0;
      const MAX_SNAPSHOTS = 5000;

      const collectNext = () => {
        if (count >= MAX_SNAPSHOTS) {
          setGASnapshots(snapshots);
          setGAStatus('complete');
          setIsRunning(false);
          return;
        }

        const result = gen.next();
        count++;

        if (result.done || !result.value) {
          setGASnapshots(snapshots);
          setGAStatus('complete');
          setIsRunning(false);
          return;
        }

        snapshots.push(result.value.snapshot);

        if (result.value.done) {
          setGASnapshots(snapshots);
          setGAStatus('complete');
          setIsRunning(false);
          return;
        }

        // Schedule next batch using setTimeout to avoid blocking
        if (count % 100 === 0) {
          setTimeout(collectNext, 0);
        } else {
          collectNext();
        }
      };

      collectNext();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setGAError(msg);
      setGAStatus('error');
      setIsRunning(false);
    }
  }, [setGASnapshots, setGAStatus, setGAError, setGACurrentStep]);

  return { run, isRunning };
}
