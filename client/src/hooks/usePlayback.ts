/**
 * usePlayback — manages playback animation loop for algorithm visualization
 */

import { useRef, useCallback, useEffect } from 'react';
import { usePlaybackStore } from '../store/playbackStore';

interface UsePlaybackOptions {
  totalSteps: number;
  onStep: (step: number) => void;
  onComplete?: () => void;
}

/**
 * Manages requestAnimationFrame-based playback of algorithm snapshots.
 * Speed is controlled via the playback store.
 */
export function usePlayback({ totalSteps, onStep, onComplete }: UsePlaybackOptions) {
  const { state, currentStep, speed, setState, setCurrentStep, setTotalSteps } = usePlaybackStore();
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Sync total steps
  useEffect(() => {
    setTotalSteps(totalSteps);
  }, [totalSteps, setTotalSteps]);

  const animate = useCallback(
    (time: number) => {
      if (usePlaybackStore.getState().state !== 'playing') return;

      const step = usePlaybackStore.getState().currentStep;
      const total = usePlaybackStore.getState().totalSteps;
      const spd = usePlaybackStore.getState().speed;

      const interval = 1000 / (spd * 10); // steps per second
      if (time - lastTimeRef.current >= interval) {
        lastTimeRef.current = time;
        if (step < total - 1) {
          const nextStep = step + 1;
          setCurrentStep(nextStep);
          onStep(nextStep);
        } else {
          setState('complete');
          onComplete?.();
          return;
        }
      }
      rafRef.current = requestAnimationFrame(animate);
    },
    [onStep, onComplete, setState, setCurrentStep]
  );

  const play = useCallback(() => {
    if (usePlaybackStore.getState().currentStep >= totalSteps - 1) {
      setCurrentStep(0);
      onStep(0);
    }
    setState('playing');
    lastTimeRef.current = 0;
    rafRef.current = requestAnimationFrame(animate);
  }, [totalSteps, setState, setCurrentStep, onStep, animate]);

  const pause = useCallback(() => {
    setState('paused');
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, [setState]);

  const reset = useCallback(() => {
    pause();
    setState('idle');
    setCurrentStep(0);
    onStep(0);
  }, [pause, setState, setCurrentStep, onStep]);

  const stepForward = useCallback(() => {
    const step = usePlaybackStore.getState().currentStep;
    if (step < totalSteps - 1) {
      const next = step + 1;
      setCurrentStep(next);
      onStep(next);
    }
  }, [totalSteps, setCurrentStep, onStep]);

  const stepBack = useCallback(() => {
    const step = usePlaybackStore.getState().currentStep;
    if (step > 0) {
      const prev = step - 1;
      setCurrentStep(prev);
      onStep(prev);
    }
  }, [setCurrentStep, onStep]);

  const skipToStart = useCallback(() => {
    setCurrentStep(0);
    onStep(0);
  }, [setCurrentStep, onStep]);

  const skipToEnd = useCallback(() => {
    const last = totalSteps - 1;
    if (last >= 0) {
      setCurrentStep(last);
      onStep(last);
    }
  }, [totalSteps, setCurrentStep, onStep]);

  const scrub = useCallback(
    (step: number) => {
      setCurrentStep(step);
      onStep(step);
    },
    [setCurrentStep, onStep]
  );

  // Start playing when state changes to 'playing'
  useEffect(() => {
    if (state === 'playing') {
      lastTimeRef.current = 0;
      rafRef.current = requestAnimationFrame(animate);
    } else if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [state, animate]);

  return {
    state,
    currentStep,
    speed,
    play,
    pause,
    reset,
    stepForward,
    stepBack,
    skipToStart,
    skipToEnd,
    scrub,
  };
}
