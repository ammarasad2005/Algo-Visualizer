/**
 * Playback Store — manages animation/playback state for algorithm visualizations
 */

import { create } from 'zustand';
import type { PlaybackState } from '../types/algorithm.types';

interface PlaybackStoreState {
  state: PlaybackState;
  currentStep: number;
  totalSteps: number;
  speed: number; // multiplier: 0.25–20
  setState: (state: PlaybackState) => void;
  setCurrentStep: (step: number) => void;
  setTotalSteps: (total: number) => void;
  setSpeed: (speed: number) => void;
  reset: () => void;
  stepForward: () => void;
  stepBack: () => void;
}

export const usePlaybackStore = create<PlaybackStoreState>()(set => ({
  state: 'idle',
  currentStep: 0,
  totalSteps: 0,
  speed: 1,
  setState: state => set({ state }),
  setCurrentStep: currentStep => set({ currentStep }),
  setTotalSteps: totalSteps => set({ totalSteps }),
  setSpeed: speed => set({ speed: Math.min(20, Math.max(0.25, speed)) }),
  reset: () => set({ state: 'idle', currentStep: 0, totalSteps: 0 }),
  stepForward: () =>
    set(s => ({
      currentStep: Math.min(s.currentStep + 1, s.totalSteps - 1),
    })),
  stepBack: () =>
    set(s => ({
      currentStep: Math.max(s.currentStep - 1, 0),
    })),
}));
